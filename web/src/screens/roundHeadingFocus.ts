/** Router state sent with a navigation to the Scoreboard that asks the Round card heading to take focus. */
export const FOCUS_ROUND_HEADING_STATE = { focusRoundHeading: true } as const;

export function asksForRoundHeadingFocus(state: unknown): boolean {
  return typeof state === "object" && state !== null && (state as Record<string, unknown>).focusRoundHeading === true;
}
