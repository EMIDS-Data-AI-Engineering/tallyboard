// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openSummary, TWO_ROUNDS_FULLY_SCORED } from "../../tests/support/roundSummaryScreen";

afterEach(cleanup);

async function openFullyScored() {
  const opened = await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });
  expect(screen.getByRole("region", { name: /cumulative standings/i })).toBeTruthy();
  return opened;
}

describe("Round Summary passive interaction", () => {
  it("AC4 has no inputs through which a score could be typed", async () => {
    const { container } = await openFullyScored();

    expect(container.querySelectorAll("input, textarea, select, [contenteditable=true]")).toHaveLength(0);
  });

  it("AC4 saves nothing on rendering", async () => {
    const { saveAttempts } = await openFullyScored();

    expect(saveAttempts).toEqual([]);
  });

  it("AC4 saves nothing on focus, blur and scrolling", async () => {
    const { saveAttempts } = await openFullyScored();
    const region = screen.getByRole("region", { name: /cumulative standings/i });

    fireEvent.focus(region);
    fireEvent.scroll(region);
    fireEvent.blur(region);

    expect(saveAttempts).toEqual([]);
  });

  it("AC4 saves nothing when following an edit link or leaving the page", async () => {
    const { saveAttempts, unmount } = await openFullyScored();

    fireEvent.click(screen.getByRole("link", { name: /edit sofia's round 2 score/i }));
    unmount();

    expect(saveAttempts).toEqual([]);
  });

  it("AC4 only the confirmation writes", async () => {
    const { saveAttempts } = await openFullyScored();

    fireEvent.click(screen.getByRole("button", { name: "Confirm & start Round 3" }));

    expect(saveAttempts).toHaveLength(1);
  });
});
