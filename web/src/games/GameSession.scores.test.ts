import { describe, expect, it } from "vitest";

const gameSessionModule = "./GameSession";

const LEGACY_RECORD = { id: "game-1", name: "Friday Rummy", createdAt: "2026-01-05T09:07:00.000Z", roster: ["Sofia"] };
const SAMPLE_ENTRY = { player: "Sofia", round: 1, points: 25 };

async function parse(record: unknown) {
  const { parseGameSession } = await import(/* @vite-ignore */ gameSessionModule);
  return parseGameSession(record);
}

async function expectRefused(record: unknown) {
  const { InvalidGameSessionError } = await import(/* @vite-ignore */ gameSessionModule);
  await expect(parse(record)).rejects.toBeInstanceOf(InvalidGameSessionError);
}

describe("GameSession scores and completion", () => {
  it("a record saved before scores existed loads with no scores and as active", async () => {
    const session = await parse(LEGACY_RECORD);

    expect(session.scores).toEqual([]);
    expect(session.completedAt).toBeNull();
  });

  it("a newly created session has no scores and is not completed", async () => {
    const { createGameSession } = await import(/* @vite-ignore */ gameSessionModule);

    const session = createGameSession({ id: "game-2", name: "Spades", clock: () => new Date(0) });

    expect(session.scores).toEqual([]);
    expect(session.completedAt).toBeNull();
  });

  it("keeps stored scores and completion time", async () => {
    const completedAt = "2026-01-05T10:00:00.000Z";

    const session = await parse({ ...LEGACY_RECORD, scores: [SAMPLE_ENTRY], completedAt });

    expect(session.scores).toEqual([SAMPLE_ENTRY]);
    expect(session.completedAt).toBe(completedAt);
  });

  it("refuses scores that are not a list", async () => {
    await expectRefused({ ...LEGACY_RECORD, scores: "lots" });
  });

  it("refuses a score entry whose points are not a number", async () => {
    await expectRefused({ ...LEGACY_RECORD, scores: [{ ...SAMPLE_ENTRY, points: "25" }] });
  });

  it("refuses a score entry without a player name", async () => {
    await expectRefused({ ...LEGACY_RECORD, scores: [{ round: 1, points: 25 }] });
  });

  it("refuses a completion time that is not text", async () => {
    await expectRefused({ ...LEGACY_RECORD, completedAt: 12345 });
  });
});
