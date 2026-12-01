import { describe, expect, it } from "vitest";

const storeModule = "./GameSessionStore";
const SESSION = { id: "game-7", name: "Friday Rummy", createdAt: "2026-12-01T14:30:00.000Z" };

function recordingLocalStore() {
  const writes: Array<[string, unknown]> = [];
  return {
    writes,
    read: () => null,
    write: (key: string, value: unknown) => {
      writes.push([key, value]);
    },
  };
}

describe("localGameSessionStore", () => {
  it("writes the session under tallyboard.game:<id>", async () => {
    const { localGameSessionStore } = await import(/* @vite-ignore */ storeModule);
    const local = recordingLocalStore();

    await localGameSessionStore(local).save(SESSION);

    expect(local.writes).toEqual([["tallyboard.game:game-7", SESSION]]);
  });

  it("rejects when the local write fails", async () => {
    const { localGameSessionStore } = await import(/* @vite-ignore */ storeModule);
    const failing = {
      read: () => null,
      write: () => {
        throw new Error("local-write-failed");
      },
    };

    await expect(localGameSessionStore(failing).save(SESSION)).rejects.toThrow("local-write-failed");
  });
});
