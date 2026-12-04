// @vitest-environment happy-dom
import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { scoreCell, typeScore } from "../support/scoreTable";
import { closeBrowser, openApp, startWithEmptyBrowser } from "./support/browserSession";
import {
  confirmEndGame,
  createGameWithPlayers,
  expectTotals,
  resumeFromSavedGames,
  scoreRound,
  startNextRound,
  storedGame,
} from "./support/gameJourneySteps";

const GAME_NAME = "Friday Rummy";
const PLAYERS = ["Marco", "Sofia", "Derek"];
const ROUND_ONE = { Marco: 5, Sofia: 9, Derek: 2 };
const ROUND_TWO = { Marco: 7, Sofia: 3, Derek: 6 };
const CORRECTED_MARCO_ROUND_ONE = "8";
const TOTALS_AFTER_CORRECTION_AND_CLEAR = { Marco: 15, Sofia: 9, Derek: 8 };
const TOTALS_AFTER_UNDOING_THE_CLEAR = { Marco: 15, Sofia: 12, Derek: 8 };

const undo = () => fireEvent.click(screen.getByRole("button", { name: /^undo\b/i }));
const cellValues = (round: number) => PLAYERS.map((player) => scoreCell(player, round).value);

beforeEach(startWithEmptyBrowser);

describe("Marco scoring in the table", () => {
  it("scores two rounds, corrects, clears and undoes, then resumes with identical scores and ends the game", async () => {
    const firstVisit = await openApp("/games/new");
    await createGameWithPlayers(GAME_NAME, PLAYERS);
    await scoreRound(1, ROUND_ONE);
    await startNextRound(2);
    await scoreRound(2, ROUND_TWO);

    typeScore("Marco", 1, CORRECTED_MARCO_ROUND_ONE);
    typeScore("Sofia", 2, "");
    await expectTotals(TOTALS_AFTER_CORRECTION_AND_CLEAR);
    undo();
    await expectTotals(TOTALS_AFTER_UNDOING_THE_CLEAR);

    const roundOneBeforeClosing = cellValues(1);
    const roundTwoBeforeClosing = cellValues(2);
    closeBrowser(firstVisit);
    await openApp("/games");
    await resumeFromSavedGames(GAME_NAME);

    expect(cellValues(1)).toEqual(roundOneBeforeClosing);
    expect(cellValues(2)).toEqual(roundTwoBeforeClosing);
    await confirmEndGame();
    expect(storedGame().completedAt).not.toBeNull();
  });
});
