// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { confirmButton, openGameAt, pointsInput, scoreboardUrl, scoreEntryUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const COMPLETED_AT = "2026-01-05T10:00:00.000Z";
const EARLIER_ROUND_SCORE = [{ player: "Jane Doe", round: 1, points: 2 }];
const noPlayerChosenUrl = scoreEntryUrl("").replace("?player=", "");

const roundHeading = (round: number) => screen.getByRole("heading", { level: 2, name: `Round ${round}` });

describe("Score Entry round banner", () => {
  it("AC4 opening Score Entry for a player shows the current round as a Round N heading", async () => {
    await openGameAt(scoreEntryUrl("Sofia"), { scores: EARLIER_ROUND_SCORE, round: 3 });

    expect(roundHeading(3)).toBeTruthy();
    expect(screen.getByText("Scores you enter are saved to Round 3")).toBeTruthy();
  });

  it("AC4 opening Score Entry with no player chosen also shows the Round N heading", async () => {
    await openGameAt(noPlayerChosenUrl, { scores: EARLIER_ROUND_SCORE, round: 3 });

    expect(roundHeading(3)).toBeTruthy();
    expect(screen.getByText("Scores you enter are saved to Round 3")).toBeTruthy();
  });

  it("AC4 an ended game shows no round banner", async () => {
    await openGameAt(scoreEntryUrl("Sofia"));
    expect(roundHeading(1)).toBeTruthy();
    cleanup();

    await openGameAt(scoreEntryUrl("Sofia"), { completedAt: COMPLETED_AT });

    expect(screen.queryByRole("heading", { name: /^Round \d+$/ })).toBeNull();
  });

  it("AC4 has no jest-axe violations with the round banner", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openGameAt(scoreEntryUrl("Sofia"), { round: 2 });

    expect(roundHeading(2)).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});

describe("Score Entry after advancing the round", () => {
  it("AC3 after Next Round, confirming a score on Score Entry stores it under round 2", async () => {
    const { sessionStore } = await openGameAt(scoreboardUrl, { scores: EARLIER_ROUND_SCORE });
    fireEvent.click(screen.getByRole("button", { name: "Next Round" }));

    fireEvent.click(screen.getByRole("link", { name: /enter score for sofia/i }));
    fireEvent.change(pointsInput(), { target: { value: "9" } });
    fireEvent.click(confirmButton());

    expect(sessionStore.find("game-1")?.scores).toContainEqual({ player: "Sofia", round: 2, points: 9 });
  });
});
