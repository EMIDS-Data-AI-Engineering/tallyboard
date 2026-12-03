// @vitest-environment happy-dom
import { cleanup, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { activeGame, entryNames, entryOf, middleCompleted, newestCompleted, oldestCompleted, openHistoryList, totalsOf } from "../../tests/support/gameHistoryList";

afterEach(cleanup);

const threeCompleted = () => [oldestCompleted(), newestCompleted(), middleCompleted()];

describe("GameHistoryScreen entries", () => {
  it("AC1 titles the page Game History", async () => {
    await openHistoryList(threeCompleted());

    expect(screen.getByRole("heading", { level: 1, name: "Game History" })).toBeTruthy();
  });

  it("AC1 each completed entry shows the game name as a heading, its created date and every player's final total including Sofia's in roster order", async () => {
    await openHistoryList(threeCompleted());

    expect(entryNames()).toEqual(["Wednesday Canasta", "Tuesday Spades", "Monday Hearts"]);
    expect(within(entryOf("Wednesday Canasta")).getByText("2026-01-07")).toBeTruthy();
    expect(within(entryOf("Tuesday Spades")).getByText("2026-01-06")).toBeTruthy();
    expect(totalsOf("Wednesday Canasta")).toEqual(["Sofia: 14", "Jane Doe: 13"]);
    expect(totalsOf("Tuesday Spades")).toEqual(["Sofia: 7", "Jane Doe: 21"]);
    expect(totalsOf("Monday Hearts")).toEqual(["Sofia: 14", "Jane Doe: 13"]);
  });

  it("AC1 in-progress games are not listed", async () => {
    await openHistoryList([...threeCompleted(), activeGame()]);

    expect(screen.queryByRole("heading", { level: 2, name: "Still Playing" })).toBeNull();
    expect(entryNames()).toHaveLength(3);
  });

  it("AC1 each entry offers a View details link", async () => {
    await openHistoryList(threeCompleted());

    expect(screen.getAllByRole("link", { name: /view details/i })).toHaveLength(3);
  });
});
