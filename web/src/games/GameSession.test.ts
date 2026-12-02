import { describe, expect, it } from "vitest";

const gameSessionModule = "./GameSession";

describe("createGameSession", () => {
  it("builds id, name and an ISO createdAt from the injected clock", async () => {
    const { createGameSession } = await import(/* @vite-ignore */ gameSessionModule);
    const moment = new Date("2026-01-05T09:07:00.000Z");

    const session = createGameSession({ id: "game-42", name: "Friday Rummy", clock: () => moment });

    expect(session).toEqual({ id: "game-42", name: "Friday Rummy", createdAt: "2026-01-05T09:07:00.000Z", roster: [], scores: [], completedAt: null, round: 1 });
  });
});

describe("game session roster", () => {
  it("starts with an empty roster when created", async () => {
    const { createGameSession } = await import(/* @vite-ignore */ gameSessionModule);

    const session = createGameSession({ id: "game-42", name: "Friday Rummy", clock: () => new Date() });

    expect(session.roster).toEqual([]);
  });

  it("withRoster returns a copy carrying the roster and leaves the original untouched", async () => {
    const { createGameSession, withRoster } = await import(/* @vite-ignore */ gameSessionModule);
    const session = createGameSession({ id: "game-42", name: "Friday Rummy", clock: () => new Date() });

    const updated = withRoster(session, ["Sofia", "Player One"]);

    expect(updated.roster).toEqual(["Sofia", "Player One"]);
    expect(session.roster).toEqual([]);
  });

  it("parseGameSession accepts a valid stored record", async () => {
    const { parseGameSession } = await import(/* @vite-ignore */ gameSessionModule);
    const record = { id: "g", name: "N", createdAt: "2026-01-05T09:07:00.000Z", roster: ["Sofia"] };

    expect(parseGameSession(record)).toEqual({ ...record, scores: [], completedAt: null, round: 1 });
  });

  it("parseGameSession treats a legacy record without a roster as an empty roster", async () => {
    const { parseGameSession } = await import(/* @vite-ignore */ gameSessionModule);

    expect(parseGameSession({ id: "g", name: "N", createdAt: "2026-01-05T09:07:00.000Z" }).roster).toEqual([]);
  });

  it("parseGameSession rejects malformed input with a descriptive error", async () => {
    const { parseGameSession } = await import(/* @vite-ignore */ gameSessionModule);
    const malformed = [null, { id: "g" }, { id: "g", name: "N", createdAt: "x", roster: "Sofia" }];

    for (const record of malformed) {
      expect(() => parseGameSession(record)).toThrowError(expect.not.objectContaining({ name: "TypeError" }));
    }
  });
});
