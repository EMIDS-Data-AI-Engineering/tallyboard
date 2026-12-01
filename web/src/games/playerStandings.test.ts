import { describe, expect, it } from "vitest";

const standingsModule = "./playerStandings";

interface Entry {
  player: string;
  round: number;
  points: number;
}

async function standingsFor(roster: string[], scores: Entry[]) {
  const { playerStandings } = await import(/* @vite-ignore */ standingsModule);
  return playerStandings({ roster, scores });
}

describe("playerStandings", () => {
  it("shows a zero total for every player when no scores are entered", async () => {
    const standings = await standingsFor(["Sofia", "Jane Doe"], []);

    expect(standings).toEqual([
      { player: "Sofia", total: 0 },
      { player: "Jane Doe", total: 0 },
    ]);
  });

  it("sums each player's points across rounds, including negatives", async () => {
    const standings = await standingsFor(["Sofia", "Jane Doe"], [
      { player: "Sofia", round: 1, points: 30 },
      { player: "Jane Doe", round: 1, points: 10 },
      { player: "Sofia", round: 2, points: -5 },
    ]);

    expect(standings).toEqual([
      { player: "Sofia", total: 25 },
      { player: "Jane Doe", total: 10 },
    ]);
  });

  it("keeps roster order whatever the order of the entries", async () => {
    const standings = await standingsFor(["Sofia", "Jane Doe"], [{ player: "Jane Doe", round: 1, points: 99 }]);

    expect(standings.map((standing: { player: string }) => standing.player)).toEqual(["Sofia", "Jane Doe"]);
  });

  it("ignores entries for players who are not in the roster", async () => {
    const standings = await standingsFor(["Sofia"], [{ player: "Stranger", round: 1, points: 50 }]);

    expect(standings).toEqual([{ player: "Sofia", total: 0 }]);
  });
});
