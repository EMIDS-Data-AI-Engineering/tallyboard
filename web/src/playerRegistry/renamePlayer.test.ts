import { describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { replaceName } from "./registryEntries";
import { createStoredPlayerRegistry } from "./storedPlayerRegistry";

const namesIn = (registry: ReturnType<typeof createStoredPlayerRegistry>) =>
  registry.listPlayers().map((player) => player.name);

describe("replaceName", () => {
  it("swaps a misspelling for the corrected name", () => {
    expect(replaceName(["Sofa", "Player One"], "Sofa", "Sofia")).toEqual(["Player One", "Sofia"]);
  });

  it("applies a case-only correction", () => {
    expect(replaceName(["sofia"], "sofia", "Sofia")).toEqual(["Sofia"]);
  });

  it("adds the corrected name when the old one was never stored", () => {
    expect(replaceName(["Player One"], "Sofa", "  Sofia ")).toEqual(["Player One", "Sofia"]);
  });

  it("keeps a single entry when the corrected name already exists", () => {
    expect(replaceName(["Sofa", "Sofia"], "Sofa", "sofia")).toEqual(["Sofia"]);
  });
});

describe("stored registry renamePlayer", () => {
  it("persists the correction so the misspelling is gone next session", () => {
    const store = createInMemoryLocalStore();
    const registry = createStoredPlayerRegistry(store);
    registry.registerPlayer("Sofa");

    registry.renamePlayer("Sofa", "Sofia");

    expect(namesIn(createStoredPlayerRegistry(store))).toEqual(["Sofia"]);
  });

  it("persists a case-only correction", () => {
    const registry = createStoredPlayerRegistry(createInMemoryLocalStore());
    registry.registerPlayer("sofia");

    registry.renamePlayer("sofia", "Sofia");

    expect(namesIn(registry)).toEqual(["Sofia"]);
  });
});
