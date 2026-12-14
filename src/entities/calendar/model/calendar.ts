import { format } from "date-fns";
import { fromZonedTime } from "date-fns-tz";

export type CalendarUnit = "day" | "week" | "monthly" | "minute";

export type CalendarItem = {
  id: string;
  startDate: Date;
  endDate: Date;
  unit: CalendarUnit;
  title: string;
  description?: string;
};

const TIME_ZONE = "Asia/Seoul";
const BIRTHDAY = { month: "10", day: "12" };

function getBirthdayInYear(year: number) {
  return fromZonedTime(`${year}-${BIRTHDAY.month}-${BIRTHDAY.day}`, TIME_ZONE);
}

function getBirthdayRange(baseDate: Date) {
  const year = baseDate.getFullYear();
  const thisYearBirthday = getBirthdayInYear(year);

  return baseDate >= thisYearBirthday
    ? { startDate: thisYearBirthday, endDate: getBirthdayInYear(year + 1) }
    : { startDate: getBirthdayInYear(year - 1), endDate: thisYearBirthday };
}

export function getCalendar(baseDate: Date = new Date()): CalendarItem[] {
  return [
    {
      id: "birthday",
      ...getBirthdayRange(baseDate),
      unit: "day",
      title: "다음 생일",
    },
    {
      id: "discharge",
      startDate: fromZonedTime("2025-01-08", TIME_ZONE),
      endDate: fromZonedTime("2027-11-07", TIME_ZONE),
      unit: "day",
      title: "산업기능요원 복무 만료",
    },
    {
      id: "life",
      startDate: fromZonedTime("2005-10-12", TIME_ZONE),
      endDate: fromZonedTime("2105-10-12", TIME_ZONE),
      unit: "week",
      title: "Life Calendar",
    },
  ];
}

export const calendar = getCalendar();

export function getCalendarById(id: string, baseDate: Date = new Date()) {
  return getCalendar(baseDate).find((item) => item.id === id);
}

export function getCalendarProgressRatio(
  startDate: Date,
  endDate: Date,
  baseDate: Date = new Date(),
) {
  const start = startDate.getTime();
  const end = endDate.getTime();
  const current = baseDate.getTime();

  if (end <= start) {
    return current >= end ? 1 : 0;
  }

  if (current <= start) {
    return 0;
  }

  if (current >= end) {
    return 1;
  }

  return (current - start) / (end - start);
}

export function getCalendarProgressPercent(
  startDate: Date,
  endDate: Date,
  baseDate: Date = new Date(),
) {
  return getCalendarProgressRatio(startDate, endDate, baseDate) * 100;
}

export function getCalendarDateRange(item: CalendarItem) {
  const dateFormat = item.unit === "minute" ? "yyyy-MM-dd HH:mm" : "yyyy-MM-dd";
  return `${format(item.startDate, dateFormat)} - ${format(item.endDate, dateFormat)}`;
}
