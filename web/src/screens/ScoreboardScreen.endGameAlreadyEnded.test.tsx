// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ENDED_AT, JANE_LEADS } from "../../tests/support/gameSummaryScreen";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const confirmEndGame = () => {
  fireEvent.click(screen.getByRole("button", { name: "End Game" }));
  fireEvent.click(screen.getByRole("button", { name: "End game" }));
};

describe("Scoreboard End Game on a game that already ended", () => {
  it("AC4 goes to the summary with no alert when the stored copy has already ended", async () => {
    const { router, sessionStore, saveAttempts } = await openGameAt(scoreboardUrl, { scores: JANE_LEADS });
    sessionStore.save({ ...sessionStore.find("game-1"), completedAt: ENDED_AT });
    saveAttempts.length = 0;

    confirmEndGame();

    expect(screen.queryByRole("alert")).toBeNull();
    expect(saveAttempts).toEqual([]);
    expect(router.state.location.pathname).toBe("/games/game-1/summary");
  });

  it("AC4 still alerts and stays on the Scoreboard when the game really cannot be saved", async () => {
    const { router } = await openGameAt(scoreboardUrl, { scores: JANE_LEADS, failSaves: true });

    confirmEndGame();

    expect(screen.getByRole("alert").textContent).toMatch(/could not be ended/i);
    expect(router.state.location.pathname).toBe(scoreboardUrl);
  });
});
