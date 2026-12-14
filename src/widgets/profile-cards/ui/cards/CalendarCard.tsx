import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import {
  getCalendarById,
  getCalendarProgressPercent,
} from "@/entities/calendar";
import { useNow } from "@/shared/lib/useNow";
import { InteractiveCardLink } from "@/shared/ui/profile-card";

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
      className="col-span-2 block h-full w-full aspect-square rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-4"
      ariaLabel="Calendar"
      order={order}
    >
      <Card className="h-full transition-shadow duration-200 hover:shadow-md">
        <CardHeader>
          <CardTitle>Calendar</CardTitle>
        </CardHeader>
        <CardContent className="mt-auto">
          <p className="truncate text-xs font-medium tracking-wide text-muted-foreground">
            {item?.title}
          </p>
          <p className="text-xl font-semibold tracking-tight text-foreground">
            {percent.toFixed(1)}%
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-foreground"
              style={{ width: `${percent}%` }}
            />
          </div>
        </CardContent>
      </Card>
    </InteractiveCardLink>
  );
}
