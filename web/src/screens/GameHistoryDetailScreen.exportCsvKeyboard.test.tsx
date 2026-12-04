// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { spyOnBrowserDownloads } from "../../tests/support/csvDownloadSpy";
import { endedGame, openGameHistory } from "../../tests/support/gameHistoryScreen";

let downloads: ReturnType<typeof spyOnBrowserDownloads>;

beforeEach(() => {
  downloads = spyOnBrowserDownloads();
});

afterEach(() => {
  cleanup();
  downloads.restore();
});

const exportButton = () => screen.getByRole("button", { name: "Export CSV" });

describe("Game History Detail Export CSV: AC4 keyboard use", () => {
  // happy-dom does not turn Enter or Space into a click, so activation by key is checked in a real browser (README live check).
  it("AC4 Export CSV is a native button left in the tab order", async () => {
    await openGameHistory(endedGame());

    const button = exportButton();

    expect(button.tagName).toBe("BUTTON");
    expect(button.getAttribute("type")).toBe("button");
    expect(button.tabIndex).toBeGreaterThanOrEqual(0);
  });
});
