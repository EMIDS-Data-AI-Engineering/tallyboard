// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { flushPromises } from "../../tests/support/failingStores";
import { roundSummaryUrl, TWO_ROUNDS_FULLY_SCORED } from "../../tests/support/roundSummaryScreen";
import { sessionWith } from "../../tests/support/scoreEntryScreen";
import { typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

const seeded = () => ({ seed: [sessionWith(TWO_ROUNDS_FULLY_SCORED, null, 2)] });

describe("Round Summary auto-save", () => {
  it("AC2 warns on the summary when the backup copy could not be updated after an edit", async () => {
    const view = await openWithAutoSave(roundSummaryUrl(2), seeded());
    view.backend.setMode("fail");

    fireEvent.click(screen.getByRole("link", { name: /edit sofia's round 2 score/i }));
    typeScore("Sofia", 2, "20");
    await flushPromises();

    expect((await screen.findByRole("alert")).textContent).toMatch(/backup copy could not be updated/i);
  });

  it("AC3 sends round 3 to the backend after confirming", async () => {
    const view = await openWithAutoSave(roundSummaryUrl(2), seeded());

    fireEvent.click(screen.getByRole("button", { name: "Confirm & start Round 3" }));
    await flushPromises();

    expect(view.backend.puts.some((put) => JSON.stringify(put.value).includes('"round":3'))).toBe(true);
  });
});
