import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const stylesheetPath = resolve(webRoot, "src/styles/tailwind.css");
const stylesheet = () => readFileSync(stylesheetPath, "utf8");

function fontFaceBlocks(css: string, family: string): string[] {
  const blocks = css.match(/@font-face\s*{[^}]*}/g) ?? [];
  return blocks.filter((block) => new RegExp(`font-family:\\s*["']?${family}["']?\\s*;`).test(block));
}

function selfHostedFiles(block: string): string[] {
  return [...block.matchAll(/url\(\s*["']?(\.[^"')]+\.woff2)["']?\s*\)/g)].map((match) => match[1]);
}

describe("brand styles", () => {
  it.each(["Inter", "Nunito"])("declares @font-face for %s pointing at self-hosted files that exist", (family) => {
    const blocks = fontFaceBlocks(stylesheet(), family);
    expect(blocks.length).toBeGreaterThan(0);

    for (const block of blocks) {
      const files = selfHostedFiles(block);
      expect(files.length).toBeGreaterThan(0);
      for (const file of files) {
        expect(existsSync(resolve(dirname(stylesheetPath), file))).toBe(true);
      }
    }
  });

  it("body uses Inter and headings use Nunito, both with system-ui fallbacks", () => {
    const css = stylesheet();

    expect(css).toMatch(/--font-sans:\s*Inter,\s*system-ui/);
    expect(css).toMatch(/--font-heading:\s*Nunito,\s*system-ui/);
    expect(css).toMatch(/@layer base\s*{[\s\S]*body\s*{[^}]*font-family:\s*var\(--font-sans\)/);
    expect(css).toMatch(/h1,\s*h2,\s*h3,\s*h4,\s*h5,\s*h6\s*{[^}]*font-family:\s*var\(--font-heading\)/);
  });

  it("body background is surface-muted #FFF7FA", () => {
    const css = stylesheet();

    expect(css).toMatch(/--color-surface-muted:\s*#FFF7FA/i);
    expect(css).toMatch(/body\s*{[^}]*background-color:\s*var\(--color-surface-muted\)/);
  });

  it("content width token is 75rem", () => {
    expect(stylesheet()).toMatch(/--container-content:\s*75rem/);
  });
});
