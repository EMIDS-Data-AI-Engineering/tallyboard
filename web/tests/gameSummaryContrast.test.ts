import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./support/contrast";
import { webRoot } from "./webRoot";

const NORMAL_TEXT_MINIMUM = 4.5;
const WINNER_BADGE_CLASSES = "bg-accent-lilac text-text";

// The app ships the light theme only. The approved brand pack's dark palette is
// measured here so a dark theme cannot adopt the badge pairing unchecked.
const BRAND_DARK_TEXT = "#F7ECF3";
const BRAND_DARK_ACCENT_LILAC = "#3E2F5E";

function lightToken(name: string): string {
  const css = readFileSync(resolve(webRoot, "src/styles/tailwind.css"), "utf8");
  const found = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,6})`));
  if (!found) throw new Error(`Design token ${name} is not defined`);
  return found[1];
}

function finalStandingsSource(): string {
  return readFileSync(resolve(webRoot, "src/screens/FinalStandingsTable.tsx"), "utf8");
}

describe("game summary contrast", () => {
  it("AC1 the Winner badge uses brand tokens only", () => {
    expect(finalStandingsSource()).toContain(WINNER_BADGE_CLASSES);
    expect(finalStandingsSource()).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
  });

  it("AC1 the Winner badge text on accent-lilac meets the normal-text minimum", () => {
    expect(finalStandingsSource()).toContain(WINNER_BADGE_CLASSES);
    expect(contrastRatio(lightToken("text"), lightToken("accent-lilac"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });

  it("AC1 the Winner badge text on accent-lilac meets the normal-text minimum in the brand dark palette", () => {
    expect(contrastRatio(BRAND_DARK_TEXT, BRAND_DARK_ACCENT_LILAC)).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });
});
