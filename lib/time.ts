const HONG_KONG = "Asia/Hong_Kong";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function nowInHongKong(): Date {
  return new Date();
}

export function activityStartInstant(date: string, startTime: string): Date {
  return new Date(`${date}T${startTime}:00+08:00`);
}

export function hasActivityStarted(
  date: string,
  startTime: string,
  now: Date = nowInHongKong(),
): boolean {
  return now.getTime() >= activityStartInstant(date, startTime).getTime();
}

export function timesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function todayInHongKong(now: Date = nowInHongKong()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: HONG_KONG,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return `${year}-${month}-${day}`;
}

export function addDays(date: string, days: number): string {
  const instant = new Date(`${date}T00:00:00+08:00`);
  instant.setUTCDate(instant.getUTCDate() + days);
  const year = instant.getUTCFullYear();
  const month = pad(instant.getUTCMonth() + 1);
  const day = pad(instant.getUTCDate());
  return `${year}-${month}-${day}`;
}
