// @vitest-environment happy-dom
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { autoFillColumnCount, autoFillMinTrackPx, autoFillTrackWidth, contentWidthAt } from "../../tests/support/gridMath";

afterEach(cleanup);

const gridModule = "./PlayerScoreGrid";
const MIN_CARD_PX = 240;
const LONG_NAME = "Bartholomew Maximilian Featherstonehaugh-Cholmondeley the Third";
const STANDINGS = [
  { player: LONG_NAME, total: 12 },
  { player: "Sofia", total: 7 },
];

async function renderGrid() {
  const { default: PlayerScoreGrid } = await import(/* @vite-ignore */ gridModule);
  return render(createElement(PlayerScoreGrid, { standings: STANDINGS }));
}

async function renderedMinTrackPx(): Promise<number> {
  const { container } = await renderGrid();
  const minTrack = autoFillMinTrackPx(container.firstElementChild?.className ?? "");
  if (minTrack === null) throw new Error("the Scoreboard grid does not use the auto-fill class");
  return minTrack;
}

const columnsAt = async (viewportWidth: number) => autoFillColumnCount(contentWidthAt(viewportWidth), await renderedMinTrackPx());

describe("PlayerScoreGrid responsive columns", () => {
  it("AC2 shows two columns at 768px and three at 1024px", async () => {
    expect(await columnsAt(768)).toBe(2);
    expect(await columnsAt(1024)).toBe(3);
  });

  it("AC3 shows one column on a phone and at most four at 1280px and 1440px", async () => {
    expect(await columnsAt(320)).toBe(1);
    expect(await columnsAt(480)).toBe(1);
    expect(await columnsAt(1280)).toBe(4);
    expect(await columnsAt(1440)).toBe(4);
  });

  it("AC3 has no fixed md column count left to override the auto-fill tracks", async () => {
    const { container } = await renderGrid();

    expect(container.firstElementChild?.className).not.toMatch(/md:grid-cols-\d/);
    expect(await renderedMinTrackPx()).toBe(MIN_CARD_PX);
  });

  it.each([667, 844])("AC4 keeps every card at least 15rem wide in landscape at %ipx", async (viewportWidth) => {
    const minTrack = await renderedMinTrackPx();

    expect(autoFillTrackWidth(contentWidthAt(viewportWidth), minTrack)).toBeGreaterThanOrEqual(MIN_CARD_PX);
  });

  it("AC4 wraps a long player name inside its card", async () => {
    const { getByText, container } = await renderGrid();

    expect(autoFillMinTrackPx(container.firstElementChild?.className ?? "")).not.toBeNull();
    expect(getByText(LONG_NAME).className).toContain("break-words");
  });
});
