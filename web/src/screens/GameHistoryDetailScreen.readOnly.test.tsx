// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createScriptedRemote } from "../../tests/support/failingStores";
import { endedGame, GAME_KEY, inProgressGame, openGameHistory } from "../../tests/support/gameHistoryScreen";

afterEach(cleanup);

const EDIT_PATHS = /\/(score|rounds|resume)(\/|\?|$)/;
const EDIT_BUTTON = /edit|save|confirm|update|change|add|score|end game|reset|undo/i;
const showsHistory = () => expect(screen.getByRole("heading", { level: 1, name: "Game History" })).toBeTruthy();

describe("Game History Detail is read-only", () => {
  it.each([
    ["completed", endedGame],
    ["in-progress", inProgressGame],
  ])("AC2 offers no textbox, spinbutton or score-editing button for a %s game", async (_state, game) => {
    await openGameHistory(game());

    showsHistory();
    expect(screen.queryAllByRole("textbox")).toEqual([]);
    expect(screen.queryAllByRole("spinbutton")).toEqual([]);
    expect(screen.queryAllByRole("button", { name: EDIT_BUTTON })).toEqual([]);
    expect(document.querySelectorAll("input, textarea, select, [contenteditable]")).toHaveLength(0);
  });

  it.each([
    ["completed", endedGame],
    ["in-progress", inProgressGame],
  ])("AC2 has no link to Score Entry, Round Summary or any edit path for a %s game", async (_state, game) => {
    await openGameHistory(game());

    showsHistory();
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href") ?? "");
    expect(hrefs.filter((href) => EDIT_PATHS.test(href))).toEqual([]);
  });

  it("AC2 with a local copy, opening the screen writes nothing to storage and sends no sync", async () => {
    const backend = createScriptedRemote();

    const { local } = await openGameHistory(inProgressGame(), { backend });

    showsHistory();
    expect(local.read(GAME_KEY)).toEqual(inProgressGame());
    expect(backend.puts).toEqual([]);
    expect(backend.gets).toEqual([]);
  });

  it("AC2 opening the screen moves no focus", async () => {
    await openGameHistory(endedGame());

    showsHistory();
    expect(document.activeElement).toBe(document.body);
  });
});
