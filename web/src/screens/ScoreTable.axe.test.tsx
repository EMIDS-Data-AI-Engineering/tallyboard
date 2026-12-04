// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { undoButton } from "../../tests/support/scoreEntryScreen";
import { SOFIA_TEN_JANE_FOUR, cellErrorText, openScoreboard, queryScoreCell, rowOf, scoreCell, startRoundButton, totalOf, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

describe("ScoreTable accessibility", () => {
  it("AC8 has no axe violations on an active game", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openScoreboard(SOFIA_TEN_JANE_FOUR);

    expect(screen.getByRole("table")).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });

  it("AC8 has no axe violations with a cell error shown", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openScoreboard(SOFIA_TEN_JANE_FOUR);
    typeScore("Jane Doe", 1, "x");

    expect(cellErrorText("Jane Doe", 1)).not.toBe("");
    expect((await axe(container)).violations).toEqual([]);
  });

  it("AC8 has no axe violations on an ended game", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openScoreboard(SOFIA_TEN_JANE_FOUR, "2026-01-05T10:00:00.000Z");

    expect(screen.getByRole("table")).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});
