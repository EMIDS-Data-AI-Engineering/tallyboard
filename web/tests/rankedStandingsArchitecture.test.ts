import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const OUTWARD_IMPORT = /from\s+["'](react|react-dom|react-router-dom|[^"']*screens\/[^"']*|[^"']*persistence\/(?!ports["'])[^"']*)["']/;

describe("ranked standings dependency rule", () => {
  it("AC1 the rankedStandings domain module imports no React, router, screen or persistence module", () => {
    const source = readFileSync(resolve(webRoot, "src/games/rankedStandings.ts"), "utf8");
    const offending = source.split("\n").filter((line) => /\bfrom\b/.test(line) && OUTWARD_IMPORT.test(line));

    expect(offending).toEqual([]);
  });
});
