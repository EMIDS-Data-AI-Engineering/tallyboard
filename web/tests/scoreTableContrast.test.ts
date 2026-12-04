import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./support/contrast";
import { webRoot } from "./webRoot";

const NORMAL_TEXT_MINIMUM = 4.5;
const UI_BOUNDARY_MINIMUM = 3;
const read = (file: string) => readFileSync(resolve(webRoot, file), "utf8");

function token(name: string): string {
  const found = read("src/styles/tailwind.css").match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,6})`));
  if (!found) throw new Error(`Design token ${name} is not defined`);
  return found[1];
}

describe("score table contrast", () => {
  it("AC8 the cell border and the sticky name cell background meet WCAG contrast", () => {
    expect(read("src/screens/ScoreTableCell.tsx")).toContain("border-text-muted");
    expect(read("src/screens/ScoreTable.tsx")).toContain("sticky left-0 z-10 max-w-[7rem] break-words bg-surface");
    expect(contrastRatio(token("text-muted"), token("surface"))).toBeGreaterThanOrEqual(UI_BOUNDARY_MINIMUM);
    expect(contrastRatio(token("text"), token("surface"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });

  it("AC6 the cell error text meets 4.5:1 against the page surface", () => {
    expect(read("src/screens/ScoreTableCell.tsx")).toContain("text-danger");
    expect(contrastRatio(token("danger"), token("surface"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });

  it("AC1 the leader border and badge meet 3:1 and 4.5:1", () => {
    expect(contrastRatio(token("primary"), token("surface"))).toBeGreaterThanOrEqual(UI_BOUNDARY_MINIMUM);
    expect(contrastRatio(token("text"), token("accent-lilac"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });
});
