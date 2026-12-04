// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { spyOnBrowserDownloads } from "../../tests/support/csvDownloadSpy";
import { endedGame, inProgressGame, noScoresGame, openGameHistory } from "../../tests/support/gameHistoryScreen";

let downloads: ReturnType<typeof spyOnBrowserDownloads>;

beforeEach(() => {
  downloads = spyOnBrowserDownloads();
});

afterEach(() => {
  cleanup();
  downloads.restore();
});

describe("Game History Detail Export CSV accessibility", () => {
  it.each([
    ["completed", endedGame],
    ["in-progress", inProgressGame],
    ["no-scores", noScoresGame],
  ])("AC4 has zero axe violations with Export CSV for a %s game", async (_state, game) => {
    const { container } = await openGameHistory(game());

    expect(screen.getByRole("button", { name: "Export CSV" })).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });

  it("AC4 has zero axe violations while the failure alert is shown", async () => {
    const { container } = await openGameHistory(endedGame());
    downloads.failNextDownload();

    fireEvent.click(screen.getByRole("button", { name: "Export CSV" }));

    await screen.findByRole("alert");
    expect((await axe(container)).violations).toEqual([]);
  });
});
