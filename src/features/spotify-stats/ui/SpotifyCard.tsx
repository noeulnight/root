import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { endOfDay, startOfDay, subDays } from "date-fns";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, Music2, X } from "lucide-react";
import { ProfileCard, cardHoverTransition, cardItemVariants, profileCardLayout } from "@/shared/ui/profile-card";
import { spotifyPlaybackQuery, type SpotifyCurrentlyPlaying } from "../api/currently-playing";
import { spotifyTopSongsQuery, type SpotifyTopSong } from "../api/top-songs";

const SpotifyPlaybackBackdrop = lazy(() => import("./SpotifyPlaybackBackdrop"));

type SpotifyCardProps = {
  order: number;
};

export function SpotifyCard({ order }: SpotifyCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const playback = useQuery(spotifyPlaybackQuery);
  const nowPlaying = playback.isError ? null : playback.data;
  const cover = nowPlaying?.album.imageUrl;
  const todayRange = useMemo(() => {
    const now = new Date();
    return {
      start: startOfDay(now),
      end: endOfDay(now),
    };
  }, []);
  const weeklyRange = useMemo(() => {
    const now = new Date();
    return {
      start: startOfDay(subDays(now, 6)),
      end: endOfDay(now),
    };
  }, []);

  const { data: todaySongs = [], isLoading: isTodayLoading } = useQuery(
    spotifyTopSongsQuery({ ...todayRange, nb: 3 }),
  );
  const {
    data: weeklySongs = [],
    isLoading: isWeeklyLoading,
    isError: hasWeeklyError,
  } = useQuery({
    ...spotifyTopSongsQuery({ ...weeklyRange, nb: 8 }),
    enabled: isModalOpen,
  });

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isModalOpen]);

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setIsModalOpen(true)}
        aria-label="Open Spotify weekly stats"
        aria-describedby={nowPlaying ? "spotify-current-track" : undefined}
        aria-haspopup="dialog"
        aria-expanded={isModalOpen}
        className={`${profileCardLayout.wide} min-h-44 sm:min-h-0`}
        initial="hidden"
        animate="show"
        variants={cardItemVariants}
        custom={order}
        whileHover={{ y: -2, transition: cardHoverTransition }}
      >
        <ProfileCard
          title={nowPlaying ? "Now Playing" : "Daily Music Pick"}
          contentClassName="flex min-h-0 flex-1 flex-col"
        >
          {cover && (
            <>
              <Suspense fallback={null}>
                <SpotifyPlaybackBackdrop imageUrl={cover} />
              </Suspense>
              <img
                src={cover}
                alt=""
                className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-[54%] object-cover [mask-image:linear-gradient(to_right,transparent,black_32%)] forced-colors:hidden"
              />
            </>
          )}
          {nowPlaying ? (
            <div
              id="spotify-current-track"
              className={`flex min-w-0 flex-1 flex-col justify-end ${cover ? "max-w-[52%] forced-colors:max-w-none" : ""}`}
            >
              <p className="truncate text-sm leading-tight font-semibold" title={nowPlaying.track.name}>
                {nowPlaying.track.name}
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {nowPlaying.artists.map((artist) => artist.name).join(", ")}
              </p>
              {nowPlaying.track.durationMs > 0 && (
                <NowPlayingProgress playback={nowPlaying} />
              )}
            </div>
          ) : todaySongs.length > 0 ? (
            <ol className="grid flex-1 content-end gap-1.5 sm:gap-1">
              {todaySongs.map((song, index) => (
                <TodaySongRow
                  key={song._id ?? `${song.track?.name}-${index}`}
                  song={song}
                />
              ))}
            </ol>
          ) : (
            <div className="flex flex-1 items-end">
              <p className="text-sm text-muted-foreground">
                {isTodayLoading ? "불러오는 중..." : "오늘은 아직 들은 곡이 없어요"}
              </p>
            </div>
          )}
        </ProfileCard>
      </motion.button>

      <SpotifyStatsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        songs={weeklySongs}
        isLoading={isWeeklyLoading}
        hasError={hasWeeklyError}
      />
    </>
  );
}

function NowPlayingProgress({ playback }: { playback: SpotifyCurrentlyPlaying }) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, []);

  const durationMs = playback.track.durationMs;
  const elapsedMs = Math.max(0, now - playback.fetchedAt);
  const positionMs = Math.min(durationMs, Math.max(0, playback.progressMs + elapsedMs));

  return (
    <progress
      aria-label="재생 진행률"
      className="mt-3 block h-0.5 w-full max-w-32 appearance-none overflow-hidden rounded-full bg-foreground/20 text-foreground/80 [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-current [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-current"
      value={positionMs}
      max={durationMs}
    />
  );
}

