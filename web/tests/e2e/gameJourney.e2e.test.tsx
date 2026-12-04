// @vitest-environment happy-dom
import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { finalStandingsRegion } from "../support/gameSummaryScreen";
import { closeBrowser, openApp, startWithEmptyBrowser } from "./support/browserSession";
import {
  cancelEndGame,
  confirmEndGame,
  createGameWithPlayers,
  endGameConfirmation,
  expectSavedStatus,
  expectTotals,
  finalStandingRows,
  resumeFromSavedGames,
  scoreRound,
  startNextRound,
  storedGame,
  storedGameKeys,
} from "./support/gameJourneySteps";

const GAME_NAME = "Friday Rummy";
const PLAYERS = ["Marco", "Sofia", "Derek"];
const ROUND_ONE = { Marco: 5, Sofia: 9, Derek: 2 };
const ROUND_TWO = { Marco: 7, Sofia: 3, Derek: 6 };
const ROUND_THREE = { Marco: 4, Sofia: 8, Derek: 10 };
const TOTALS_AFTER_ROUND_TWO = { Marco: 12, Sofia: 12, Derek: 8 };
const FINAL_TOTALS = { Marco: 16, Sofia: 20, Derek: 18 };
const SCORES_ENTERED = 9;

async function playRounds(...rounds: Record<string, number>[]) {
  for (const [index, round] of rounds.entries()) {
    if (index > 0) await startNextRound(index + 1);
    await scoreRound(index + 1, round);
  }
}

beforeEach(startWithEmptyBrowser);

describe("Marco's game from creation to final standings", () => {
  it("a new game scored over three rounds, closed and resumed from Saved Games, ends with its final standings on the Game Summary", async () => {
    const firstVisit = await openApp("/games/new");
    await createGameWithPlayers(GAME_NAME, PLAYERS);
    await playRounds(ROUND_ONE, ROUND_TWO, ROUND_THREE);
    await expectTotals(FINAL_TOTALS);

    await expectSavedStatus();
    expect(storedGameKeys()).toHaveLength(1);
    expect(storedGame().scores).toHaveLength(SCORES_ENTERED);

    closeBrowser(firstVisit);
    await openApp("/games");
    await resumeFromSavedGames(GAME_NAME);
    await expectTotals(FINAL_TOTALS);

    await confirmEndGame();
    const rows = finalStandingRows(finalStandingsRegion());
    expect(rows).toHaveLength(PLAYERS.length);
    expect(rows[0]).toContain("Sofia");
    expect(rows[0]).toContain("20");
    expect(storedGame().completedAt).not.toBeNull();
  });

  it("cancelling End Game keeps the game open for further scoring", async () => {
    await openApp("/games/new");
    await createGameWithPlayers(GAME_NAME, PLAYERS);
    await playRounds(ROUND_ONE, ROUND_TWO);
    await expectTotals(TOTALS_AFTER_ROUND_TWO);

    cancelEndGame();
    expect(endGameConfirmation()).toBeNull();
    expect(storedGame().completedAt).toBeNull();

    await startNextRound(3);
    await scoreRound(3, ROUND_THREE);
    await expectTotals(FINAL_TOTALS);
    expect(screen.getByRole("button", { name: "End Game" })).toBeTruthy();
  });
});
