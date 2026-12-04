import { fireEvent, screen } from "@testing-library/react";
import type { FileDownload } from "../../../src/downloads/FileDownload";
import { endedGame, GAME_KEY } from "../../support/gameHistoryScreen";

export interface SavedFile {
  fileName: string;
  text: string;
}

/** A FileDownload that keeps every file it was asked to save. */
export function recordingFileDownload(): FileDownload & { files: SavedFile[] } {
  const files: SavedFile[] = [];
  return { files, save: (fileName, text) => void files.push({ fileName, text }) };
}

export function seedCompletedGame() {
  const game = endedGame();
  window.localStorage.setItem(GAME_KEY, JSON.stringify(game));
  return game;
}

export async function openHistoryDetailFromSavedGames(gameName: string) {
  fireEvent.click(await screen.findByRole("button", { name: gameName }));
  fireEvent.click(screen.getByRole("link", { name: "View History" }));
  await screen.findByRole("table");
}

export function editingControls() {
  return [
    ...screen.queryAllByRole("textbox"),
    ...screen.queryAllByRole("spinbutton"),
    ...screen.queryAllByRole("button", { name: /edit|confirm|overwrite|delete|undo/i }),
    ...screen.queryAllByRole("link", { name: /edit|enter score/i }),
  ];
}

export const exportCsv = () => fireEvent.click(screen.getByRole("button", { name: "Export CSV" }));

const BYTE_ORDER_MARK = "﻿";
const LINE_END = "\r\n";
export const endedGameCsv = BYTE_ORDER_MARK + ["Round,Sofia,Jane Doe", "Round 1,3,5", "Round 2,11,8", "Final total,14,13"].join(LINE_END) + LINE_END;
export const endedGameCsvFileName = "friday-rummy-2026-01-05.csv";
