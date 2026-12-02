import { describe, expect, it } from "vitest";
import type { GameSession } from "./GameSession";

const roundSummaryModule = "./roundSummary";

function session(scores: GameSession["scores"], round = 2): GameSession {
  return { id: "g", name: "Game", createdAt: "2026-01-05T09:07:00.000Z", roster: ["Sofia", "Jane Doe"], scores, completedAt: null, round };
}

async function summarise(scores: GameSession["scores"], round: number, sessionRound = 2) {
  const { roundSummary } = await import(/* @vite-ignore */ roundSummaryModule);
  return roundSummary(session(scores, sessionRound), round);
}

const SCORES = [
  { player: "Sofia", round: 1, points: 10 },
  { player: "Jane Doe", round: 1, points: 4 },
  { player: "Sofia", round: 2, points: 5 },
];

describe("roundSummary", () => {
  it("AC1 gives each player's points for the round and the total so far", async () => {
    const rows = await summarise(SCORES, 2);

    expect(rows[0]).toMatchObject({ player: "Sofia", points: 5, perRound: [10, 5], total: 15 });
  });

  it("AC1 gives null for a player with no score in the round", async () => {
    const rows = await summarise(SCORES, 2);

    expect(rows[1]).toMatchObject({ player: "Jane Doe", points: null, perRound: [4, null], total: 4 });
  });

  it("AC1 counts the total only through the viewed round", async () => {
    const rows = await summarise(SCORES, 1);

    expect(rows.map((row: { total: number }) => row.total)).toEqual([10, 4]);
    expect(rows[0].perRound).toEqual([10]);
  });

  it("AC1 keeps roster order and ignores scores of players not on the roster", async () => {
    const rows = await summarise([...SCORES, { player: "Stranger", round: 2, points: 99 }], 2);

    expect(rows.map((row: { player: string }) => row.player)).toEqual(["Sofia", "Jane Doe"]);
  });

  it("AC1 gives zero totals when nothing is scored", async () => {
    const rows = await summarise([], 1, 1);

    expect(rows.map((row: { total: number }) => row.total)).toEqual([0, 0]);
  });
});
