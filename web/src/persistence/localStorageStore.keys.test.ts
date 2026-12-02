// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";

const storeModule = "./localStorageStore";

beforeEach(() => window.localStorage.clear());

describe("localStorageStore keys", () => {
  it("lists only the keys that start with the prefix", async () => {
    const { createLocalStorageStore } = await import(/* @vite-ignore */ storeModule);
    const store = createLocalStorageStore(window.localStorage);
    store.write("tallyboard.game:a", 1);
    store.write("tallyboard.game:b", 2);
    store.write("tallyboard.players", 3);

    expect([...store.keys("tallyboard.game:")].sort()).toEqual(["tallyboard.game:a", "tallyboard.game:b"]);
  });

  it("refuses with local-read-failed when the storage cannot enumerate its keys", async () => {
    const { createLocalStorageStore } = await import(/* @vite-ignore */ storeModule);
    const store = createLocalStorageStore({ getItem: () => null, setItem: () => undefined } as unknown as Storage);

    expect(() => store.keys("x")).toThrowError(expect.objectContaining({ kind: "local-read-failed" }));
  });
});
