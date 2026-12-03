// @vitest-environment happy-dom
import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderAt, SCREEN_EXPECTATIONS } from "./support/routing";

afterEach(cleanup);

const MAX_FIXED_WIDTH_REM = 20;
const PIXELS_PER_REM = 16;
const FIXED_WIDTH_CLASS = /(?:^|:)w-\[(\d+(?:\.\d+)?)(rem|px)\]$/;
const FORBIDDEN_PAGE_CLASSES = /justify-center|overflow-hidden|\bh-screen\b|(?<![\w-])h-dvh\b|min-h-screen/;

function fixedWidthRem(className: string): number {
  const match = className.match(FIXED_WIDTH_CLASS);
  if (!match) return 0;
  return match[2] === "px" ? Number(match[1]) / PIXELS_PER_REM : Number(match[1]);
}

function oversizedFixedWidths(root: HTMLElement): string[] {
  return [...root.querySelectorAll("[class]")]
    .filter((element) => !element.closest(".overflow-x-auto"))
    .flatMap((element) => element.className.split(/\s+/))
    .filter((name) => fixedWidthRem(name) > MAX_FIXED_WIDTH_REM);
}

function pageContainerClasses(): string {
  const main = screen.getByRole("main");
  const containers = [main.closest(".min-h-dvh"), main.closest(".max-w-content"), main, ...main.querySelectorAll(":scope > :not(a, button)")];
  return containers.map((element) => element?.getAttribute("class") ?? "").join(" ");
}

const headerWraps = () => screen.getByRole("banner").firstElementChild?.classList.contains("flex-wrap") === true;

describe("Responsive layout of every screen", () => {
  it.each(SCREEN_EXPECTATIONS)("AC1 %s at %s fits a 320px viewport and passes axe", async (_title, path) => {
    const { axe } = await import("jest-axe");
    const { container } = await renderAt(path);
    await waitFor(() => expect(screen.getByRole("main")).toBeTruthy());

    expect(headerWraps()).toBe(true);
    expect(oversizedFixedWidths(container)).toEqual([]);
    expect(pageContainerClasses()).not.toMatch(FORBIDDEN_PAGE_CLASSES);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("AC3 caps and centres the content well on every screen", async () => {
    for (const [, path] of SCREEN_EXPECTATIONS) {
      cleanup();
      await renderAt(path);
      const well = screen.getByRole("main").closest(".max-w-content");
      expect(well?.classList.contains("mx-auto")).toBe(true);
      expect(headerWraps()).toBe(true);
    }
  });
});
