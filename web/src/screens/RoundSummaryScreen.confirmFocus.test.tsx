// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openSummary, TWO_ROUNDS_FULLY_SCORED } from "../../tests/support/roundSummaryScreen";

afterEach(cleanup);

describe("Round Summary confirmation focus", () => {
  it("moves focus to the Round 3 heading on the Scoreboard after confirming", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    fireEvent.click(screen.getByRole("button", { name: "Confirm & start Round 3" }));

    const heading = await screen.findByRole("heading", { level: 2, name: "Round 3" });
    expect(document.activeElement).toBe(heading);
  });
});
