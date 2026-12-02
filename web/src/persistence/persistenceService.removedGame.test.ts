// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { createScriptedRemote } from "../../tests/support/failingStores";
import { gameNumber, localStoreWith, storedRetentionOver } from "../../tests/support/savedGameLimit";
import { buildService } from "../../tests/support/syncFixture";

describe("persistenceService with a removed game", () => {
  it("does not retry a removed game", async () => {
    const backend = createScriptedRemote();
    backend.setMode("fail");
    const local = localStoreWith([]);
    const { service } = await buildService(backend.remote, local);
    const { retention } = await storedRetentionOver(local);
    const removed = gameNumber(1);
    const kept = gameNumber(2);
    service.writeLocal(`tallyboard.game:${removed.id}`, removed);
    service.writeLocal(`tallyboard.game:${kept.id}`, kept);
    await Promise.allSettled([service.sync(`tallyboard.game:${removed.id}`), service.sync(`tallyboard.game:${kept.id}`)]);
    backend.puts.length = 0;

    retention.removeSavedGame(removed.id);
    await service.retryPending();

    expect(backend.puts.map((put) => put.key)).toEqual([`tallyboard.game:${kept.id}`]);
  });
});
