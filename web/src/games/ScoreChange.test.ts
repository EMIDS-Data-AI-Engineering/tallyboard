import { describe, expect, it } from "vitest";

// Loaded at call time so a missing module fails the calling test only.
const scoreChangeModule = "./ScoreChange";
const CONFIRMED_AT = "2026-01-05T09:07:00.000Z";
const FIRST_ENTRY = { player: "Sofia", round: 1, previous: null, recorded: 12, confirmedAt: CONFIRMED_AT };
const afterConfirm = (milliseconds: number) => new Date(new Date(CONFIRMED_AT).getTime() + milliseconds);

describe("remaining undo time", () => {
  it("AC1 remaining undo time is the full window at confirm and zero after it", async () => {
    const { remainingUndoTime, UNDO_WINDOW_MS } = await import(/* @vite-ignore */ scoreChangeModule);

    expect(UNDO_WINDOW_MS).toBe(10_000);
    expect(remainingUndoTime(FIRST_ENTRY, afterConfirm(0))).toBe(UNDO_WINDOW_MS);
    expect(remainingUndoTime(FIRST_ENTRY, afterConfirm(UNDO_WINDOW_MS))).toBe(0);
  });

  it("AC1 remaining undo time counts down as the window is used", async () => {
    const { remainingUndoTime } = await import(/* @vite-ignore */ scoreChangeModule);

    expect(remainingUndoTime(FIRST_ENTRY, afterConfirm(4_000))).toBe(6_000);
  });

  it("AC1 remaining undo time is never negative", async () => {
    const { remainingUndoTime } = await import(/* @vite-ignore */ scoreChangeModule);

    expect(remainingUndoTime(FIRST_ENTRY, afterConfirm(60_000))).toBe(0);
  });

  it("AC1 the window is at least five seconds", async () => {
    const { UNDO_WINDOW_MS } = await import(/* @vite-ignore */ scoreChangeModule);

    expect(UNDO_WINDOW_MS).toBeGreaterThanOrEqual(5_000);
  });
});

describe("score change guard", () => {
  it("AC2 accepts a first entry and an overwrite", async () => {
    const { isScoreChange } = await import(/* @vite-ignore */ scoreChangeModule);

    expect(isScoreChange(FIRST_ENTRY)).toBe(true);
    expect(isScoreChange({ ...FIRST_ENTRY, previous: 5 })).toBe(true);
  });

  it.each([
    ["null", null],
    ["text", "undo"],
    ["a missing player", { ...FIRST_ENTRY, player: undefined }],
    ["a missing previous value", { ...FIRST_ENTRY, previous: undefined }],
    ["text points", { ...FIRST_ENTRY, recorded: "12" }],
    ["a missing round", { ...FIRST_ENTRY, round: undefined }],
    ["a missing time", { ...FIRST_ENTRY, confirmedAt: undefined }],
  ])("AC2 rejects state with %s", async (_label, state) => {
    const { isScoreChange } = await import(/* @vite-ignore */ scoreChangeModule);

    expect(isScoreChange(state)).toBe(false);
  });
});
