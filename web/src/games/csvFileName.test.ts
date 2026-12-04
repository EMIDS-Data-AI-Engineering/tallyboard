import { describe, expect, it } from "vitest";

// Loaded at call time so a missing module fails the calling test only.
const fileNameModule = "./csvFileName";
const loadCsvFileName = async () => (await import(/* @vite-ignore */ fileNameModule)).csvFileName;

describe("csvFileName", () => {
  it("AC1 slugs the game name and appends the date", async () => {
    const csvFileName = await loadCsvFileName();

    expect(csvFileName("Friday Rummy", "2026-01-05")).toBe("friday-rummy-2026-01-05.csv");
  });

  it("AC1 collapses punctuation and surrounding spaces into single hyphens", async () => {
    const csvFileName = await loadCsvFileName();

    expect(csvFileName("  Rock & Roll!! Night  ", "2026-01-05")).toBe("rock-roll-night-2026-01-05.csv");
  });

  it.each([[""], ["???"], ["   "]])("AC1 uses 'game' when the name %j leaves an empty slug", async (name) => {
    const csvFileName = await loadCsvFileName();

    expect(csvFileName(name, "2026-01-05")).toBe("game-2026-01-05.csv");
  });

  it("AC1 drops the date part when the date label is empty", async () => {
    const csvFileName = await loadCsvFileName();

    expect(csvFileName("Friday Rummy", "")).toBe("friday-rummy.csv");
  });

  it("AC1 gives 'game.csv' when both the slug and the date are empty", async () => {
    const csvFileName = await loadCsvFileName();

    expect(csvFileName("", "")).toBe("game.csv");
  });

  it("AC1 never puts a path separator or quote in the file name", async () => {
    const csvFileName = await loadCsvFileName();

    expect(csvFileName('a/b\\c"d', "2026-01-05")).toMatch(/^[a-z0-9-]+\.csv$/);
  });
});
