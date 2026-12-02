// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it } from "vitest";
import { JANE_LEADS } from "../../tests/support/gameSummaryScreen";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

async function expectNoViolations(container: HTMLElement) {
  expect((await axe(container)).violations).toEqual([]);
}

describe("Scoreboard reset accessibility", () => {
  it("AC4 has no violations with the reset confirmation open", async () => {
    const { container } = await openGameAt(scoreboardUrl, { scores: JANE_LEADS });

    fireEvent.click(screen.getByRole("button", { name: "Reset scores" }));

    expect(screen.getByRole("alert", { name: "Reset all scores?" })).toBeTruthy();
    await expectNoViolations(container);
  });

  it("AC4 has no violations after a failed reset", async () => {
    const { container } = await openGameAt(scoreboardUrl, { scores: JANE_LEADS, failSaves: true });

    fireEvent.click(screen.getByRole("button", { name: "Reset scores" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, reset scores" }));

    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    await expectNoViolations(container);
  });
});
