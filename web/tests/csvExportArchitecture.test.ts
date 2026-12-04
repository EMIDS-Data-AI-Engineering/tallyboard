import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const OUTWARD_IMPORT = /from\s+["'](react|react-dom|react-router-dom|[^"']*screens\/[^"']*|[^"']*persistence\/[^"']*|[^"']*(axios|http|fetch)[^"']*)["']/;
const NETWORK_CALL = /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB)\b/;
const PURE_MODULES = ["src/games/csvField.ts", "src/games/gameResultsCsv.ts", "src/games/csvFileName.ts"];
const FILE_DOWNLOAD_PORT = "src/downloads/FileDownload.ts";

const read = (path: string): string => readFileSync(resolve(webRoot, path), "utf8");
const importLines = (path: string): string[] => read(path).split("\n").filter((line) => /\bfrom\b/.test(line));
const sourceFiles = (folder: string): string[] =>
  readdirSync(resolve(webRoot, folder))
    .filter((name) => /\.tsx?$/.test(name) && !/\.test\./.test(name))
    .map((name) => `${folder}/${name}`);

describe("CSV export dependency rule", () => {
  it.each(PURE_MODULES)("AC3 %s exists and imports no React, router, screen, persistence or network module", (path) => {
    expect(existsSync(resolve(webRoot, path))).toBe(true);
    expect(importLines(path).filter((line) => OUTWARD_IMPORT.test(line))).toEqual([]);
  });

  it.each(PURE_MODULES)("AC3 %s makes no network or storage call", (path) => {
    expect(read(path)).not.toMatch(NETWORK_CALL);
  });

  it("AC3 the downloads folder holds the port and its browser adapter", () => {
    expect(existsSync(resolve(webRoot, FILE_DOWNLOAD_PORT))).toBe(true);
    expect(existsSync(resolve(webRoot, "src/downloads/browserFileDownload.ts"))).toBe(true);
  });

  it("AC3 the downloads folder imports no persistence, screen or HTTP module and calls no fetch", () => {
    const files = sourceFiles("src/downloads");

    expect(files.length).toBeGreaterThan(0);
    files.forEach((path) => {
      expect(importLines(path).filter((line) => OUTWARD_IMPORT.test(line.replace(/from\s+["']react["']/, "")))).toEqual([]);
      expect(read(path)).not.toMatch(NETWORK_CALL);
    });
  });

  it("AC3 the FileDownload port imports nothing from React or the browser adapter", () => {
    expect(importLines(FILE_DOWNLOAD_PORT).filter((line) => /react|browserFileDownload/.test(line))).toEqual([]);
  });

  it("AC1 no source file in the CSV feature calls window.print", () => {
    const files = [...PURE_MODULES, ...sourceFiles("src/downloads"), "src/screens/ExportCsvButton.tsx"];

    files.forEach((path) => expect(read(path)).not.toMatch(/\bprint\s*\(/));
  });
});
