// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderAt } from "../../tests/support/routing";

afterEach(cleanup);

const headerRow = () => screen.getByRole("banner").firstElementChild as HTMLElement;

describe("AppHeader responsive row", () => {
  it("AC1 wraps the brand and New game link with a gap instead of colliding at 320px", async () => {
    await renderAt("/");

    for (const expected of ["flex", "flex-wrap", "gap-3"]) expect(headerRow().classList.contains(expected)).toBe(true);
    expect(screen.getByRole("link", { name: "Tallyboard" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "New game" })).toBeTruthy();
  });

  it("AC3 keeps the header row capped at max-w-content and centred on wide screens", async () => {
    await renderAt("/");

    expect(headerRow().classList.contains("flex-wrap")).toBe(true);
    for (const expected of ["max-w-content", "mx-auto"]) expect(headerRow().classList.contains(expected)).toBe(true);
  });

  it("AC1 has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderAt("/");

    expect(headerRow().classList.contains("flex-wrap")).toBe(true);
    expect((await axe(container)).violations).toEqual([]);
  });
});
