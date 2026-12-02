import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./support/contrast";
import { webRoot } from "./webRoot";

const NORMAL_TEXT_MINIMUM = 4.5;
const UI_BOUNDARY_MINIMUM = 3;
const RAW_HEX_COLOUR = /#[0-9a-fA-F]{3,8}\b/;
const FILES_TOUCHED_BY_LEADER_HIGHLIGHT = [
  "src/games/leadingPlayers.ts",
  "src/components/cardSurface.ts",
  "src/components/Card.tsx",
  "src/screens/PlayerScoreGrid.tsx",
  "src/screens/ScoreboardScreen.tsx",
];
const read = (relativePath: string) => readFileSync(resolve(webRoot, relativePath), "utf8");

function token(name: string): string {
  const found = read("src/styles/tailwind.css").match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,6})`));
  if (!found) throw new Error(`Design token ${name} is not defined`);
  return found[1];
}

describe("leader highlight contrast", () => {
  it("AC1 Leader badge text meets 4.5:1 and the highlighted border meets 3:1 against surface", () => {
    expect(read("src/screens/PlayerScoreGrid.tsx")).toContain("bg-accent-lilac");
    expect(read("src/components/cardSurface.ts")).toContain("border-primary");
    expect(contrastRatio(token("text"), token("accent-lilac"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
    expect(contrastRatio(token("primary"), token("surface"))).toBeGreaterThanOrEqual(UI_BOUNDARY_MINIMUM);
  });

  it("AC1 files added by TAL-26 contain no raw hex colours", () => {
    expect(read("src/games/leadingPlayers.ts")).toContain("leadingPlayers");
    const offending = FILES_TOUCHED_BY_LEADER_HIGHLIGHT.filter((file) => RAW_HEX_COLOUR.test(read(file)));

    expect(offending).toEqual([]);
  });
});
