// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  confirmPoints,
  openGameAt,
  pointsInput,
  queryUndoButton,
  roundCell,
  scoreEntryUrl,
  scoreboardUrl,
  type SeedScore,
} from "../../tests/support/scoreEntryScreen";

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

const TWO_ROUNDS_FOR_SOFIA: SeedScore[] = [
  { player: "Sofia", round: 1, points: 5 },
  { player: "Sofia", round: 2, points: 3 },
  { player: "Jane Doe", round: 1, points: 4 },
];
const SECOND_ROUND = 2;
const roundScoresOf = (player: string) => screen.getByRole("region", { name: `${player}'s round scores` });
const totalLink = (player: string, total: number) => screen.queryByRole("link", { name: new RegExp(`^Enter score for ${player}, total ${total}(, leader)?$`) });

describe("Scoreboard round scores", () => {
  it("AC3 after the undo window closes, selecting a player's Round 1 cell opens Score Entry for Round 1 prefilled with that score", async () => {
    const { router } = await openGameAt(scoreEntryUrl("Sofia"), { scores: TWO_ROUNDS_FOR_SOFIA, round: SECOND_ROUND, clock: () => new Date() });
    vi.useFakeTimers();
    confirmPoints(8);
    act(() => vi.advanceTimersByTime(10_000));
    expect(queryUndoButton()).toBeNull();

    fireEvent.click(roundCell("Sofia", 1));

    expect(router.state.location.pathname).toBe("/games/game-1/score");
    expect(router.state.location.search).toBe("?player=Sofia&round=1");
    expect(pointsInput().value).toBe("5");
  });

  it("AC3 player card links to Score Entry still work alongside the round table", async () => {
    const { router } = await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FOR_SOFIA, round: SECOND_ROUND });
    expect(roundCell("Sofia", 1)).toBeTruthy();

    fireEvent.click(screen.getByRole("link", { name: /^Enter score for Sofia, total 8(, leader)?$/ }));

    expect(router.state.location.search).toBe("?player=Sofia");
  });

  it("AC3 the round table sits in a labelled, focusable region and has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FOR_SOFIA, round: SECOND_ROUND });

    const region = roundScoresOf("Sofia");

    expect(region.getAttribute("tabindex")).toBe("0");
    expect(region.className).toContain("overflow-x-auto");
    expect(within(region).getByRole("columnheader", { name: "R1" })).toBeTruthy();
    expect(within(region).getByRole("columnheader", { name: "R2" })).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });

  it("AC3 each round cell of the current game links to its edit and an unscored cell shows a dash", async () => {
    await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FOR_SOFIA, round: SECOND_ROUND });

    expect(roundCell("Sofia", 1).getAttribute("aria-label")).toBe("Edit Sofia's Round 1 score, 5");
    expect(roundCell("Sofia", SECOND_ROUND).getAttribute("aria-label")).toBe("Edit Sofia's Round 2 score, 3");
    expect(within(roundScoresOf("Jane Doe")).getByText("—")).toBeTruthy();
  });

  it("AC3 an ended game shows round values without edit links", async () => {
    await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FOR_SOFIA, round: SECOND_ROUND, completedAt: "2026-01-05T10:00:00.000Z" });

    expect(within(roundScoresOf("Sofia")).getByText("5")).toBeTruthy();
    expect(screen.queryByRole("link", { name: /^Edit .* Round \d+ score/ })).toBeNull();
  });

  it("AC4 after saving a Round 1 edit the Scoreboard shows the corrected Round 1 cell and updated total", async () => {
    const { sessionStore } = await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FOR_SOFIA, round: SECOND_ROUND });
    fireEvent.click(roundCell("Sofia", 1));

    confirmPoints(10);

    expect(roundCell("Sofia", 1).getAttribute("aria-label")).toBe("Edit Sofia's Round 1 score, 10");
    expect(roundCell("Sofia", SECOND_ROUND).getAttribute("aria-label")).toBe("Edit Sofia's Round 2 score, 3");
    expect(totalLink("Sofia", 13)).toBeTruthy();
    expect(sessionStore.find("game-1").round).toBe(SECOND_ROUND);
  });

  it("AC4 the saved edit offers Undo that restores the earlier value in its round", async () => {
    await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FOR_SOFIA, round: SECOND_ROUND });
    fireEvent.click(roundCell("Sofia", 1));
    confirmPoints(10);

    fireEvent.click(screen.getByRole("button", { name: /^undo\b/i }));

    expect(roundCell("Sofia", 1).getAttribute("aria-label")).toBe("Edit Sofia's Round 1 score, 5");
    expect(totalLink("Sofia", 8)).toBeTruthy();
  });
});
