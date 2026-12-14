import {
  getCalendar,
  getCalendarProgressPercent,
  getCalendarProgressRatio,
  getCalendarDateRange,
} from "@/entities/calendar";
import { useNow } from "@/shared/lib/useNow";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";

export function CalendarPage() {
  const navigate = useNavigate();
  const now = useNow();
  const calendar = getCalendar(now);

  return (
    <div className="grid gap-2 sm:grid-cols-12">
      {calendar.map((cal) => {
        const progressPercent = getCalendarProgressPercent(
          cal.startDate,
          cal.endDate,
          now,
        );
        const progressWidth = (getCalendarProgressRatio(
          cal.startDate,
          cal.endDate,
          now,
        ) * 100).toFixed(2);

        return (
          <Card
            key={cal.id}
            role="link"
            tabIndex={0}
            onClick={() => navigate(`/calendar/${cal.id}`)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                navigate(`/calendar/${cal.id}`);
              }
            }}
            className="cursor-pointer sm:col-span-12"
          >
            <CardHeader>
              <CardTitle>{cal.title}</CardTitle>
              <CardDescription>
                {cal.description} ({getCalendarDateRange(cal)})
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-muted-foreground">
                    진행률
                  </span>
                  <span className="font-semibold text-foreground">
                    {progressPercent.toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-foreground transition-all"
                    style={{ width: `${progressWidth}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
