import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const SCORE_MODULES = ["currentRound.ts", "recordScore.ts", "removeScore.ts", "advanceRound.ts", "isRoundFullyScored.ts", "unscoredPlayers.ts", "hasGameStarted.ts", "restoreScore.ts", "roundsPlayed.ts", "ScoreChange.ts"];
const OUTWARD_IMPORT =
  /from\s+["'](react|react-dom|react-router-dom|[^"']*screens\/[^"']*|[^"']*persistence\/(?!ports["'])[^"']*)["']/;

function importLines(file: string) {
  const source = readFileSync(resolve(webRoot, "src/games", file), "utf8");
  return source.split("\n").filter((line) => /^\s*(import|export)\b.*\bfrom\b/.test(line));
}

describe("score entry domain dependency rule", () => {
  it.each(SCORE_MODULES)("%s exists and imports no React, router, screen or persistence module", (file) => {
    const offending = importLines(file).filter((line) => OUTWARD_IMPORT.test(line));

    expect(offending).toEqual([]);
  });
});
