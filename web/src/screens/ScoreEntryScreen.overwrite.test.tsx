// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { confirmButton, openGameAt, pointsInput, scoreEntryUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const EXISTING = [
  { player: "Sofia", round: 1, points: 10 },
  { player: "Jane Doe", round: 1, points: 4 },
];

async function enterOverExisting(value: string) {
  const opened = await openGameAt(scoreEntryUrl("Sofia"), { scores: EXISTING });
  fireEvent.change(pointsInput(), { target: { value } });
  fireEvent.click(confirmButton());
  return opened;
}

describe("Score Entry overwrite", () => {
  it("AC3 pre-fills the input with the player's existing score", async () => {
    await openGameAt(scoreEntryUrl("Sofia"), { scores: EXISTING });

    expect(pointsInput().value).toBe("10");
  });

  it("AC3 asks to overwrite first, showing the old value, new value and new total", async () => {
    const { saveAttempts } = await enterOverExisting("-3");

    expect(screen.getByText(/overwrite existing score\?/i)).toBeTruthy();
    expect(screen.getByText(/10/)).toBeTruthy();
    expect(screen.getByText(/-3/)).toBeTruthy();
    expect(saveAttempts).toEqual([]);
  });

  it("AC3 'Yes, overwrite' replaces the score and the total recalculates", async () => {
    const { router, sessionStore } = await enterOverExisting("-3");

    fireEvent.click(screen.getByRole("button", { name: "Yes, overwrite" }));

    const sofiaScores = sessionStore.find("game-1")?.scores.filter((entry) => entry.player === "Sofia");
    expect(sofiaScores).toEqual([{ player: "Sofia", round: 1, points: -3 }]);
    expect(router.state.location.pathname).toBe("/games/game-1");
    expect(screen.getByRole("link", { name: "Enter score for Sofia, total -3" })).toBeTruthy();
  });

  it("AC3 Cancel keeps the previous score", async () => {
    const { sessionStore, saveAttempts } = await enterOverExisting("-3");

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(saveAttempts).toEqual([]);
    expect(sessionStore.find("game-1")?.scores).toEqual(EXISTING);
    expect(screen.queryByText(/overwrite existing score\?/i)).toBeNull();
  });

  it("has no axe violations with the overwrite panel open", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await enterOverExisting("-3");

    expect((await axe(container)).violations).toEqual([]);
  });
});
