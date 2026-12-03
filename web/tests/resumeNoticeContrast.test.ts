import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./support/contrast";
import { webRoot } from "./webRoot";

const NORMAL_TEXT_MINIMUM = 4.5;
const NOTICE_BACKGROUND_TOKENS = ["accent-pink", "accent-lilac"];

const read = (path: string) => readFileSync(resolve(webRoot, path), "utf8");

function token(name: string): string {
  const found = read("src/styles/tailwind.css").match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,6})`));
  if (!found) throw new Error(`Design token ${name} is not defined`);
  return found[1];
}

describe("resume notice contrast", () => {
  it("resume notice text reaches 4.5:1 against its background", () => {
    const source = read("src/screens/ResumeNotice.tsx");
    const background = NOTICE_BACKGROUND_TOKENS.find((name) => source.includes(`bg-${name}`));

    expect(background).toBeDefined();
    expect(source).toContain("text-text");
    expect(contrastRatio(token("text"), token(background as string))).toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM);
  });

  it("resume notice uses brand tokens only, with no raw hex colour", () => {
    expect(read("src/screens/ResumeNotice.tsx")).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});
