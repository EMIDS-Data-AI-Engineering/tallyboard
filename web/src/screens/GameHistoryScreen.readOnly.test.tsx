// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createScriptedRemote } from "../../tests/support/failingStores";
import { endedGame, GAME_KEY, GAME_NAME } from "../../tests/support/gameHistoryScreen";
import { entryOf, openHistoryList } from "../../tests/support/gameHistoryList";

afterEach(cleanup);

const EDIT_PATHS = /\/(score|rounds|resume)(\/|\?|$)/;
const EDIT_BUTTON = /edit|save|confirm|update|change|add|score|end game|reset|undo|resume|delete|remove/i;

function expectNoEditingControls() {
  expect(screen.queryAllByRole("textbox")).toEqual([]);
  expect(screen.queryAllByRole("spinbutton")).toEqual([]);
  expect(screen.queryAllByRole("button", { name: EDIT_BUTTON })).toEqual([]);
  expect(screen.queryAllByRole("link", { name: /resume|enter score|delete/i })).toEqual([]);
  expect(document.querySelectorAll("input, textarea, select, [contenteditable]")).toHaveLength(0);
  const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href") ?? "");
  expect(hrefs.filter((href) => EDIT_PATHS.test(href))).toEqual([]);
}

describe("Game History list is read-only", () => {
  it("AC4 the history list has no textbox, spinbutton, score-editing button, Resume, score entry or delete control", async () => {
    await openHistoryList([endedGame()]);

    expect(screen.getByRole("heading", { level: 1, name: "Game History" })).toBeTruthy();
    expect(entryOf(GAME_NAME)).toBeTruthy();
    expectNoEditingControls();
  });

  it("AC4 the detail view reached from the list has no editing controls", async () => {
    await openHistoryList([endedGame()]);

    fireEvent.click(within(entryOf(GAME_NAME)).getByRole("link", { name: /view details/i }));

    expect(await screen.findByRole("table")).toBeTruthy();
    expectNoEditingControls();
  });

  it("AC4 opening /history writes nothing to storage and sends no sync", async () => {
    const backend = createScriptedRemote();

    const { local } = await openHistoryList([endedGame()], { backend });

    expect(entryOf(GAME_NAME)).toBeTruthy();
    expect(local.read(GAME_KEY)).toEqual(endedGame());
    expect([...local.backing.keys()]).toEqual([GAME_KEY]);
    expect(backend.puts).toEqual([]);
    expect(backend.gets).toEqual([]);
  });
});
