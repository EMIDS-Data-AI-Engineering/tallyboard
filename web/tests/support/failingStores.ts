import { PersistenceError } from "../../src/persistence/persistenceError";
import type { LocalStore, RemoteRecordStore } from "../../src/persistence/ports";

export const SAVE_TIME = new Date(2026, 0, 5, 9, 7);
export const fixedClock = () => SAVE_TIME;

/** A LocalStore that reads from the wrapped store but refuses every write, like a full quota. */
export function withFailingWrites(inner: LocalStore): LocalStore {
  return {
    ...inner,
    read: (key) => inner.read(key),
    keys: (prefix) => inner.keys(prefix),
    write: () => {
      throw new PersistenceError("local-write-failed", "Storage is full.");
    },
  };
}

export type RemoteMode = "ack" | "fail" | "unconfigured" | "hold";

export interface PutRecord {
  key: string;
  value: unknown;
}

interface HeldPut extends PutRecord {
  acknowledge(): void;
  reject(): void;
}

/** A scripted backend: records every PUT and GET, and can acknowledge, fail, or hold each PUT until released. */
export function createScriptedRemote(initial: Record<string, unknown> = {}) {
  const records = new Map<string, unknown>(Object.entries(initial));
  const puts: PutRecord[] = [];
  const gets: string[] = [];
  const held: HeldPut[] = [];
  const state = { mode: "ack" as RemoteMode };

  const remote: RemoteRecordStore = {
    put(key, value) {
      puts.push({ key, value });
      if (state.mode === "fail") return Promise.reject(new PersistenceError("sync-failed", "offline"));
      if (state.mode === "unconfigured") return Promise.reject(new PersistenceError("sync-unconfigured", "no url"));
      if (state.mode === "ack") return Promise.resolve(store(key, value));
      return new Promise((resolve, reject) => {
        held.push({
          key,
          value,
          acknowledge: () => resolve(store(key, value)),
          reject: () => reject(new PersistenceError("sync-failed", "offline")),
        });
      });
    },
    get(key) {
      gets.push(key);
      return Promise.resolve(records.has(key) ? records.get(key) : null);
    },
  };

  function store(key: string, value: unknown) {
    records.set(key, value);
    return { key, stored_at: "2026-01-05T09:07:00Z" };
  }

  return { remote, records, puts, gets, held, setMode: (mode: RemoteMode) => (state.mode = mode) };
}

/** Lets promise continuations queued by the code under test run. */
export const flushPromises = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
