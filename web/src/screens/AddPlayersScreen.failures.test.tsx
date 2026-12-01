// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";

const STORAGE_KEY = "tallyboard.player-registry.v1";

afterEach(cleanup);

describe("AddPlayersScreen failures", () => {
  it("shows an alert when the registry cannot be read", async () => {
    const store = createInMemoryLocalStore();
    store.write(STORAGE_KEY, { not: "a list" });

    await renderAt(`/games/${SAMPLE_GAME_ID}/players`, [], { store });

    expect(screen.getByRole("heading", { name: "Add Players" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("could not be read");
  });

  it("leaves Confirm Players disabled when the registry cannot be read", async () => {
    const store = createInMemoryLocalStore();
    store.write(STORAGE_KEY, { not: "a list" });

    await renderAt(`/games/${SAMPLE_GAME_ID}/players`, [], { store });

    expect((screen.getByRole("button", { name: "Confirm Players" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
