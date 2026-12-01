import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const domainFiles = ["defaultGameName.ts", "resolveGameName.ts", "GameSession.ts", "GameSessionStore.ts"];
const allowedPersistenceImport = "../persistence/ports";

function importedModules(source: string): string[] {
  return [...source.matchAll(/from\s+["']([^"']+)["']/g)].map((match) => match[1]);
}

function isAllowed(module: string): boolean {
  return module.startsWith("./") || module === allowedPersistenceImport;
}

describe("games architecture", () => {
  it.each(domainFiles)("%s imports no framework or persistence module", (file) => {
    const source = readFileSync(resolve(webRoot, "src", "games", file), "utf8");

    expect(importedModules(source).filter((module) => !isAllowed(module))).toEqual([]);
  });
});
