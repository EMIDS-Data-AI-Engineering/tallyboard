// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { savedGame } from "../../tests/support/savedGamesFixtures";

afterEach(cleanup);

const game = savedGame({ id: "game-a", name: "Friday Rummy" });

async function violationsIn(container: HTMLElement) {
  const { axe } = await import("jest-axe");
  return (await axe(container)).violations;
}

describe("SavedGamesScreen accessibility", () => {
  it("AC4 has no violations with options closed", async () => {
    const { container } = await openWithAutoSave("/games", { seed: [game] });

    expect(screen.getByRole("button", { name: "Friday Rummy" })).toBeTruthy();
    expect(await violationsIn(container)).toEqual([]);
  });

  it("AC4 has no violations with one entry's options open", async () => {
    const { container } = await openWithAutoSave("/games", { seed: [game] });

    fireEvent.click(screen.getByRole("button", { name: "Friday Rummy" }));

    expect(await violationsIn(container)).toEqual([]);
  });

  it("AC3 has no violations in the empty state", async () => {
    const { container } = await openWithAutoSave("/games");

    expect(screen.getByRole("link", { name: "Create New Game" })).toBeTruthy();
    expect(await violationsIn(container)).toEqual([]);
  });

  it("AC4 has no violations with an unreadable row", async () => {
    const { container } = await openWithAutoSave("/games", { seed: [game], raw: { "tallyboard.game:game-c": "{broken" } });

    expect(screen.getByRole("button", { name: "Friday Rummy" })).toBeTruthy();
    expect(await violationsIn(container)).toEqual([]);
  });
});
