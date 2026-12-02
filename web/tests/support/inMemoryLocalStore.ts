import type { LocalStore } from "../../src/persistence/ports";

/** Reusing one backing map across stores simulates a browser restart: the data outlives the registry. */
export function createInMemoryLocalStore(backing: Map<string, string> = new Map()): LocalStore & {
  readonly backing: Map<string, string>;
} {
  return {
    backing,
    read(key) {
      const raw = backing.get(key);
      return raw === undefined ? null : JSON.parse(raw);
    },
    write(key, value) {
      backing.set(key, JSON.stringify(value));
    },
    keys(prefix) {
      return [...backing.keys()].filter((key) => key.startsWith(prefix));
    },
  };
}
