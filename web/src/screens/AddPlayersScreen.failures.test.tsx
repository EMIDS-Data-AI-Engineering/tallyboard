// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PersistenceError } from "../persistence/persistenceError";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";

const STORAGE_KEY = "tallyboard.player-registry.v1";

afterEach(cleanup);

describe("Add Players storage failures", () => {
  it("unreadable registry shows an alert and Confirm Players stays disabled", async () => {
    const store = createInMemoryLocalStore();
    store.write(STORAGE_KEY, { not: "a list" });

    await renderAt(`/games/${SAMPLE_GAME_ID}/players`, [], { store });

    expect(screen.getByRole("heading", { level: 1, name: "Add Players" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("could not be read");
    expect((screen.getByRole("button", { name: "Confirm Players" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("AC2 a failed registry save on confirm shows an inline alert and stays on the screen", async () => {
    const store = createInMemoryLocalStore();
    const failingStore = {
      ...store,
      write() {
        throw new PersistenceError("local-write-failed", "quota exceeded");
      },
    };
    const { router } = await renderAt(`/games/${SAMPLE_GAME_ID}/players`, [], { store: failingStore });

    fireEvent.change(screen.getByLabelText(/^player name/i), { target: { value: "Jane Doe" } });
    fireEvent.click(screen.getByRole("button", { name: "Add new player to session" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Confirm Players" })));

    expect(screen.getByRole("alert").textContent).toMatch(/could not be saved/i);
    expect(router.state.location.pathname).toBe(`/games/${SAMPLE_GAME_ID}/players`);
  });
});
