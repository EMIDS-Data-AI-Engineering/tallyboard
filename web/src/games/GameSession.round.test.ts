import { describe, expect, it } from "vitest";

const gameSessionModule = "./GameSession";
const sessionStoreModule = "./GameSessionStore";

const BASE_RECORD = { id: "game-1", name: "Friday Rummy", createdAt: "2026-01-05T09:07:00.000Z", roster: ["Sofia"], scores: [] };

async function parse(record: unknown) {
  const { parseGameSession } = await import(/* @vite-ignore */ gameSessionModule);
  return parseGameSession(record);
}

describe("GameSession round", () => {
  it("a newly created session starts in round 1", async () => {
    const { createGameSession } = await import(/* @vite-ignore */ gameSessionModule);

    expect(createGameSession({ id: "game-2", name: "Spades", clock: () => new Date(0) }).round).toBe(1);
  });

  it("AC3 a stored round survives save and parse, including an advanced round with no scores", async () => {
    const { createLocalGameSessionStore } = await import(/* @vite-ignore */ sessionStoreModule);
    const backing = new Map<string, unknown>();
    const local = { read: (key: string) => backing.get(key) ?? null, write: (key: string, value: unknown) => void backing.set(key, value) };
    const store = createLocalGameSessionStore(local);

    store.save({ ...BASE_RECORD, completedAt: null, round: 4 });

    expect(store.find("game-1")?.round).toBe(4);
  });

  it("an older record without round defaults to its highest scored round, or 1", async () => {
    const scored = [
      { player: "Sofia", round: 1, points: 3 },
      { player: "Sofia", round: 3, points: 4 },
    ];

    expect((await parse({ ...BASE_RECORD, scores: scored })).round).toBe(3);
    expect((await parse(BASE_RECORD)).round).toBe(1);
  });

  it("refuses a round that is not a positive whole number", async () => {
    const { InvalidGameSessionError } = await import(/* @vite-ignore */ gameSessionModule);

    for (const round of [0, -1, 1.5, "2", Number.NaN]) {
      await expect(parse({ ...BASE_RECORD, round })).rejects.toBeInstanceOf(InvalidGameSessionError);
    }
  });
});
