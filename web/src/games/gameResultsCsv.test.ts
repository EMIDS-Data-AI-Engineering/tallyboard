import { describe, expect, it } from "vitest";

// Loaded at call time so a missing module fails the calling test only.
const csvModule = "./gameResultsCsv";
const loadGameResultsCsv = async () => (await import(/* @vite-ignore */ csvModule)).gameResultsCsv;

const LABELS = {
  roundColumnLabel: "Round",
  roundLabel: (round: number) => `Round ${round}`,
  finalTotalLabel: "Final total",
  totalSoFarLabel: "Total so far",
};
const BYTE_ORDER_MARK = "﻿";

const breakdown = (overrides: object = {}) => ({
  players: ["Sofia", "Jane Doe"],
  rounds: [
    { round: 1, points: [3, 5] },
    { round: 2, points: [11, 8] },
  ],
  totals: [14, 13],
  completed: true,
  anyScoreEntered: true,
  ...overrides,
});

const linesOf = (text: string): string[] => text.replace(BYTE_ORDER_MARK, "").split("\r\n");

describe("gameResultsCsv", () => {
  it("AC2 gives the header Round then each player by name in roster order", async () => {
    const gameResultsCsv = await loadGameResultsCsv();

    expect(linesOf(gameResultsCsv(breakdown(), LABELS))[0]).toBe("Round,Sofia,Jane Doe");
  });

  it("AC2 gives one 'Round N' row per round and a Final total row for an ended game", async () => {
    const gameResultsCsv = await loadGameResultsCsv();

    expect(linesOf(gameResultsCsv(breakdown(), LABELS))).toEqual([
      "Round,Sofia,Jane Doe",
      "Round 1,3,5",
      "Round 2,11,8",
      "Final total,14,13",
      "",
    ]);
  });

  it("AC2 ends an in-progress game with Total so far and leaves unscored cells empty", async () => {
    const gameResultsCsv = await loadGameResultsCsv();
    const inProgress = breakdown({ completed: false, rounds: [{ round: 1, points: [3, 5] }, { round: 2, points: [11, null] }], totals: [14, 5] });

    expect(linesOf(gameResultsCsv(inProgress, LABELS))).toEqual([
      "Round,Sofia,Jane Doe",
      "Round 1,3,5",
      "Round 2,11,",
      "Total so far,14,5",
      "",
    ]);
  });

  it("AC2 gives only the header and a zero totals row for a game with no scores", async () => {
    const gameResultsCsv = await loadGameResultsCsv();
    const noScores = breakdown({ completed: false, rounds: [{ round: 1, points: [null, null] }], totals: [0, 0], anyScoreEntered: false });

    expect(linesOf(gameResultsCsv(noScores, LABELS))).toEqual(["Round,Sofia,Jane Doe", "Total so far,0,0", ""]);
  });

  it("AC2 starts with a UTF-8 byte order mark and ends every line with CRLF", async () => {
    const gameResultsCsv = await loadGameResultsCsv();

    const text: string = gameResultsCsv(breakdown(), LABELS);

    expect(text.startsWith(BYTE_ORDER_MARK)).toBe(true);
    expect(text.endsWith("\r\n")).toBe(true);
    expect(text.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
  });

  it("AC2 leaves negative points unchanged", async () => {
    const gameResultsCsv = await loadGameResultsCsv();
    const negative = breakdown({ rounds: [{ round: 1, points: [-4, 5] }], totals: [-4, 5] });

    const lines = linesOf(gameResultsCsv(negative, LABELS));

    expect(lines[1]).toBe("Round 1,-4,5");
    expect(lines[2]).toBe("Final total,-4,5");
  });

  it("AC2 quotes a player name containing a comma and guards one starting with a hyphen", async () => {
    const gameResultsCsv = await loadGameResultsCsv();
    const awkward = breakdown({ players: ["Doe, Jane", "-Sam"] });

    expect(linesOf(gameResultsCsv(awkward, LABELS))[0]).toBe(`Round,"Doe, Jane",'-Sam`);
  });

  it("AC2 uses the labels it is given for the header, rounds and totals", async () => {
    const gameResultsCsv = await loadGameResultsCsv();
    const labels = { roundColumnLabel: "Ronda", roundLabel: (round: number) => `R${round}`, finalTotalLabel: "Suma", totalSoFarLabel: "Hasta ahora" };

    expect(linesOf(gameResultsCsv(breakdown(), labels)).filter(Boolean).map((line) => line.split(",")[0])).toEqual(["Ronda", "R1", "R2", "Suma"]);
  });
});
