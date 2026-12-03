// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";

afterEach(cleanup);

describe("SavedGamesScreen empty state", () => {
  it("AC3 shows the empty message and a Create New Game link to the create route", async () => {
    await openWithAutoSave("/games");

    expect(screen.getByText("No saved games yet.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Create New Game" }).getAttribute("href")).toBe("/games/new");
  });

  it("AC3 following Create New Game opens the Create Game screen", async () => {
    await openWithAutoSave("/games");

    fireEvent.click(screen.getByRole("link", { name: "Create New Game" }));

    expect(screen.getByRole("heading", { level: 1, name: "Create New Game" })).toBeTruthy();
  });

  it("AC3 offers no Create New Game shortcut while games are listed", async () => {
    const { savedGame } = await import("../../tests/support/savedGamesFixtures");
    await openWithAutoSave("/games", { seed: [savedGame({ id: "a", name: "Friday Rummy" })] });

    expect(screen.getByRole("button", { name: "Friday Rummy" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Create New Game" })).toBeNull();
  });
});
