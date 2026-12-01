import { describe, expect, it } from "vitest";

const gameSessionModule = "./GameSession";

describe("createGameSession", () => {
  it("builds id, name and an ISO createdAt from the injected clock", async () => {
    const { createGameSession } = await import(/* @vite-ignore */ gameSessionModule);
    const moment = new Date("2026-01-05T09:07:00.000Z");

    const session = createGameSession({ id: "game-42", name: "Friday Rummy", clock: () => moment });

    expect(session).toEqual({ id: "game-42", name: "Friday Rummy", createdAt: "2026-01-05T09:07:00.000Z" });
  });
});
