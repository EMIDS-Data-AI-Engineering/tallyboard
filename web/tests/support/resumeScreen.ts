import { screen } from "@testing-library/react";
import { SAMPLE_GAME_ID } from "./routing";
import type { SeedScore } from "./scoreEntryScreen";

export const resumeUrl = `/games/${SAMPLE_GAME_ID}/resume`;
export const GAME_KEY = `tallyboard.game:${SAMPLE_GAME_ID}`;

export const ROUND_ONE_COMPLETE: SeedScore[] = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
];
export const ROUND_ONE_ONLY_SOFIA: SeedScore[] = [{ player: "Sofia", round: 1, points: 3 }];
export const THREE_PLAYER_ROSTER = ["Sofia", "Jane Doe", "Marco"];
export const ENDED_AT = "2026-01-05T10:00:00.000Z";

const SESSION_RESTORED = /Session restored\./;

/** The resume notice, found among the live regions by its text; null when it is not shown. */
export function queryResumeNotice(): HTMLElement | null {
  return screen.queryAllByRole("status").find((region) => SESSION_RESTORED.test(region.textContent ?? "")) ?? null;
}

export function resumeNotice(): HTMLElement {
  const notice = queryResumeNotice();
  if (!notice) throw new Error("The resume notice is not shown.");
  return notice;
}

export const dismissButton = () => screen.getByRole("button", { name: "Dismiss" });
export const totalLink = (player: string, total: number) => screen.queryByRole("link", { name: new RegExp(`^Enter score for ${player}, total ${total}\\b`) });
export const entryLinks = () => screen.queryAllByRole("link", { name: /^Enter score for / });
