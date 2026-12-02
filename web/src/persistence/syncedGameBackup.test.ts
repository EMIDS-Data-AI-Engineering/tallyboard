// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { sessionWith } from "../../tests/support/scoreEntryScreen";
import { createScriptedRemote, fixedClock } from "../../tests/support/failingStores";
import { buildService } from "../../tests/support/syncFixture";

const backupModule = "./syncedGameBackup";
const boardModule = "../games/saveStatusBoard";
const session = sessionWith([{ player: "Sofia", round: 1, points: 10 }]);
const GAME_KEY = `tallyboard.game:${session.id}`;

async function buildBackup(remote: ReturnType<typeof createScriptedRemote>["remote"]) {
  const { service, local } = await buildService(remote);
  const { createSaveStatusBoard } = await import(/* @vite-ignore */ boardModule);
  const { createSyncedGameBackup } = await import(/* @vite-ignore */ backupModule);
  const board = createSaveStatusBoard();
  return { backup: createSyncedGameBackup({ persistence: service, board, clock: fixedClock }), board, local, service };
}

describe("syncedGameBackup", () => {
  it("restores a game by id from the backend copy", async () => {
    const { backup, local } = await buildBackup(createScriptedRemote({ [GAME_KEY]: session }).remote);

    const result = await backup.restore(session.id);

    expect(result).toMatchObject({ status: "restored", session });
    expect(local.read(GAME_KEY)).toEqual(session);
  });

  it("restores a legacy record with the defaults the session parser applies", async () => {
    const { id, name, createdAt, roster, scores } = session;
    const legacy = { id, name, createdAt, roster, scores };
    const { backup } = await buildBackup(createScriptedRemote({ [GAME_KEY]: legacy }).remote);

    const result = await backup.restore(session.id);

    expect(result).toMatchObject({ status: "restored", session: { id, completedAt: null, round: 1 } });
  });

  it("is unavailable when the backend holds no usable copy", async () => {
    const { backup } = await buildBackup(createScriptedRemote({ [GAME_KEY]: { id: "x", roster: [1] } }).remote);

    expect(await backup.restore(session.id)).toMatchObject({ status: "unavailable" });
  });

  it("retry clears the sync warning once the backend acknowledges the local copy", async () => {
    const backend = createScriptedRemote();
    const { backup, board, service } = await buildBackup(backend.remote);
    service.writeLocal(GAME_KEY, session);
    board.record(session.id, { kind: "sync-failed", savedAt: fixedClock(), reason: "unreachable" });

    await backup.retry(session.id);

    expect(backend.records.get(GAME_KEY)).toEqual(session);
    expect(board.get(session.id)).toMatchObject({ kind: "saved" });
  });

  it("retry keeps the warning when the backend still fails", async () => {
    const backend = createScriptedRemote();
    backend.setMode("fail");
    const { backup, board, service } = await buildBackup(backend.remote);
    service.writeLocal(GAME_KEY, session);

    await backup.retry(session.id);

    expect(board.get(session.id)).toMatchObject({ kind: "sync-failed", reason: "unreachable" });
  });
});
