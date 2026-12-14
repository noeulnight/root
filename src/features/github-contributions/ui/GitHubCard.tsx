import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { autoUpdate, computePosition, flip, hide, offset, shift } from "@floating-ui/dom";
import { format, parseISO } from "date-fns";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { useQuery } from "@tanstack/react-query";
import {
  githubContributionsQuery,
  type GitHubContributionDay,
} from "../api/contributions";
import { cn } from "@/shared/lib/utils";
import { cardHoverTransition, cardItemVariants } from "@/shared/ui/profile-card";

type GitHubCardProps = {
  order: number;
};

const CARD_WEEKS = 17;
const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

const LEVEL_CLASSES = [
  "bg-muted",
  "bg-foreground/25",
  "bg-foreground/45",
  "bg-foreground/70",
  "bg-foreground",
];

function groupWeeks(days: GitHubContributionDay[]) {
  const weeks: GitHubContributionDay[][] = [];
  for (let index = 0; index < days.length; index += 7) {
    weeks.push(days.slice(index, index + 7));
  }
  return weeks;
}

type ContributionGridProps = {
  days: GitHubContributionDay[];
  weeks?: number;
  isLoading?: boolean;
  /** Cells show a tooltip with the day's count on hover/tap. */
  interactive?: boolean;
  /** Usernames in display order for the tooltip breakdown. */
  usernames?: string[];
  className?: string;
};

function formatContributionDate(day: GitHubContributionDay) {
  return format(parseISO(day.date), "yyyy년 M월 d일");
}

function getBreakdownRows(day: GitHubContributionDay, usernames: string[]) {
  return usernames.map((username) => ({
    username,
    count: day.breakdown?.[username] ?? 0,
  }));
}

function formatContributionLabel(
  day: GitHubContributionDay,
  usernames: string[],
) {
  const rows = getBreakdownRows(day, usernames)
    .map(({ username, count }) => `@${username} ${count.toLocaleString()}회`)
    .join(", ");
  return `${formatContributionDate(day)} · 총 ${day.count.toLocaleString()}회${rows ? ` (${rows})` : ""}`;
}

type ContributionCell = {
  day: GitHubContributionDay;
  element: HTMLButtonElement;
};

