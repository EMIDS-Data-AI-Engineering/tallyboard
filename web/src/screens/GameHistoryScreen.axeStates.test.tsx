// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it } from "vitest";
import { middleCompleted, NO_COMPLETED_GAMES, oldestCompleted, openHistoryList } from "../../tests/support/gameHistoryList";
import { renderAt } from "../../tests/support/routing";

afterEach(cleanup);

async function expectNoViolations(container: HTMLElement) {
  expect((await axe(container)).violations).toEqual([]);
}

describe("GameHistoryScreen accessibility across states", () => {
  it("AC2 the populated state has no axe violations", async () => {
    const { container } = await openHistoryList([oldestCompleted(), middleCompleted()]);
    expect(screen.getByRole("heading", { level: 2, name: "Monday Hearts" })).toBeTruthy();

    await expectNoViolations(container);
  });

  it("AC2 the empty state has no axe violations", async () => {
    const { container } = await openHistoryList([]);
    expect(screen.getByText(NO_COMPLETED_GAMES)).toBeTruthy();

    await expectNoViolations(container);
  });

  it("AC2 the failure state has no axe violations", async () => {
    const failing = { countSavedGames: () => 0, listSavedGames: () => { throw new Error("storage unavailable"); } };
    const { container } = await renderAt("/history", [], { catalog: failing });
    expect(screen.getByRole("alert")).toBeTruthy();

    await expectNoViolations(container);
  });
});
