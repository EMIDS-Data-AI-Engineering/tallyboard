// @vitest-environment happy-dom
import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { GAME_KEY, GAME_NAME } from "../support/gameHistoryScreen";
import { openApp, startWithEmptyBrowser } from "./support/browserSession";
import {
  editingControls,
  endedGameCsv,
  endedGameCsvFileName,
  exportCsv,
  openHistoryDetailFromSavedGames,
  recordingFileDownload,
  seedCompletedGame,
} from "./support/historyJourneySteps";

beforeEach(() => {
  startWithEmptyBrowser();
  seedCompletedGame();
});

describe("Sofia reviewing a finished game", () => {
  it("a completed game opened from Saved Games shows a read-only history detail", async () => {
    await openApp("/games");
    await openHistoryDetailFromSavedGames(GAME_NAME);
    const storedBeforeLooking = window.localStorage.getItem(GAME_KEY);

    expect(screen.getByRole("table")).toBeTruthy();
    expect(screen.getByText(/^Completed/)).toBeTruthy();
    expect(editingControls()).toEqual([]);
    expect(window.localStorage.getItem(GAME_KEY)).toBe(storedBeforeLooking);
  });

  it("Export CSV on the history detail saves the named file with the game's full CSV text", async () => {
    const fileDownload = recordingFileDownload();
    await openApp("/games", { fileDownload });
    await openHistoryDetailFromSavedGames(GAME_NAME);

    exportCsv();

    expect(fileDownload.files).toEqual([{ fileName: endedGameCsvFileName, text: endedGameCsv }]);
  });
});
