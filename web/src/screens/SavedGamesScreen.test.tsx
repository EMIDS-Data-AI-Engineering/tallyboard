// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const active = { ...sessionWith([{ player: "Sofia", round: 2, points: 5 }]), id: "game-a", name: "Friday Rummy", round: 2 };
const ended = { ...sessionWith(), id: "game-b", name: "Old Final", completedAt: "2026-01-05T10:00:00.000Z" };

describe("SavedGamesScreen", () => {
  it("rows show name, Active (Round N) or Ended and link to the Scoreboard; no axe violations", async () => {
    const { container } = await openWithAutoSave("/games", { seed: [active, ended] });

    expect(screen.getByRole("heading", { level: 1, name: "Saved Games" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Friday Rummy/ }));
    expect(screen.getByRole("link", { name: "Resume" }).getAttribute("href")).toBe("/games/game-a/resume");
    expect(screen.getByText(/Active \(Round 2\)/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Old Final/ }));
    expect(screen.getAllByRole("link", { name: "Resume" })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Resume" }).getAttribute("href")).toBe("/games/game-b/resume");
    expect(screen.getByText(/Ended/)).toBeTruthy();
    const { axe } = await import("jest-axe");
    expect((await axe(container)).violations).toEqual([]);
  });

  it("an unreadable saved game says it could not be read", async () => {
    await openWithAutoSave("/games", { seed: [active], raw: { "tallyboard.game:game-c": "{broken" } });

    expect(screen.getByText(/could not be read/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Friday Rummy/ })).toBeTruthy();
  });
});
