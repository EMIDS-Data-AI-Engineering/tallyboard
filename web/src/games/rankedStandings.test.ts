import { describe, expect, it } from "vitest";

// Loaded at call time so a missing module fails the calling test only.
const rankedStandingsModule = "./rankedStandings";
const loadRanking = async () => (await import(/* @vite-ignore */ rankedStandingsModule)).rankedStandings;

const row = (player: string, perRound: (number | null)[]) => ({
  player,
  points: perRound[perRound.length - 1] ?? null,
  perRound,
  total: perRound.reduce<number>((sum, points) => sum + (points ?? 0), 0),
});

const playersAndRanks = (ranked: { rows: { player: string; rank: number }[] }) =>
  ranked.rows.map(({ player, rank }) => [player, rank]);

describe("rankedStandings", () => {
  it("orders players by total, highest first", async () => {
    const ranked = (await loadRanking())([row("Ann", [3]), row("Bo", [9]), row("Cy", [5])]);

    expect(playersAndRanks(ranked)).toEqual([["Bo", 1], ["Cy", 2], ["Ann", 3]]);
  });

  it("gives tied players the same rank, skips the next rank and keeps roster order within the tie", async () => {
    const ranked = (await loadRanking())([row("Ann", [5]), row("Bo", [9]), row("Cy", [5])]);

    expect(playersAndRanks(ranked)).toEqual([["Bo", 1], ["Ann", 2], ["Cy", 2]]);
  });

  it("ranks a tie for first as 1, 1, 3", async () => {
    const ranked = (await loadRanking())([row("Ann", [9]), row("Bo", [9]), row("Cy", [2])]);

    expect(playersAndRanks(ranked)).toEqual([["Ann", 1], ["Bo", 1], ["Cy", 3]]);
  });

  it("ranks negative totals below zero", async () => {
    const ranked = (await loadRanking())([row("Ann", [-4]), row("Bo", [0]), row("Cy", [-10])]);

    expect(playersAndRanks(ranked)).toEqual([["Bo", 1], ["Ann", 2], ["Cy", 3]]);
  });

  it("counts a player with no scores as zero and keeps the row's own figures", async () => {
    const ranked = (await loadRanking())([row("Ann", [null]), row("Bo", [2])]);

    expect(ranked.rows.map(({ player, total }: { player: string; total: number }) => [player, total])).toEqual([["Bo", 2], ["Ann", 0]]);
    expect(ranked.rows[1].perRound).toEqual([null]);
  });

  it("reports that a score was entered when any player has one", async () => {
    const ranked = (await loadRanking())([row("Ann", [null]), row("Bo", [0])]);

    expect(ranked.anyScoreEntered).toBe(true);
  });

  it("reports no score entered when nobody has scored, even though every total is zero", async () => {
    const ranked = (await loadRanking())([row("Ann", [null]), row("Bo", [null])]);

    expect(ranked.anyScoreEntered).toBe(false);
    expect(playersAndRanks(ranked)).toEqual([["Ann", 1], ["Bo", 1]]);
  });

  it("gives no rows for an empty roster", async () => {
    const ranked = (await loadRanking())([]);

    expect(ranked.rows).toEqual([]);
    expect(ranked.anyScoreEntered).toBe(false);
  });
});
