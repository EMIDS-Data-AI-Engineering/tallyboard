import { describe, expect, it } from "vitest";

// Loaded at call time so a missing module fails the calling test only.
const breakdownModule = "./roundByRoundBreakdown";
const loadBreakdown = async () => (await import(/* @vite-ignore */ breakdownModule)).roundByRoundBreakdown;

const ROSTER = ["Sofia", "Jane Doe"];
const session = (overrides: object = {}) => ({
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T12:00:00.000Z",
  roster: ROSTER,
  scores: [
    { player: "Sofia", round: 1, points: 3 },
    { player: "Jane Doe", round: 1, points: 5 },
    { player: "Sofia", round: 2, points: 11 },
  ],
  completedAt: null,
  round: 2,
  ...overrides,
});

describe("roundByRoundBreakdown", () => {
  it("AC1 returns every round 1..stored round per player and each player's cumulative total", async () => {
    const roundByRoundBreakdown = await loadBreakdown();

    const breakdown = roundByRoundBreakdown(session({ scores: [...session().scores, { player: "Jane Doe", round: 2, points: 8 }] }));

    expect(breakdown.players).toEqual(["Sofia", "Jane Doe"]);
    expect(breakdown.rounds).toEqual([
      { round: 1, points: [3, 5] },
      { round: 2, points: [11, 8] },
    ]);
    expect(breakdown.totals).toEqual([14, 13]);
  });

  it("AC3 round rows are chronological and null where a player has no score", async () => {
    const roundByRoundBreakdown = await loadBreakdown();

    const breakdown = roundByRoundBreakdown(session());

    expect(breakdown.rounds.map((row: { round: number }) => row.round)).toEqual([1, 2]);
    expect(breakdown.rounds[1].points).toEqual([11, null]);
  });

  it("AC3 keeps players in roster order whatever their totals", async () => {
    const roundByRoundBreakdown = await loadBreakdown();

    const breakdown = roundByRoundBreakdown(session({ roster: ["Jane Doe", "Sofia"] }));

    expect(breakdown.players).toEqual(["Jane Doe", "Sofia"]);
    expect(breakdown.totals).toEqual([5, 14]);
  });

  it("AC3 limits rounds to 1..stored round and ignores scores beyond it", async () => {
    const roundByRoundBreakdown = await loadBreakdown();

    const breakdown = roundByRoundBreakdown(session({ round: 1 }));

    expect(breakdown.rounds).toHaveLength(1);
    expect(breakdown.totals).toEqual([3, 5]);
  });

  it("AC4 reports a game with a completion time as completed", async () => {
    const roundByRoundBreakdown = await loadBreakdown();

    expect(roundByRoundBreakdown(session({ completedAt: "2026-01-05T13:00:00.000Z" })).completed).toBe(true);
  });

  it("AC4 reports a game without a completion time as not completed", async () => {
    const roundByRoundBreakdown = await loadBreakdown();

    expect(roundByRoundBreakdown(session()).completed).toBe(false);
  });

  it("AC4 reports whether any score was entered", async () => {
    const roundByRoundBreakdown = await loadBreakdown();

    expect(roundByRoundBreakdown(session()).anyScoreEntered).toBe(true);
    expect(roundByRoundBreakdown(session({ scores: [], round: 1 })).anyScoreEntered).toBe(false);
  });

  it("AC4 gives a game with no scores one round of nulls and zero totals", async () => {
    const roundByRoundBreakdown = await loadBreakdown();

    const breakdown = roundByRoundBreakdown(session({ scores: [], round: 1 }));

    expect(breakdown.rounds).toEqual([{ round: 1, points: [null, null] }]);
    expect(breakdown.totals).toEqual([0, 0]);
  });
});
