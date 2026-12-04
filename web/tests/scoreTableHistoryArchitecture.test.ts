import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const TABLE_MODULES_CHANGED_BY_SCORE_TABLE = /\b(ScoreTable\w*|ScoreboardScreen|useScoreTable|scoreCellId)\b/;

describe("Game History detail stays separate from the score table", () => {
  it("AC12 GameHistoryDetailScreen imports neither ScoreTable nor any other table module the score table changed", () => {
    const source = readFileSync(resolve(webRoot, "src/screens/GameHistoryDetailScreen.tsx"), "utf8");
    const importLines = source.split("\n").filter((line) => /^\s*import\b.*\bfrom\b/.test(line));

    expect(importLines.filter((line) => TABLE_MODULES_CHANGED_BY_SCORE_TABLE.test(line))).toEqual([]);
  });
});
