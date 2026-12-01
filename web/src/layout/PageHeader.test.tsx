// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup);

const pageHeaderModule = "./PageHeader";

async function renderPageHeader(props: { title: string; intro?: string }) {
  const module = await import(/* @vite-ignore */ pageHeaderModule);
  const PageHeader = module.default ?? module.PageHeader;
  return render(createElement(PageHeader, props));
}

describe("PageHeader", () => {
  it("renders the title as the single h1 with an optional intro line", async () => {
    await renderPageHeader({ title: "Add Players", intro: "Who is playing?" });

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Add Players");
    expect(screen.getByText("Who is playing?").classList.contains("text-text-muted")).toBe(true);
  });

  it("renders no intro paragraph when none is given", async () => {
    const { container } = await renderPageHeader({ title: "Add Players" });

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Add Players");
    expect(container.querySelector("p")).toBeNull();
  });

  it("uses the heading font and spaces itself before the first card", async () => {
    const { container } = await renderPageHeader({ title: "Add Players" });

    expect(screen.getByRole("heading", { level: 1 }).className).toContain("font-heading");
    expect(container.querySelector(".mb-6")).not.toBeNull();
  });

  it("has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderPageHeader({ title: "Add Players", intro: "Who is playing?" });

    expect(screen.queryByRole("heading", { level: 1 })).not.toBeNull();
    expect((await axe(container)).violations).toEqual([]);
  });
});
