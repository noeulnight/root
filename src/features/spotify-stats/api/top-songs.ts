import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";

type SpotifyImage = {
  url: string;
  height: number;
  width: number;
};

type SpotifyTrack = {
  _id?: string;
  album?: string;
  artists?: string[];
  duration_ms?: number;
  id: string;
  name: string;
};

type SpotifyAlbum = {
  _id?: string;
  artists?: string[];
  id: string;
  name: string;
  images: SpotifyImage[];
};

type SpotifyArtist = {
  _id?: string;
  id: string;
  images?: SpotifyImage[];
  name: string;
};

export type SpotifyTopSong = {
  _id?: string;
  count?: number;
  duration_ms?: number;
  total_count?: number;
  total_duration_ms?: number;
  track?: SpotifyTrack;
  album?: SpotifyAlbum;
  artist?: SpotifyArtist;
};

type SpotifyTopSongsParams = {
  start: Date;
  end: Date;
  nb: number;
};

export function spotifyTopSongsQuery({ start, end, nb }: SpotifyTopSongsParams) {
  const params = {
    start: start.toISOString(),
    end: end.toISOString(),
    nb,
    offset: 0,
  };

  return queryOptions({
    queryKey: ["spotify", "top-songs", params],
    async queryFn({ signal }) {
      const { data } = await apiClient.get<SpotifyTopSong[]>("/api/spotify/top/songs", { params, signal });
      return Array.isArray(data) ? data : [];
    },
  });
}
