// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { undoButton } from "../../tests/support/scoreEntryScreen";
import { SOFIA_TEN_JANE_FOUR, cellErrorText, openScoreboard, queryScoreCell, rowOf, scoreCell, startRoundButton, totalOf, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

describe("ScoreTable Start round", () => {
  it("AC4 shows no Start round button before the current round has a score", async () => {
    await openScoreboard();

    expect(screen.getByRole("table")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^start round/i })).toBeNull();
  });

  it("AC4 shows a button named Start round 2 in the last column header once Round 1 has a score", async () => {
    await openScoreboard(SOFIA_TEN_JANE_FOUR);

    const button = startRoundButton(2) as HTMLElement;
    const roundHeaders = Array.from(screen.getByRole("table").querySelectorAll("thead th")).filter((header) => !header.textContent?.includes("Total"));
    expect(button.closest("th")).toBe(roundHeaders[roundHeaders.length - 1]);
  });

  it("AC4 activating Start round adds the next round column and focuses its first cell", async () => {
    const { sessionStore } = await openScoreboard(SOFIA_TEN_JANE_FOUR);

    fireEvent.click(startRoundButton(2) as HTMLElement);

    expect(document.activeElement).toBe(scoreCell("Sofia", 2));
    expect(sessionStore.find("game-1").round).toBe(2);
    expect(startRoundButton(3)).toBeNull();
  });
});