function ContributionTooltip({ cell, usernames }: { cell: ContributionCell; usernames: string[] }) {
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const { day, element } = cell;

  useEffect(() => {
    const tooltip = tooltipRef.current;
    if (!tooltip) return;

    const boundary = element.closest("[data-contribution-body]") ?? undefined;
    const overflow = { boundary, padding: 8 };

    return autoUpdate(element, tooltip, async () => {
      const { x, y, middlewareData } = await computePosition(element, tooltip, {
        strategy: "fixed",
        placement: "top",
        middleware: [
          offset(6),
          flip({ ...overflow, crossAxis: false }),
          shift({ ...overflow, crossAxis: true }),
          hide(),
        ],
      });
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${y}px`;
      tooltip.style.visibility = middlewareData.hide?.referenceHidden ? "hidden" : "visible";
    });
  }, [element]);

  return createPortal(
    <span
      ref={tooltipRef}
      role="tooltip"
      className="pointer-events-none invisible fixed top-0 left-0 z-[60] grid w-max min-w-36 max-w-[calc(100vw-3rem)] gap-1 rounded-md bg-foreground px-2.5 py-2 text-left text-xs text-background shadow-md"
    >
      <span className="font-semibold">{formatContributionDate(day)}</span>
      {getBreakdownRows(day, usernames).map((row) => (
        <span key={row.username} className="flex justify-between gap-4 text-background/75">
          <span className="wrap-anywhere">@{row.username}</span>
          <span className="shrink-0 tabular-nums">{row.count.toLocaleString()}</span>
        </span>
      ))}
      <span className="flex justify-between gap-4 border-t border-background/20 pt-1 font-semibold">
        <span>합계</span>
        <span className="tabular-nums">{day.count.toLocaleString()}</span>
      </span>
    </span>,
    document.body,
  );
}

function ContributionGrid({
  days,
  weeks: weekLimit,
  isLoading = false,
  interactive = false,
  usernames = [],
  className,
}: ContributionGridProps) {
  const [activeCell, setActiveCell] = useState<ContributionCell | null>(null);
  const weeks = useMemo(() => {
    const grouped = groupWeeks(days);
    return weekLimit ? grouped.slice(-weekLimit) : grouped;
  }, [days, weekLimit]);
  const columns = weekLimit ?? (weeks.length || 53);

  return (
    <div
      aria-hidden={interactive ? undefined : true}
      onPointerLeave={interactive ? (event) => {
        if (event.pointerType === "mouse") setActiveCell(null);
      } : undefined}
      onBlur={interactive ? (event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActiveCell(null);
      } : undefined}
      className={cn(
        "grid grid-flow-col grid-rows-7 gap-[2px] sm:gap-[3px]",
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {weeks.length > 0
        ? weeks.flatMap((week) =>
            week.map((day) => {
              const levelClass = LEVEL_CLASSES[day.level] ?? LEVEL_CLASSES[0];

              if (!interactive) {
                return (
                  <span
                    key={day.date}
                    className={cn("aspect-square rounded-[2px]", levelClass)}
                  />
                );
              }

              const label = formatContributionLabel(day, usernames);
              const isActive = activeCell?.day.date === day.date;
              const showTooltip = ({ currentTarget }: { currentTarget: HTMLButtonElement }) => {
                setActiveCell({ day, element: currentTarget });
              };

              return (
                <button
                  key={day.date}
                  type="button"
                  aria-label={label}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") showTooltip(event);
                  }}
                  onFocus={showTooltip}
                  onClick={showTooltip}
                  className={cn(
                    "relative aspect-square rounded-[2px] outline-none focus-visible:ring-1 focus-visible:ring-ring",
                    levelClass,
                    isActive && "ring-1 ring-foreground",
                  )}
                />
              );
            }),
          )
        : Array.from({ length: columns * 7 }, (_, index) => (
            <span
              key={index}
              className={cn(
                "aspect-square rounded-[2px] bg-muted",
                isLoading && "animate-pulse",
              )}
            />
          ))}
      {activeCell && <ContributionTooltip cell={activeCell} usernames={usernames} />}
    </div>
  );
}

function WeekdayContributions({ days }: { days: GitHubContributionDay[] }) {
  const totals = WEEKDAYS.map(() => 0);
  for (const { date, count } of days) {
    const weekday = new Date(date).getUTCDay();
    totals[(weekday + 6) % WEEKDAYS.length] += count;
  }

  const max = Math.max(1, ...totals);

  return (
    <section aria-labelledby="github-weekday-title" className="rounded-xl bg-muted/30 p-4">
      <h3 id="github-weekday-title" className="mb-3 text-sm font-semibold">
        요일별 기여
      </h3>
      <ol className="grid gap-2">
        {WEEKDAYS.map((weekday, index) => (
          <li key={weekday} className="grid grid-cols-[1rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-xs">
            <span className="text-muted-foreground">
              {weekday}<span className="sr-only">요일</span>
            </span>
            <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-foreground/75"
                style={{ width: `${(totals[index] / max) * 100}%` }}
              />
            </div>
            <span className="text-right tabular-nums">{totals[index].toLocaleString()}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function GitHubCard({ order }: GitHubCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data, isLoading, isError } = useQuery(githubContributionsQuery);
  const { total = null, accounts = [], days = [] } = data ?? {};

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsModalOpen(false);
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
        aria-label="Open GitHub contributions"
        aria-haspopup="dialog"
        aria-expanded={isModalOpen}
        className="col-span-2 block w-full h-full aspect-square rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-4"
        initial="hidden"
        animate="show"
        variants={cardItemVariants}
        custom={order}
        whileHover={{ y: -2, transition: cardHoverTransition }}
      >
        <Card className="h-full transition-shadow duration-200 hover:shadow-md">
          <CardHeader>
            <CardTitle>GitHub</CardTitle>
          </CardHeader>
          <CardContent className="mt-auto">
            <ContributionGrid
              days={days}
              weeks={CARD_WEEKS}
              isLoading={isLoading}
            />
            <p className="mt-3 text-xs font-medium tracking-wide text-muted-foreground">
              {total !== null
                ? `${total.toLocaleString()} contributions`
                : "@noeulnight"}
            </p>
          </CardContent>
        </Card>
      </motion.button>

      <AnimatePresence>
        {isModalOpen ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="GitHub contributions"
              className="flex max-h-[85dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-card shadow-2xl"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
            >
              <header className="relative shrink-0 px-6 pt-6 pb-4 sm:px-8 sm:pt-8">
                <h2 className="pr-8 text-2xl font-bold tracking-tight text-foreground">
                  GitHub
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {isError
                    ? "불러오지 못했습니다."
                    : total !== null
                      ? `${total.toLocaleString()} contributions`
                      : "불러오는 중..."}
                </p>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-3 right-3 rounded-full bg-card/95 p-2 text-foreground transition-colors hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </header>

              <div
                data-contribution-body
                className="grid min-h-0 grid-cols-1 gap-4 overflow-y-auto overscroll-contain px-6 pb-6 sm:px-8 sm:pb-8"
              >
                <section className="rounded-xl bg-muted/30 p-4">
                  <div className="overflow-x-auto">
                    <ContributionGrid
                      days={days}
                      isLoading={isLoading}
                      interactive
                      usernames={accounts.map((account) => account.username)}
                      className="min-w-[560px] gap-[3px]"
                    />
                  </div>
                </section>

                {days.length > 0 && <WeekdayContributions days={days} />}

                {accounts.length > 0 ? (
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {accounts.map((account) => (
                      <li key={account.username}>
                        <a
                          href={`https://github.com/${account.username}`}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="flex items-center justify-between gap-3 rounded-xl bg-muted/30 px-4 py-3 transition-colors hover:bg-muted/60"
                        >
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                            @{account.username}
                            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                          </span>
                          <span className="text-xs font-medium tabular-nums text-muted-foreground">
                            {account.total.toLocaleString()}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
