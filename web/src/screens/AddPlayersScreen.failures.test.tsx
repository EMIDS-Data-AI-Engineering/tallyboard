// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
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
});
