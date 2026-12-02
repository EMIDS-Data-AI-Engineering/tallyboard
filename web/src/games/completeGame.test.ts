import { describe, expect, it } from "vitest";

const completeGameModule = "./completeGame";

const COMPLETION_TIME = new Date("2026-01-05T10:00:00.000Z");
const clock = () => COMPLETION_TIME;
const activeSession = {
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia"],
  scores: [],
  completedAt: null,
  round: 1,
};

describe("completeGame", () => {
  it("stamps the completion time from the injected clock", async () => {
    const { completeGame } = await import(/* @vite-ignore */ completeGameModule);

    expect(completeGame(activeSession, clock).completedAt).toBe(COMPLETION_TIME.toISOString());
  });

  it("returns a new session and leaves the original active", async () => {
    const { completeGame } = await import(/* @vite-ignore */ completeGameModule);

    const completed = completeGame(activeSession, clock);

    expect(completed).not.toBe(activeSession);
    expect(activeSession.completedAt).toBeNull();
    expect(completed.roster).toEqual(activeSession.roster);
  });

  it("refuses to complete a game that has already ended", async () => {
    const { completeGame } = await import(/* @vite-ignore */ completeGameModule);
    const completed = completeGame(activeSession, clock);

    expect(() => completeGame(completed, clock)).toThrow();
  });
});

describe("isGameActive", () => {
  it("is true while the game has no completion time", async () => {
    const { isGameActive } = await import(/* @vite-ignore */ completeGameModule);

    expect(isGameActive(activeSession)).toBe(true);
  });

  it("is false once the game has a completion time", async () => {
    const { isGameActive } = await import(/* @vite-ignore */ completeGameModule);

    expect(isGameActive({ ...activeSession, completedAt: COMPLETION_TIME.toISOString() })).toBe(false);
  });
});
