import { describe, expect, it } from "vitest";

// Loaded at call time so a missing name fails the calling test only.
const noticesModule = "./GameNotices";

describe("saved game count labels", () => {
  it("AC1 labels players in singular and plural", async () => {
    const { playerCountLabel } = await import(/* @vite-ignore */ noticesModule);

    expect([playerCountLabel(1), playerCountLabel(3), playerCountLabel(0)]).toEqual(["1 player", "3 players", "0 players"]);
  });

  it("AC1 labels rounds in singular and plural", async () => {
    const { roundCountLabel } = await import(/* @vite-ignore */ noticesModule);

    expect([roundCountLabel(1), roundCountLabel(2), roundCountLabel(0)]).toEqual(["1 round", "2 rounds", "0 rounds"]);
  });
});
