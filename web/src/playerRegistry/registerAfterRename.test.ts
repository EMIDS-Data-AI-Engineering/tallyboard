import { describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { createStoredPlayerRegistry } from "./storedPlayerRegistry";

const namesIn = (registry: ReturnType<typeof createStoredPlayerRegistry>) =>
  registry.listPlayers().map((player) => player.name);

describe("registering a corrected roster name", () => {
  it("keeps the original saved player, which may be a different person", () => {
    const registry = createStoredPlayerRegistry(createInMemoryLocalStore());
    registry.registerPlayer("Sofia Bianchi");

    registry.registerPlayer("Sofia");

    expect(namesIn(registry)).toEqual(["Sofia", "Sofia Bianchi"]);
  });

  it("does not duplicate a name that is already saved", () => {
    const registry = createStoredPlayerRegistry(createInMemoryLocalStore());
    registry.registerPlayer("Jon");
    registry.registerPlayer("John");

    registry.registerPlayer("john");

    expect(namesIn(registry)).toEqual(["John", "Jon"]);
  });
});
