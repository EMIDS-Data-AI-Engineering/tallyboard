// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toSavedGameRow } from "../savedGames/SavedGameCatalog";
import { gameNumber } from "../../tests/support/savedGameLimit";

const panelModule = "./OldestGameOverwritePanel";

afterEach(cleanup);

async function renderPanel() {
  const { default: OldestGameOverwritePanel } = await import(/* @vite-ignore */ panelModule);
  const handlers = { onProceed: vi.fn(), onCancel: vi.fn() };
  const game = toSavedGameRow("game-1", gameNumber(1));
  const view = render(createElement(OldestGameOverwritePanel, { game, ...handlers }));
  return { ...view, ...handlers };
}

describe("OldestGameOverwritePanel", () => {
  it("has no accessibility violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderPanel();

    expect((await axe(container)).violations).toEqual([]);
  });

  it("names the game and offers Proceed and Cancel buttons", async () => {
    const { onProceed, onCancel } = await renderPanel();

    expect(screen.getByRole("alert").textContent).toContain("Game 1");
    fireEvent.click(screen.getByRole("button", { name: "Proceed" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect([onProceed.mock.calls.length, onCancel.mock.calls.length]).toEqual([1, 1]);
  });

  it("focuses Proceed when it appears", async () => {
    await renderPanel();

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Proceed" }));
  });
});
