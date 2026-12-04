// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openGameAt, queryUndoButton, undoButton, type SeedScore, scoreboardUrl } from "../../tests/support/scoreEntryScreen";
import { typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

const ROUND_ONE_FULLY_SCORED: SeedScore[] = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
];


describe("undo notice in an advanced round", () => {
  it("AC2 undoing a first entry in an advanced round leaves session.round unchanged", async () => {
    const { sessionStore } = await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED, round: 2 });
    typeScore("Sofia", 2, "6");

    fireEvent.click(undoButton());

    expect(sessionStore.find("game-1").round).toBe(2);
    expect(sessionStore.find("game-1").scores).toEqual(ROUND_ONE_FULLY_SCORED);
    expect(screen.getByRole("columnheader", { name: /Round 2/ })).toBeTruthy();
  });

  it("AC4 the undo notice closes when Start round adds the next column", async () => {
    await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED });
    typeScore("Sofia", 1, "6");
    expect(undoButton()).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Start round 2" }));

    expect(screen.getByRole("columnheader", { name: /Round 2/ })).toBeTruthy();
    expect(queryUndoButton()).toBeNull();
  });
});
