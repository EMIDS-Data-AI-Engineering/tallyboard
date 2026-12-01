// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { confirmButton, openGameAt, pointsInput, scoreboardUrl, scoreEntryUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const COMPLETED_AT = "2026-01-05T10:00:00.000Z";

describe("Score Entry screen", () => {
  it("AC1 shows the player's name and the current round taken from existing scores", async () => {
    await openGameAt(scoreEntryUrl("Sofia"), { scores: [{ player: "Jane Doe", round: 3, points: 2 }] });

    expect(screen.getByRole("heading", { level: 1, name: "Score Entry" })).toBeTruthy();
    expect(screen.getByText("Sofia")).toBeTruthy();
    expect(screen.getByText("Round 3")).toBeTruthy();
  });

  it("AC2 confirming -5 stores the score for round 1 and returns to the Scoreboard showing total -5", async () => {
    const { router, sessionStore } = await openGameAt(scoreEntryUrl("Sofia"));

    fireEvent.change(pointsInput(), { target: { value: "-5" } });
    fireEvent.click(confirmButton());

    expect(sessionStore.find("game-1")?.scores).toEqual([{ player: "Sofia", round: 1, points: -5 }]);
    expect(router.state.location.pathname).toBe(scoreboardUrl);
    expect(screen.getByRole("link", { name: "Enter score for Sofia, total -5" })).toBeTruthy();
  });

  it("says the game was not found for an unknown game", async () => {
    await openGameAt("/games/other-game/score?player=Sofia");

    expect(screen.getByText(/game not found/i)).toBeTruthy();
  });

  it("offers the player cards when no player is chosen", async () => {
    await openGameAt(scoreEntryUrl("").replace("?player=", ""));

    expect(screen.getByRole("link", { name: /enter score for sofia/i })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /confirm/i })).toBeNull();
  });

  it("offers the player cards when the player is not on the roster", async () => {
    await openGameAt(scoreEntryUrl("Nobody"));

    expect(screen.getByRole("link", { name: /enter score for jane doe/i })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /confirm/i })).toBeNull();
  });

  it("shows no form for a game that has ended", async () => {
    await openGameAt(scoreEntryUrl("Sofia"), { completedAt: COMPLETED_AT });

    expect(screen.getByText("This game has ended.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /confirm/i })).toBeNull();
  });

  it("has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openGameAt(scoreEntryUrl("Sofia"));

    expect(pointsInput()).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});
