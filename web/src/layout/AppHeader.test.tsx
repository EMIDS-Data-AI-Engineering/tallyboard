// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup);

// Loaded at call time so a missing module fails the calling test only.
const appHeaderModule = "./AppHeader";

async function renderHeader() {
  const module = await import(/* @vite-ignore */ appHeaderModule);
  const AppHeader = module.default ?? module.AppHeader;
  return render(createElement(MemoryRouter, null, createElement(AppHeader)));
}

describe("AppHeader", () => {
  it("shows the Tallyboard brand", async () => {
    await renderHeader();

    expect(screen.getByRole("banner").textContent).toContain("Tallyboard");
  });

  it("New game link points to /games/new", async () => {
    await renderHeader();

    expect(screen.getByRole("link", { name: "New game" }).getAttribute("href")).toBe("/games/new");
  });

  it("has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderHeader();

    expect(screen.queryByRole("banner")).not.toBeNull();
    expect((await axe(container)).violations).toEqual([]);
  });
});
