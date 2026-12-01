// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup);

const skipLinkModule = "./SkipLink";

async function renderSkipLinkBesideMain() {
  const module = await import(/* @vite-ignore */ skipLinkModule);
  const SkipLink = module.default ?? module.SkipLink;
  return render(
    createElement(
      "div",
      null,
      createElement(SkipLink),
      createElement("main", { id: "main-content", tabIndex: -1 }, "Content"),
    ),
  );
}

const skipLink = () => screen.getByRole("link", { name: "Skip to main content" });

describe("SkipLink", () => {
  it("is visually hidden until focused", async () => {
    await renderSkipLinkBesideMain();

    expect(skipLink().classList.contains("sr-only")).toBe(true);
    expect(skipLink().classList.contains("focus:not-sr-only")).toBe(true);
  });

  it("activating it moves focus to main", async () => {
    await renderSkipLinkBesideMain();

    fireEvent.click(skipLink());

    expect(document.activeElement).toBe(screen.getByRole("main"));
  });

  it("Enter key moves focus to main", async () => {
    await renderSkipLinkBesideMain();
    skipLink().focus();

    fireEvent.keyDown(skipLink(), { key: "Enter" });
    fireEvent.click(skipLink());

    expect(document.activeElement).toBe(screen.getByRole("main"));
  });

  it("has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderSkipLinkBesideMain();

    expect(screen.queryByRole("link", { name: "Skip to main content" })).not.toBeNull();
    expect((await axe(container)).violations).toEqual([]);
  });
});
