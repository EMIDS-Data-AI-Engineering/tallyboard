// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { confirmButton, openGameAt, pointsInput, scoreEntryUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const EXISTING = [{ player: "Sofia", round: 1, points: 10 }];

async function openOverwritePanel() {
  await openGameAt(scoreEntryUrl("Sofia"), { scores: EXISTING });
  fireEvent.change(pointsInput(), { target: { value: "-3" } });
  fireEvent.click(confirmButton());
}

describe("Score Entry focus", () => {
  it("gives 'Yes, overwrite' focus when the overwrite panel opens", async () => {
    await openOverwritePanel();

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Yes, overwrite" }));
  });

  it("returns focus to 'Confirm score' after Cancel", async () => {
    await openOverwritePanel();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(document.activeElement).toBe(confirmButton());
  });

  it("leaves focus in the points field when typing closes the overwrite panel", async () => {
    await openOverwritePanel();
    pointsInput().focus();

    fireEvent.change(pointsInput(), { target: { value: "-34" } });

    expect(screen.queryByText(/overwrite existing score\?/i)).toBeNull();
    expect(document.activeElement).toBe(pointsInput());
  });
});
