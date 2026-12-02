import { describe, expect, it } from "vitest";
import type { GameSession, ScoreEntry } from "./GameSession";

// Loaded at call time so a missing module fails the calling test only.
const leadingPlayersModule = "./leadingPlayers";
const loadLeadingPlayers = async () => (await import(/* @vite-ignore */ leadingPlayersModule)).leadingPlayers;

const ROSTER = ["Ann", "Bo", "Cy"];

function sessionWith(scores: ScoreEntry[], round = 1): GameSession {
  return {
    id: "game-1",
    name: "Friday Rummy",
    createdAt: "2026-01-05T09:07:00.000Z",
    roster: ROSTER,
    scores,
    completedAt: null,
    round,
  };
}

describe("leadingPlayers", () => {
  it("returns the single player with the highest cumulative total", async () => {
    const leaders = (await loadLeadingPlayers())(
      sessionWith([
        { player: "Ann", round: 1, points: 3 },
        { player: "Bo", round: 1, points: 2 },
        { player: "Bo", round: 2, points: 4 },
        { player: "Cy", round: 1, points: 5 },
      ], 2),
    );

    expect(leaders).toEqual(["Bo"]);
  });

  it("returns the highest total when every total is negative", async () => {
    const leaders = (await loadLeadingPlayers())(
      sessionWith([
        { player: "Ann", round: 1, points: -9 },
        { player: "Bo", round: 1, points: -2 },
        { player: "Cy", round: 1, points: -5 },
      ]),
    );

    expect(leaders).toEqual(["Bo"]);
  });

  it("returns every player tied for first and no one else", async () => {
    const leaders = (await loadLeadingPlayers())(
      sessionWith([
        { player: "Ann", round: 1, points: 7 },
        { player: "Bo", round: 1, points: 2 },
        { player: "Cy", round: 1, points: 7 },
      ]),
    );

    expect(leaders).toEqual(["Ann", "Cy"]);
  });

  it("returns everyone when all are level at 0 after one score of 0", async () => {
    const leaders = (await loadLeadingPlayers())(sessionWith([{ player: "Bo", round: 1, points: 0 }]));

    expect(leaders).toEqual(ROSTER);
  });

  it("returns no one when no score has been entered", async () => {
    const leaders = (await loadLeadingPlayers())(sessionWith([]));

    expect(leaders).toEqual([]);
  });

  it("returns no one for an empty roster", async () => {
    const leadingPlayers = await loadLeadingPlayers();

    expect(leadingPlayers({ ...sessionWith([]), roster: [] })).toEqual([]);
  });
});
