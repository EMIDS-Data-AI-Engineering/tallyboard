import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./support/contrast";
import { webRoot } from "./webRoot";

const NORMAL_TEXT_MINIMUM = 4.5;
const UI_BOUNDARY_MINIMUM = 3;
const roundProgressSource = () => readFileSync(resolve(webRoot, "src/screens/RoundProgress.tsx"), "utf8");

function token(name: string): string {
  const css = readFileSync(resolve(webRoot, "src/styles/tailwind.css"), "utf8");
  const found = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,6})`));
  if (!found) throw new Error(`Design token ${name} is not defined`);
  return found[1];
}

describe("round prompt contrast", () => {
  it("AC1 prompt text and border meet WCAG contrast minimums", () => {
    const source = roundProgressSource();

    expect(source).toContain("bg-accent-lilac");
    expect(source).toContain("border-secondary");
    expect(contrastRatio(token("text"), token("accent-lilac"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
    expect(contrastRatio(token("secondary"), token("surface"))).toBeGreaterThanOrEqual(UI_BOUNDARY_MINIMUM);
  });
});
