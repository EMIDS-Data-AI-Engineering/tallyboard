import { describe, expect, it } from "vitest";
import type { GameSession } from "./GameSession";

// Loaded at call time so a missing module fails the calling test only.
const restoreScoreModule = "./restoreScore";
const BEFORE: GameSession = {
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia", "Jane Doe"],
  scores: [
    { player: "Jane Doe", round: 1, points: 4 },
    { player: "Sofia", round: 1, points: 10 },
  ],
  completedAt: null,
  round: 1,
};
const CONFIRMED_AT = "2026-01-05T09:08:00.000Z";
const withScore = (session: GameSession, player: string, round: number, points: number): GameSession => ({
  ...session,
  scores: [...session.scores.filter((entry) => !(entry.player === player && entry.round === round)), { player, round, points }],
});
const pointsOf = (session: GameSession, player: string, round: number) =>
  session.scores.find((entry) => entry.player === player && entry.round === round)?.points;

describe("restoreScore", () => {
  it("AC2 restores the previous points of an overwritten score", async () => {
    const { restoreScore } = await import(/* @vite-ignore */ restoreScoreModule);
    const overwritten = withScore(BEFORE, "Sofia", 1, 25);

    const restored = restoreScore(overwritten, { player: "Sofia", round: 1, previous: 10, recorded: 25, confirmedAt: CONFIRMED_AT });

    expect(pointsOf(restored, "Sofia", 1)).toBe(10);
    expect(restored.scores).toHaveLength(2);
  });

  it("AC2 removes a first entry so the session equals the one before the confirm", async () => {
    const { restoreScore } = await import(/* @vite-ignore */ restoreScoreModule);
    const confirmed = withScore(BEFORE, "Sofia", 2, 7);

    const restored = restoreScore(confirmed, { player: "Sofia", round: 2, previous: null, recorded: 7, confirmedAt: CONFIRMED_AT });

    expect(restored).toEqual(BEFORE);
  });

  it("AC2 keeps session.round when undoing a first entry in an advanced round", async () => {
    const { restoreScore } = await import(/* @vite-ignore */ restoreScoreModule);
    const advanced = { ...BEFORE, round: 2 };
    const confirmed = withScore(advanced, "Sofia", 2, 7);

    const restored = restoreScore(confirmed, { player: "Sofia", round: 2, previous: null, recorded: 7, confirmedAt: CONFIRMED_AT });

    expect(restored.round).toBe(2);
    expect(pointsOf(restored, "Sofia", 2)).toBeUndefined();
  });

  it("AC2 does not change the session it was given", async () => {
    const { restoreScore } = await import(/* @vite-ignore */ restoreScoreModule);
    const overwritten = withScore(BEFORE, "Sofia", 1, 25);
    const snapshot = structuredClone(overwritten);

    restoreScore(overwritten, { player: "Sofia", round: 1, previous: 10, recorded: 25, confirmedAt: CONFIRMED_AT });

    expect(overwritten).toEqual(snapshot);
  });

  it("AC2 refuses when the slot no longer holds the recorded points", async () => {
    const { restoreScore } = await import(/* @vite-ignore */ restoreScoreModule);
    const changedSince = withScore(BEFORE, "Sofia", 1, 99);

    expect(() => restoreScore(changedSince, { player: "Sofia", round: 1, previous: 10, recorded: 25, confirmedAt: CONFIRMED_AT })).toThrow();
  });

  it("AC2 refuses when the slot has since been emptied", async () => {
    const { restoreScore } = await import(/* @vite-ignore */ restoreScoreModule);

    expect(() => restoreScore(BEFORE, { player: "Sofia", round: 2, previous: null, recorded: 7, confirmedAt: CONFIRMED_AT })).toThrow();
  });

  it("AC2 refuses once the game has ended", async () => {
    const { restoreScore } = await import(/* @vite-ignore */ restoreScoreModule);
    const ended = { ...withScore(BEFORE, "Sofia", 1, 25), completedAt: "2026-01-05T10:00:00.000Z" };

    expect(() => restoreScore(ended, { player: "Sofia", round: 1, previous: 10, recorded: 25, confirmedAt: CONFIRMED_AT })).toThrow();
  });
});
