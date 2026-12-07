/** Element id of the heading that takes focus when the host dismisses a notice. */
export const STANDINGS_HEADING_ID = "live-standings-heading";

/** Element id of the "+" that starts the next round. */
export const START_ROUND_BUTTON_ID = "start-round-button";

/** Single source of the element id of one score cell. */
export function scoreCellId(player: string, round: number): string {
  return `score-cell-${round}-${encodeURIComponent(player)}`;
}

/** Moves keyboard focus to an element by id, when it exists. */
export function focusById(id: string): void {
  document.getElementById(id)?.focus();
}
