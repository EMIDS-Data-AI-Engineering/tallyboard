export type SyncFailureReason = "unreachable" | "unconfigured";

/** What the host is told about the latest save of one game. */
export type SaveStatus =
  | { kind: "saved"; at: Date }
  | { kind: "local-failed" }
  | { kind: "sync-failed"; savedAt?: Date; reason: SyncFailureReason };
