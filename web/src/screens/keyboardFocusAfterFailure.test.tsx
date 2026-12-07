// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { JANE_LEADS } from "../../tests/support/gameSummaryScreen";
import { scoreCell } from "../../tests/support/scoreTable";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const SOFIA_TWO_ROUNDS = [
  { player: "Sofia", round: 1, points: 10 },
  { player: "Sofia", round: 2, points: 5 },
];

describe("Keyboard focus after a failed action", () => {
  it("AC1 a failed End Game puts focus on the End Game button, with the failure still announced", async () => {
    await openGameAt(scoreboardUrl, { scores: JANE_LEADS, failSaves: true });
    fireEvent.click(screen.getByRole("button", { name: "End Game" }));

    fireEvent.click(screen.getByRole("button", { name: "End game" }));

    expect(screen.getAllByRole("alert").some((alert) => /could not be ended/.test(alert.textContent ?? ""))).toBe(true);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "End Game" }));
  });

  it("AC1 a failed cell save announces the failure and keeps focus and the typed value in the cell", async () => {
    await openGameAt(scoreboardUrl, { scores: SOFIA_TWO_ROUNDS, failSaves: true });
    const cell = scoreCell("Sofia", 2);
    cell.focus();
    fireEvent.change(cell, { target: { value: "9" } });

    fireEvent.keyDown(cell, { key: "Enter" });

    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    expect(document.activeElement).toBe(cell);
    expect(cell.value).toBe("9");
  });
});
