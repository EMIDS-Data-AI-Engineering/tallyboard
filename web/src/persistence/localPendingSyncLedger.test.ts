// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { createScriptedRemote } from "../../tests/support/failingStores";
import { buildService, GAME_KEY, pendingKeys } from "../../tests/support/syncFixture";

const ledgerModule = "./localPendingSyncLedger";

describe("localPendingSyncLedger", () => {
  it("stores pending keys as a JSON array under tallyboard.sync.pending and survives a new ledger over the same backing", async () => {
    const { createLocalPendingSyncLedger } = await import(/* @vite-ignore */ ledgerModule);
    const local = createInMemoryLocalStore();
    createLocalPendingSyncLedger(local).add(GAME_KEY);

    expect(JSON.parse(local.backing.get("tallyboard.sync.pending") as string)).toEqual([GAME_KEY]);
    expect(createLocalPendingSyncLedger(createInMemoryLocalStore(local.backing)).keys()).toEqual([GAME_KEY]);
  });

  it("adds a key once and removes it", async () => {
    const { createLocalPendingSyncLedger } = await import(/* @vite-ignore */ ledgerModule);
    const local = createInMemoryLocalStore();
    const ledger = createLocalPendingSyncLedger(local);

    ledger.add(GAME_KEY);
    ledger.add(GAME_KEY);
    expect(pendingKeys(local)).toEqual([GAME_KEY]);

    ledger.remove(GAME_KEY);
    expect(pendingKeys(local)).toEqual([]);
  });

  it("is used by the service so a never-synced key is listed", async () => {
    const backend = createScriptedRemote();
    backend.setMode("hold");
    const { service, local } = await buildService(backend.remote);
    service.writeLocal(GAME_KEY, 1);
    void service.sync(GAME_KEY);

    expect(pendingKeys(local)).toEqual([GAME_KEY]);
  });
});
