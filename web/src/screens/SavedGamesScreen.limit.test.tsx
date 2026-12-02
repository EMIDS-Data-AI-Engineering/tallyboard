// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderAt } from "../../tests/support/routing";
import { gamesNumbered } from "../../tests/support/savedGameLimit";

afterEach(cleanup);

const SEVEN_GAMES = 7;
const gameNames = () => screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);

describe("SavedGamesScreen limit", () => {
  it("shows at most five saved games when more are stored", async () => {
    await renderAt("/games", gamesNumbered(SEVEN_GAMES));

    expect(gameNames()).toHaveLength(5);
  });

  it("shows the newest five", async () => {
    await renderAt("/games", gamesNumbered(SEVEN_GAMES));

    expect(gameNames()).toEqual(["Game 7", "Game 6", "Game 5", "Game 4", "Game 3"]);
  });

  it("states the five-game limit in the header intro", async () => {
    await renderAt("/games", gamesNumbered(2));

    expect(screen.getByText(/Up to 5 sessions/)).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderAt("/games", gamesNumbered(SEVEN_GAMES));

    expect(screen.getByText(/Up to 5 sessions/)).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});
