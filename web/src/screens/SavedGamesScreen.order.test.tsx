// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { NOON_JAN_5, NOON_JAN_6, NOON_JAN_7, savedGame } from "../../tests/support/savedGamesFixtures";

afterEach(cleanup);

describe("SavedGamesScreen order", () => {
  it("AC2 lists games newest first, with an unreadable game last", async () => {
    const seed = [
      savedGame({ id: "a", name: "Oldest", createdAt: NOON_JAN_5 }),
      savedGame({ id: "b", name: "Middle", createdAt: NOON_JAN_6 }),
      savedGame({ id: "c", name: "Newest", createdAt: NOON_JAN_7 }),
    ];
    await openWithAutoSave("/games", { seed, raw: { "tallyboard.game:broken": "{broken" } });

    const titles = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
    const openers = screen.getAllByRole("button").map((button) => button.textContent);
    expect(titles).toEqual(["Newest", "Middle", "Oldest", "Game broken"]);
    expect(openers).toEqual(["Newest", "Middle", "Oldest"]);
  });
});