function TodaySongRow({ song }: { song: SpotifyTopSong }) {
  const cover = song.album?.images?.[1]?.url ?? song.album?.images?.[0]?.url;

  return (
    <li className="flex min-w-0 items-center gap-2.5 sm:gap-3">
      {cover ? (
        <img
          src={cover}
          alt=""
          className="size-8 shrink-0 rounded-md object-cover"
        />
      ) : (
        <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
          <Music2 className="h-4 w-4 text-muted-foreground" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm/4 font-semibold text-foreground">
          {song.track?.name ?? "Unknown track"}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {song.artist?.name ?? song.album?.name ?? "Unknown artist"}
        </p>
      </div>
      <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
        {(song.count ?? 0).toLocaleString()}회
      </span>
    </li>
  );
}

type SpotifyStatsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  songs: SpotifyTopSong[];
  isLoading: boolean;
  hasError: boolean;
};

function SpotifyStatsModal({
  isOpen,
  onClose,
  songs,
  isLoading,
  hasError,
}: SpotifyStatsModalProps) {
  const stats = useMemo(() => buildWeeklyStats(songs), [songs]);
  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Spotify weekly stats"
            className="flex max-h-[85dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-card shadow-2xl"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <header className="relative shrink-0 px-4 pt-5 pb-3 sm:px-8 sm:pt-8">
              <h2 className="line-clamp-2 pr-8 text-2xl font-bold tracking-tight text-foreground">
                주간 음악 통계
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="absolute top-2 right-2 grid size-10 place-items-center rounded-full bg-card/95 text-foreground transition-colors hover:bg-muted sm:top-3 sm:right-3 sm:size-8"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="min-h-0 overflow-y-auto overscroll-contain px-4 pb-4 sm:px-8 sm:pb-8">
              <div className="grid grid-cols-1 gap-2">
                {isLoading ? (
                  <p className="text-sm text-muted-foreground">
                    불러오는 중...
                  </p>
                ) : hasError ? (
                  <p className="text-sm text-muted-foreground">
                    불러오지 못했습니다.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      <StatTile
                        label="재생 횟수"
                        value={stats.totalCount.toLocaleString()}
                      />
                      <StatTile
                        label="들은 시간"
                        value={formatDuration(stats.totalDurationMs)}
                      />
                      <StatTile
                        label="아티스트 수"
                        value={stats.artistCount.toLocaleString()}
                      />
                    </div>

                    {stats.topArtist ? (
                      <section className="rounded-xl bg-muted/30 p-4">
                        <div className="flex items-center gap-3">
                          {stats.topArtist.imageUrl ? (
                            <img
                              src={stats.topArtist.imageUrl}
                              alt={`${stats.topArtist.name} artist`}
                              className="h-14 w-14 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="grid h-14 w-14 place-items-center rounded-xl bg-muted">
                              <Music2 className="h-5 w-5 text-muted-foreground" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase text-muted-foreground">
                              가장 많이 들은 아티스트
                            </p>
                            <p className="truncate text-lg font-bold text-foreground">
                              {stats.topArtist.name}
                            </p>
                          </div>
                        </div>
                      </section>
                    ) : null}

                    <section>
                      <div className="mb-2 mt-2 flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-foreground">
                          주간 랭킹
                        </h3>
                        <a
                          href="https://spotify.lth.so"
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                        >
                          통계 보기
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {songs.slice(0, 6).map((song, index) => (
                          <TrackRow
                            key={song._id ?? song.track?.id ?? index}
                            song={song}
                            rank={index + 1}
                          />
                        ))}
                      </div>
                    </section>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl bg-muted/30 p-2 sm:p-3">
      <p className="text-[10px] font-semibold uppercase text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-sm font-bold tracking-tight text-foreground sm:text-lg">
        {value}
      </p>
    </div>
  );
}

function TrackRow({ song, rank }: { song: SpotifyTopSong; rank: number }) {
  const imageUrl = song.album?.images?.[2]?.url ?? song.album?.images?.[0]?.url;

  return (
    <div className="flex min-w-0 items-center gap-2 rounded-xl bg-muted/20 p-2 sm:gap-3">
      <span className="w-4 shrink-0 text-center text-xs font-semibold text-muted-foreground sm:w-5">
        {rank}
      </span>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`${song.album?.name ?? song.track?.name ?? "Spotify"} cover`}
          className="size-9 shrink-0 rounded-lg object-cover sm:size-11"
        />
      ) : (
        <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted sm:size-11">
          <Music2 className="h-4 w-4 text-muted-foreground" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">
          {song.track?.name ?? "Unknown track"}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {song.artist?.name ?? song.album?.name ?? "Unknown artist"}
        </p>
      </div>
      <p className="shrink-0 text-xs font-semibold text-muted-foreground">
        {(song.count ?? 0).toLocaleString()}회
      </p>
    </div>
  );
}

function buildWeeklyStats(songs: SpotifyTopSong[]) {
  const totalCount =
    songs[0]?.total_count ??
    songs.reduce((sum, song) => sum + (song.count ?? 0), 0);
  const totalDurationMs =
    songs[0]?.total_duration_ms ??
    songs.reduce((sum, song) => sum + (song.duration_ms ?? 0), 0);
  const artists = new Map<
    string,
    {
      count: number;
      imageUrl?: string;
      name: string;
    }
  >();

  for (const song of songs) {
    const artist = song.artist;
    if (!artist) continue;

    const current = artists.get(artist.id) ?? {
      count: 0,
      imageUrl: artist.images?.[1]?.url ?? artist.images?.[0]?.url,
      name: artist.name,
    };
    current.count += song.count ?? 0;
    artists.set(artist.id, current);
  }

  const topArtist = [...artists.values()].sort((a, b) => b.count - a.count)[0];

  return {
    artistCount: artists.size,
    topArtist,
    totalCount,
    totalDurationMs,
  };
}

function formatDuration(durationMs: number) {
  const minutes = Math.round(durationMs / 60000);
  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;
  return restMinutes ? `${hours}h ${restMinutes}m` : `${hours}h`;
}
