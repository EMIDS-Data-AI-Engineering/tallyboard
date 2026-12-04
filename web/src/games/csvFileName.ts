const FALLBACK_NAME = "game";

const slugOf = (gameName: string): string =>
  gameName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** The download file name: `<game-name-slug>-<date>.csv`, with the date part dropped when there is none. */
export function csvFileName(gameName: string, dateLabel: string): string {
  const parts = [slugOf(gameName) || FALLBACK_NAME, slugOf(dateLabel)].filter(Boolean);
  return `${parts.join("-")}.csv`;
}
