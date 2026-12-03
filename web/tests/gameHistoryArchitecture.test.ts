import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const OUTWARD_IMPORT = /from\s+["'](react|react-dom|react-router-dom|[^"']*screens\/[^"']*|[^"']*persistence\/(?!ports["'])[^"']*)["']/;
const EDIT_COMPONENTS = ["RoundScoresTable", "RoundScoresCard", "FinalStandingsTable"];

const importLines = (path: string): string[] =>
  readFileSync(resolve(webRoot, path), "utf8")
    .split("\n")
    .filter((line) => /\bfrom\b/.test(line));

describe("game history dependency rule", () => {
  it("AC1 the roundByRoundBreakdown domain module imports no React, router, screen or persistence module", () => {
    const offending = importLines("src/games/roundByRoundBreakdown.ts").filter((line) => OUTWARD_IMPORT.test(line));

    expect(offending).toEqual([]);
  });

  it.each(["src/screens/GameHistoryDetailScreen.tsx", "src/screens/RoundByRoundTable.tsx"])("AC2 %s imports no score-editing component", (path) => {
    const offending = importLines(path).filter((line) => EDIT_COMPONENTS.some((component) => line.includes(component)));

    expect(offending).toEqual([]);
  });
});
