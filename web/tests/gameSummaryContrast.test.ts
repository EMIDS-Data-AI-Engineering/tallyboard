import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./support/contrast";
import { webRoot } from "./webRoot";

const NORMAL_TEXT_MINIMUM = 4.5;
const WINNER_BADGE_CLASSES = "bg-accent-lilac text-text";

function token(name: string): string {
  const css = readFileSync(resolve(webRoot, "src/styles/tailwind.css"), "utf8");
  const found = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,6})`));
  if (!found) throw new Error(`Design token ${name} is not defined`);
  return found[1];
}

describe("game summary contrast", () => {
  it("AC1 the Winner badge uses brand tokens only", () => {
    const source = readFileSync(resolve(webRoot, "src/screens/FinalStandingsTable.tsx"), "utf8");

    expect(source).toContain(WINNER_BADGE_CLASSES);
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
  });

  it("AC1 the Winner badge text on accent-lilac meets the normal-text minimum", () => {
    expect(readFileSync(resolve(webRoot, "src/screens/FinalStandingsTable.tsx"), "utf8")).toContain(WINNER_BADGE_CLASSES);
    expect(contrastRatio(token("text"), token("accent-lilac"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });
});
