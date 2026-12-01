import { describe, expect, it } from "vitest";

const resolveGameNameModule = "./resolveGameName";
const NOW = new Date(2026, 0, 5, 9, 7);
const DEFAULT_NAME = "Game 2026-01-05 09:07";
const MAXIMUM_NAME_LENGTH = 60;

async function resolve(raw: string) {
  const { resolveGameName } = await import(/* @vite-ignore */ resolveGameNameModule);
  return resolveGameName(raw, NOW);
}

describe("resolveGameName", () => {
  it("keeps a name after trimming surrounding whitespace", async () => {
    expect(await resolve("  Friday Rummy  ")).toMatchObject({ ok: true, name: "Friday Rummy" });
  });

  it("applies the default name when the name is blank", async () => {
    expect(await resolve("")).toMatchObject({ ok: true, name: DEFAULT_NAME });
  });

  it("applies the default name when the name is only whitespace", async () => {
    expect(await resolve("   \t ")).toMatchObject({ ok: true, name: DEFAULT_NAME });
  });

  it("keeps a name of exactly 60 characters", async () => {
    const name = "a".repeat(MAXIMUM_NAME_LENGTH);

    expect(await resolve(name)).toMatchObject({ ok: true, name });
  });

  it("refuses a name of 61 characters", async () => {
    const result = await resolve("a".repeat(MAXIMUM_NAME_LENGTH + 1));

    expect(result).toMatchObject({ ok: false });
    expect(result).not.toHaveProperty("name");
  });
});
