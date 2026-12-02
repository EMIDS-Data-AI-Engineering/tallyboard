// @vitest-environment happy-dom
import { cleanup, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { NOON_JAN_5, savedGame } from "../../tests/support/savedGamesFixtures";

afterEach(cleanup);

const entryOf = (name: string) => screen.getByRole("heading", { level: 2, name }).closest("article") as HTMLElement;

describe("SavedGamesScreen entry fields", () => {
  it("AC1 each entry shows name, creation date, player count, round count and state", async () => {
    const ended = savedGame({ id: "game-b", name: "Old Final", completedAt: NOON_JAN_5 });
    await openWithAutoSave("/games", { seed: [savedGame({ id: "game-a", name: "Friday Rummy" }), ended] });

    const entry = within(entryOf("Friday Rummy"));
    expect(entry.getByText("2026-01-05")).toBeTruthy();
    expect(entry.getByText(/2 players/)).toBeTruthy();
    expect(entry.getByText(/2 rounds/)).toBeTruthy();
    expect(entry.getByText(/Active/)).toBeTruthy();
    expect(within(entryOf("Old Final")).getByText(/Ended/)).toBeTruthy();
  });

  it("AC1 a game with no scores shows 0 rounds", async () => {
    await openWithAutoSave("/games", { seed: [savedGame({ id: "game-a", name: "Fresh", scores: [] })] });

    expect(within(entryOf("Fresh")).getByText(/0 rounds/)).toBeTruthy();
  });
});
