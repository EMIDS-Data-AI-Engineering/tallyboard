import { describe, expect, it } from "vitest";

const summaryRoundModule = "./summaryRound";
const CURRENT_ROUND = 3;

async function validated(param: string | undefined): Promise<number | null> {
  const { summaryRound } = await import(/* @vite-ignore */ summaryRoundModule);
  return summaryRound(param, { round: CURRENT_ROUND });
}

describe("summaryRound", () => {
  it.each([["1", 1], ["2", 2], ["3", 3]])("AC1 accepts %s within the rounds played", async (text, expected) => {
    expect(await validated(text)).toBe(expected);
  });

  it.each(["0", "4", "-1", "1.5", "abc", "", "2x", " 2", "1e0"])("AC1 refuses %j", async (text) => {
    expect(await validated(text)).toBeNull();
  });

  it("AC1 refuses a missing round", async () => {
    expect(await validated(undefined)).toBeNull();
  });
});
