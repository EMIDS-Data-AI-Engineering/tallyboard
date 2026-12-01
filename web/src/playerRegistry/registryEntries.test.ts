import { describe, expect, it } from "vitest";

const playerNameModule = "./playerName";
const entriesModule = "./registryEntries";

describe("addOrReuseName", () => {
  it("submitting 'sofia' when 'Sofia' exists reuses 'Sofia' and adds no entry", async () => {
    const { addOrReuseName } = await import(/* @vite-ignore */ entriesModule);

    const result = addOrReuseName(["Sofia"], "sofia");

    expect(result).toEqual({ names: ["Sofia"], name: "Sofia", created: false });
  });

  it("never overwrites the stored spelling with the newly typed one", async () => {
    const { addOrReuseName } = await import(/* @vite-ignore */ entriesModule);

    expect(addOrReuseName(["Sofia"], "SOFIA").names).toEqual(["Sofia"]);
  });

  it("adds a new normalised name when no entry matches", async () => {
    const { addOrReuseName } = await import(/* @vite-ignore */ entriesModule);

    const result = addOrReuseName(["Sofia"], "  Player   One ");

    expect(result).toEqual({ names: ["Sofia", "Player One"], name: "Player One", created: true });
  });

  it("does not mutate the list it was given", async () => {
    const { addOrReuseName } = await import(/* @vite-ignore */ entriesModule);
    const original = Object.freeze(["Sofia"]);

    expect(() => addOrReuseName(original, "Player One")).not.toThrow();
    expect(original).toEqual(["Sofia"]);
  });

  it("refuses a blank name", async () => {
    const { addOrReuseName } = await import(/* @vite-ignore */ entriesModule);
    const { InvalidPlayerNameError } = await import(/* @vite-ignore */ playerNameModule);

    expect(() => addOrReuseName(["Sofia"], "   ")).toThrow(InvalidPlayerNameError);
  });
});

describe("sortNames", () => {
  it("orders names A to Z regardless of casing", async () => {
    const { sortNames } = await import(/* @vite-ignore */ entriesModule);

    expect(sortNames(["charlie", "Alice", "bob"])).toEqual(["Alice", "bob", "charlie"]);
  });

  it("does not mutate its input", async () => {
    const { sortNames } = await import(/* @vite-ignore */ entriesModule);
    const original = Object.freeze(["b", "a"]);

    expect(sortNames(original)).toEqual(["a", "b"]);
    expect(original).toEqual(["b", "a"]);
  });
});

describe("filterNames", () => {
  it("matches the query case-insensitively as a substring", async () => {
    const { filterNames } = await import(/* @vite-ignore */ entriesModule);

    expect(filterNames(["Alice", "Malik", "Bob"], "ALI")).toEqual(["Alice", "Malik"]);
  });

  it("returns every name for an empty query", async () => {
    const { filterNames } = await import(/* @vite-ignore */ entriesModule);

    expect(filterNames(["Alice", "Bob"], "")).toEqual(["Alice", "Bob"]);
  });

  it("returns nothing when no name matches", async () => {
    const { filterNames } = await import(/* @vite-ignore */ entriesModule);

    expect(filterNames(["Alice"], "zed")).toEqual([]);
  });
});
