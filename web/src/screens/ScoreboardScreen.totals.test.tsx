// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openGameAt, scoreboardUrl, type SeedScore } from "../../tests/support/scoreEntryScreen";
import { totalCell, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

const totalLink = totalCell;

async function enterScoreFromScoreboard(player: string, value: string) {
  typeScore(player, 1, value);
}

async function openScoreboard(scores: SeedScore[] = []) {
  return openGameAt(scoreboardUrl, { scores });
}

describe("Scoreboard cumulative totals", () => {
  it("AC1 typing a score in the table shows that player's new total, in the same router with no reload", async () => {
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

  it("AC3 with every roster player scored for the round, each row shows that player's correct total in roster order", async () => {
    await openScoreboard([
      { player: "Sofia", round: 1, points: 6 },
      { player: "Sofia", round: 2, points: 4 },
      { player: "Jane Doe", round: 1, points: -2 },
      { player: "Jane Doe", round: 2, points: 9 },
    ]);

    const names = screen.getAllByRole("rowheader").map((header) => header.textContent);
    expect(totalLink("Sofia", 10)).toBeTruthy();
    expect(totalLink("Jane Doe", 7)).toBeTruthy();
    expect(names[0]).toMatch(/Sofia/);
    expect(names[1]).toMatch(/Jane Doe/);
  });

  it("AC3 after scoring every player in the table, every total on the Scoreboard is current", async () => {
    await openScoreboard();

    await enterScoreFromScoreboard("Sofia", "5");
    await enterScoreFromScoreboard("Jane Doe", "-4");

    expect(totalLink("Sofia", 5)).toBeTruthy();
    expect(totalLink("Jane Doe", -4)).toBeTruthy();
  });

  it("AC4 overwriting a score in the table recalculates the total", async () => {
    await openScoreboard([{ player: "Sofia", round: 1, points: 10 }]);

    typeScore("Sofia", 1, "-3");

    expect(totalLink("Sofia", -3)).toBeTruthy();
  });

  it("AC4 clearing a score in the table recalculates the total", async () => {
    await openScoreboard([
      { player: "Sofia", round: 1, points: 10 },
      { player: "Sofia", round: 2, points: 5 },
    ]);

    typeScore("Sofia", 2, "");

    expect(totalLink("Sofia", 10)).toBeTruthy();
  });
});
