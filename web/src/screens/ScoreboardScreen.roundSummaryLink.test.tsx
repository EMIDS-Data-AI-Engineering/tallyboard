// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ROUND_ONE_FULLY_SCORED, TWO_ROUNDS_FULLY_SCORED } from "../../tests/support/roundSummaryScreen";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const summaryLink = (round: number) => screen.getByRole("columnheader", { name: new RegExp(`Round ${round}`) }).querySelector("a");

describe("Scoreboard Round Summary links in the column headers", () => {
  it("AC5 links the Round 1 header to its Round Summary", async () => {
    await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED });

    expect(summaryLink(1)?.getAttribute("href")).toBe("/games/game-1/rounds/1");
  });

  it("AC5 keeps the links on an ended game", async () => {
    await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FULLY_SCORED, completedAt: "2026-01-05T10:00:00.000Z" });

    expect(summaryLink(2)?.getAttribute("href")).toBe("/games/game-1/rounds/2");
  });

  it("AC5 opens the Round Summary for the current round", async () => {
    const { router } = await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FULLY_SCORED });

    fireEvent.click(summaryLink(2) as HTMLElement);

    expect(router.state.location.pathname).toBe("/games/game-1/rounds/2");
    expect(await screen.findByRole("region", { name: /cumulative standings/i })).toBeTruthy();
  });

  it("AC4 keeps the Start round button beside the last round's link", async () => {
    await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED });

    const header = screen.getByRole("columnheader", { name: /Round 1/ });
    expect(header.querySelector("a")).toBeTruthy();
    expect(header.querySelector("button")?.getAttribute("aria-label")).toBe("Start round 2");
  });
});
