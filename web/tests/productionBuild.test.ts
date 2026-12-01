import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { webConfigFile, webRoot } from "./webRoot";

type BuildOutput = { outDir: string; html: string; scripts: string[]; css: string; assets: string[] };

let cachedBuild: Promise<BuildOutput> | undefined;

async function runProductionBuild(): Promise<BuildOutput> {
  const { build } = await import("vite");
  const outDir = mkdtempSync(join(tmpdir(), "web-build-"));
  await build({
    root: webRoot,
    configFile: webConfigFile,
    logLevel: "silent",
    build: { outDir, emptyOutDir: true },
  });
  const html = readFileSync(join(outDir, "index.html"), "utf8");
  const scripts = readdirSync(join(outDir, "assets")).filter((f) => f.endsWith(".js"));
  const assets = readdirSync(join(outDir, "assets"));
  const css = assets
    .filter((f) => f.endsWith(".css"))
    .map((f) => readFileSync(join(outDir, "assets", f), "utf8"))
    .join("\n");
  return { outDir, html, scripts, css, assets };
}

function productionBuild(): Promise<BuildOutput> {
  cachedBuild ??= runProductionBuild();
  return cachedBuild;
}

describe("production build", () => {
  it("emits index.html referencing hashed JS assets", async () => {
    const { html } = await productionBuild();

    expect(html).toMatch(/assets\/[\w-]+-[\w-]{8,}\.js/);
  });

  it("emits minified JavaScript", async () => {
    const { outDir, scripts } = await productionBuild();
    expect(scripts.length).toBeGreaterThan(0);

    for (const script of scripts) {
      const source = readFileSync(join(outDir, "assets", script), "utf8");
      expect(source).not.toMatch(/^[ \t]+\S/m);
    }
  });

  it("emitted index.html references only assets that exist", async () => {
    const { outDir, html } = await productionBuild();
    const references = [...html.matchAll(/(?:src|href)="\/?(assets\/[^"]+)"/g)].map((m) => m[1]);
    expect(references.length).toBeGreaterThan(0);

    for (const reference of references) {
      expect(existsSync(join(outDir, reference))).toBe(true);
    }
  });

  it("emits Inter and Nunito font assets referenced by the CSS", async () => {
    const { css, assets } = await productionBuild();

    for (const family of ["Inter", "Nunito"]) {
      expect(css).toMatch(new RegExp(`@font-face{[^}]*font-family:"?${family}"?`, "i"));
    }
    const fontFiles = assets.filter((f) => f.endsWith(".woff2"));
    expect(fontFiles.length).toBeGreaterThan(0);
    for (const file of fontFiles) {
      expect(css).toContain(file);
    }
  });

  it("emitted CSS includes the surface-muted background and the 75rem content width", async () => {
    const { css } = await productionBuild();

    expect(css).toMatch(/body\{[^}]*background-color:(#fff7fa|var\(--color-surface-muted\))/i);
    expect(css).toMatch(/--container-content:\s*75rem/);
  });
});
