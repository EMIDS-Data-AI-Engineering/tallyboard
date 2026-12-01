// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";

afterEach(cleanup);

const ADD_PLAYERS_PATH = `/games/${SAMPLE_GAME_ID}/players`;
const storedRegistryModule = "../playerRegistry/storedPlayerRegistry";

async function storeWithPlayers(names: string[]) {
  const { createStoredPlayerRegistry } = await import(/* @vite-ignore */ storedRegistryModule);
  const store = createInMemoryLocalStore();
  const registry = createStoredPlayerRegistry(store);
  names.forEach((name) => registry.registerPlayer(name));
  return store;
}

async function openWithPlayers(names: string[]) {
  return renderAt(ADD_PLAYERS_PATH, [], { store: await storeWithPlayers(names) });
}

function playerButton(name: string) {
  const list = screen.getByRole("list", { name: "Returning players" });
  return within(list).getByRole("button", { name });
}

function tap(name: string) {
  fireEvent.click(playerButton(name));
}

function confirmButton() {
  return screen.getByRole("button", { name: "Confirm Players" }) as HTMLButtonElement;
}

function rosterRegion() {
  return screen.getByRole("region", { name: /session roster/i });
}

describe("AddPlayersScreen", () => {
  it("lists every stored registry player as a toggle button", async () => {
    await openWithPlayers(["Sofia", "Player One", "Player Two"]);

    const list = screen.getByRole("list", { name: "Returning players" });
    const names = within(list).getAllByRole("button").map((button) => button.textContent);
    expect(names.sort()).toEqual(["Player One", "Player Two", "Sofia"]);
    expect(within(list).getAllByRole("button").every((button) => button.getAttribute("aria-pressed") === "false")).toBe(true);
  });

  it("shows the empty-registry message with a link to the Player Registry", async () => {
    await renderAt(ADD_PLAYERS_PATH);

    expect(screen.getByText(/no players/i)).toBeTruthy();
    expect(screen.getByRole("link", { name: /player registry/i }).getAttribute("href")).toBe("/players");
  });

  it("tapping a player marks them pressed and adds them to the session roster", async () => {
    await openWithPlayers(["Sofia", "Player One"]);

    tap("Sofia");

    expect(playerButton("Sofia").getAttribute("aria-pressed")).toBe("true");
    expect(playerButton("Player One").getAttribute("aria-pressed")).toBe("false");
    expect(within(rosterRegion()).getByText("Sofia")).toBeTruthy();
    expect(within(rosterRegion()).queryByText("Player One")).toBeNull();
  });

  it("tapping a selected player again unpresses them and removes them from the roster", async () => {
    await openWithPlayers(["Sofia"]);
    tap("Sofia");

    tap("Sofia");

    expect(playerButton("Sofia").getAttribute("aria-pressed")).toBe("false");
    expect(within(rosterRegion()).queryByText("Sofia")).toBeNull();
  });

  it("Confirm Players is disabled while no player is selected", async () => {
    await openWithPlayers(["Sofia"]);

    expect(confirmButton().disabled).toBe(true);
  });

  it("Confirm Players becomes enabled after one player is selected", async () => {
    await openWithPlayers(["Sofia"]);

    tap("Sofia");

    expect(confirmButton().disabled).toBe(false);
  });

  it("Confirm Players is disabled again after the only selected player is deselected", async () => {
    await openWithPlayers(["Sofia"]);
    tap("Sofia");

    tap("Sofia");

    expect(confirmButton().disabled).toBe(true);
  });

  it("Confirm Players navigates to the game's scoreboard", async () => {
    const { router } = await openWithPlayers(["Sofia"]);
    tap("Sofia");

    fireEvent.click(confirmButton());

    expect(router.state.location.pathname).toBe(`/games/${SAMPLE_GAME_ID}`);
  });

  it("has no axe violations with players listed and one selected", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openWithPlayers(["Sofia", "Player One"]);
    tap("Sofia");

    expect((await axe(container)).violations).toEqual([]);
  });
});
