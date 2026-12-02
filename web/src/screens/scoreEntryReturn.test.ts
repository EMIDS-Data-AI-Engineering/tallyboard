import { describe, expect, it } from "vitest";
import type { ScoreChange } from "../games/ScoreChange";

const returnModule = "./scoreEntryReturn";
const CHANGE: ScoreChange = { player: "Sofia", round: 2, previous: null, recorded: 5, confirmedAt: "2026-01-05T09:07:00.000Z" };

async function target(returnParam: string | null, change?: ScoreChange) {
  const { scoreEntryReturn } = await import(/* @vite-ignore */ returnModule);
  return scoreEntryReturn(returnParam, "game-1", 2, change) as { to: string; state?: ScoreChange };
}

describe("scoreEntryReturn", () => {
  it("AC2 returns to the round summary with no undo state for return=summary", async () => {
    expect(await target("summary", CHANGE)).toEqual({ to: "/games/game-1/rounds/2", state: undefined });
  });

  it("AC2 returns to the Scoreboard with the change otherwise", async () => {
    expect(await target(null, CHANGE)).toEqual({ to: "/games/game-1", state: CHANGE });
  });

  it.each(["Summary", "summary ", "scoreboard", ""])("AC2 treats near-miss %j as the Scoreboard", async (value) => {
    expect((await target(value, CHANGE)).to).toBe("/games/game-1");
  });
});
