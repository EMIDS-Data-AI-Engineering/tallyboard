// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt } from "../../tests/support/routing";
import { scoreboardUrl } from "../../tests/support/scoreEntryScreen";
import { SOFIA_TEN_JANE_FOUR, openScoreboard, scoreCell, startRoundButton, totalOf, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

describe("Scoreboard score table", () => {
  it("AC1 shows Live standings as a single score table on an active game", async () => {
    await openScoreboard(SOFIA_TEN_JANE_FOUR);

    expect(screen.getAllByRole("table")).toHaveLength(1);
    expect(screen.getByRole("region", { name: /live standings/i }).querySelector("table")).not.toBeNull();
  });

  it("AC5 offers no link to a Score Entry screen and no Start Round prompt after a round is fully scored", async () => {
    await openScoreboard(SOFIA_TEN_JANE_FOUR);

    expect(screen.getByRole("table")).toBeTruthy();
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href") ?? "");
    expect(hrefs.filter((href) => href.includes("/score"))).toEqual([]);
    expect(screen.queryByText(/start round \d+\?/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /next round/i })).toBeNull();
  });

  it("AC5 each round column header links to that round's Round Summary", async () => {
    await openScoreboard(SOFIA_TEN_JANE_FOUR);

    const link = screen.getByRole("columnheader", { name: /Round 1/ }).querySelector("a");
    expect(link?.getAttribute("href")).toBe("/games/game-1/rounds/1");
  });

  it("AC7 after reopening the game from the store the table shows the same scores in every round", async () => {
    const first = await openScoreboard();
    typeScore("Sofia", 1, "12");
    typeScore("Jane Doe", 1, "-3");
    fireEvent.click(startRoundButton(2) as HTMLElement);
    typeScore("Sofia", 2, "5");
    cleanup();

    await renderAt(scoreboardUrl, [], { store: createInMemoryLocalStore(), sessionStore: first.sessionStore });

    expect(scoreCell("Sofia", 1).value).toBe("12");
    expect(scoreCell("Jane Doe", 1).value).toBe("-3");
    expect(scoreCell("Sofia", 2).value).toBe("5");
    expect(totalOf("Sofia")).toBe("17");
  });
});
