// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openGameAt, undoButton, scoreboardUrl } from "../../tests/support/scoreEntryScreen";
import { typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

const politeRegions = () =>
  screen.queryAllByRole("status").filter((region) => region.classList.contains("sr-only") && region.getAttribute("aria-live") === "polite");

describe("AC3 the announcing region exists, empty, before the score event", () => {
  it("the same node that was empty before confirming holds the saved message, then the undo message", async () => {
    await openGameAt(scoreboardUrl, { scores: [{ player: "Jane Doe", round: 1, points: 4 }] });
    const before = politeRegions();
    expect(before).toHaveLength(1);
    expect(before[0].textContent).toBe("");

    typeScore("Sofia", 1, "12");

    expect(before[0].isConnected).toBe(true);
    expect(before[0].textContent).toMatch(/Saved Sofia's Round 1 score: 12/);

    fireEvent.click(undoButton());

    expect(before[0].textContent).toMatch(/^Undone\./);
  });
});
