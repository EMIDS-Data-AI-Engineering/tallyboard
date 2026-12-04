// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { undoButton } from "../../tests/support/scoreEntryScreen";
import { SOFIA_TEN_JANE_FOUR, cellErrorText, openScoreboard, queryScoreCell, rowOf, scoreCell, startRoundButton, totalOf, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

describe("ScoreTable layout", () => {
  it("AC1 renders one table with a row per player in roster order, a Round N column per round and a Total column", async () => {
    await openScoreboard([...SOFIA_TEN_JANE_FOUR, { player: "Sofia", round: 2, points: 1 }]);

    const table = screen.getByRole("table");
    const headers = Array.from(table.querySelectorAll("thead th")).map((header) => header.textContent ?? "");
    expect(screen.getAllByRole("table")).toHaveLength(1);
    expect(headers.some((text) => text.includes("Round 1"))).toBe(true);
    expect(headers.some((text) => text.includes("Round 2"))).toBe(true);
    expect(headers[headers.length - 1]).toContain("Total");
    const names = screen.getAllByRole("rowheader").map((header) => header.textContent ?? "");
    expect(names[0]).toContain("Sofia");
    expect(names[1]).toContain("Jane Doe");
  });

  it("AC1 marks every leader row with a Leader badge and a leader row header name", async () => {
    await openScoreboard(SOFIA_TEN_JANE_FOUR);

    expect(screen.getAllByText("Leader")).toHaveLength(1);
    expect(screen.getByRole("rowheader", { name: /^Sofia.*, leader/ })).toBeTruthy();
    expect(rowOf("Jane Doe").textContent).not.toContain("Leader");
  });

  it("AC1 highlights nobody before the first score", async () => {
    await openScoreboard();

    expect(screen.getByRole("table")).toBeTruthy();
    expect(screen.queryAllByText("Leader")).toHaveLength(0);
  });
});
