// @vitest-environment happy-dom
import { cleanup, screen, waitFor } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { eightPlayerGame, endedGame, historyUrl, inProgressGame, noScoresGame, openGameHistory, playerColumnNames } from "../../tests/support/gameHistoryScreen";

afterEach(cleanup);

async function expectNoViolations(container: HTMLElement) {
  expect((await axe(container)).violations).toEqual([]);
}

describe("Game History Detail accessibility across states", () => {
  it("AC1 has no violations for a completed game", async () => {
    const { container } = await openGameHistory(endedGame());
    expect(screen.getByRole("heading", { level: 1, name: "Game History" })).toBeTruthy();
    expect(screen.getByRole("table")).toBeTruthy();
    await expectNoViolations(container);
  });

  it("AC4 has no violations for an in-progress game", async () => {
    const { container } = await openGameHistory(inProgressGame());
    expect(screen.getByText(/This game was not completed/)).toBeTruthy();
    await expectNoViolations(container);
  });

  it("AC4 has no violations for a game with no scores", async () => {
    const { container } = await openGameHistory(noScoresGame());
    expect(screen.getByText("No scores were entered.")).toBeTruthy();
    await expectNoViolations(container);
  });

  it("AC3 has no violations for eight players", async () => {
    const { container } = await openGameHistory(eightPlayerGame());
    expect(playerColumnNames()).toHaveLength(8);
    await expectNoViolations(container);
  });

  it("AC1 has no violations for a missing game", async () => {
    const { container } = await openWithAutoSave(historyUrl);
    await waitFor(() => expect(screen.getByText("Game not found.")).toBeTruthy());
    await expectNoViolations(container);
  });
});
