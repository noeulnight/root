import {
  getCalendarById,
  getCalendarProgressPercent,
} from "@/entities/calendar";
import { useNow } from "@/shared/lib/useNow";
import { InteractiveCardLink, ProfileCard, profileCardLayout } from "@/shared/ui/profile-card";

type CalendarCardProps = {
  order: number;
};

export function CalendarCard({ order }: CalendarCardProps) {
  const now = useNow(60_000);
  const item = getCalendarById("discharge", now);
  const percent = item
    ? getCalendarProgressPercent(item.startDate, item.endDate, now)
    : 0;

  return (
    <InteractiveCardLink
      mode="internal"
      to="/calendar"
      className={profileCardLayout.compact}
      ariaLabel="Calendar"
      order={order}
    >
      <ProfileCard title="Calendar">
        <p className="truncate text-[13px]/[1.35] font-medium tracking-wide text-muted-foreground">
          {item?.title}
        </p>
        <p className="text-base/[1.4] font-semibold tracking-tight text-foreground sm:text-xl/[1.4]">
          {percent.toFixed(1)}%
        </p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-foreground" style={{ width: `${percent}%` }} />
        </div>
      </ProfileCard>
    </InteractiveCardLink>
  );
}
