// @vitest-environment happy-dom
import { cleanup, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

const listModule = "./RegisteredPlayerList";
const REGION_NAME = /registered players/i;

afterEach(cleanup);

function namesNumbered(count: number) {
  return Array.from({ length: count }, (_, index) => `Player ${String(index + 1).padStart(2, "0")}`);
}

async function renderList(names: string[]) {
  const { default: RegisteredPlayerList } = await import(/* @vite-ignore */ listModule);
  return render(createElement(RegisteredPlayerList, { names }));
}

describe("RegisteredPlayerList", () => {
  it("renders all 25 entries inside a focusable, labelled region with a bounded height and overflow-y auto", async () => {
    const names = namesNumbered(25);
    await renderList(names);

    const region = screen.getByRole("region", { name: REGION_NAME });
    const rows = within(region).getAllByRole("listitem").map((row) => row.textContent);

    expect(rows).toEqual(names);
    expect(region.getAttribute("tabindex")).toBe("0");
    expect(`${region.className} ${region.getAttribute("style") ?? ""}`).toMatch(/overflow-y-auto|overflow-y:\s*auto/);
    expect(`${region.className} ${region.getAttribute("style") ?? ""}`).toMatch(/max-h|max-height/);
  });

  it("never centres the scroll region's content vertically, which would clip it", async () => {
    await renderList(namesNumbered(25));

    const region = screen.getByRole("region", { name: REGION_NAME });

    expect(`${region.className} ${region.getAttribute("style") ?? ""}`).not.toMatch(/justify-center|justify-content:\s*center/);
  });

  it("shows an empty state instead of an empty list when there are no names", async () => {
    await renderList([]);

    expect(screen.queryAllByRole("listitem")).toEqual([]);
    expect(screen.getByText(/no players/i)).toBeTruthy();
  });

  it("has no axe violations when filled or empty", async () => {
    const { axe } = await import("jest-axe");
    const filled = await renderList(namesNumbered(25));
    expect((await axe(filled.container)).violations).toEqual([]);
    cleanup();

    const empty = await renderList([]);
    expect((await axe(empty.container)).violations).toEqual([]);
  });
});
