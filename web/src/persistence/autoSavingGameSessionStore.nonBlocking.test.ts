// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadLargeGameSession, loadPerformanceBudget } from "../../tests/support/largeGameScreens";
import { createScriptedRemote, withFailingWrites } from "../../tests/support/failingStores";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { buildAutoSavingStore } from "../../tests/support/syncFixture";
import { createLocalStorageStore } from "./localStorageStore";

beforeEach(() => window.localStorage.clear());
afterEach(() => window.localStorage.clear());

const GAME_KEY = "tallyboard.game:game-1";

describe("autoSavingGameSessionStore does not block on anything but the local write", () => {
  it("AC4 hands the caller nothing to wait for and returns while the remote put is still pending", async () => {
    const session = await loadLargeGameSession();
    const backend = createScriptedRemote();
    backend.setMode("hold");
    const { store, local } = await buildAutoSavingStore(backend.remote);

    const returned = store.save(session);

    expect(returned).toBeUndefined();
    expect(local.read(GAME_KEY)).toEqual(session);
    expect(backend.held).toHaveLength(1);
  });

  it("AC4 writes locally before any remote call is made", async () => {
    const session = await loadLargeGameSession();
    const order: string[] = [];
    const backend = createScriptedRemote();
    const spiedRemote = { ...backend.remote, put: (key: string, value: unknown) => (order.push("remote"), backend.remote.put(key, value)) };
    const inner = createInMemoryLocalStore();
    const local = { ...inner, write: (key: string, value: unknown) => (order.push("local"), inner.write(key, value)) };
    const { store } = await buildAutoSavingStore(spiedRemote, local);

    store.save(session);

    expect(order[0]).toBe("local");
  });

  it("AC4 writes a 12-player, 20-round game to localStorage in under one frame at the median", async () => {
    const { FRAME_BUDGET_MS, TIMING_RUNS, medianDurationMs } = await loadPerformanceBudget();
    const session = await loadLargeGameSession();
    const { store } = await buildAutoSavingStore(createScriptedRemote().remote, createLocalStorageStore(window.localStorage));
    const durations: number[] = [];

    for (let run = 0; run < TIMING_RUNS; run++) {
      const started = performance.now();
      store.save(session);
      durations.push(performance.now() - started);
    }

    expect(medianDurationMs(durations)).toBeLessThan(FRAME_BUDGET_MS);
  });

  it("AC4 still refuses a failed local write inline and sends nothing to the backend", async () => {
    const session = await loadLargeGameSession();
    const backend = createScriptedRemote();
    const { store, board } = await buildAutoSavingStore(backend.remote, withFailingWrites(createInMemoryLocalStore()));

    expect(() => store.save(session)).toThrow();

    expect(board.get(session.id)).toMatchObject({ kind: "local-failed" });
    expect(backend.puts).toEqual([]);
  });

  it("AC2 keeps the game saved locally while the backend never answers", async () => {
    const session = await loadLargeGameSession();
    const backend = createScriptedRemote();
    backend.setMode("hold");
    const { store, board } = await buildAutoSavingStore(backend.remote);

    store.save(session);

    expect(board.get(session.id)).toMatchObject({ kind: "saved" });
    expect(store.find(session.id)).toEqual(session);
  });
});
