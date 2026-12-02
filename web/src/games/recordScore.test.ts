import { describe, expect, it } from "vitest";

const recordScoreModule = "./recordScore";
const completeGameModule = "./completeGame";

const baseSession = (scores: { player: string; round: number; points: number }[] = [], completedAt: string | null = null) => ({
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia", "Jane Doe"],
  scores,
  completedAt,
  round: 1,
});

async function record(session: ReturnType<typeof baseSession>, points: number, player = "Sofia", round = 1) {
  const { recordScore } = await import(/* @vite-ignore */ recordScoreModule);
  return recordScore(session, { player, round, points });
}

describe("recordScore", () => {
  it("AC2 records a negative integer as the player's single score for the round", async () => {
    const updated = await record(baseSession(), -5);

    expect(updated.scores).toEqual([{ player: "Sofia", round: 1, points: -5 }]);
  });

  it("accepts zero", async () => {
    const updated = await record(baseSession(), 0);

    expect(updated.scores).toEqual([{ player: "Sofia", round: 1, points: 0 }]);
  });

  it("AC3 replacing a score leaves exactly one entry for that player and round", async () => {
    const updated = await record(baseSession([{ player: "Sofia", round: 1, points: 10 }]), 7);

    expect(updated.scores).toEqual([{ player: "Sofia", round: 1, points: 7 }]);
  });

  it("leaves other players and other rounds untouched", async () => {
    const others = [
      { player: "Jane Doe", round: 1, points: 4 },
      { player: "Sofia", round: 2, points: 9 },
    ];

    const updated = await record(baseSession([{ player: "Sofia", round: 1, points: 10 }, ...others]), 7);

    expect(updated.scores).toEqual(expect.arrayContaining([...others, { player: "Sofia", round: 1, points: 7 }]));
    expect(updated.scores).toHaveLength(3);
  });

  it("does not mutate the session it is given", async () => {
    const session = baseSession([{ player: "Sofia", round: 1, points: 10 }]);

    await record(session, 7);

    expect(session.scores).toEqual([{ player: "Sofia", round: 1, points: 10 }]);
  });

  it.each([1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 2])(
    "AC4 refuses the non-integer points value %s",
    async (points) => {
      const { recordScore } = await import(/* @vite-ignore */ recordScoreModule);

      expect(() => recordScore(baseSession(), { player: "Sofia", round: 1, points })).toThrow();
    },
  );

  it("refuses to score a game that has ended", async () => {
    const { completeGame } = await import(/* @vite-ignore */ completeGameModule);
    const ended = completeGame(baseSession(), () => new Date(0));

    const { recordScore } = await import(/* @vite-ignore */ recordScoreModule);

    expect(() => recordScore(ended, { player: "Sofia", round: 1, points: 5 })).toThrow();
  });
});
