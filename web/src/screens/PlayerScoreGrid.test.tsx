// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup);

const gridModule = "./PlayerScoreGrid";
const LONG_NAME = "Bartholomew Maximilian Featherstonehaugh-Cholmondeley the Third";

async function renderGrid(standings: Array<{ player: string; total: number }>) {
  const { default: PlayerScoreGrid } = await import(/* @vite-ignore */ gridModule);
  return render(createElement(PlayerScoreGrid, { standings }));
}

describe("PlayerScoreGrid", () => {
  it("shows each player's name and cumulative total", async () => {
    await renderGrid([
      { player: "Sofia", total: 25 },
      { player: "Jane Doe", total: 0 },
    ]);

    expect(screen.getByText("Sofia")).toBeTruthy();
    expect(screen.getByText("25")).toBeTruthy();
    expect(screen.getByText("Jane Doe")).toBeTruthy();
    expect(screen.getByText("0")).toBeTruthy();
  });

  it("is one column at its base width", async () => {
    const { container } = await renderGrid([{ player: "Sofia", total: 1 }]);

    expect(container.querySelector(".grid-cols-\\[repeat\\(auto-fill\\,minmax\\(min\\(100\\%\\,15rem\\)\\,1fr\\)\\)\\]")).not.toBeNull();
  });

  it("wraps long names rather than truncating them", async () => {
    const { container } = await renderGrid([{ player: LONG_NAME, total: 3 }]);

    expect(screen.getByText(LONG_NAME)).toBeTruthy();
    expect(container.querySelector(".break-words")).not.toBeNull();
    expect(container.querySelector(".truncate")).toBeNull();
  });

  it("has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderGrid([{ player: "Sofia", total: 25 }]);

    expect((await axe(container)).violations).toEqual([]);
  });
});
