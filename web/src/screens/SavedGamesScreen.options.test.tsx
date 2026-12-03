// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { NOON_JAN_5, NOON_JAN_6, savedGame } from "../../tests/support/savedGamesFixtures";

afterEach(cleanup);

const active = savedGame({ id: "game-a", name: "Friday Rummy", createdAt: NOON_JAN_6, round: 3 });
const ended = savedGame({ id: "game-b", name: "Old Final", createdAt: NOON_JAN_5, completedAt: NOON_JAN_5 });
const nameButton = (name: string) => screen.getByRole("button", { name });
const pressName = (name: string) => fireEvent.click(nameButton(name));

describe("SavedGamesScreen options", () => {
  it("AC4 the name button starts collapsed with no options shown", async () => {
    await openWithAutoSave("/games", { seed: [active] });

    expect(nameButton("Friday Rummy").getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("link", { name: "Resume" })).toBeNull();
  });

  it("AC4 pressing the name shows a group named after the game with Resume and View History", async () => {
    await openWithAutoSave("/games", { seed: [active] });

    pressName("Friday Rummy");

    expect(nameButton("Friday Rummy").getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("group", { name: "Friday Rummy" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Resume" }).getAttribute("href")).toBe("/games/game-a/resume");
    expect(screen.getByRole("link", { name: "View History" }).getAttribute("href")).toBe("/games/game-a/history");
  });

  it("AC4 View History of an ended game goes to its Game History Detail", async () => {
    await openWithAutoSave("/games", { seed: [ended] });

    pressName("Old Final");

    expect(screen.getByRole("link", { name: "View History" }).getAttribute("href")).toBe("/games/game-b/history");
  });

  it("AC4 pressing the name again hides the options", async () => {
    await openWithAutoSave("/games", { seed: [active] });

    pressName("Friday Rummy");
    pressName("Friday Rummy");

    expect(nameButton("Friday Rummy").getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("link", { name: "Resume" })).toBeNull();
  });

  it("AC4 opening a second entry closes the first", async () => {
    await openWithAutoSave("/games", { seed: [active, ended] });

    pressName("Friday Rummy");
    pressName("Old Final");

    expect(nameButton("Friday Rummy").getAttribute("aria-expanded")).toBe("false");
    expect(screen.getAllByRole("link", { name: "Resume" })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Resume" }).getAttribute("href")).toBe("/games/game-b/resume");
  });

  it("AC4 an unreadable row keeps its Scoreboard link and has no options button", async () => {
    await openWithAutoSave("/games", { seed: [active], raw: { "tallyboard.game:game-c": "{broken" } });

    expect(nameButton("Friday Rummy")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Game game-c/ }).getAttribute("href")).toBe("/games/game-c");
    expect(screen.queryByRole("button", { name: /Game game-c/ })).toBeNull();
  });

  it("AC4 following Resume shows the Scoreboard", async () => {
    await openWithAutoSave("/games", { seed: [active] });

    pressName("Friday Rummy");
    fireEvent.click(screen.getByRole("link", { name: "Resume" }));

    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
  });
});
