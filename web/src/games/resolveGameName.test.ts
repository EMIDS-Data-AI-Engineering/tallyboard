import { describe, expect, it } from "vitest";

const resolveGameNameModule = "./resolveGameName";
const NOW = new Date(2026, 11, 1, 14, 30);
const DEFAULT_NAME = "Game 2026-12-01 14:30";
const MAX_NAME_LENGTH = 60;

async function resolve(input: string): Promise<string> {
  const { resolveGameName } = await import(/* @vite-ignore */ resolveGameNameModule);
  return resolveGameName(input, NOW);
}

describe("resolveGameName", () => {
  it("returns the trimmed name when one is given", async () => {
    expect(await resolve("  Friday Rummy  ")).toBe("Friday Rummy");
  });

  it("uses the default name for an empty input", async () => {
    expect(await resolve("")).toBe(DEFAULT_NAME);
  });

  it("uses the default name for a whitespace-only input", async () => {
    expect(await resolve("   \t ")).toBe(DEFAULT_NAME);
  });

  it("keeps a name of exactly 60 characters", async () => {
    const name = "a".repeat(MAX_NAME_LENGTH);

    expect(await resolve(name)).toBe(name);
  });

  it("refuses a name of 61 characters", async () => {
    const { resolveGameName } = await import(/* @vite-ignore */ resolveGameNameModule);

    expect(() => resolveGameName("a".repeat(MAX_NAME_LENGTH + 1), NOW)).toThrow();
  });
});
