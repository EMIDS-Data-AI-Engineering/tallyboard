const pad = (value: number): string => String(value).padStart(2, "0");

/** The local time of day, as HH:mm. */
export function savedTimeLabel(time: Date): string {
  return `${pad(time.getHours())}:${pad(time.getMinutes())}`;
}

/** The local calendar date of an ISO time, as YYYY-MM-DD; empty when the time is not valid. */
export function createdDateLabel(isoTime: string): string {
  const created = new Date(isoTime);
  if (Number.isNaN(created.getTime())) return "";
  return `${created.getFullYear()}-${pad(created.getMonth() + 1)}-${pad(created.getDate())}`;
}
