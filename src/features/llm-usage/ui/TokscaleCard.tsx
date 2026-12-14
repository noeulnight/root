import { useState } from "react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { eachDayOfInterval, format, isValid, parseISO, subYears } from "date-fns";
import { ExternalLink, X } from "lucide-react";
import { motion } from "motion/react";
import { Dialog } from "radix-ui";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { cardHoverTransition, cardItemVariants } from "@/shared/ui/profile-card";
import { QueryContentBoundary } from "@/shared/ui/query-content-boundary";
import { tokscaleDetailsQuery, type TokscaleDetails } from "../api/details";
import { tokscaleUsageQuery } from "../api/usage";
import { TokscaleHeatmap, TokscaleHeatmapPreview, type TokscaleHeatmapDay, type TokscalePalette } from "./TokscaleHeatmap";

type TokscaleCardProps = {
  order: number;
};

const compactTokens = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const TOKSCALE_PROFILE_URL = "https://llm.lth.so/u/limtaehyun";
const CONTRIBUTIONS_PANEL_CLASS = "min-w-0 rounded-b-xl border border-t-0 border-border bg-background";
const PERIODS = [
  { value: "year", label: "Recent year" },
  { value: "week", label: "7일" },
  { value: "month", label: "30일" },
  { value: "all", label: "전체" },
] as const;

type TokscalePeriod = (typeof PERIODS)[number]["value"];

