// @vitest-environment happy-dom
import { act, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { openGameAt, queryUndoButton, undoButton, type SeedScore, scoreboardUrl } from "../../tests/support/scoreEntryScreen";
import { typeScore } from "../../tests/support/scoreTable";

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

const ONLY_JANE_SCORED: SeedScore[] = [{ player: "Jane Doe", round: 1, points: 4 }];
const WINDOW_MS = 10_000;
const wallClock = () => new Date();

async function confirmSofiaScore(options: Parameters<typeof openGameAt>[1] = {}) {
  const opened = await openGameAt(scoreboardUrl, { scores: ONLY_JANE_SCORED, clock: wallClock, ...options });
  vi.useFakeTimers();
  typeScore("Sofia", 1, "12");
  return opened;
}

const elapse = (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds));

describe("undo window", () => {
  it("AC1 Undo stays available at 9.9 seconds and closes after the 10-second window", async () => {
    await confirmSofiaScore();

    elapse(WINDOW_MS - 100);
    expect(undoButton()).toBeTruthy();

    elapse(100);
    expect(queryUndoButton()).toBeNull();
  });

  it("AC1 Undo is still available after five seconds", async () => {
    await confirmSofiaScore();

    elapse(5_000);

    expect(undoButton()).toBeTruthy();
  });

  it("AC1 the window does not close while focus is inside the notice and resumes after focus leaves", async () => {
    await confirmSofiaScore();
    elapse(6_000);

    act(() => undoButton().focus());
    expect(document.activeElement).toBe(undoButton());
    elapse(60_000);
    expect(undoButton()).toBeTruthy();

    act(() => undoButton().blur());
    elapse(3_900);
    expect(undoButton()).toBeTruthy();
    elapse(100);
    expect(queryUndoButton()).toBeNull();
  });

  it("AC1 closing the window leaves the score as confirmed", async () => {
    const { sessionStore, saveAttempts } = await confirmSofiaScore();
    expect(undoButton()).toBeTruthy();

    elapse(WINDOW_MS);

    expect(queryUndoButton()).toBeNull();
    expect(sessionStore.find("game-1").scores).toContainEqual({ player: "Sofia", round: 1, points: 12 });
    expect(saveAttempts).toHaveLength(1);
  });
});
