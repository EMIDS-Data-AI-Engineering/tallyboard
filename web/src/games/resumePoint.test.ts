import { describe, expect, it } from "vitest";
import { sessionWith } from "../../tests/support/scoreEntryScreen";

const resumePointModule = "./resumePoint";
const ENDED_AT = "2026-01-05T10:00:00.000Z";
const THREE_PLAYERS = ["Sofia", "Jane Doe", "Marco"];

async function pointOf(session: unknown) {
  const { resumePoint } = await import(/* @vite-ignore */ resumePointModule);
  return resumePoint(session);
}

describe("resumePoint", () => {
  it("classifies a round where every player has a score as complete", async () => {
    const session = sessionWith([
      { player: "Sofia", round: 1, points: 3 },
      { player: "Jane Doe", round: 1, points: 5 },
    ]);

    expect(await pointOf(session)).toEqual({ kind: "complete", round: 1 });
  });

  it("classifies a round with some players scored as partial", async () => {
    const point = await pointOf(sessionWith([{ player: "Sofia", round: 1, points: 3 }]));

    expect(point).toEqual({ kind: "partial", round: 1, unscoredPlayers: ["Jane Doe"] });
  });

  it("partial round lists unscored players in roster order", async () => {
    const session = { ...sessionWith([{ player: "Jane Doe", round: 1, points: 5 }]), roster: THREE_PLAYERS };

    expect(await pointOf(session)).toEqual({ kind: "partial", round: 1, unscoredPlayers: ["Sofia", "Marco"] });
  });

  it("an advanced round with no scores yet is partial with every player unscored", async () => {
    const session = sessionWith([{ player: "Sofia", round: 1, points: 3 }], null, 2);

    expect(await pointOf(session)).toEqual({ kind: "partial", round: 2, unscoredPlayers: ["Sofia", "Jane Doe"] });
  });

  it("classifies a round 1 game with no scores as not started", async () => {
    expect(await pointOf(sessionWith())).toEqual({ kind: "notStarted" });
  });

  it("classifies a game with an empty roster and no scores as not started", async () => {
    expect(await pointOf({ ...sessionWith(), roster: [] })).toEqual({ kind: "notStarted" });
  });

  it("classifies a game with a completion time as ended, even when every player is scored", async () => {
    const session = sessionWith([{ player: "Sofia", round: 1, points: 3 }, { player: "Jane Doe", round: 1, points: 5 }], ENDED_AT);

    expect(await pointOf(session)).toEqual({ kind: "ended" });
  });

  it("does not change the session it classifies", async () => {
    const session = sessionWith([{ player: "Sofia", round: 1, points: 3 }]);
    const snapshot = JSON.stringify(session);

    await pointOf(session);

    expect(JSON.stringify(session)).toBe(snapshot);
  });
});
