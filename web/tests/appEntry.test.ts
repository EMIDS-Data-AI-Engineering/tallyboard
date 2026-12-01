import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { webRoot } from "./webRoot";

const source = (relativePath: string) => readFileSync(resolve(webRoot, relativePath), "utf8");

describe("app entry", () => {
  it("main.tsx imports the brand stylesheet", () => {
    expect(source("src/main.tsx")).toMatch(/import\s+["']\.\/styles\/tailwind\.css["']/);
  });

  it("the components barrel does not load styles", () => {
    expect(source("src/components/index.ts")).not.toMatch(/\.css["']/);
  });

  it("the legacy App.css is removed", () => {
    expect(existsSync(resolve(webRoot, "src/App.css"))).toBe(false);
    expect(source("src/main.tsx")).not.toMatch(/App\.css/);
  });
});
