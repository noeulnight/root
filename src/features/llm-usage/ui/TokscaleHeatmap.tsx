import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { format, getDay } from "date-fns";

export type TokscaleHeatmapDay = {
  date: Date;
  key: string;
  tokens: number;
  intensity: number;
};

const PALETTES = {
  Blue: ["#4069b2", "#206feb", "#388bfd", "#79b8ff"],
  Green: ["#287847", "#30a14e", "#40c463", "#9be9a8"],
  Halloween: ["#755325", "#fe9600", "#ffc501", "#ffee4a"],
  Teal: ["#187d7d", "#0d9e9e", "#2dc5c5", "#7ee5e5"],
  Pink: ["#a83a79", "#bf4b8a", "#d961a0", "#f0b5d2"],
  Purple: ["#7950c5", "#8957e5", "#a371f7", "#cdb4ff"],
  Orange: ["#bd570a", "#ff8c00", "#ffb347", "#ffd699"],
  Monochrome: ["#545454", "#757575", "#9e9e9e", "#d0d0d0"],
  YlGnBu: ["#4660a6", "#2c7fb8", "#41b6c4", "#a1dab4"],
} as const;

export type TokscalePalette = keyof typeof PALETTES;

const WEEKDAY_LABELS = [{ row: 2, label: "Mon" }, { row: 4, label: "Wed" }, { row: 6, label: "Fri" }];
const KEY_OFFSETS: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };
const CELL_CLASS = "rounded-[2px] border border-foreground/5 bg-muted/65 dark:bg-[#0d1016]";

export function TokscaleHeatmapPreview({ days }: { days: TokscaleHeatmapDay[] }) {
  const columns = 10;
  const cellSize = 10;
  const gap = 2;
  const step = cellSize + gap;
  const rows = Math.ceil(days.length / columns);

  return (
    <svg
      role="img"
      aria-label="최근 30일 토큰 사용량 히트맵"
      viewBox={`0 0 ${columns * step - gap} ${rows * step - gap}`}
      className="block h-auto w-full max-sm:max-w-44"
    >
      <title>최근 30일 토큰 사용량</title>
      {days.map(({ key, intensity }, index) => {
        const color = PALETTES.Blue[intensity - 1];
        return (
          <rect
            key={key}
            x={(index % columns) * step}
            y={Math.floor(index / columns) * step}
            width={cellSize}
            height={cellSize}
            rx="2"
            fill={color}
            className={color ? undefined : "fill-muted"}
          />
        );
      })}
    </svg>
  );
}

export function TokscaleHeatmap({ days, palette, onPaletteChange }: {
  days: TokscaleHeatmapDay[];
  palette: TokscalePalette;
  onPaletteChange: (palette: TokscalePalette) => void;
}) {
  const scrollArea = useRef<HTMLDivElement>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const first = days[0];
  const last = days[days.length - 1];
  const selected = days.find((day) => day.key === selectedKey) ?? last;
  const leadingDays = getDay(first.date);
  const weeks = Math.ceil((leadingDays + days.length) / 7);
  const cellSize = weeks <= 5 ? "1.25rem" : "0.5rem";
  const columns = `repeat(${weeks}, ${cellSize})`;
  const rows = `repeat(7, ${cellSize})`;
  const colors = PALETTES[palette];
  const monthLabels: { column: number; label: string }[] = [];

  days.forEach((day, index) => {
    if (index !== 0 && day.date.getDate() !== 1) return;
    const column = Math.floor((index + leadingDays) / 7) + 1;
    const marker = { column, label: format(day.date, "MMM") };
    const previous = monthLabels.at(-1);
    if (!previous || column - previous.column >= (weeks <= 5 ? 1 : 3)) {
      monthLabels.push(marker);
    } else if (previous.column === 1) {
      monthLabels[monthLabels.length - 1] = marker;
    }
  });

  useEffect(() => {
    const area = scrollArea.current;
    if (area) area.scrollLeft = area.scrollWidth;
  }, [days.length, first.key]);

  function moveSelection(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const offset = KEY_OFFSETS[event.key];
    if (offset === undefined) return;

    event.preventDefault();
    const next = days[index + offset];
    if (next) scrollArea.current?.querySelector<HTMLButtonElement>(`[data-date="${next.key}"]`)?.focus();
  }

  return (
    <div className="p-4">
      <div className="flex gap-2">
        <div aria-hidden="true" className="w-5 shrink-0 pt-[18px]">
          <div className="grid gap-0.5 text-[10px] leading-none text-muted-foreground" style={{ gridTemplateRows: rows }}>
            {WEEKDAY_LABELS.map(({ row, label }) => (
              <span key={label} className="self-center" style={{ gridRow: row }}>{label}</span>
            ))}
          </div>
        </div>
        <div ref={scrollArea} className="min-w-0 overflow-x-auto overscroll-x-contain px-px pb-1">
          <div aria-hidden="true" className="grid h-[18px] w-max gap-x-0.5 text-[10px] leading-none text-muted-foreground" style={{ gridTemplateColumns: columns }}>
            {monthLabels.map(({ column, label }) => (
              <span
                key={column}
                className="relative whitespace-nowrap after:absolute after:top-3 after:left-0 after:h-1 after:w-px after:bg-foreground/20"
                style={{ gridColumn: column }}
              >
                {label}
              </span>
            ))}
          </div>
          <div
            aria-label="일별 토큰 히트맵"
            role="group"
            className="grid w-max grid-flow-col gap-0.5"
            style={{ gridTemplateColumns: columns, gridTemplateRows: rows }}
          >
            {Array.from({ length: leadingDays }, (_, index) => <span key={index} aria-hidden="true" />)}
            {days.map((day, index) => (
              <button
                key={day.key}
                type="button"
                data-date={day.key}
                aria-label={`${format(day.date, "yyyy년 M월 d일")} ${day.tokens.toLocaleString()} 토큰`}
                aria-pressed={selected.key === day.key}
                tabIndex={selected.key === day.key ? 0 : -1}
                onFocus={() => setSelectedKey(day.key)}
                onClick={() => setSelectedKey(day.key)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setSelectedKey(day.key);
                }}
                onKeyDown={(event) => moveSelection(event, index)}
                className={`cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring aria-pressed:ring-1 aria-pressed:ring-sky-400 ${CELL_CLASS}`}
                style={{ backgroundColor: colors[day.intensity - 1] }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
          <span>Color</span>
          <div aria-hidden="true" className="flex gap-0.5">
            {colors.map((color) => (
              <span key={color} className="size-2.5" style={{ backgroundColor: color }} />
            ))}
          </div>
          <select
            aria-label="Contribution graph color"
            value={palette}
            onChange={(event) => onPaletteChange(event.target.value as TokscalePalette)}
            className="cursor-pointer rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
          >
            {Object.keys(PALETTES).map((name) => <option key={name}>{name}</option>)}
          </select>
        </div>
        <p className="tabular-nums">
          <time dateTime={selected.key} className="mr-2 text-muted-foreground">
            {format(selected.date, "yyyy.MM.dd")}
          </time>
          {selected.tokens.toLocaleString()} 토큰
        </p>
      </div>
    </div>
  );
}
