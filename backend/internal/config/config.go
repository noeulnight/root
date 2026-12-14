package config

import (
	"net/url"
	"os"
	"strings"
)

type Config struct {
	Port               string
	StaticDir          string
	WakapiTarget       *url.URL
	WakapiAPIKey       string
	SpotifyTarget      *url.URL
	SpotifyPublicToken string
	GhostTarget        *url.URL
	GhostContentAPIKey string
	GitHubTarget       *url.URL
	GitHubUsernames    []string
	TokscaleTarget     *url.URL
}

func Load() (Config, error) {
	loadDotEnv(".env", "../.env")

	wakapiTarget, err := url.Parse(getenv("WAKAPI_TARGET", "https://wakatime.lth.so"))
	if err != nil {
		return Config{}, err
	}

	spotifyTarget, err := url.Parse(getenv("SPOTIFY_TARGET", "https://spotify.lth.so"))
	if err != nil {
		return Config{}, err
	}

	ghostTarget, err := url.Parse(getenv("GHOST_TARGET", "https://blog.lth.so"))
	if err != nil {
		return Config{}, err
	}

	githubTarget, err := url.Parse(getenv("GITHUB_TARGET", "https://github.com"))
	if err != nil {
		return Config{}, err
	}

	tokscaleTarget, err := url.Parse(getenv("TOKSCALE_TARGET", "https://llm.lth.so"))
	if err != nil {
		return Config{}, err
	}

	return Config{
		Port:               getenv("PORT", "8080"),
		StaticDir:          getenv("STATIC_DIR", "dist"),
		WakapiTarget:       wakapiTarget,
		WakapiAPIKey:       os.Getenv("WAKAPI_API_KEY"),
		SpotifyTarget:      spotifyTarget,
		SpotifyPublicToken: getenv("SPOTIFY_PUBLIC_TOKEN", "hyun"),
		GhostTarget:        ghostTarget,
		GhostContentAPIKey: os.Getenv("GHOST_CONTENT_API_KEY"),
		GitHubTarget:       githubTarget,
		GitHubUsernames:    splitList(getenv("GITHUB_USERNAMES", "noeulnight,limtaehyuns")),
		TokscaleTarget:     tokscaleTarget,
	}, nil
}

func splitList(value string) []string {
	items := []string{}
	for _, item := range strings.Split(value, ",") {
		if item = strings.TrimSpace(item); item != "" {
			items = append(items, item)
		}
	}
	return items
}

func getenv(key string, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}

func loadDotEnv(paths ...string) {
	for _, path := range paths {
		content, err := os.ReadFile(path)
		if err != nil {
			continue
		}

		for _, line := range strings.Split(string(content), "\n") {
			line = strings.TrimSpace(line)
			if line == "" || strings.HasPrefix(line, "#") {
				continue
			}

			key, value, ok := strings.Cut(line, "=")
			if !ok {
				continue
			}

			key = strings.TrimSpace(key)
			value = strings.Trim(strings.TrimSpace(value), `"'`)
			if key != "" && os.Getenv(key) == "" {
				_ = os.Setenv(key, value)
			}
		}
	}
}
