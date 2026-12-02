// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { createScriptedRemote, flushPromises } from "../../tests/support/failingStores";
import { buildService, GAME_KEY, pendingKeys, rejectionOf } from "../../tests/support/syncFixture";

describe("persistenceService sync", () => {
  it("two rapid saves where the first PUT resolves last leave the newest copy on the backend", async () => {
    const backend = createScriptedRemote();
    backend.setMode("hold");
    const { service } = await buildService(backend.remote);

    service.writeLocal(GAME_KEY, { v: 1 });
    const first = service.sync(GAME_KEY);
    service.writeLocal(GAME_KEY, { v: 2 });
    const second = service.sync(GAME_KEY);

    expect(backend.held).toHaveLength(1);
    backend.held[0].acknowledge();
    await flushPromises();
    backend.held[1]?.acknowledge();
    await Promise.all([first, second]);

    expect(backend.records.get(GAME_KEY)).toEqual({ v: 2 });
    expect(backend.puts).toHaveLength(2);
  });

  it("sends the current local copy even when sync is asked while nothing else changed", async () => {
    const backend = createScriptedRemote();
    const { service } = await buildService(backend.remote);
    service.writeLocal(GAME_KEY, { v: 7 });

    await service.sync(GAME_KEY);

    expect(backend.puts).toEqual([{ key: GAME_KEY, value: { v: 7 } }]);
  });

  it("retry sends the current local copy and clears the ledger only on acknowledgement", async () => {
    const backend = createScriptedRemote();
    backend.setMode("fail");
    const { service, local } = await buildService(backend.remote);
    service.writeLocal(GAME_KEY, { v: 1 });

    const failure = await rejectionOf(service.sync(GAME_KEY));

    expect(failure).toMatchObject({ kind: "sync-failed", localValueKept: true });
    expect(pendingKeys(local)).toEqual([GAME_KEY]);

    service.writeLocal(GAME_KEY, { v: 2 });
    backend.setMode("ack");
    await service.retryPending();

    expect(backend.records.get(GAME_KEY)).toEqual({ v: 2 });
    expect(pendingKeys(local)).toEqual([]);
  });

  it("keeps the key pending while the PUT is unacknowledged", async () => {
    const backend = createScriptedRemote();
    backend.setMode("hold");
    const { service, local } = await buildService(backend.remote);
    service.writeLocal(GAME_KEY, { v: 1 });

    const syncing = service.sync(GAME_KEY);

    expect(pendingKeys(local)).toEqual([GAME_KEY]);
    backend.held[0].acknowledge();
    await syncing;
    expect(pendingKeys(local)).toEqual([]);
  });

  it("rejects with sync-unconfigured and keeps the local value when no backend is configured", async () => {
    const backend = createScriptedRemote();
    backend.setMode("unconfigured");
    const { service, local } = await buildService(backend.remote);
    service.writeLocal(GAME_KEY, { v: 1 });

    const failure = await rejectionOf(service.sync(GAME_KEY));

    expect(failure).toMatchObject({ kind: "sync-unconfigured", localValueKept: true });
    expect(local.read(GAME_KEY)).toEqual({ v: 1 });
  });

  it("retries keys left pending by an earlier page load", async () => {
    const backend = createScriptedRemote();
    backend.setMode("fail");
    const first = await buildService(backend.remote);
    first.service.writeLocal(GAME_KEY, { v: 3 });
    await rejectionOf(first.service.sync(GAME_KEY));

    backend.setMode("ack");
    const reopened = await buildService(backend.remote, first.local);
    await reopened.service.retryPending();

    expect(backend.records.get(GAME_KEY)).toEqual({ v: 3 });
  });

  it("writeLocal throws local-write-failed when the value cannot be stored", async () => {
    const { withFailingWrites } = await import("../../tests/support/failingStores");
    const { createInMemoryLocalStore } = await import("../../tests/support/inMemoryLocalStore");
    const { service } = await buildService(createScriptedRemote().remote, withFailingWrites(createInMemoryLocalStore()));

    expect(() => service.writeLocal(GAME_KEY, { v: 1 })).toThrowError(expect.objectContaining({ kind: "local-write-failed" }));
  });
});
