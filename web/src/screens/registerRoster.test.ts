import { describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";

const registerRosterModule = "./registerRoster";
const storedRegistryModule = "../playerRegistry/storedPlayerRegistry";
const REGISTRY_KEY = "tallyboard.player-registry.v1";

describe("registerRoster", () => {
  it("AC2 registerRoster creates new names and reuses stored ones", async () => {
    const { registerRoster } = await import(/* @vite-ignore */ registerRosterModule);
    const { createStoredPlayerRegistry } = await import(/* @vite-ignore */ storedRegistryModule);
    const store = createInMemoryLocalStore();
    const registry = createStoredPlayerRegistry(store);
    registry.registerPlayer("Sofia");

    registerRoster(registry, ["Sofia", "Jane Doe"]);

    expect((store.read(REGISTRY_KEY) as string[]).sort()).toEqual(["Jane Doe", "Sofia"]);
  });

  it("AC4 registerRoster does not duplicate a name differing only in casing", async () => {
    const { registerRoster } = await import(/* @vite-ignore */ registerRosterModule);
    const { createStoredPlayerRegistry } = await import(/* @vite-ignore */ storedRegistryModule);
    const store = createInMemoryLocalStore();
    const registry = createStoredPlayerRegistry(store);
    registry.registerPlayer("Sofia");

    registerRoster(registry, ["SOFIA"]);

    expect(store.read(REGISTRY_KEY)).toEqual(["Sofia"]);
  });

  it("AC2 registerRoster lets a PersistenceError propagate", async () => {
    const { registerRoster } = await import(/* @vite-ignore */ registerRosterModule);
    const { PersistenceError } = await import("../persistence/persistenceError");
    const registry = {
      listPlayers: () => [],
      registerPlayer() {
        throw new PersistenceError("local-write-failed", "full");
      },
    };

    expect(() => registerRoster(registry, ["Jane Doe"])).toThrow(PersistenceError);
  });
});
