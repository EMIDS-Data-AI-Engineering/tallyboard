// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";

afterEach(cleanup);

const ADD_PLAYERS_PATH = `/games/${SAMPLE_GAME_ID}/players`;
const storedRegistryModule = "../playerRegistry/storedPlayerRegistry";
const CONFIRM_LABEL = "Confirm Players";

async function openWithPlayers(names: string[]) {
  const { createStoredPlayerRegistry } = await import(/* @vite-ignore */ storedRegistryModule);
  const store = createInMemoryLocalStore();
  const registry = createStoredPlayerRegistry(store);
  names.forEach((name) => registry.registerPlayer(name));
  return renderAt(ADD_PLAYERS_PATH, [], { store });
}

const player = (name: string) => screen.getByRole("button", { name });
const confirmButton = () => screen.getByRole("button", { name: CONFIRM_LABEL }) as HTMLButtonElement;
const rosterNames = () =>
  within(screen.getByRole("region", { name: /session roster/i })).queryAllByRole("listitem").map((row) => row.textContent);

describe("Add Players screen", () => {
  it("AC1 lists every stored registry player as a selectable toggle", async () => {
    await openWithPlayers(["Sofia", "Player One", "Player Two"]);

    expect(screen.getByRole("heading", { level: 1, name: "Add Players" })).toBeTruthy();
    const list = screen.getByRole("region", { name: /registered players/i });
    const toggles = within(list).getAllByRole("button");

    expect(toggles.map((toggle) => toggle.textContent?.replace("✓", "").trim()).sort()).toEqual(["Player One", "Player Two", "Sofia"]);
    toggles.forEach((toggle) => expect(toggle.getAttribute("aria-pressed")).toBe("false"));
  });

  it("AC1 shows the empty-registry message when no players are stored", async () => {
    await renderAt(ADD_PLAYERS_PATH);

    const list = screen.getByRole("region", { name: /registered players/i });

    expect(within(list).getByText(/no players/i)).toBeTruthy();
    expect(within(list).queryAllByRole("button")).toEqual([]);
  });

  it("AC2 tapping a player marks them pressed and adds them to the Session Roster", async () => {
    await openWithPlayers(["Sofia", "Player One"]);

    fireEvent.click(player("Sofia"));

    expect(player("Sofia").getAttribute("aria-pressed")).toBe("true");
    expect(player("Player One").getAttribute("aria-pressed")).toBe("false");
    expect(rosterNames()).toEqual(["Sofia"]);
  });

  it("AC3 a second tap unpresses the player and removes them from the roster", async () => {
    await openWithPlayers(["Sofia", "Player One"]);

    fireEvent.click(player("Sofia"));
    fireEvent.click(player("Sofia"));

    expect(player("Sofia").getAttribute("aria-pressed")).toBe("false");
    expect(rosterNames()).toEqual([]);
  });

  it("AC4 Confirm Players is disabled with no player selected", async () => {
    await openWithPlayers(["Sofia"]);

    expect(confirmButton().disabled).toBe(true);
  });

  it("AC4 Confirm Players is disabled again once the only selected player is deselected", async () => {
    await openWithPlayers(["Sofia"]);

    fireEvent.click(player("Sofia"));
    fireEvent.click(player("Sofia"));

    expect(confirmButton().disabled).toBe(true);
  });

  it("AC4 Confirm Players is enabled with one selected and navigates to the game's scoreboard", async () => {
    const { router } = await openWithPlayers(["Sofia"]);

    fireEvent.click(player("Sofia"));
    expect(confirmButton().disabled).toBe(false);
    await act(async () => fireEvent.click(confirmButton()));

    expect(router.state.location.pathname).toBe(`/games/${SAMPLE_GAME_ID}`);
    expect(await screen.findByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
  });

  it("has no axe violations with players listed and one selected", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openWithPlayers(["Sofia", "Player One"]);
    fireEvent.click(player("Sofia"));

    expect((await axe(container)).violations).toEqual([]);
  });
});
