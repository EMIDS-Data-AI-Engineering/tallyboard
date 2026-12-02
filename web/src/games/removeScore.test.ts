import { describe, expect, it } from "vitest";

const removeScoreModule = "./removeScore";

const SOFIA_ROUND_ONE = { player: "Sofia", round: 1, points: 10 };
const SOFIA_ROUND_TWO = { player: "Sofia", round: 2, points: 5 };
const JANE_ROUND_TWO = { player: "Jane Doe", round: 2, points: 4 };

const sessionWith = (scores: { player: string; round: number; points: number }[], completedAt: string | null = null) => ({
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia", "Jane Doe"],
  scores,
  completedAt,
  round: 1,
});

async function remove(session: ReturnType<typeof sessionWith>, player = "Sofia", round = 2) {
  const { removeScore } = await import(/* @vite-ignore */ removeScoreModule);
  return removeScore(session, { player, round });
}

describe("removeScore", () => {
  it("removes only the given player's score for the given round", async () => {
    const session = sessionWith([SOFIA_ROUND_ONE, SOFIA_ROUND_TWO, JANE_ROUND_TWO]);

    const updated = await remove(session);

    expect(updated.scores).toEqual([SOFIA_ROUND_ONE, JANE_ROUND_TWO]);
  });

  it("returns a new session and leaves the input unchanged", async () => {
    const session = sessionWith([SOFIA_ROUND_ONE, SOFIA_ROUND_TWO]);

    const updated = await remove(session);

    expect(updated).not.toBe(session);
    expect(session.scores).toEqual([SOFIA_ROUND_ONE, SOFIA_ROUND_TWO]);
  });

  it("refuses to remove a score from an ended game", async () => {
    const ended = sessionWith([SOFIA_ROUND_TWO], "2026-01-05T10:00:00.000Z");

    await expect(remove(ended)).rejects.toThrow(/ended/i);
  });

  it("refuses when the player has no score for that round", async () => {
    const session = sessionWith([SOFIA_ROUND_ONE]);
    await remove(session, "Sofia", 1);

    await expect(remove(session, "Sofia", 2)).rejects.toThrow();
  });
});
