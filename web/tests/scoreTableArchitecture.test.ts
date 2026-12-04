import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const read = (file: string) => readFileSync(resolve(webRoot, file), "utf8");
const OUTWARD_IMPORT = /from\s+["'](react|react-dom|react-router-dom|[^"']*screens\/[^"']*|[^"']*persistence\/(?!ports["'])[^"']*)["']/;

describe("score table architecture", () => {
  it("AC5 the route table registers no Score Entry route and the Score Entry screen is gone", () => {
    expect(existsSync(resolve(webRoot, "src/screens/ScoreEntryScreen.tsx"))).toBe(false);
    expect(read("src/routes/routeTable.tsx")).not.toMatch(/ScoreEntry/);
    expect(read("src/routes/routePaths.ts")).not.toMatch(/scoreEntry/i);
  });

  it("AC2 applyCellEntry exists and stays free of React, router, screen and persistence imports", () => {
    const imports = read("src/games/applyCellEntry.ts").split("\n").filter((line) => /^\s*(import|export)\b.*\bfrom\b/.test(line));

    expect(imports.filter((line) => OUTWARD_IMPORT.test(line))).toEqual([]);
  });
});
