import { describe, expect, it } from "vitest";
import { PENDING_LEDGER_KEY } from "../../tests/support/syncFixture";
import { gameKeysIn, gamesNumbered, localStoreWith, storedRetentionOver } from "../../tests/support/savedGameLimit";
import { PersistenceError } from "../persistence/persistenceError";

describe("storedSavedGameRetention", () => {
  it("offers the oldest stored game when five are stored", async () => {
    const { retention } = await storedRetentionOver(localStoreWith(gamesNumbered(5)));

    expect(retention.findGameToOverwrite()).toMatchObject({ id: "game-1", readable: true });
  });

  it("offers nothing when fewer than five games are stored", async () => {
    const { retention } = await storedRetentionOver(localStoreWith(gamesNumbered(4)));

    expect(retention.findGameToOverwrite()).toBeNull();
  });

  it("offers an unreadable stored game as the oldest", async () => {
    const local = localStoreWith(gamesNumbered(4));
    local.backing.set("tallyboard.game:broken", "{broken");
    const { retention } = await storedRetentionOver(local);

    expect(retention.findGameToOverwrite()).toEqual({ readable: false, id: "broken" });
  });

  it("removes the game's key and its pending-sync entry", async () => {
    const local = localStoreWith(gamesNumbered(5));
    const { retention, ledger } = await storedRetentionOver(local);
    ledger.add("tallyboard.game:game-1");
    ledger.add("tallyboard.game:game-2");

    retention.removeSavedGame("game-1");

    expect(gameKeysIn(local)).not.toContain("tallyboard.game:game-1");
    expect(gameKeysIn(local)).toHaveLength(4);
    expect(local.read(PENDING_LEDGER_KEY)).toEqual(["tallyboard.game:game-2"]);
  });

  it("throws instead of reporting no games when storage cannot be listed", async () => {
    const local = localStoreWith(gamesNumbered(5));
    const unlistable = {
      ...local,
      keys: () => {
        throw new PersistenceError("local-read-failed", "Browser storage cannot list its keys.");
      },
    };
    const { retention } = await storedRetentionOver(unlistable as typeof local);

    expect(() => retention.findGameToOverwrite()).toThrow(PersistenceError);
  });
});
