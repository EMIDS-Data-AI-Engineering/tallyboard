import { describe, expect, it } from "vitest";

const removeScoreModule = "./removeScore";

describe("removeScore and the stored round", () => {
  it("deleting the only score in the highest round never lowers the stored round", async () => {
    const { removeScore } = await import(/* @vite-ignore */ removeScoreModule);
    const session = {
      id: "game-1",
      name: "Friday Rummy",
      createdAt: "2026-01-05T09:07:00.000Z",
      roster: ["Sofia"],
      scores: [
        { player: "Sofia", round: 1, points: 3 },
        { player: "Sofia", round: 2, points: 4 },
      ],
      completedAt: null,
      round: 2,
    };

    expect(removeScore(session, { player: "Sofia", round: 2 }).round).toBe(2);
  });
});
