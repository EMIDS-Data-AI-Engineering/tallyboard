// @vitest-environment happy-dom
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";
import { scoreCell } from "../../tests/support/scoreTable";

afterEach(cleanup);

const TWO_ROUNDS = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
  { player: "Sofia", round: 2, points: 4 },
];

describe("Scoreboard opened on a cell", () => {
  it("AC5 ?player=&round= focuses that player's cell in the current round", async () => {
    await openGameAt(`${scoreboardUrl}?player=Jane%20Doe&round=2`, { scores: TWO_ROUNDS });

    expect(document.activeElement).toBe(scoreCell("Jane Doe", 2));
  });

  it("AC3 ?player=&round= focuses a cell of an earlier round", async () => {
    await openGameAt(`${scoreboardUrl}?player=Sofia&round=1`, { scores: TWO_ROUNDS });

    expect(document.activeElement).toBe(scoreCell("Sofia", 1));
  });
});
