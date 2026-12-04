// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  confirmButton,
  openGameAt,
  pointsInput,
  scoreboardUrl,
  scoreCellTarget,
  type SeedScore,
} from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const totalLink = (player: string, total: number) =>
  screen.queryByRole("link", { name: new RegExp(`^Enter score for ${player}, total ${total}(, leader)?$`) });

async function enterScoreFromScoreboard(player: string, value: string) {
  fireEvent.click(screen.getByRole("link", { name: new RegExp(`Enter score for ${player}`) }));
  fireEvent.change(pointsInput(), { target: { value } });
  fireEvent.click(confirmButton());
}

async function openScoreboard(scores: SeedScore[] = []) {
  return openGameAt(scoreboardUrl, { scores });
}

describe("Scoreboard cumulative totals", () => {
  it("AC1 confirming a score on Score Entry returns to the Scoreboard showing that player's new total, in the same router with no reload", async () => {
    const { router } = await openScoreboard();
    expect(totalLink("Sofia", 0)).toBeTruthy();

    await enterScoreFromScoreboard("Sofia", "8");

    expect(router.state.location.pathname).toBe("/games/game-1");
    expect(totalLink("Sofia", 8)).toBeTruthy();
  });

  it("AC1 a second confirmed score for another player updates only that player's total", async () => {
    await openScoreboard();
    await enterScoreFromScoreboard("Sofia", "8");

    await enterScoreFromScoreboard("Jane Doe", "3");

    expect(totalLink("Sofia", 8)).toBeTruthy();
    expect(totalLink("Jane Doe", 3)).toBeTruthy();
  });

  it("AC2 a player whose rounds are all negative shows a total below zero (-5 and -3 give -8)", async () => {
    await openScoreboard([
      { player: "Sofia", round: 1, points: -5 },
      { player: "Sofia", round: 2, points: -3 },
    ]);

    expect(totalLink("Sofia", -8)).toBeTruthy();
  });

  it("AC2 positive then larger negative rounds cross zero (10 and -15 give -5)", async () => {
    await openScoreboard([
      { player: "Sofia", round: 1, points: 10 },
      { player: "Sofia", round: 2, points: -15 },
    ]);

    expect(totalLink("Sofia", -5)).toBeTruthy();
  });

  it("AC2 mixed rounds that cancel out show 0", async () => {
    await openScoreboard([
      { player: "Sofia", round: 1, points: 7 },
      { player: "Sofia", round: 2, points: -7 },
    ]);

    expect(totalLink("Sofia", 0)).toBeTruthy();
  });

  it("AC3 with every roster player scored for the round, each card shows that player's correct total in roster order", async () => {
    await openScoreboard([
      { player: "Sofia", round: 1, points: 6 },
      { player: "Sofia", round: 2, points: 4 },
      { player: "Jane Doe", round: 1, points: -2 },
      { player: "Jane Doe", round: 2, points: 9 },
    ]);

    const names = screen.getAllByRole("link", { name: /^Enter score for/ }).map((link) => link.getAttribute("aria-label") ?? link.textContent);
    expect(totalLink("Sofia", 10)).toBeTruthy();
    expect(totalLink("Jane Doe", 7)).toBeTruthy();
    expect(names[0]).toMatch(/Sofia/);
    expect(names[1]).toMatch(/Jane Doe/);
  });

  it("AC3 after scoring every player through Score Entry, every total on the Scoreboard is current", async () => {
    await openScoreboard();

    await enterScoreFromScoreboard("Sofia", "5");
    await enterScoreFromScoreboard("Jane Doe", "-4");

    expect(totalLink("Sofia", 5)).toBeTruthy();
    expect(totalLink("Jane Doe", -4)).toBeTruthy();
  });

  it("AC4 overwriting a score through Score Entry recalculates the Scoreboard total", async () => {
    const { router } = await openGameAt(scoreCellTarget("Sofia"), { scores: [{ player: "Sofia", round: 1, points: 10 }] });

    fireEvent.change(pointsInput(), { target: { value: "-3" } });
    fireEvent.click(confirmButton());
    fireEvent.click(screen.getByRole("button", { name: "Yes, overwrite" }));

    expect(router.state.location.pathname).toBe("/games/game-1");
    expect(totalLink("Sofia", -3)).toBeTruthy();
  });

  it("AC4 deleting a score through Score Entry recalculates the Scoreboard total", async () => {
    const { router } = await openGameAt(scoreCellTarget("Sofia"), {
      scores: [
        { player: "Sofia", round: 1, points: 10 },
        { player: "Sofia", round: 2, points: 5 },
      ],
    });

    fireEvent.click(screen.getByRole("button", { name: /delete round 2 score/i }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, delete" }));

    expect(router.state.location.pathname).toBe("/games/game-1");
    expect(totalLink("Sofia", 10)).toBeTruthy();
  });
});
