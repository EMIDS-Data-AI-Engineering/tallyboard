// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { sessionWith } from "../../tests/support/scoreEntryScreen";
import { createScriptedRemote, flushPromises, withFailingWrites } from "../../tests/support/failingStores";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { buildAutoSavingStore } from "../../tests/support/syncFixture";

const session = sessionWith([{ player: "Sofia", round: 1, points: 10 }]);
const GAME_KEY = `tallyboard.game:${session.id}`;

describe("autoSavingGameSessionStore", () => {
  it("writes locally and records Saved before returning, without awaiting the backend PUT", async () => {
    const backend = createScriptedRemote();
    backend.setMode("hold");
    const { store, board, local } = await buildAutoSavingStore(backend.remote);

    store.save(session);

    expect(local.read(GAME_KEY)).toEqual(session);
    expect(board.get(session.id)).toMatchObject({ kind: "saved" });
    expect(backend.held).toHaveLength(1);
  });

  it("finds the saved session again", async () => {
    const { store } = await buildAutoSavingStore(createScriptedRemote().remote);

    store.save(session);

    expect(store.find(session.id)).toEqual(session);
  });

  it("records local-failed, rethrows and sends nothing when the local write fails", async () => {
    const backend = createScriptedRemote();
    const { store, board } = await buildAutoSavingStore(backend.remote, withFailingWrites(createInMemoryLocalStore()));

    expect(() => store.save(session)).toThrow();

    expect(board.get(session.id)).toMatchObject({ kind: "local-failed" });
    expect(backend.puts).toEqual([]);
  });

  it("records sync-failed unreachable when the backend cannot be reached", async () => {
    const backend = createScriptedRemote();
    backend.setMode("fail");
    const { store, board } = await buildAutoSavingStore(backend.remote);

    store.save(session);
    await flushPromises();

    expect(board.get(session.id)).toMatchObject({ kind: "sync-failed", reason: "unreachable" });
  });

  it("records sync-failed unconfigured when no backend is configured", async () => {
    const backend = createScriptedRemote();
    backend.setMode("unconfigured");
    const { store, board } = await buildAutoSavingStore(backend.remote);

    store.save(session);
    await flushPromises();

    expect(board.get(session.id)).toMatchObject({ kind: "sync-failed", reason: "unconfigured" });
  });

  it("retries other pending games on the next save and clears their warning", async () => {
    const backend = createScriptedRemote();
    backend.setMode("fail");
    const { store, board } = await buildAutoSavingStore(backend.remote);
    store.save(session);
    await flushPromises();

    backend.setMode("ack");
    store.save({ ...session, id: "g2" });
    await flushPromises();

    expect(backend.records.get(GAME_KEY)).toEqual(session);
    expect(board.get(session.id)).toMatchObject({ kind: "saved" });
  });
});
