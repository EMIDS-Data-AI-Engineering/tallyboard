// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { csvRows, spyOnBrowserDownloads } from "../../tests/support/csvDownloadSpy";
import { createScriptedRemote } from "../../tests/support/failingStores";
import { endedGame, GAME_KEY, historyUrl, inProgressGame, noScoresGame, openGameHistory, tableRowTexts } from "../../tests/support/gameHistoryScreen";

const NOT_SCORED_MARK = "—";
const BYTE_ORDER_MARK = "﻿";
let downloads: ReturnType<typeof spyOnBrowserDownloads>;

beforeEach(() => {
  downloads = spyOnBrowserDownloads();
});

afterEach(() => {
  cleanup();
  downloads.restore();
});

const exportButton = () => screen.getByRole("button", { name: "Export CSV" });
const statusLabel = () => screen.getByText(/^Completed$|This game was not completed/);
const follows = (first: Element, second: Element) => Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
const asCsvCells = (cells: string[]) => cells.map((cell) => (cell === NOT_SCORED_MARK ? "" : cell));

const STATES = [
  ["completed", endedGame],
  ["in-progress", inProgressGame],
  ["no-scores", noScoresGame],
] as const;

describe("Game History Detail Export CSV: AC1 download without a print dialog", () => {
  it("AC1 activating Export CSV saves '<slug>-<date>.csv' as text/csv and never calls window.print", async () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
    await openGameHistory(endedGame());

    fireEvent.click(exportButton());

    const file = await downloads.saved();
    expect(file.fileName).toBe("friday-rummy-2026-01-05.csv");
    expect(file.mimeType).toMatch(/^text\/csv/);
    expect(print).not.toHaveBeenCalled();
    expect(downloads.fileNames).toHaveLength(1);
  });

  it("AC1 a second activation downloads again", async () => {
    await openGameHistory(endedGame());

    fireEvent.click(exportButton());
    fireEvent.click(exportButton());

    expect(downloads.fileNames).toHaveLength(2);
  });
});

describe("Game History Detail Export CSV: AC2 file content", () => {
  it("AC2 the downloaded content matches the on-screen table for a completed game", async () => {
    await openGameHistory(endedGame());
    const onScreen = tableRowTexts();

    fireEvent.click(exportButton());

    const { text } = await downloads.saved();
    expect(text.startsWith(BYTE_ORDER_MARK)).toBe(true);
    expect(csvRows(text)).toEqual(onScreen.map(asCsvCells));
    expect(csvRows(text).at(-1)).toEqual(["Final total", "14", "13"]);
  });

  it("AC2 the downloaded content matches the table for an in-progress game, unscored cells empty", async () => {
    await openGameHistory(inProgressGame());
    const onScreen = tableRowTexts();

    fireEvent.click(exportButton());

    const rows = csvRows((await downloads.saved()).text);
    expect(rows).toEqual(onScreen.map(asCsvCells));
    expect(rows.at(-2)).toEqual(["Round 3", "20", ""]);
    expect(rows.at(-1)?.[0]).toBe("Total so far");
  });

  it("AC2 a game with no scores downloads the header and a zero totals row", async () => {
    await openGameHistory(noScoresGame());

    fireEvent.click(exportButton());

    expect(csvRows((await downloads.saved()).text)).toEqual([
      ["Round", "Sofia", "Jane Doe"],
      ["Total so far", "0", "0"],
    ]);
  });

  it("AC2 quotes a name with a comma and guards a name starting with a hyphen", async () => {
    const game = { ...endedGame(), roster: ["Doe, Jane", "-Sam"], scores: [{ player: "Doe, Jane", round: 1, points: -2 }, { player: "-Sam", round: 1, points: 4 }], round: 1 };
    await openGameHistory(game);

    fireEvent.click(exportButton());

    const lines = (await downloads.saved()).text.replace(BYTE_ORDER_MARK, "").split("\r\n");
    expect(lines.slice(0, 3)).toEqual([`Round,"Doe, Jane",'-Sam`, "Round 1,-2,4", "Final total,-2,4"]);
  });
});

