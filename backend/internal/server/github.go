package server

import (
	"errors"
	"fmt"
	"io"
	"net/http"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

const githubContributionsCacheTTL = time.Hour

var (
	githubDayCellPattern = regexp.MustCompile(`<td[^>]*\bdata-date="[^"]+"[^>]*>`)
	githubDatePattern    = regexp.MustCompile(`\bdata-date="(\d{4}-\d{2}-\d{2})"`)
	githubIDPattern      = regexp.MustCompile(`\bid="([^"]+)"`)
	githubTooltipPattern = regexp.MustCompile(`<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</tool-tip>`)
	githubCountPattern   = regexp.MustCompile(`^\s*([\d,]+)\s+contribution`)
)

type githubContributionDay struct {
	Date      string         `json:"date"`
	Count     int            `json:"count"`
	Level     int            `json:"level"`
	Breakdown map[string]int `json:"breakdown"`
}

type githubAccountSummary struct {
	Username string `json:"username"`
	Total    int    `json:"total"`
}

type githubContributions struct {
	Total    int                     `json:"total"`
	Accounts []githubAccountSummary  `json:"accounts"`
	Days     []githubContributionDay `json:"days"`
}

type githubContributionsCache struct {
	mu        sync.Mutex
	value     *githubContributions
	fetchedAt time.Time
}

// githubContributions merges the public contribution calendars of every configured account.
func (s *Server) githubContributions(w http.ResponseWriter, r *http.Request) {
	s.githubCache.mu.Lock()
	defer s.githubCache.mu.Unlock()

	if s.githubCache.value != nil && time.Since(s.githubCache.fetchedAt) < githubContributionsCacheTTL {
		writeJSON(w, http.StatusOK, s.githubCache.value)
		return
	}

	merged, err := s.fetchMergedGitHubContributions(r)
	if err != nil {
		if s.githubCache.value != nil {
			writeJSON(w, http.StatusOK, s.githubCache.value)
			return
		}
		writeJSON(w, http.StatusBadGateway, map[string]string{"error": "failed to load github contributions"})
		return
	}

	s.githubCache.value = merged
	s.githubCache.fetchedAt = time.Now()
	writeJSON(w, http.StatusOK, merged)
}

func (s *Server) fetchMergedGitHubContributions(r *http.Request) (*githubContributions, error) {
	usernames := s.cfg.GitHubUsernames
	if len(usernames) == 0 {
		return nil, errors.New("no github usernames configured")
	}

	counts := make([]map[string]int, len(usernames))
	errs := make([]error, len(usernames))
	var wg sync.WaitGroup
	for index, username := range usernames {
		wg.Add(1)
		go func() {
			defer wg.Done()
			counts[index], errs[index] = s.fetchGitHubCounts(r, username)
		}()
	}
	wg.Wait()

	accounts := make([]githubAccountSummary, 0, len(usernames))
	breakdownByDate := map[string]map[string]int{}
	for index, username := range usernames {
		if errs[index] != nil {
			return nil, fmt.Errorf("%s: %w", username, errs[index])
		}

		summary := githubAccountSummary{Username: username}
		for date, count := range counts[index] {
			if breakdownByDate[date] == nil {
				breakdownByDate[date] = map[string]int{}
			}
			breakdownByDate[date][username] = count
			summary.Total += count
		}
		accounts = append(accounts, summary)
	}

	return buildGitHubContributions(breakdownByDate, accounts), nil
}

func (s *Server) fetchGitHubCounts(r *http.Request, username string) (map[string]int, error) {
	upstream := upstreamURL(s.cfg.GitHubTarget, fmt.Sprintf("/users/%s/contributions", username), nil)

	req, err := http.NewRequestWithContext(r.Context(), http.MethodGet, upstream.String(), nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Accept", "text/html")
	req.Header.Set("User-Agent", "root-backend/1.0")

	resp, err := s.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("github responded with %d", resp.StatusCode)
	}

	body, err := io.ReadAll(io.LimitReader(resp.Body, 4<<20))
	if err != nil {
		return nil, err
	}

	return parseGitHubCounts(string(body))
}

// parseGitHubCounts reads daily counts from the calendar cells and their tooltip labels
// ("N contributions on ..." / "No contributions on ...").
func parseGitHubCounts(page string) (map[string]int, error) {
	countsByCellID := map[string]int{}
	for _, match := range githubTooltipPattern.FindAllStringSubmatch(page, -1) {
		count := 0
		if countMatch := githubCountPattern.FindStringSubmatch(match[2]); countMatch != nil {
			count, _ = strconv.Atoi(strings.ReplaceAll(countMatch[1], ",", ""))
		}
		countsByCellID[match[1]] = count
	}

	counts := map[string]int{}
	for _, cell := range githubDayCellPattern.FindAllString(page, -1) {
		date := githubDatePattern.FindStringSubmatch(cell)
		id := githubIDPattern.FindStringSubmatch(cell)
		if date == nil || id == nil {
			continue
		}
		counts[date[1]] = countsByCellID[id[1]]
	}

	if len(counts) == 0 {
		return nil, errors.New("no contribution days found")
	}
	return counts, nil
}

func buildGitHubContributions(breakdownByDate map[string]map[string]int, accounts []githubAccountSummary) *githubContributions {
	days := make([]githubContributionDay, 0, len(breakdownByDate))
	nonZero := []int{}
	total := 0
	for date, breakdown := range breakdownByDate {
		count := 0
		for _, accountCount := range breakdown {
			count += accountCount
		}
		days = append(days, githubContributionDay{Date: date, Count: count, Breakdown: breakdown})
		total += count
		if count > 0 {
			nonZero = append(nonZero, count)
		}
	}

	sort.Slice(days, func(i, j int) bool { return days[i].Date < days[j].Date })
	sort.Ints(nonZero)

	// Like GitHub, split the non-zero days into quartiles for levels 1-4.
	var thresholds [3]int
	if len(nonZero) > 0 {
		for i, q := range []float64{0.25, 0.5, 0.75} {
			thresholds[i] = nonZero[int(float64(len(nonZero)-1)*q)]
		}
	}

	for i := range days {
		count := days[i].Count
		switch {
		case count == 0:
			days[i].Level = 0
		case count <= thresholds[0]:
			days[i].Level = 1
		case count <= thresholds[1]:
			days[i].Level = 2
		case count <= thresholds[2]:
			days[i].Level = 3
		default:
			days[i].Level = 4
		}
	}

	return &githubContributions{Total: total, Accounts: accounts, Days: days}
}
