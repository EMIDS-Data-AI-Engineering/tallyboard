import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const OUTWARD_IMPORT = /from\s+["'](react|react-dom|react-router-dom|[^"']*screens\/[^"']*|[^"']*persistence\/(?!ports["'])[^"']*)["']/;
const EDITING_IMPORT = /RoundScoresTable|RoundScoresCard|FinalStandingsTable|ScoreEntryForm|PlayerScoreGrid|scoreEntryPath|resumeGamePath|useScoreEntry/;

const importLines = (path: string): string[] =>
  readFileSync(resolve(webRoot, path), "utf8")
    .split("\n")
    .filter((line) => /\bfrom\b/.test(line));

describe("game history list dependency rule", () => {
  it.each(["src/savedGames/completedGameHistory.ts", "src/routes/historyBackLink.ts"])("AC4 %s imports no React, router, screen or persistence code", (path) => {
    expect(importLines(path).filter((line) => OUTWARD_IMPORT.test(line))).toEqual([]);
  });

  it.each(["src/screens/GameHistoryScreen.tsx", "src/screens/GameHistoryEntry.tsx", "src/screens/PlayerTotalsList.tsx"])(
    "AC4 %s imports no score-editing component, scoreEntryPath or resume path",
    (path) => {
      expect(importLines(path).filter((line) => EDITING_IMPORT.test(line))).toEqual([]);
    },
  );
});
