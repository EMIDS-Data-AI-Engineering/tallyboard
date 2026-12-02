// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { sessionWith } from "../../tests/support/scoreEntryScreen";
import { createScriptedRemote, flushPromises } from "../../tests/support/failingStores";
import { buildAutoSavingStore } from "../../tests/support/syncFixture";

const scores = [{ player: "Sofia", round: 1, points: 10 }];
const GAME_KEY = "tallyboard.game:game-1";

async function savedBackendCopy(session: ReturnType<typeof sessionWith>) {
  const backend = createScriptedRemote();
  const { store } = await buildAutoSavingStore(backend.remote);
  store.save(session);
  await flushPromises();
  return backend.records.get(GAME_KEY);
}

describe("autoSavingGameSessionStore save paths", () => {
  it("End Game completedAt reaches the sync", async () => {
    const ended = sessionWith(scores, "2026-01-05T10:00:00.000Z");

    expect(await savedBackendCopy(ended)).toMatchObject({ completedAt: "2026-01-05T10:00:00.000Z" });
  });

  it("an advanced round reaches the sync", async () => {
    const advanced = sessionWith(scores, null, 2);

    expect(await savedBackendCopy(advanced)).toMatchObject({ round: 2 });
  });
});
