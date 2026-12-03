// @vitest-environment happy-dom
import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createScriptedRemote } from "../../tests/support/failingStores";
import { endedGame, GAME_KEY, openGameHistory, tableRowTexts } from "../../tests/support/gameHistoryScreen";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { historyUrl } from "../../tests/support/gameHistoryScreen";

afterEach(cleanup);

const heading = () => screen.getByRole("heading", { level: 1, name: "Game History" });

describe("Game History Detail loading", () => {
  it("AC1 says the game is not found for an unknown game and shows no table", async () => {
    await openWithAutoSave(historyUrl);

    await waitFor(() => expect(screen.getByText("Game not found.")).toBeTruthy());
    expect(heading()).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("AC1 shows an alert when the local copy is unreadable and no backup exists", async () => {
    await openWithAutoSave(historyUrl, { raw: { [GAME_KEY]: "{broken" } });

    await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/left unchanged/i));
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("AC1 restores a missing local game from the backup, shows the restored notice and the breakdown", async () => {
    const backend = createScriptedRemote({ [GAME_KEY]: endedGame() });

    const { local } = await openWithAutoSave(historyUrl, { backend });

    await waitFor(() => expect(screen.getByText(/Restored from the backup copy/)).toBeTruthy());
    expect(tableRowTexts().at(-1)).toEqual(["Final total", "14", "13"]);
    expect(local.read(GAME_KEY)).toEqual(endedGame());
  });

  it("AC1 restores an unreadable local game from the backup", async () => {
    const backend = createScriptedRemote({ [GAME_KEY]: endedGame() });

    await openWithAutoSave(historyUrl, { backend, raw: { [GAME_KEY]: "{broken" } });

    await waitFor(() => expect(screen.getByText(/Restored from the backup copy/)).toBeTruthy());
    expect(tableRowTexts().at(-1)).toEqual(["Final total", "14", "13"]);
  });

  it("AC1 a game with a local copy is shown without asking the backup", async () => {
    const backend = createScriptedRemote();

    await openGameHistory(endedGame(), { backend });

    expect(heading()).toBeTruthy();
    expect(screen.queryByText(/Restored from the backup copy/)).toBeNull();
    expect(backend.gets).toEqual([]);
  });
});
