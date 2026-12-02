// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { gameSummaryUrl, JANE_LEADS, openGameSummary } from "../../tests/support/gameSummaryScreen";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

describe("Game Summary is read-only", () => {
  it("AC4 offers no inputs to type a score into", async () => {
    await openGameSummary({ scores: JANE_LEADS });

    expect(screen.getByRole("heading", { name: "Final standings" })).toBeTruthy();
    expect(screen.queryAllByRole("textbox")).toEqual([]);
    expect(screen.queryAllByRole("spinbutton")).toEqual([]);
  });

  it("AC4 links to no Score Entry screen", async () => {
    await openGameSummary({ scores: JANE_LEADS });

    expect(screen.getByRole("heading", { name: "Final standings" })).toBeTruthy();
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href") ?? "");
    expect(hrefs.filter((href) => /\/score/.test(href))).toEqual([]);
  });

  it("AC4 offers no End Game button and saves nothing", async () => {
    const { saveAttempts } = await openGameSummary({ scores: JANE_LEADS });

    expect(screen.getByRole("heading", { name: "Final standings" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /end game/i })).toBeNull();
    expect(saveAttempts).toEqual([]);
  });

  it("AC4 says a game that has not ended has not ended and offers the way back to the Scoreboard", async () => {
    await openGameAt(gameSummaryUrl, { scores: JANE_LEADS });

    expect(screen.getByText("This game has not ended yet.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to Scoreboard" }).getAttribute("href")).toBe(scoreboardUrl);
    expect(screen.queryByRole("region", { name: /final standings/i })).toBeNull();
  });
});
