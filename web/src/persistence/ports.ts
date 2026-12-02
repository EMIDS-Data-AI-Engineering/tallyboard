export interface LocalStore {
  /** Returns the stored value, or null when the key is absent. Throws PersistenceError on unreadable data. */
  read(key: string): unknown | null;
  /** Throws PersistenceError("local-write-failed") when the value cannot be stored. */
  write(key: string, value: unknown): void;
  /** Lists the stored keys that start with the prefix. Throws PersistenceError("local-read-failed") when the storage cannot enumerate. */
  keys(prefix: string): string[];
}

/** Remembers which keys the backend has not yet acknowledged, so a reload does not forget them. */
export interface PendingSyncLedger {
  keys(): string[];
  add(key: string): void;
  remove(key: string): void;
}

export interface RecordAcknowledgement {
  key: string;
  stored_at: string;
}

export interface RemoteRecordStore {
  put(key: string, value: unknown): Promise<RecordAcknowledgement | unknown>;
  /** Resolves null when the backend holds no record for the key. */
  get(key: string): Promise<unknown | null>;
}

/** A local store that can also forget a key. */
export interface RemovableLocalStore extends LocalStore {
  /** Throws PersistenceError("local-write-failed") when the key cannot be removed. */
  remove(key: string): void;
}
