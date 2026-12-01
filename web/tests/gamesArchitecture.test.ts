import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const DOMAIN_MODULES = ["defaultGameName.ts", "resolveGameName.ts", "GameSession.ts", "GameSessionStore.ts"];
const OUTWARD_IMPORT =
  /from\s+["'](react|react-dom|react-router-dom|[^"']*screens\/[^"']*|[^"']*persistence\/(?!ports["'])[^"']*)["']/;

function importLines(file: string) {
  const source = readFileSync(resolve(webRoot, "src/games", file), "utf8");
  return source.split("\n").filter((line) => /^\s*(import|export)\b.*\bfrom\b/.test(line));
}

describe("games domain dependency rule", () => {
  it.each(DOMAIN_MODULES)("%s imports no React, router, screen or persistence module except ports", (file) => {
    const offending = importLines(file).filter((line) => OUTWARD_IMPORT.test(line));

    expect(offending).toEqual([]);
  });
});