export function TokscaleCard({ order }: TokscaleCardProps) {
  const { data: totalTokens = null, isLoading } = useQuery(tokscaleUsageQuery);
  const { data: details = null } = useQuery(tokscaleDetailsQuery("month"));
  const recentDays = getHeatmapDays(details, "month");
  const totalText = isLoading
    ? "불러오는 중..."
    : totalTokens === null
      ? "상세 보기"
      : compactTokens.format(totalTokens);

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <motion.button
          type="button"
          aria-label="LLM Usage"
          className="col-span-2 block h-full w-full aspect-square rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-4"
          initial="hidden"
          animate="show"
          variants={cardItemVariants}
          custom={order}
          whileHover={{ y: -2, transition: cardHoverTransition }}
        >
          <Card className="h-full transition-shadow duration-200 hover:shadow-md">
            <CardHeader>
              <CardTitle>LLM Usage</CardTitle>
            </CardHeader>
            <CardContent className="mt-auto flex flex-col gap-1.5 sm:gap-2.5">
              <div className="flex min-w-0 items-baseline gap-1.5">
                <span
                  className="truncate text-lg leading-tight font-semibold tracking-tight tabular-nums sm:text-2xl"
                  title={totalTokens === null ? undefined : `누적 토큰 ${totalTokens.toLocaleString()}`}
                >
                  {totalText}
                </span>
                {totalTokens !== null && <span className="shrink-0 text-xs text-muted-foreground">토큰</span>}
              </div>
              {recentDays.length > 0 && <TokscaleHeatmapPreview days={recentDays} />}
            </CardContent>
          </Card>
        </motion.button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-50 flex max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-card shadow-2xl"
        >
          <header className="relative shrink-0 px-6 pt-6 pb-4 sm:px-8 sm:pt-8">
            <Dialog.Title className="pr-8 text-2xl font-bold tracking-tight text-foreground">
              LLM 사용량
            </Dialog.Title>
            <a
              href={TOKSCALE_PROFILE_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              Tokscale 프로필 <ExternalLink className="size-3" aria-hidden="true" />
            </a>
            <Dialog.Close
              aria-label="닫기"
              className="absolute top-3 right-3 cursor-pointer rounded-full p-2 text-foreground hover:bg-muted"
            >
              <X className="size-4" aria-hidden="true" />
            </Dialog.Close>
          </header>

          <div className="min-h-0 overflow-y-auto overscroll-contain px-6 pb-6 sm:px-8 sm:pb-8">
            <TokscaleUsageDetails />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function getHeatmapDays(details: TokscaleDetails | null, period: TokscalePeriod): TokscaleHeatmapDay[] {
  if (!details) return [];

  const isRecentYear = period === "year";
  const range = isRecentYear ? details.chartRange : details.dateRange;
  const endKey = range?.end ?? details.dateRange?.end;
  if (!endKey) return [];

  const end = parseISO(endKey);
  if (!isValid(end)) return [];

  const startKey = range?.start;
  if (!startKey && !isRecentYear) return [];

  const start = startKey ? parseISO(startKey) : subYears(end, 1);
  if (!isValid(start) || start > end) return [];

  const contributions = new Map(details.contributions?.map((day) => [day.date, day]));
  return eachDayOfInterval({ start, end }).map((date) => {
    const key = format(date, "yyyy-MM-dd");
    const day = contributions.get(key);
    return { date, key, tokens: day?.totals.tokens ?? 0, intensity: day?.intensity ?? 0 };
  });
}

function getTopModels(details: TokscaleDetails, period: TokscalePeriod) {
  let models = details.modelUsage ?? [];
  if (period === "all") {
    // Tokscale's aggregate model list covers the chart's yearly range.
    const totals = new Map<string, number>();
    for (const day of details.contributions ?? []) {
      for (const client of day.clients ?? []) {
        for (const [model, { tokens }] of Object.entries(client.models ?? {})) {
          if (model !== "<synthetic>") totals.set(model, (totals.get(model) ?? 0) + tokens);
        }
      }
    }
    models = Array.from(totals, ([model, tokens]) => ({ model, tokens }));
  }
  return [...models].sort((a, b) => b.tokens - a.tokens).slice(0, 3);
}

function TokscaleUsageDetails() {
  const [period, setPeriod] = useState<TokscalePeriod>("year");
  const [palette, setPalette] = useState<TokscalePalette>("Blue");

  return (
    <section className="min-w-0" aria-labelledby="tokscale-contributions">
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-t-xl border border-b-0 border-border bg-background px-4 pt-3">
        <h3 id="tokscale-contributions" className="text-base font-semibold tracking-tight">Contributions</h3>
        <select
          aria-label="사용량 기간"
          className="cursor-pointer rounded-sm bg-background pr-1 text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
          value={period}
          onChange={(event) => setPeriod(event.target.value as TokscalePeriod)}
        >
          {PERIODS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </header>
      <QueryContentBoundary
        resetKeys={[period]}
        loading={(
          <div className={CONTRIBUTIONS_PANEL_CLASS}>
            <p role="status" className="p-4 text-sm text-muted-foreground">불러오는 중...</p>
          </div>
        )}
        renderError={(retry) => (
          <div className={CONTRIBUTIONS_PANEL_CLASS}>
            <div className="flex flex-wrap items-baseline gap-x-2 px-4 py-3 text-sm">
              <p role="status" className="text-muted-foreground">사용량을 불러오지 못했습니다.</p>
              <button type="button" className="cursor-pointer underline" onClick={retry}>다시 시도</button>
            </div>
          </div>
        )}
      >
        <TokscaleUsageReport period={period} palette={palette} onPaletteChange={setPalette} />
      </QueryContentBoundary>
    </section>
  );
}

function TokscaleUsageReport({ period, palette, onPaletteChange }: {
  period: TokscalePeriod;
  palette: TokscalePalette;
  onPaletteChange: (palette: TokscalePalette) => void;
}) {
  const { data: details } = useSuspenseQuery(tokscaleDetailsQuery(period === "year" ? "all" : period));

  const days = getHeatmapDays(details, period);
  const activeDays = days.filter(({ tokens }) => tokens > 0).length;
  const total = period === "year" ? days.reduce((sum, day) => sum + day.tokens, 0) : details.stats.totalTokens;
  const models = getTopModels(details, period);

  return (
    <div className="grid gap-4">
      <div className={CONTRIBUTIONS_PANEL_CLASS}>
        {days.length > 0 ? (
          <>
            <p className="border-b border-border px-4 pt-1 pb-3 text-xs text-muted-foreground">
              {format(days[0].date, "yyyy.MM.dd")} – {format(days[days.length - 1].date, "yyyy.MM.dd")}
            </p>
            <TokscaleHeatmap key={period} days={days} palette={palette} onPaletteChange={onPaletteChange} />
          </>
        ) : (
          <p role="status" className="p-4 text-sm text-muted-foreground">
            이 기간에 표시할 기록이 없습니다.
          </p>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-muted/30 p-3">
          <dt className="text-xs text-muted-foreground">{period === "all" ? "누적 토큰" : "사용 토큰"}</dt>
          <dd className="mt-1 text-base font-semibold tabular-nums sm:text-lg" title={total.toLocaleString()}>
            {compactTokens.format(total)}
          </dd>
        </div>
        <div className="rounded-xl bg-muted/30 p-3">
          <dt className="text-xs text-muted-foreground">활동일</dt>
          <dd className="mt-1 text-base font-semibold tabular-nums sm:text-lg">{activeDays}일</dd>
        </div>
      </dl>

      {models.length > 0 && (
        <section className="rounded-xl bg-muted/30 p-4">
          <h3 className="mb-3 text-sm font-semibold">상위 모델</h3>
          <ol className="grid gap-2 text-sm">
            {models.map(({ model, tokens }) => (
              <li key={model} className="flex items-center justify-between gap-3">
                <span className="min-w-0 truncate" title={model}>{model}</span>
                <span className="shrink-0 tabular-nums text-muted-foreground" title={tokens.toLocaleString()}>
                  {compactTokens.format(tokens)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
