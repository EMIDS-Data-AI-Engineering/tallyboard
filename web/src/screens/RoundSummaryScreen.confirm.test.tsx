// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ONLY_SOFIA_SCORED_IN_ROUND_TWO, openSummary, TWO_ROUNDS_FULLY_SCORED } from "../../tests/support/roundSummaryScreen";

afterEach(cleanup);

const CONFIRM_NAME = "Confirm & start Round 3";
const confirm = () => screen.queryByRole("button", { name: CONFIRM_NAME });

describe("Round Summary confirmation", () => {
  it("AC3 advances to the next round and lands on the Scoreboard", async () => {
    const { router, saveAttempts } = await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    fireEvent.click(confirm()!);

    expect(router.state.location.pathname).toBe("/games/game-1");
    expect(saveAttempts).toHaveLength(1);
    expect((saveAttempts[0] as { round: number }).round).toBe(3);
    expect(await screen.findByRole("heading", { level: 2, name: "Round 3" })).toBeTruthy();
  });

  it("AC3 offers no confirmation while a player is unscored and says why", async () => {
    await openSummary(2, { scores: ONLY_SOFIA_SCORED_IN_ROUND_TWO });

    expect(confirm()).toBeNull();
    expect(screen.getByText(/every player|not scored|unscored/i, { selector: "p" })).toBeTruthy();
  });

  it("AC3 offers no confirmation for a past round and says why", async () => {
    await openSummary(1, { scores: TWO_ROUNDS_FULLY_SCORED });

    expect(screen.queryByRole("button", { name: /confirm/i })).toBeNull();
    expect(screen.getByText(/past round|already|earlier/i)).toBeTruthy();
  });

  it("AC3 offers no confirmation once the game has ended", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED, completedAt: "2026-01-05T10:00:00.000Z" });

    expect(screen.getByRole("region", { name: /cumulative standings/i })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /confirm/i })).toBeNull();
  });

  it("AC3 shows an alert and leaves the round unchanged when the save fails", async () => {
    const { router, sessionStore } = await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED, failSaves: true });

    fireEvent.click(confirm()!);

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(router.state.location.pathname).toBe("/games/game-1/rounds/2");
    expect(sessionStore.find("game-1").round).toBe(2);
  });
});
