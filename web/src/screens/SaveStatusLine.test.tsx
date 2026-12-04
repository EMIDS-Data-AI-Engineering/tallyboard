// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { SAVE_TIME } from "../../tests/support/failingStores";
import { scoreboardUrl, sessionWith } from "../../tests/support/scoreEntryScreen";
import { visibleStatus } from "../../tests/support/visibleStatus";

afterEach(cleanup);

type Status = Record<string, unknown>;
const GAME_ID = "game-1";

const openWithStatus = (status: Status, options = {}) =>
  openWithAutoSave(scoreboardUrl, { seed: [sessionWith()], prepareBoard: (board) => board.record(GAME_ID, status), ...options });

describe("SaveStatusLine", () => {
  it("Saved is polite role=status, takes no focus and has no axe violations", async () => {
    const { container } = await openWithStatus({ kind: "saved", at: SAVE_TIME });

    const status = visibleStatus();
    expect(status.textContent).toMatch(/Saved\s+09:07/);
    expect(status.contains(document.activeElement)).toBe(false);
    const { axe } = await import("jest-axe");
    expect((await axe(container)).violations).toEqual([]);
  });

  it("a local failure is an alert saying the change was not saved", async () => {
    await openWithStatus({ kind: "local-failed" });

    expect(screen.getByRole("alert").textContent).toMatch(/not saved/i);
  });

  it("an unconfigured backup says backup sync is not configured", async () => {
    await openWithStatus({ kind: "sync-failed", savedAt: SAVE_TIME, reason: "unconfigured" });

    expect(screen.getByRole("alert").textContent).toMatch(/backup sync is not configured/i);
  });

  it("sync failure says the game is still saved on this device and Retry clears the warning after acknowledgement", async () => {
    const { backend, container } = await openWithStatus({ kind: "sync-failed", savedAt: SAVE_TIME, reason: "unreachable" });
    expect(screen.getByRole("alert").textContent).toMatch(/saved on this device/i);
    const { axe } = await import("jest-axe");
    expect((await axe(container)).violations).toEqual([]);

    fireEvent.click(screen.getByRole("button", { name: /retry/i }));

    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(backend.records.get(`tallyboard.game:${GAME_ID}`)).toEqual(sessionWith());
  });

  it("a Retry the backend does not acknowledge keeps the warning", async () => {
    const { createScriptedRemote } = await import("../../tests/support/failingStores");
    const backend = createScriptedRemote();
    backend.setMode("fail");
    await openWithStatus({ kind: "sync-failed", savedAt: SAVE_TIME, reason: "unreachable" }, { backend });

    fireEvent.click(screen.getByRole("button", { name: /retry/i }));

    await waitFor(() => expect(backend.puts).toHaveLength(1));
    expect(screen.getByRole("alert").textContent).toMatch(/saved on this device/i);
  });
});
