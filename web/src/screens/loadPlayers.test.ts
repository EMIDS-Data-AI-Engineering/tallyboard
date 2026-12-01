import { describe, expect, it } from "vitest";
import { PersistenceError } from "../persistence/persistenceError";

const loaderModule = "./loadPlayers";
const loadLoader = () => import(/* @vite-ignore */ loaderModule);

function registryThatThrows(failure: Error) {
  return {
    listPlayers: () => {
      throw failure;
    },
    registerPlayer: () => {
      throw failure;
    },
  };
}

describe("loadPlayers", () => {
  it("returns the stored players as a successful load", async () => {
    const { loadPlayers } = await loadLoader();
    const registry = { listPlayers: () => [{ name: "Sofia" }], registerPlayer: () => ({ player: { name: "Sofia" }, created: false }) };

    expect(loadPlayers(registry)).toEqual({ players: [{ name: "Sofia" }], failed: false });
  });

  it("turns a PersistenceError into a failed load with no players", async () => {
    const { loadPlayers } = await loadLoader();
    const registry = registryThatThrows(new PersistenceError("local-read-failed", "Unreadable."));

    expect(loadPlayers(registry)).toEqual({ players: [], failed: true });
  });

  it("re-throws any other error", async () => {
    const { loadPlayers } = await loadLoader();

    expect(() => loadPlayers(registryThatThrows(new TypeError("boom")))).toThrow("boom");
  });
});
