// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { JANE_LEADS } from "../../tests/support/gameSummaryScreen";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const endGameButton = () => screen.getByRole("button", { name: "End Game" });
const openConfirmation = async () => {
  const view = await openGameAt(scoreboardUrl, { scores: JANE_LEADS });
  fireEvent.click(endGameButton());
  return view;
};

describe("Scoreboard End Game confirmation", () => {
  it("AC4 asks before ending, saying scores can no longer be changed, and writes nothing yet", async () => {
    const { saveAttempts, router } = await openConfirmation();

    expect(screen.getByText("End this game?")).toBeTruthy();
    expect(screen.getByText("Scores can no longer be changed after the game ends.")).toBeTruthy();
    expect(saveAttempts).toEqual([]);
    expect(router.state.location.pathname).toBe(scoreboardUrl);
  });

  it("AC4 puts focus on Cancel so a stray tap does not end the game", async () => {
    await openConfirmation();

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
  });

  it("AC4 Cancel writes nothing, closes the panel and returns focus to End Game", async () => {
    const { saveAttempts, router } = await openConfirmation();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByText("End this game?")).toBeNull();
    expect(document.activeElement).toBe(endGameButton());
    expect(saveAttempts).toEqual([]);
    expect(router.state.location.pathname).toBe(scoreboardUrl);
  });

  it("AC4 only the End game button ends the game and opens the summary", async () => {
    const { saveAttempts, sessionStore, router } = await openConfirmation();

    fireEvent.click(screen.getByRole("button", { name: "End game" }));

    expect(saveAttempts).toHaveLength(1);
    expect(sessionStore.find("game-1").completedAt).toEqual(expect.any(String));
    expect(router.state.location.pathname).toBe("/games/game-1/summary");
  });
});
