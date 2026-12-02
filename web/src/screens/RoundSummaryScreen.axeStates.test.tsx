// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it } from "vitest";
import {
  ONLY_SOFIA_SCORED_IN_ROUND_TWO,
  openSummary,
  TWO_ROUNDS_FULLY_SCORED,
} from "../../tests/support/roundSummaryScreen";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const ENDED = "2026-01-05T10:00:00.000Z";

async function expectNoViolations(container: HTMLElement) {
  expect((await axe(container)).violations).toEqual([]);
}

describe("Round Summary accessibility across states", () => {
  it("has no violations for an unscored round with its notice and Enter score link", async () => {
    const { container } = await openSummary(2, { scores: ONLY_SOFIA_SCORED_IN_ROUND_TWO });
    expect(screen.getByRole("link", { name: /enter score/i })).toBeTruthy();
    await expectNoViolations(container);
  });

  it("has no violations for a past round", async () => {
    const { container } = await openSummary(1, { scores: TWO_ROUNDS_FULLY_SCORED });
    await expectNoViolations(container);
  });

  it("has no violations for an ended game", async () => {
    const { container } = await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED, completedAt: ENDED });
    await expectNoViolations(container);
  });

  it("has no violations for an invalid round", async () => {
    const { container } = await openSummary(9, { scores: TWO_ROUNDS_FULLY_SCORED });
    await expectNoViolations(container);
  });

  it("has no violations with the failed-confirm alert showing", async () => {
    const { container } = await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED, failSaves: true });
    fireEvent.click(screen.getByRole("button", { name: "Confirm & start Round 3" }));
    expect(screen.getByRole("alert")).toBeTruthy();
    await expectNoViolations(container);
  });

  it("has no violations on the Scoreboard showing View Round Summary", async () => {
    const { container } = await openGameAt(scoreboardUrl, { scores: TWO_ROUNDS_FULLY_SCORED });
    expect(screen.getByRole("link", { name: "View Round Summary" })).toBeTruthy();
    await expectNoViolations(container);
  });
});
