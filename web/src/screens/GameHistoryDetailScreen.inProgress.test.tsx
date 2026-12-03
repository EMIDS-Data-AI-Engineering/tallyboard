// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { endedGame, inProgressGame, noScoresGame, openGameHistory, playerColumnNames, tableRowTexts } from "../../tests/support/gameHistoryScreen";

afterEach(cleanup);

const NOT_COMPLETED = "This game was not completed. It is still in progress (Round 3).";

describe("Game History Detail: completed or not", () => {
  it("AC4 an in-progress game shows the not-completed status and labels the totals row 'Total so far', never 'Final total'", async () => {
    await openGameHistory(inProgressGame());

    expect(screen.getByText(NOT_COMPLETED)).toBeTruthy();
    expect(tableRowTexts().at(-1)).toEqual(["Total so far", "34", "13"]);
    expect(screen.queryByText(/final total/i)).toBeNull();
    expect(screen.queryByText("Completed")).toBeNull();
  });

  it("AC4 an ended game shows 'Completed' and a 'Final total' row", async () => {
    await openGameHistory(endedGame());

    expect(screen.getByText("Completed")).toBeTruthy();
    expect(tableRowTexts().at(-1)).toEqual(["Final total", "14", "13"]);
    expect(screen.queryByText(/not completed/i)).toBeNull();
    expect(screen.queryByText(/total so far/i)).toBeNull();
  });

  it("AC4 a game with no scores shows the table header and 'No scores were entered.' with no round rows", async () => {
    await openGameHistory(noScoresGame());

    expect(screen.getByText("No scores were entered.")).toBeTruthy();
    expect(playerColumnNames()).toEqual(["Sofia", "Jane Doe"]);
    expect(screen.queryByText(/^Round \d+$/)).toBeNull();
  });

  it("AC4 a game with no scores still says it was not completed", async () => {
    await openGameHistory(noScoresGame());

    expect(screen.getByText(/This game was not completed\. It is still in progress \(Round 1\)\./)).toBeTruthy();
  });
});
