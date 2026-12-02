// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup);

const panelModule = "./ConfirmationPanel";

async function renderPanel(extra: Record<string, unknown> = {}) {
  const { default: ConfirmationPanel } = await import(/* @vite-ignore */ panelModule);
  const props = { titleId: "panel-title", title: "Sure?", confirmLabel: "Yes", onConfirm: () => {}, onCancel: () => {}, ...extra };
  render(createElement(ConfirmationPanel, props, "Details"));
}

describe("ConfirmationPanel initial focus", () => {
  it("AC4 focuses the confirm button by default and Cancel when initialFocus is cancel", async () => {
    await renderPanel();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Yes" }));
    cleanup();

    await renderPanel({ initialFocus: "cancel" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
  });
});
