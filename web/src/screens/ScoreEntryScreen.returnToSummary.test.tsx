// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TWO_ROUNDS_FULLY_SCORED } from "../../tests/support/roundSummaryScreen";
import { confirmPoints, openGameAt, queryUndoButton, scoreEntryUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const fromSummary = (player: string) => `${scoreEntryUrl(player, 2)}&return=summary`;
const options = { scores: TWO_ROUNDS_FULLY_SCORED };

describe("Score Entry return destination", () => {
  it("AC2 saving with return=summary goes back to the summary with no undo", async () => {
    const { router } = await openGameAt(fromSummary("Sofia"), options);

    confirmPoints(20);

    expect(router.state.location.pathname).toBe("/games/game-1/rounds/2");
    expect(router.state.location.state).toBeFalsy();
  });

  it("AC2 deleting with return=summary goes back to the summary", async () => {
    const { router } = await openGameAt(fromSummary("Sofia"), options);

    fireEvent.click(screen.getByRole("button", { name: /delete round 2 score/i }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, delete" }));

    expect(router.state.location.pathname).toBe("/games/game-1/rounds/2");
  });

  it("AC2 without return=summary, or with another value, saving goes to the Scoreboard with undo", async () => {
    const { router } = await openGameAt(fromSummary("Sofia"), options);
    confirmPoints(20);
    expect(router.state.location.pathname).toBe("/games/game-1/rounds/2");
    cleanup();

    for (const url of [scoreEntryUrl("Sofia", 2), `${scoreEntryUrl("Sofia", 2)}&return=elsewhere`]) {
      const opened = await openGameAt(url, options);
      confirmPoints(20);
      expect(opened.router.state.location.pathname).toBe("/games/game-1");
      expect(queryUndoButton()).toBeTruthy();
      cleanup();
    }
  });
});
