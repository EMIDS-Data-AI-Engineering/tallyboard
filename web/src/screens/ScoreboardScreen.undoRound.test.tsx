// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { typeIntoTarget, openGameAt, scoreCellTarget, undoButton, type SeedScore } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const ROUND_ONE_FULLY_SCORED: SeedScore[] = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
];


describe("undo notice in an advanced round", () => {
  it("AC2 undoing a first entry in an advanced round leaves session.round unchanged", async () => {
    const { sessionStore } = await openGameAt(scoreCellTarget("Sofia"), { scores: ROUND_ONE_FULLY_SCORED, round: 2 });
    typeIntoTarget(6);

    fireEvent.click(undoButton());

    expect(sessionStore.find("game-1").round).toBe(2);
    expect(sessionStore.find("game-1").scores).toEqual(ROUND_ONE_FULLY_SCORED);
    expect(screen.getByRole("columnheader", { name: /Round 2/ })).toBeTruthy();
  });
});
