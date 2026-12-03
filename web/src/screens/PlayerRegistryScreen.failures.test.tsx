// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PersistenceError } from "../persistence/persistenceError";
import type { LocalStore } from "../persistence/ports";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt } from "../../tests/support/routing";

const STORAGE_KEY = "tallyboard.player-registry.v1";

afterEach(cleanup);

function submitName(name: string) {
  fireEvent.change(screen.getByLabelText("Add new player"), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Add player" }));
}

describe("Player Registry storage failures", () => {
  it("shows an alert instead of crashing when the stored registry is corrupt", async () => {
    const store = createInMemoryLocalStore();
    store.write(STORAGE_KEY, { not: "a list" });

    await renderAt("/players", [], { store });

    expect(screen.getByRole("heading", { name: "Player Registry" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("could not be read");
  });

  it("shows an alert and no success status when saving fails", async () => {
    const failingStore: LocalStore = {
      read: () => null,
      keys: () => [],
      write: () => {
        throw new PersistenceError("local-write-failed", "Storage is full.");
      },
    };
    await renderAt("/players", [], { store: failingStore });

    submitName("Sofia");

    expect(screen.getByRole("alert").textContent).toContain("could not be saved");
    expect(within(screen.getByRole("main")).getByRole("status").textContent).toBe("");
  });
});
