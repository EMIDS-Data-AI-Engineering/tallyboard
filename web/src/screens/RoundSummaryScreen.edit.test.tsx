// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { confirmButton, confirmPoints, pointsInput } from "../../tests/support/scoreEntryScreen";
import { ONLY_SOFIA_SCORED_IN_ROUND_TWO, openSummary, TWO_ROUNDS_FULLY_SCORED } from "../../tests/support/roundSummaryScreen";

afterEach(cleanup);

const COMPLETED_AT = "2026-01-05T10:00:00.000Z";
const editLink = (player: string, round = 2) => screen.getByRole("link", { name: new RegExp(`edit ${player}'s round ${round} score`, "i") });

describe("Round Summary edit actions", () => {
  it("AC2 links each scored entry to Score Entry for that player and round, returning to the summary", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    expect(editLink("Sofia").getAttribute("href")).toBe("/games/game-1/score?player=Sofia&round=2&return=summary");
    expect(editLink("Jane Doe").getAttribute("href")).toBe("/games/game-1/score?player=Jane%20Doe&round=2&return=summary");
  });

  it("AC2 offers Enter score to a player with no score for the round", async () => {
    await openSummary(2, { scores: ONLY_SOFIA_SCORED_IN_ROUND_TWO });

    const link = screen.getByRole("link", { name: /enter.*jane doe/i });
    expect(link.getAttribute("href")).toContain("return=summary");
  });

  it("AC2 shows plain values with no edit links once the game has ended", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED, completedAt: COMPLETED_AT });

    expect(screen.queryAllByRole("link", { name: /edit|enter/i })).toEqual([]);
    expect(screen.getByText("This game has ended.")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Round 2 scores" }).closest("section, div")?.textContent).toMatch(/Sofia.*5/);
  });

  it("AC2 returns to the summary showing the corrected cumulative total", async () => {
    const { router } = await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    fireEvent.click(editLink("Sofia"));
    confirmPoints(20);

    const region = await screen.findByRole("region", { name: /cumulative standings/i });
    expect(router.state.location.pathname).toBe("/games/game-1/rounds/2");
    expect(within(region).getByRole("row", { name: /Sofia/ }).textContent).toMatch(/Sofia.*10.*20.*30/);
  });

  it("AC2 keeps the overwrite confirmation when editing an existing score", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    fireEvent.click(editLink("Sofia"));
    fireEvent.change(pointsInput(), { target: { value: "20" } });
    fireEvent.click(confirmButton());

    expect(screen.getByRole("button", { name: "Yes, overwrite" })).toBeTruthy();
  });

  it("AC2 returns to the summary without an undo notice", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    fireEvent.click(editLink("Sofia"));
    confirmPoints(20);

    await screen.findByRole("region", { name: /cumulative standings/i });
    expect(screen.queryByRole("button", { name: /^undo\b/i })).toBeNull();
  });
});
