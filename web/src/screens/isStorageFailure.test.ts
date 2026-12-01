import { describe, expect, it } from "vitest";
import { InvalidGameSessionError } from "../games/GameSession";
import { PersistenceError } from "../persistence/persistenceError";
import { isStorageFailure } from "./isStorageFailure";

describe("isStorageFailure", () => {
  it("recognises persistence failures and corrupt stored sessions", () => {
    expect(isStorageFailure(new PersistenceError("local-read-failed", "x"))).toBe(true);
    expect(isStorageFailure(new InvalidGameSessionError("bad"))).toBe(true);
  });

  it("does not swallow other errors", () => {
    expect(isStorageFailure(new TypeError("bug"))).toBe(false);
  });
});
