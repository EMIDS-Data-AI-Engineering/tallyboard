import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./support/contrast";
import { webRoot } from "./webRoot";

const NORMAL_TEXT_MINIMUM = 4.5;
const HISTORY_SOURCES = ["src/screens/GameHistoryDetailScreen.tsx", "src/screens/RoundByRoundTable.tsx"];
const RAW_HEX = /#[0-9a-fA-F]{3,8}\b/;

// The app ships the light theme only. The approved brand pack's dark palette is
// measured here so a dark theme cannot adopt these pairings unchecked.
const BRAND_DARK_TEXT = "#F7ECF3";
const BRAND_DARK_ACCENT_LILAC = "#3E2F5E";

const read = (path: string) => readFileSync(resolve(webRoot, path), "utf8");

function lightToken(name: string): string {
  const found = read("src/styles/tailwind.css").match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,6})`));
  if (!found) throw new Error(`Design token ${name} is not defined`);
  return found[1];
}

describe("game history detail contrast", () => {
  it.each(HISTORY_SOURCES)("AC4 %s uses brand tokens only, with no raw hex colour", (path) => {
    expect(read(path)).not.toMatch(RAW_HEX);
  });

  it("AC4 text and muted text on the surface meet 4.5:1 in the light palette", () => {
    const source = HISTORY_SOURCES.map(read).join("\n");

    expect(source).toMatch(/bg-surface/);
    expect(source).toMatch(/text-text-muted/);
    expect(contrastRatio(lightToken("text"), lightToken("surface"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
    expect(contrastRatio(lightToken("text-muted"), lightToken("surface"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });

  it("AC4 the status label's text on accent-lilac meets 4.5:1 in the light and brand dark palettes", () => {
    const source = HISTORY_SOURCES.map(read).join("\n");

    expect(source).toMatch(/bg-accent-lilac[^"`']*text-text|text-text[^"`']*bg-accent-lilac/);
    expect(contrastRatio(lightToken("text"), lightToken("accent-lilac"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
    expect(contrastRatio(BRAND_DARK_TEXT, BRAND_DARK_ACCENT_LILAC)).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });
});
