// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt } from "../../tests/support/routing";

afterEach(cleanup);

const FILTER_LABEL = "Filter players";

function typeFilter(value: string) {
  fireEvent.change(screen.getByLabelText(FILTER_LABEL), { target: { value } });
}

function filterValue() {
  return (screen.getByLabelText(FILTER_LABEL) as HTMLInputElement).value;
}

describe("Player Registry filter", () => {
  it("writes typing to the ?q= search param without adding a history entry", async () => {
    const { router } = await renderAt("/players");

    typeFilter("ali");

    expect(router.state.location.search).toBe("?q=ali");
    expect(router.state.historyAction).toBe("REPLACE");
    expect(router.state.location.pathname).toBe("/players");
  });

  it("pre-fills the filter from a deep link to /players?q=ali", async () => {
    await renderAt("/players?q=ali");

    expect(filterValue()).toBe("ali");
  });

  it("removes q from the URL when the filter is cleared", async () => {
    const { router } = await renderAt("/players?q=ali");

    typeFilter("");

    expect(router.state.location.search).toBe("");
  });

  it("restores Player Registry with its filter intact when going back from another screen", async () => {
    const { router } = await renderAt("/players");
    typeFilter("ali");

    await act(() => router.navigate("/games"));
    expect(await screen.findByRole("heading", { level: 1, name: "Saved Games" })).toBeTruthy();
    await act(() => router.navigate(-1));

    expect(await screen.findByRole("heading", { level: 1, name: "Player Registry" })).toBeTruthy();
    expect(filterValue()).toBe("ali");
    expect(router.state.location.search).toBe("?q=ali");
  });

  it("restores the previous screen when going back from a screen reached by navigation", async () => {
    const { router } = await renderAt("/games");

    await act(() => router.navigate("/players"));
    expect(await screen.findByRole("heading", { level: 1, name: "Player Registry" })).toBeTruthy();
    await act(() => router.navigate(-1));

    expect(await screen.findByRole("heading", { level: 1, name: "Saved Games" })).toBeTruthy();
  });

  it("labels the filter input and has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderAt("/players");

    expect(screen.getByLabelText(FILTER_LABEL)).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});

const storedRegistryModule = "../playerRegistry/storedPlayerRegistry";
const ADD_LABEL = "Add new player";
const LIST_NAME = /registered players/i;

function submitName(value: string) {
  const input = screen.getByLabelText(ADD_LABEL) as HTMLInputElement;
  fireEvent.change(input, { target: { value } });
  fireEvent.submit(input.form as HTMLFormElement);
}

function listedNames() {
  const region = screen.getByRole("region", { name: LIST_NAME });
  return within(region).queryAllByRole("listitem").map((row) => row.textContent);
}

async function storeWithPlayers(names: string[]) {
  const { createStoredPlayerRegistry } = await import(/* @vite-ignore */ storedRegistryModule);
  const store = createInMemoryLocalStore();
  const registry = createStoredPlayerRegistry(store);
  names.forEach((name) => registry.registerPlayer(name));
  return store;
}

describe("Player Registry list", () => {
  it("shows a name registered through the registry API (as a game session would) when /players is opened", async () => {
    const store = await storeWithPlayers(["Sofia"]);

    await renderAt("/players", [], { store });

    expect(listedNames()).toEqual(["Sofia"]);
  });

  it("shows a name submitted through the Add new player form in the list", async () => {
    await renderAt("/players");

    submitName("Player One");

    expect(listedNames()).toEqual(["Player One"]);
    expect((await within(screen.getByRole("main")).findByRole("status")).textContent).toMatch(/added/i);
  });

  it("clears the input after a name is added", async () => {
    await renderAt("/players");

    submitName("Player One");

    expect((screen.getByLabelText(ADD_LABEL) as HTMLInputElement).value).toBe("");
  });

  it("re-rendering /players over the same storage shows the stored names", async () => {
    const store = createInMemoryLocalStore();
    const firstVisit = await renderAt("/players", [], { store });
    submitName("Sofia");
    submitName("Player One");
    firstVisit.unmount();

    await renderAt("/players", [], { store: createInMemoryLocalStore(store.backing) });

    expect(listedNames()).toEqual(["Player One", "Sofia"]);
  });

  it("submitting 'sofia' shows one 'Sofia' row and an 'already saved' status", async () => {
    const store = await storeWithPlayers(["Sofia"]);
    await renderAt("/players", [], { store });

    submitName("sofia");

    expect(listedNames()).toEqual(["Sofia"]);
    expect((await within(screen.getByRole("main")).findByRole("status")).textContent).toMatch(/already saved/i);
  });

  it("refuses a blank submission with an alert and adds nothing", async () => {
    await renderAt("/players");

    submitName("   ");

    expect((await screen.findByRole("alert")).textContent).not.toBe("");
    expect(listedNames()).toEqual([]);
  });

  it("shows an empty state when nobody is registered", async () => {
    await renderAt("/players");

    expect(screen.getByText(/no players/i)).toBeTruthy();
  });

  it("keeps all 25 entries accessible in the scrollable list", async () => {
    const names = Array.from({ length: 25 }, (_, index) => `Player ${String(index + 1).padStart(2, "0")}`);
    await renderAt("/players", [], { store: await storeWithPlayers(names) });

    expect(listedNames()).toEqual(names);
  });

  it("narrows the list case-insensitively with the ?q= filter", async () => {
    const store = await storeWithPlayers(["Sofia", "Player One"]);

    await renderAt("/players?q=SOF", [], { store });

    expect(listedNames()).toEqual(["Sofia"]);
  });

  it("has no axe violations with 25 registered players", async () => {
    const { axe } = await import("jest-axe");
    const names = Array.from({ length: 25 }, (_, index) => `Player ${String(index + 1).padStart(2, "0")}`);
    const { container } = await renderAt("/players", [], { store: await storeWithPlayers(names) });

    expect((await axe(container)).violations).toEqual([]);
  });

  it("has no axe violations when the registry is empty", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderAt("/players");

    expect((await axe(container)).violations).toEqual([]);
  });
});
