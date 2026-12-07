// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JANE_LEADS } from "../../tests/support/gameSummaryScreen";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const pressEscape = () => fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape", code: "Escape" });

async function renderPanel() {
  const { default: ConfirmationPanel } = await import("./ConfirmationPanel");
  const onCancel = vi.fn();
  const onConfirm = vi.fn();
  render(
    <ConfirmationPanel titleId="panel-title" title="Proceed?" confirmLabel="Yes" onConfirm={onConfirm} onCancel={onCancel}>
      Details
    </ConfirmationPanel>,
  );
  return { onCancel, onConfirm };
}

describe("Escape on a confirmation panel", () => {
  it("AC1 Escape cancels the panel and never confirms", async () => {
    const { onCancel, onConfirm } = await renderPanel();

    pressEscape();

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("AC1 other keys do not cancel the panel", async () => {
    const { onCancel } = await renderPanel();

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "a", code: "KeyA" });
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Tab", code: "Tab" });

    expect(onCancel).not.toHaveBeenCalled();
  });

  it("AC1 clicking outside the panel does not cancel it", async () => {
    const { onCancel } = await renderPanel();

    fireEvent.mouseDown(document.body);
    fireEvent.click(document.body);

    expect(onCancel).not.toHaveBeenCalled();
  });

  it("AC1 Escape closes the End Game confirmation and returns focus to End Game", async () => {
    const { saveAttempts } = await openGameAt(scoreboardUrl, { scores: JANE_LEADS });
    fireEvent.click(screen.getByRole("button", { name: "End Game" }));

    pressEscape();

    expect(screen.queryByText("End this game?")).toBeNull();
    expect(saveAttempts).toEqual([]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "End Game" }));
  });
});
