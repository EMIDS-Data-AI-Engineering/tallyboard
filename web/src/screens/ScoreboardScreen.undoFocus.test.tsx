// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { confirmPoints, openGameAt, scoreEntryUrl, undoButton } from "../../tests/support/scoreEntryScreen";
import { visibleNoticeBox } from "../../tests/support/visibleStatus";

afterEach(cleanup);

describe("Scoreboard undo focus", () => {
  it("AC2 after Undo is pressed focus moves to the notice instead of falling back to the page", async () => {
    await openGameAt(scoreEntryUrl("Sofia"), { scores: [{ player: "Jane Doe", round: 1, points: 4 }] });
    confirmPoints(12);
    undoButton().focus();

    fireEvent.click(undoButton());

    const notice = visibleNoticeBox(/^Undone\./);
    expect(document.activeElement).toBe(notice);
  });
});
