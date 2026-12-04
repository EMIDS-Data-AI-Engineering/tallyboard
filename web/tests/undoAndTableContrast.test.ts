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

describe("undo notice and round table contrast", () => {
  it("AC1 undo notice text and border meet WCAG contrast in the palette", () => {
    const notice = source("UndoNotice.tsx");

    expect(notice).toContain("bg-accent-lilac");
    expect(notice).toContain("border-secondary");
    expect(contrastRatio(token("text"), token("accent-lilac"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
    expect(contrastRatio(token("text-muted"), token("accent-lilac"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
    expect(contrastRatio(token("secondary"), token("surface"))).toBeGreaterThanOrEqual(UI_BOUNDARY_MINIMUM);
  });

  it("AC4 score table header, link and focus colours meet WCAG contrast in the palette", () => {
    const table = source("ScoreTableHeader.tsx");

    expect(table).toContain("text-primary");
    expect(contrastRatio(token("text"), token("surface"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
    expect(contrastRatio(token("text-muted"), token("surface"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
    expect(contrastRatio(token("primary"), token("surface"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
    expect(contrastRatio(token("focus"), token("surface"))).toBeGreaterThanOrEqual(UI_BOUNDARY_MINIMUM);
  });
});
