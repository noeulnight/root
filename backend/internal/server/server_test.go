package server

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/noeulnight/root/backend/internal/config"
)

func TestFrontendCacheControl(t *testing.T) {
	dir := t.TempDir()
	index := "<!doctype html><title>Portfolio</title>"
	for name, body := range map[string]string{
		"index.html": index,
		"about.html": index,
		"bundle.js":  "console.log('portfolio')",
	} {
		if err := os.WriteFile(filepath.Join(dir, name), []byte(body), 0644); err != nil {
			t.Fatal(err)
		}
	}
	frontend := &Server{
		cfg:    config.Config{StaticDir: dir},
		static: http.FileServer(http.Dir(dir)),
	}

	for _, test := range []struct {
		path         string
		cacheControl string
	}{
		{path: "/", cacheControl: "no-cache"},
		{path: "/projects/home-server", cacheControl: "no-cache"},
		{path: "/about.html", cacheControl: "no-cache"},
		{path: "/bundle.js"},
	} {
		t.Run(test.path, func(t *testing.T) {
			response := httptest.NewRecorder()
			frontend.frontend(response, httptest.NewRequest(http.MethodGet, test.path, nil))
			if response.Code != http.StatusOK {
				t.Fatalf("status = %d, want 200", response.Code)
			}
			if got := response.Header().Get("Cache-Control"); got != test.cacheControl {
				t.Errorf("Cache-Control = %q, want %q", got, test.cacheControl)
			}
		})
	}

	const route = "/projects/home-server"
	initial := httptest.NewRecorder()
	frontend.frontend(initial, httptest.NewRequest(http.MethodGet, route, nil))
	lastModified := initial.Header().Get("Last-Modified")
	modifiedAt, err := http.ParseTime(lastModified)
	if err != nil {
		t.Fatalf("invalid Last-Modified header %q: %v", lastModified, err)
	}

	request := httptest.NewRequest(http.MethodGet, route, nil)
	request.Header.Set("If-Modified-Since", lastModified)
	unchanged := httptest.NewRecorder()
	frontend.frontend(unchanged, request)
	if unchanged.Code != http.StatusNotModified || unchanged.Body.Len() != 0 {
		t.Fatalf("unchanged HTML = %d %q, want 304 with an empty body", unchanged.Code, unchanged.Body)
	}
	if got := unchanged.Header().Get("Cache-Control"); got != "no-cache" {
		t.Errorf("304 Cache-Control = %q, want no-cache", got)
	}

	indexPath := filepath.Join(dir, "index.html")
	if err := os.WriteFile(indexPath, []byte("<!doctype html><title>Updated</title>"), 0644); err != nil {
		t.Fatal(err)
	}
	newer := modifiedAt.Add(time.Second)
	if err := os.Chtimes(indexPath, newer, newer); err != nil {
		t.Fatal(err)
	}
	updated := httptest.NewRecorder()
	frontend.frontend(updated, request)
	if updated.Code != http.StatusOK || !strings.Contains(updated.Body.String(), "<title>Updated</title>") {
		t.Fatalf("updated HTML = %d %q, want 200 with the updated body", updated.Code, updated.Body)
	}
}

func TestSpotifyTopSongsUsesConfiguredPublicToken(t *testing.T) {
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/api/spotify/top/songs" {
			t.Errorf("path = %q", r.URL.Path)
		}
		if got := r.URL.Query().Get("token"); got != "hyun" {
			t.Errorf("token = %q, want hyun", got)
		}
		if got := r.URL.Query().Get("nb"); got != "1" {
			t.Errorf("nb = %q, want 1", got)
		}
		w.WriteHeader(http.StatusOK)
	}))
	defer upstream.Close()

	target, err := url.Parse(upstream.URL)
	if err != nil {
		t.Fatal(err)
	}
	handler, err := New(config.Config{
		WakapiTarget:       target,
		SpotifyTarget:      target,
		SpotifyPublicToken: "hyun",
		GhostTarget:        target,
		GitHubTarget:       target,
		TokscaleTarget:     target,
	})
	if err != nil {
		t.Fatal(err)
	}

	request := httptest.NewRequest(http.MethodGet, "/api/spotify/top/songs?nb=1&token=other", nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", response.Code)
	}
}

func TestGitHubContributionsMergesAccountsAndCaches(t *testing.T) {
	pages := map[string]string{
		"/users/noeulnight/contributions": `
<td data-date="2025-12-14" id="day-0-0" data-level="0"></td>
<td data-date="2025-12-15" id="day-1-0" data-level="2"></td>
<tool-tip for="day-0-0">No contributions on December 14th.</tool-tip>
<tool-tip for="day-1-0">3 contributions on December 15th.</tool-tip>`,
		"/users/limtaehyuns/contributions": `
<td data-date="2025-12-14" id="day-0-0" data-level="1"></td>
<td data-date="2025-12-15" id="day-1-0" data-level="4"></td>
<tool-tip for="day-0-0">1 contribution on December 14th.</tool-tip>
<tool-tip for="day-1-0">1,002 contributions on December 15th.</tool-tip>`,
	}
	var mu sync.Mutex
	calls := 0
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		calls++
		mu.Unlock()
		page, ok := pages[r.URL.Path]
		if !ok {
			t.Errorf("unexpected path %q", r.URL.Path)
		}
		_, _ = w.Write([]byte(page))
	}))
	defer upstream.Close()

	target, err := url.Parse(upstream.URL)
	if err != nil {
		t.Fatal(err)
	}
	handler, err := New(config.Config{
		WakapiTarget:    target,
		SpotifyTarget:   target,
		GhostTarget:     target,
		GitHubTarget:    target,
		GitHubUsernames: []string{"noeulnight", "limtaehyuns"},
		TokscaleTarget:  target,
	})
	if err != nil {
		t.Fatal(err)
	}

	for range 2 {
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/api/github/contributions", nil))
		if response.Code != http.StatusOK {
			t.Fatalf("status = %d, want 200", response.Code)
		}

		var payload githubContributions
		if err := json.NewDecoder(response.Body).Decode(&payload); err != nil {
			t.Fatal(err)
		}
		if payload.Total != 1006 {
			t.Errorf("total = %d, want 1006", payload.Total)
		}
		if len(payload.Accounts) != 2 || payload.Accounts[0].Total != 3 || payload.Accounts[1].Total != 1003 {
			t.Errorf("accounts = %+v", payload.Accounts)
		}
		if len(payload.Days) != 2 || payload.Days[0].Count != 1 || payload.Days[1].Count != 1005 {
			t.Errorf("days = %+v", payload.Days)
		}
		if got := payload.Days[1].Breakdown; got["noeulnight"] != 3 || got["limtaehyuns"] != 1002 {
			t.Errorf("breakdown = %+v", got)
		}
		if payload.Days[0].Level != 1 || payload.Days[1].Level != 4 {
			t.Errorf("levels = %d, %d", payload.Days[0].Level, payload.Days[1].Level)
		}
	}

	if calls != 2 {
		t.Errorf("upstream calls = %d, want 2 (one per account, then cached)", calls)
	}
}
