import { describe, expect, it } from "vitest";
import type { GameSession } from "./GameSession";

// Loaded at call time so a missing module fails the calling test only.
const applyCellEntryModule = "./applyCellEntry";
const NOW = new Date("2026-01-05T09:08:00.000Z");
const SESSION: GameSession = {
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia", "Jane Doe"],
  scores: [{ player: "Sofia", round: 1, points: 12 }],
  completedAt: null,
  round: 1,
};

async function apply(player: string, round: number, text: string) {
  const { applyCellEntry } = await import(/* @vite-ignore */ applyCellEntryModule);
  return applyCellEntry(SESSION, { player, round, text }, NOW);
}
const pointsOf = (session: GameSession, player: string, round: number) =>
  session.scores.find((entry) => entry.player === player && entry.round === round)?.points;

describe("applyCellEntry", () => {
  it("AC2 records a whole number and returns the score change", async () => {
    const result = await apply("Jane Doe", 1, "7");

    expect(result.kind).toBe("saved");
    expect(pointsOf(result.session, "Jane Doe", 1)).toBe(7);
    expect(result.change).toMatchObject({ player: "Jane Doe", round: 1, previous: null, recorded: 7, confirmedAt: NOW.toISOString() });
  });

  it("AC2 records a negative whole number", async () => {
    const result = await apply("Jane Doe", 1, "-3");

    expect(pointsOf(result.session, "Jane Doe", 1)).toBe(-3);
  });

  it("AC3 replaces an existing score in an earlier round", async () => {
    const result = await apply("Sofia", 1, "15");

    expect(result.kind).toBe("saved");
    expect(result.change).toMatchObject({ previous: 12, recorded: 15 });
    expect(result.session.scores).toHaveLength(1);
  });

  it.each(["1.5", "abc", "12a", "9007199254740993", "-", " "])("AC6 refuses %j as invalid and saves nothing", async (text) => {
    const result = await apply("Jane Doe", 1, text);

    expect(result.kind).toBe("invalid");
    expect(result.message).toBeTruthy();
  });

  it("AC6 treats an empty never-scored cell as unchanged", async () => {
    expect((await apply("Jane Doe", 1, "")).kind).toBe("unchanged");
  });

  it("AC2 treats the same value as unchanged", async () => {
    expect((await apply("Sofia", 1, "12")).kind).toBe("unchanged");
  });

  it("D1 clearing a saved score removes it and returns a cleared change", async () => {
    const result = await apply("Sofia", 1, "");

    expect(result.kind).toBe("cleared");
    expect(result.session.scores).toEqual([]);
    expect(result.change).toMatchObject({ player: "Sofia", round: 1, previous: 12, recorded: null });
  });
});
