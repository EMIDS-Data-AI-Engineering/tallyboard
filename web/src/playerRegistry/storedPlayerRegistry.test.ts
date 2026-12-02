import { describe, expect, it } from "vitest";
import { PersistenceError } from "../persistence/persistenceError";
import type { LocalStore } from "../persistence/ports";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";

const playerNameModule = "./playerName";
const registryModule = "./storedPlayerRegistry";
const STORAGE_KEY = "tallyboard.player-registry.v1";

async function registryOver(store: LocalStore) {
  const { createStoredPlayerRegistry } = await import(/* @vite-ignore */ registryModule);
  return createStoredPlayerRegistry(store);
}

async function namesIn(registry: { listPlayers(): { name: string }[] }) {
  return registry.listPlayers().map((player) => player.name);
}

describe("stored player registry", () => {
  it("lists nothing when no player was ever registered", async () => {
    const registry = await registryOver(createInMemoryLocalStore());

    expect(await namesIn(registry)).toEqual([]);
  });

  it("listPlayers includes a newly registered name", async () => {
    const registry = await registryOver(createInMemoryLocalStore());

    const registration = registry.registerPlayer("Sofia");

    expect(registration).toEqual({ player: { name: "Sofia" }, created: true });
    expect(await namesIn(registry)).toEqual(["Sofia"]);
  });

  it("a fresh registry over the same storage still lists every previously registered name", async () => {
    const store = createInMemoryLocalStore();
    const firstVisit = await registryOver(store);
    ["Sofia", "Player One", "Player Two"].forEach((name) => firstVisit.registerPlayer(name));

    const afterRestart = await registryOver(createInMemoryLocalStore(store.backing));

    expect(await namesIn(afterRestart)).toEqual(["Player One", "Player Two", "Sofia"]);
  });

  it("persists under the versioned storage key", async () => {
    const store = createInMemoryLocalStore();
    (await registryOver(store)).registerPlayer("Sofia");

    expect(store.backing.has(STORAGE_KEY)).toBe(true);
  });

  it("registering 'sofia' when 'Sofia' exists reuses the canonical entry and adds no duplicate", async () => {
    const registry = await registryOver(createInMemoryLocalStore());
    registry.registerPlayer("Sofia");

    const registration = registry.registerPlayer("sofia");

    expect(registration).toEqual({ player: { name: "Sofia" }, created: false });
    expect(await namesIn(registry)).toEqual(["Sofia"]);
  });

  it("keeps the canonical entry across a restart after a differently cased registration", async () => {
    const store = createInMemoryLocalStore();
    const firstVisit = await registryOver(store);
    firstVisit.registerPlayer("Sofia");
    firstVisit.registerPlayer("SOFIA");

    const afterRestart = await registryOver(createInMemoryLocalStore(store.backing));

    expect(await namesIn(afterRestart)).toEqual(["Sofia"]);
  });

  it("lists names sorted A to Z", async () => {
    const registry = await registryOver(createInMemoryLocalStore());
    ["charlie", "Alice", "bob"].forEach((name) => registry.registerPlayer(name));

    expect(await namesIn(registry)).toEqual(["Alice", "bob", "charlie"]);
  });

  it("refuses a blank name and stores nothing", async () => {
    const { InvalidPlayerNameError } = await import(/* @vite-ignore */ playerNameModule);
    const store = createInMemoryLocalStore();
    const registry = await registryOver(store);

    expect(() => registry.registerPlayer("  ")).toThrow(InvalidPlayerNameError);
    expect(store.backing.size).toBe(0);
  });

  it.each([
    ["an object", { name: "Sofia" }],
    ["a number", 42],
    ["an array of non-strings", [1, 2]],
  ])("raises PersistenceError rather than an empty list when stored data is %s", async (_label, corrupt) => {
    const store = createInMemoryLocalStore();
    store.write(STORAGE_KEY, corrupt);
    const registry = await registryOver(store);

    expect(() => registry.listPlayers()).toThrow(PersistenceError);
  });

  it("raises PersistenceError when the stored data cannot be read", async () => {
    const unreadable: LocalStore = {
      read() {
        throw new PersistenceError("local-read-failed", "unreadable");
      },
      keys: () => [],
      write() {},
    };
    const registry = await registryOver(unreadable);

    expect(() => registry.listPlayers()).toThrow(PersistenceError);
  });

  it("surfaces a write failure instead of pretending the player was saved", async () => {
    const readOnly: LocalStore = {
      read: () => null,
      keys: () => [],
      write() {
        throw new PersistenceError("local-write-failed", "full");
      },
    };
    const registry = await registryOver(readOnly);

    expect(() => registry.registerPlayer("Sofia")).toThrow(PersistenceError);
  });
});
