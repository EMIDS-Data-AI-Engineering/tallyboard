import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const GAME_SETUP_DIRECTORY = resolve(webRoot, "src/gameSetup");
const OUTWARD_IMPORT = /from\s+["'](react|react-dom|react-router-dom|[^"']*localStorageStore|[^"']*persistence\/[^"']*|[^"']*screens\/[^"']*)["']/;

function productionModules() {
  const present = existsSync(GAME_SETUP_DIRECTORY) ? readdirSync(GAME_SETUP_DIRECTORY) : [];
  return present.filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file));
}

function importLines(file: string) {
  const source = readFileSync(resolve(GAME_SETUP_DIRECTORY, file), "utf8");
  return source.split("\n").filter((line) => /^\s*(import|export)\b.*\bfrom\b/.test(line));
}

describe("game setup dependency rule", () => {
  it("contains the session roster module", () => {
    expect(productionModules()).toContain("sessionRoster.ts");
  });

  it.each(["sessionRoster.ts"])("%s imports no React, router, storage adapter or screen", (file) => {
    const offending = importLines(file).filter((line) => OUTWARD_IMPORT.test(line));

    expect(offending).toEqual([]);
  });
});
