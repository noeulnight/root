import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";

export type SpotifyCurrentlyPlaying = {
  isPlaying: boolean;
  progressMs: number;
  fetchedAt: number;
  track: { name: string; durationMs: number };
  album: { imageUrl: string | null };
  artists: { name: string }[];
};

export const spotifyPlaybackQuery = queryOptions({
  queryKey: ["spotify", "currently-playing"],
  staleTime: 0,
  refetchInterval: 15_000,
  async queryFn({ signal }) {
    const { data } = await apiClient.get<SpotifyCurrentlyPlaying | null>(
      "/api/spotify/currently-playing",
      { signal },
    );
    return data?.isPlaying === true && data.track?.name ? data : null;
  },
});
