import { describe, expect, it } from "vitest";
import { createLocalStorageStore } from "./localStorageStore";
import { PersistenceError } from "./persistenceError";

function fakeStorage(overrides: Record<string, unknown> = {}) {
  const items = new Map<string, string>([["kept", "1"], ["gone", "2"]]);
  const storage = {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
    key: (index: number) => [...items.keys()][index] ?? null,
    get length() {
      return items.size;
    },
    ...overrides,
  };
  return { items, storage };
}

type Removable = { remove(key: string): void };
const removableOver = (storage: object) => createLocalStorageStore(storage as Storage) as unknown as Removable;

describe("localStorageStore remove", () => {
  it("removes a stored key and leaves the others", () => {
    const { items, storage } = fakeStorage();

    removableOver(storage).remove("gone");

    expect([...items.keys()]).toEqual(["kept"]);
  });

  it("fails loudly when storage cannot remove", () => {
    const failing = fakeStorage({
      removeItem: () => {
        throw new Error("blocked");
      },
    });

    expect(() => removableOver(failing.storage).remove("gone")).toThrow(PersistenceError);
  });

  it("fails loudly when storage has no removeItem", () => {
    const { storage } = fakeStorage({ removeItem: undefined });

    expect(() => removableOver(storage).remove("gone")).toThrow(PersistenceError);
  });
});
