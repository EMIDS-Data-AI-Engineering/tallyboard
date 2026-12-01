import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const INWARD_MODULES = ["playerName.ts", "registryEntries.ts", "PlayerRegistry.ts"];
const OUTWARD_IMPORT = /from\s+["'](react|react-dom|react-router-dom|[^"']*localStorageStore|[^"']*screens\/[^"']*)["']/;

function importLines(file: string) {
  const source = readFileSync(resolve(webRoot, "src/playerRegistry", file), "utf8");
  return source.split("\n").filter((line) => /^\s*(import|export)\b.*\bfrom\b/.test(line));
}

describe("player registry dependency rule", () => {
  it.each(INWARD_MODULES)("%s imports no React, router, localStorage adapter or screen", (file) => {
    const offending = importLines(file).filter((line) => OUTWARD_IMPORT.test(line));

    expect(offending).toEqual([]);
  });
});
