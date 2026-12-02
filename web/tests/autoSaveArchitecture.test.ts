import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const sourceOf = (relativePath: string) => readFileSync(resolve(webRoot, "src", relativePath), "utf8");
const importsOf = (source: string) => [...source.matchAll(/from\s+["']([^"']+)["']/g)].map((match) => match[1]);

const OUTWARD = [/^react/, /react-router/, /\/screens\//, /\/persistence\//, /\/routes\//];

const pureModules = ["games/saveStatus.ts", "games/saveStatusBoard.ts", "games/GameBackup.ts", "savedGames/storedSavedGameCatalog.ts"];

describe("auto-save architecture", () => {
  it.each(pureModules)("%s imports no React, router, screens or persistence adapters", (modulePath) => {
    const offending = importsOf(sourceOf(modulePath)).filter((specifier) => OUTWARD.some((pattern) => pattern.test(specifier)) && !specifier.endsWith("persistence/ports"));

    expect(offending).toEqual([]);
  });

  it("autoSavingGameSessionStore imports no screens or React", () => {
    const offending = importsOf(sourceOf("persistence/autoSavingGameSessionStore.ts")).filter((specifier) => /^react|\/screens\//.test(specifier));

    expect(offending).toEqual([]);
  });
});
