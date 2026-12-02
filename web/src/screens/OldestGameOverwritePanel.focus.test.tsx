// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { toSavedGameRow } from "../savedGames/SavedGameCatalog";
import { gameNumber } from "../../tests/support/savedGameLimit";
import ConfirmationPanel from "./ConfirmationPanel";
import OldestGameOverwritePanel from "./OldestGameOverwritePanel";

afterEach(cleanup);

const noop = () => undefined;

describe("initial focus of decision panels", () => {
  it("puts focus on Cancel when the oldest-game warning opens", () => {
    render(<OldestGameOverwritePanel game={toSavedGameRow("game-1", gameNumber(1))} onProceed={noop} onCancel={noop} />);

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
  });

  it("keeps focus on the confirm button by default", () => {
    render(<ConfirmationPanel titleId="t" title="Title" confirmLabel="Delete" onConfirm={noop} onCancel={noop}>Body</ConfirmationPanel>);

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Delete" }));
  });

  it("puts focus on Cancel when asked to", () => {
    render(<ConfirmationPanel titleId="t" title="Title" confirmLabel="Delete" initialFocus="cancel" onConfirm={noop} onCancel={noop}>Body</ConfirmationPanel>);

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
  });
});
