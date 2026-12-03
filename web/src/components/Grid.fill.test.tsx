// @vitest-environment happy-dom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { autoFillMinTrackPx } from "../../tests/support/gridMath";

const gridModule = "./Grid";
const FILL_CLASS = "grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))]";
const MIN_CARD_PX = 240;

afterEach(cleanup);

async function renderFillGrid() {
  const { Grid } = await import(/* @vite-ignore */ gridModule);
  return render(<Grid columns="fill"><div>One</div><div>Two</div></Grid>);
}

const gridClasses = (container: HTMLElement) => (container.firstElementChild as Element).className.split(/\s+/);

describe("Grid fill mode", () => {
  it("AC2 lays tracks out by content with the literal auto-fill class", async () => {
    const { container } = await renderFillGrid();

    expect(gridClasses(container)).toEqual(expect.arrayContaining(["grid", FILL_CLASS]));
  });

  it("AC3 replaces the fixed md column count rather than adding to it", async () => {
    const { container } = await renderFillGrid();

    expect(gridClasses(container)).toContain(FILL_CLASS);
    expect(gridClasses(container).filter((name) => /^md:grid-cols-\d$/.test(name))).toEqual([]);
  });

  it("AC1 caps the track minimum at the container width so one column never overflows at 320px", async () => {
    const { container } = await renderFillGrid();

    expect(autoFillMinTrackPx(container.firstElementChild?.className ?? "")).toBe(MIN_CARD_PX);
  });

  it("AC1 has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderFillGrid();

    expect(gridClasses(container)).toContain(FILL_CLASS);
    expect((await axe(container)).violations).toEqual([]);
  });
});
