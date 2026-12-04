// @vitest-environment happy-dom
import { cleanup, render, screen, within } from "@testing-library/react";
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

describe("AppHeader with only the logo", () => {
  it("AC11 the header holds only the Tallyboard link, which goes to Home", async () => {
    await renderHeader();

    const links = within(screen.getByRole("banner")).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0].textContent).toContain("Tallyboard");
    expect(links[0].getAttribute("href")).toBe("/");
  });

  it("AC11 the header offers no New game link", async () => {
    await renderHeader();

    expect(screen.queryByRole("link", { name: "New game" })).toBeNull();
    expect(within(screen.getByRole("banner")).getAllByRole("link")).toHaveLength(1);
  });
});