describe("Game History Detail Export CSV: AC3 client-side only", () => {
  it("AC3 exporting makes no fetch, no storage write and no backend call, and the screen stays read-only", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const backend = createScriptedRemote();
    const { local } = await openGameHistory(endedGame(), { backend });
    const storedBefore = new Map(local.backing);
    const requestsBefore = { puts: backend.puts.length, gets: backend.gets.length };

    fireEvent.click(exportButton());
    await downloads.saved();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(local.backing).toEqual(storedBefore);
    expect({ puts: backend.puts.length, gets: backend.gets.length }).toEqual(requestsBefore);
    expect(screen.queryAllByRole("textbox")).toEqual([]);
    expect(document.querySelectorAll("input, textarea, select, [contenteditable]")).toHaveLength(0);
  });

  it("AC3 exports a game restored from the backup copy without calling the backend again", async () => {
    const backend = createScriptedRemote({ [GAME_KEY]: endedGame() });
    await openWithAutoSave(historyUrl, { backend });
    await waitFor(() => expect(screen.getByText(/Restored from the backup copy/)).toBeTruthy());
    const requestsBefore = { puts: backend.puts.length, gets: backend.gets.length };

    fireEvent.click(exportButton());

    expect(csvRows((await downloads.saved()).text).at(-1)).toEqual(["Final total", "14", "13"]);
    expect({ puts: backend.puts.length, gets: backend.gets.length }).toEqual(requestsBefore);
  });
});

describe("Game History Detail Export CSV: AC4 visible and accessible", () => {
  it.each(STATES)("AC4 a %s game shows Export CSV right after the status label and before the table", async (_state, game) => {
    await openGameHistory(game());

    const button = exportButton();
    expect(follows(statusLabel(), button)).toBe(true);
    expect(follows(button, screen.getByRole("table"))).toBe(true);
  });

  it.each(STATES)("AC4 a %s game's Export CSV is a real button, at least 44px tall, full width on mobile, with the focus ring", async (_state, game) => {
    await openGameHistory(game());

    const button = exportButton();
    expect(button.tagName).toBe("BUTTON");
    expect(button.getAttribute("type")).toBe("button");
    expect(button.className).toContain("min-h-11");
    expect(button.className).toContain("w-full");
    expect(button.className).toContain("sm:w-auto");
    expect(button.className).toContain("focus-visible:outline-focus");
  });

  it("AC4 Export CSV is focusable, comes first in the tab order and is not disabled", async () => {
    await openGameHistory(endedGame());

    const button = exportButton();
    button.focus();
    expect(document.activeElement).toBe(button);
    expect(button.hasAttribute("disabled")).toBe(false);
    expect(Number(button.getAttribute("tabindex") ?? 0)).toBeGreaterThanOrEqual(0);
    const tabbables = Array.from(document.querySelectorAll<HTMLElement>("a[href], button, [tabindex='0']"));
    expect(tabbables.indexOf(button)).toBeLessThan(tabbables.indexOf(screen.getByRole("region")));
    expect(tabbables.indexOf(button)).toBeLessThan(tabbables.indexOf(screen.getByRole("link", { name: /back/i })));
  });

  it("AC4 Export CSV is absent for a game that is not found, though present for a readable one", async () => {
    await openGameHistory(endedGame());
    expect(exportButton()).toBeTruthy();
    cleanup();

    await openWithAutoSave(historyUrl);

    await waitFor(() => expect(screen.getByText("Game not found.")).toBeTruthy());
    expect(screen.queryByRole("button", { name: "Export CSV" })).toBeNull();
  });

  it("AC4 Export CSV is absent for an unreadable game with no backup, though present for a readable one", async () => {
    await openGameHistory(endedGame());
    expect(exportButton()).toBeTruthy();
    cleanup();

    await openWithAutoSave(historyUrl, { raw: { [GAME_KEY]: "{broken" } });

    await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/left unchanged/i));
    expect(screen.queryByRole("button", { name: "Export CSV" })).toBeNull();
  });

  it("AC4 a failed download shows an alert, keeps focus on Export CSV and writes no file", async () => {
    const { local } = await openGameHistory(endedGame());
    const storedBefore = new Map(local.backing);
    const button = exportButton();
    button.focus();
    expect(screen.queryByRole("alert")).toBeNull();
    downloads.failNextDownload();

    fireEvent.click(button);

    const alert = await screen.findByRole("alert");
    expect(alert.textContent?.trim()).not.toBe("");
    expect(document.activeElement).toBe(button);
    expect(downloads.fileNames).toEqual([]);
    expect(local.backing).toEqual(storedBefore);
  });

  it("AC4 the failure alert clears on the next successful export", async () => {
    await openGameHistory(endedGame());
    downloads.failNextDownload();
    fireEvent.click(exportButton());
    await screen.findByRole("alert");

    fireEvent.click(exportButton());

    await downloads.saved();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
