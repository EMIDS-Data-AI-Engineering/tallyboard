import { describe, expect, it } from "vitest";

const consequenceModule = "./resetConsequence";
const ROSTER = ["Sofia", "Jane Doe"];

async function consequenceFor(scoreCount: number, roster: readonly string[] = ROSTER): Promise<string> {
  const { resetConsequenceText } = await import(/* @vite-ignore */ consequenceModule);
  return resetConsequenceText(scoreCount, roster);
}

describe("resetConsequenceText", () => {
  it("names the number of scores removed in the plural", async () => {
    expect(await consequenceFor(5)).toMatch(/\b5 scores\b/);
  });

  it("names a single score in the singular", async () => {
    const text = await consequenceFor(1);

    expect(text).toMatch(/\b1 score\b/);
    expect(text).not.toMatch(/\b1 scores\b/);
  });

  it("names zero scores when only the round was advanced", async () => {
    expect(await consequenceFor(0)).toMatch(/\b0 scores\b/);
  });

  it("says the game returns to Round 1", async () => {
    expect(await consequenceFor(5)).toMatch(/Round 1/);
  });

  it("says the players stay", async () => {
    expect(await consequenceFor(5)).toMatch(/players? (stay|remain)|stay in the game/i);
  });

  it("says the reset cannot be undone", async () => {
    expect(await consequenceFor(5)).toMatch(/cannot be undone/i);
  });
});
