// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";

afterEach(cleanup);

const ADD_PLAYERS_PATH = `/games/${SAMPLE_GAME_ID}/players`;
const storedRegistryModule = "../playerRegistry/storedPlayerRegistry";
const sessionStoreModule = "../games/GameSessionStore";
const CONFIRM_LABEL = "Confirm Players";

async function openWithPlayers(names: string[]) {
  const { createStoredPlayerRegistry } = await import(/* @vite-ignore */ storedRegistryModule);
  const { createInMemoryGameSessionStore } = await import(/* @vite-ignore */ sessionStoreModule);
  const store = createInMemoryLocalStore();
  const registry = createStoredPlayerRegistry(store);
  names.forEach((name) => registry.registerPlayer(name));
  return renderAt(ADD_PLAYERS_PATH, [], { store, sessionStore: createInMemoryGameSessionStore() });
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

  it("AC1 confirming the roster saves it on the game and the Scoreboard shows every name", async () => {
    const { sessionStore } = await openWithPlayers(["Sofia", "Player One"]);
    sessionStore.save({ id: SAMPLE_GAME_ID, name: "Friday", createdAt: "2026-01-05T09:07:00.000Z", roster: [], scores: [], completedAt: null, round: 1 });

    fireEvent.click(player("Sofia"));
    fireEvent.click(player("Player One"));
    await act(async () => fireEvent.click(confirmButton()));

    expect(sessionStore.find(SAMPLE_GAME_ID).roster).toEqual(["Sofia", "Player One"]);
    const grid = await screen.findByRole("region", { name: /confirmed players/i });
    expect(within(grid).getByText("Sofia")).toBeTruthy();
    expect(within(grid).getByText("Player One")).toBeTruthy();
  });

  it("has no axe violations with players listed and one selected", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openWithPlayers(["Sofia", "Player One"]);
    fireEvent.click(player("Sofia"));

    expect((await axe(container)).violations).toEqual([]);
  });
});

const REGISTRY_KEY = "tallyboard.player-registry.v1";
const nameInput = () => screen.getByLabelText(/^player name/i) as HTMLInputElement;
const addNewPlayerButton = () => screen.getByRole("button", { name: "Add new player to session" });
const storedNames = (store: { read(key: string): unknown }) => (store.read(REGISTRY_KEY) ?? []) as string[];

function typeName(name: string) {
  fireEvent.change(nameInput(), { target: { value: name } });
}

function addNewPlayer(name: string) {
  typeName(name);
  fireEvent.click(addNewPlayerButton());
}

async function confirmSession() {
  await act(async () => fireEvent.click(confirmButton()));
}

describe("Add Players screen inline new player", () => {
  it("AC1 typing a new name and pressing Add puts it on the session roster without leaving the screen", async () => {
    const { router } = await openWithPlayers(["Sofia"]);

    addNewPlayer("Jane Doe");

    expect(rosterNames()).toEqual(["Jane Doe"]);
    expect(router.state.location.pathname).toBe(ADD_PLAYERS_PATH);
    expect(nameInput().value).toBe("");
  });

  it("AC1 pressing Enter in the new-player input adds the player to the roster", async () => {
    await openWithPlayers([]);

    typeName("Jane Doe");
    fireEvent.submit(nameInput().closest("form") as HTMLFormElement);

    expect(rosterNames()).toEqual(["Jane Doe"]);
  });

  it("AC1 the extended Add Players screen has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openWithPlayers(["Sofia"]);
    addNewPlayer("Jane Doe");
    addNewPlayer(" ");

    expect((await axe(container)).violations).toEqual([]);
  });

  it("AC2 confirming the session saves the new player to the registry", async () => {
    const { store, router } = await openWithPlayers(["Sofia"]);

    addNewPlayer("Jane Doe");
    await confirmSession();

    expect(storedNames(store).sort()).toEqual(["Jane Doe", "Sofia"]);
    expect(router.state.location.pathname).toBe(`/games/${SAMPLE_GAME_ID}`);
  });

  it("AC2 a new player is not saved to the registry before the session is confirmed", async () => {
    const { store } = await openWithPlayers(["Sofia"]);

    addNewPlayer("Jane Doe");

    expect(storedNames(store)).toEqual(["Sofia"]);
  });

  it("AC3 submitting an empty name shows an inline validation message and leaves the roster unchanged", async () => {
    await openWithPlayers(["Sofia"]);

    fireEvent.click(addNewPlayerButton());

    expect(screen.getByRole("alert").textContent).not.toBe("");
    expect(rosterNames()).toEqual([]);
    expect(confirmButton().disabled).toBe(true);
  });

  it("AC3 submitting a whitespace-only name is refused inline", async () => {
    await openWithPlayers([]);

    addNewPlayer("   ");

    expect(screen.getByRole("alert").textContent).not.toBe("");
    expect(rosterNames()).toEqual([]);
  });

  it("AC4 a name matching a registry entry case-insensitively reuses the stored spelling and creates no duplicate after confirm", async () => {
    const { store } = await openWithPlayers(["Sofia"]);

    addNewPlayer("sOFIA");
    expect(rosterNames()).toEqual(["Sofia"]);
    await confirmSession();

    expect(storedNames(store)).toEqual(["Sofia"]);
  });
});
