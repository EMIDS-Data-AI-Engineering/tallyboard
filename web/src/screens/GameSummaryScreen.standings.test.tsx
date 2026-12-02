// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  bodyRowTexts,
  endGameFromScoreboard,
  finalStandingsRegion,
  JANE_LEADS,
  openGameSummary,
  TIED_AT_FOUR,
} from "../../tests/support/gameSummaryScreen";

afterEach(cleanup);

describe("Game Summary final standings", () => {
  it("AC1 lists every player's name and final total in rank order after End Game is confirmed", async () => {
    await endGameFromScoreboard({ scores: JANE_LEADS });

    expect(screen.getByRole("heading", { level: 1, name: "Game Summary" })).toBeTruthy();
    expect(bodyRowTexts(finalStandingsRegion()).map((cells) => cells.filter((cell) => !/winner/i.test(cell)))).toEqual([
      expect.arrayContaining(["1", "Jane Doe", "5"]),
      expect.arrayContaining(["2", "Sofia", "3"]),
    ]);
  });

  it("AC1 shows the totals of a game opened directly, highest first", async () => {
    await openGameSummary({ scores: JANE_LEADS });

    const names = bodyRowTexts(finalStandingsRegion()).map((cells) => cells.join(" "));
    expect(names[0]).toContain("Jane Doe");
    expect(names[1]).toContain("Sofia");
  });

  it("AC1 shows tied players at the same rank in roster order", async () => {
    await openGameSummary({ scores: TIED_AT_FOUR });

    const rows = bodyRowTexts(finalStandingsRegion());
    expect(rows[0]).toEqual(expect.arrayContaining(["1", "Sofia", "4"]));
    expect(rows[1]).toEqual(expect.arrayContaining(["1", "Jane Doe", "4"]));
  });

  it("AC1 labels the card with a Final standings heading", async () => {
    await openGameSummary({ scores: JANE_LEADS });

    expect(screen.getByRole("heading", { name: "Final standings" })).toBeTruthy();
  });

  it("AC1 marks only the leader with a Winner badge", async () => {
    await openGameSummary({ scores: JANE_LEADS });

    expect(screen.getAllByText("Winner")).toHaveLength(1);
    expect(bodyRowTexts(finalStandingsRegion())[0].join(" ")).toContain("Winner");
  });

  it("AC1 marks every player tied for first with a Winner badge", async () => {
    await openGameSummary({ scores: TIED_AT_FOUR });

    expect(screen.getAllByText("Winner")).toHaveLength(2);
  });

  it("AC1 shows no Winner badge when no score was entered", async () => {
    await openGameSummary();

    expect(screen.queryByText("Winner")).toBeNull();
    expect(bodyRowTexts(finalStandingsRegion())).toHaveLength(2);
  });

  it("AC1 keeps the round-by-round table in the same rank order", async () => {
    await openGameSummary({ scores: JANE_LEADS });

    const cumulative = screen.getByRole("region", { name: /cumulative standings table/i });
    const players = bodyRowTexts(cumulative).map((cells) => cells[0]);
    expect(players[0]).toContain("Jane Doe");
    expect(players[1]).toContain("Sofia");
  });
});
