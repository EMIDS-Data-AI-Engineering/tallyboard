// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { scoreCell, totalOf, typeScore } from "../../tests/support/scoreTable";
import { ONLY_SOFIA_SCORED_IN_ROUND_TWO, openSummary, TWO_ROUNDS_FULLY_SCORED } from "../../tests/support/roundSummaryScreen";

afterEach(cleanup);

const COMPLETED_AT = "2026-01-05T10:00:00.000Z";
const editLink = (player: string, round = 2) => screen.getByRole("link", { name: new RegExp(`edit ${player}'s round ${round} score`, "i") });

describe("Round Summary edit actions", () => {
  it("AC2 links each scored entry to that player's cell on the Scoreboard", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    expect(editLink("Sofia").getAttribute("href")).toBe("/games/game-1?player=Sofia&round=2");
    expect(editLink("Jane Doe").getAttribute("href")).toBe("/games/game-1?player=Jane%20Doe&round=2");
  });

  it("AC2 offers Enter score to a player with no score for the round", async () => {
    await openSummary(2, { scores: ONLY_SOFIA_SCORED_IN_ROUND_TWO });

    const link = screen.getByRole("link", { name: /enter.*jane doe/i });
    expect(link.getAttribute("href")).toBe("/games/game-1?player=Jane%20Doe&round=2");
  });

  it("AC2 shows plain values with no edit links once the game has ended", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED, completedAt: COMPLETED_AT });

    expect(screen.queryAllByRole("link", { name: /edit|enter/i })).toEqual([]);
    expect(screen.getByText("This game has ended.")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Round 2 scores" }).closest("section, div")?.textContent).toMatch(/Sofia.*5/);
  });

  it("AC2 opens the Scoreboard with the edited cell focused and saves the correction there", async () => {
    const { router } = await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    fireEvent.click(editLink("Sofia"));

    expect(router.state.location.pathname).toBe("/games/game-1");
    expect(document.activeElement).toBe(scoreCell("Sofia", 2));
    typeScore("Sofia", 2, "20");
    expect(totalOf("Sofia")).toBe("30");
  });
});
