import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./support/contrast";
import { webRoot } from "./webRoot";

const NORMAL_TEXT_MINIMUM = 4.5;
const UI_COMPONENT_MINIMUM = 3;
const BUTTON_SOURCE = "src/screens/ExportCsvButton.tsx";
const RAW_HEX = /#[0-9a-fA-F]{3,8}\b/;

const read = (path: string) => readFileSync(resolve(webRoot, path), "utf8");

function lightToken(name: string): string {
  const found = read("src/styles/tailwind.css").match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,6})`));
  if (!found) throw new Error(`Design token ${name} is not defined`);
  return found[1];
}

describe("Export CSV contrast", () => {
  it("AC4 ExportCsvButton.tsx uses brand tokens only, with no raw hex colour", () => {
    expect(read(BUTTON_SOURCE)).not.toMatch(RAW_HEX);
  });

  it("AC4 the button is the secondary variant and its text on secondary meets 4.5:1", () => {
    expect(read(BUTTON_SOURCE)).toMatch(/variant=["']secondary["']/);
    expect(contrastRatio(lightToken("secondary-contrast"), lightToken("secondary"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });

  it("AC4 the button gets its focus ring from the shared Button and that ring against the page and the surface meets 3:1", () => {
    expect(read(BUTTON_SOURCE)).toMatch(/components\/Button["']/);
    expect(contrastRatio(lightToken("focus"), lightToken("surface-muted"))).toBeGreaterThanOrEqual(UI_COMPONENT_MINIMUM);
    expect(contrastRatio(lightToken("focus"), lightToken("surface"))).toBeGreaterThanOrEqual(UI_COMPONENT_MINIMUM);
  });

  it("AC4 the failure alert text uses the danger token and meets 4.5:1 on the page and the surface", () => {
    expect(read(BUTTON_SOURCE)).toMatch(/text-danger/);
    expect(contrastRatio(lightToken("danger"), lightToken("surface-muted"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
    expect(contrastRatio(lightToken("danger"), lightToken("surface"))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });
});
