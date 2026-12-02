import { PersistenceError } from "./persistenceError";
import type { RemovableLocalStore } from "./ports";

type StorageLike = Pick<Storage, "getItem" | "setItem"> & Partial<Pick<Storage, "key" | "length" | "removeItem">>;

export function createLocalStorageStore(storage: StorageLike): RemovableLocalStore {
  return {
    read(key) {
      const raw = readRaw(storage, key);
      return raw === null ? null : parseStored(key, raw);
    },
    write(key, value) {
      try {
        storage.setItem(key, JSON.stringify(value));
      } catch {
        throw new PersistenceError("local-write-failed", `Could not save "${key}" to browser storage.`);
      }
    },
    remove(key) {
      removeItem(storage, key);
    },
    keys(prefix) {
      return storedKeys(storage).filter((key) => key.startsWith(prefix));
    },
  };
}

function removeItem(storage: StorageLike, key: string): void {
  try {
    if (typeof storage.removeItem !== "function") throw new Error("removeItem is unavailable");
    storage.removeItem(key);
  } catch {
    throw new PersistenceError("local-write-failed", `Could not remove "${key}" from browser storage.`);
  }
}

function readRaw(storage: Pick<Storage, "getItem">, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    throw new PersistenceError("local-read-failed", `Could not read "${key}" from browser storage.`);
  }
}

function parseStored(key: string, raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    throw new PersistenceError("local-read-failed", `The stored value for "${key}" is not valid JSON.`);
  }
}

function storedKeys(storage: StorageLike): string[] {
  const { length } = storage;
  if (typeof storage.key !== "function" || typeof length !== "number") {
    throw new PersistenceError("local-read-failed", "Browser storage cannot list its keys.");
  }
  const names = Array.from({ length }, (_unused, index) => storage.key?.(index) ?? null);
  return names.filter((name): name is string => name !== null);
}
