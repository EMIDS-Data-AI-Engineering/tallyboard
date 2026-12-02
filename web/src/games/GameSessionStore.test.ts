import { describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { PersistenceError } from "../persistence/persistenceError";
import type { LocalStore } from "../persistence/ports";

const storeModule = "./GameSessionStore";
const SESSION = { id: "game-42", name: "Friday Rummy", createdAt: "2026-01-05T09:07:00.000Z" };

function unwritableLocalStore(): LocalStore {
  return {
    read: () => null,
    keys: () => [],
    write: () => {
      throw new PersistenceError("local-write-failed", "storage is full");
    },
  };
}

describe("local game session store", () => {
  it("writes the session under tallyboard.game:<id> through the LocalStore", async () => {
    const { createLocalGameSessionStore } = await import(/* @vite-ignore */ storeModule);
    const local = createInMemoryLocalStore();

    createLocalGameSessionStore(local).save(SESSION);

    expect(local.read("tallyboard.game:game-42")).toEqual(SESSION);
  });

  it("lets local-write-failed propagate", async () => {
    const { createLocalGameSessionStore } = await import(/* @vite-ignore */ storeModule);
    const store = createLocalGameSessionStore(unwritableLocalStore());

    expect(() => store.save(SESSION)).toThrowError(expect.objectContaining({ kind: "local-write-failed" }));
  });
});

describe("in-memory game session store", () => {
  it("finds a saved session by id", async () => {
    const { createInMemoryGameSessionStore } = await import(/* @vite-ignore */ storeModule);
    const store = createInMemoryGameSessionStore();

    store.save(SESSION);

    expect(store.find("game-42")).toEqual(SESSION);
  });

  it("finds nothing for an unknown id", async () => {
    const { createInMemoryGameSessionStore } = await import(/* @vite-ignore */ storeModule);

    expect(createInMemoryGameSessionStore().find("missing")).toBeNull();
  });
});

describe("local game session store find", () => {
  const SESSION_WITH_ROSTER = { ...SESSION, roster: ["Sofia", "Player One"], scores: [], completedAt: null, round: 1 };

  it("local store finds a saved session with its roster", async () => {
    const { createLocalGameSessionStore } = await import(/* @vite-ignore */ storeModule);
    const store = createLocalGameSessionStore(createInMemoryLocalStore());

    store.save(SESSION_WITH_ROSTER);

    expect(store.find("game-42")).toEqual(SESSION_WITH_ROSTER);
  });

  it("finds nothing for an unknown id", async () => {
    const { createLocalGameSessionStore } = await import(/* @vite-ignore */ storeModule);

    expect(createLocalGameSessionStore(createInMemoryLocalStore()).find("missing")).toBeNull();
  });

  it("reads a record written before rosters existed as an empty roster", async () => {
    const { createLocalGameSessionStore } = await import(/* @vite-ignore */ storeModule);
    const local = createInMemoryLocalStore();
    local.write("tallyboard.game:game-42", SESSION);

    expect(createLocalGameSessionStore(local).find("game-42")?.roster).toEqual([]);
  });

  it("surfaces a PersistenceError when the stored data cannot be read", async () => {
    const { createLocalGameSessionStore } = await import(/* @vite-ignore */ storeModule);
    const unreadable: LocalStore = {
      read: () => {
        throw new PersistenceError("local-read-failed", "storage is unreadable");
      },
      keys: () => [],
      write: () => undefined,
    };

    expect(() => createLocalGameSessionStore(unreadable).find("game-42")).toThrowError(
      expect.objectContaining({ kind: "local-read-failed" }),
    );
  });
});
