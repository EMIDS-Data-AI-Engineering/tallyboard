const DEFAULT_NAME_PREFIX = "Game";
const DATE_TIME_FIELD_WIDTH = 2;

function twoDigits(value: number): string {
  return String(value).padStart(DATE_TIME_FIELD_WIDTH, "0");
}

/** The name given to a session the host did not name: "Game YYYY-MM-DD HH:mm" in local time. */
export function defaultGameName(moment: Date): string {
  const date = `${moment.getFullYear()}-${twoDigits(moment.getMonth() + 1)}-${twoDigits(moment.getDate())}`;
  const time = `${twoDigits(moment.getHours())}:${twoDigits(moment.getMinutes())}`;
  return `${DEFAULT_NAME_PREFIX} ${date} ${time}`;
}
