import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./support/contrast";
import { webRoot } from "./webRoot";

const NORMAL_TEXT_MINIMUM = 4.5;
const UI_BOUNDARY_MINIMUM = 3;
const source = (file: string) => readFileSync(resolve(webRoot, "src/screens", file), "utf8");

function token(name: string): string {
  const css = readFileSync(resolve(webRoot, "src/styles/tailwind.css"), "utf8");
  const found = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,6})`));
  if (!found) throw new Error(`Design token ${name} is not defined`);
  return found[1];
}

describe("round summary contrast", () => {
  it("AC1 the viewed round's text on accent-lilac meets the normal-text minimum", () => {
    expect(source("CumulativeStandingsTable.tsx")).toContain("bg-accent-lilac text-text");
    expect(contrastRatio(token("text"), token("accent-lilac"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });

  it("AC2 edit links and muted text meet the normal-text minimum on the card surface", () => {
    expect(contrastRatio(token("primary"), token("surface"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
    expect(contrastRatio(token("text-muted"), token("surface"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });

  it("AC1 the scroll region's border and focus ring meet the UI boundary minimum", () => {
    expect(source("CumulativeStandingsTable.tsx")).toContain("border-border");
    expect(contrastRatio(token("border"), token("surface"))).toBeGreaterThanOrEqual(UI_BOUNDARY_MINIMUM);
    expect(contrastRatio(token("focus"), token("surface"))).toBeGreaterThanOrEqual(UI_BOUNDARY_MINIMUM);
  });
});
