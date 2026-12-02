// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { flushPromises } from "../../tests/support/failingStores";
import { JANE_LEADS } from "../../tests/support/gameSummaryScreen";
import { scoreboardUrl, sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const THIRD_ROUND = 3;

describe("Scoreboard reset backup", () => {
  it("AC3 sends the reset game, with no scores at round 1, to the backend after the reset is confirmed", async () => {
    const view = await openWithAutoSave(scoreboardUrl, { seed: [sessionWith(JANE_LEADS, null, THIRD_ROUND)] });

    fireEvent.click(screen.getByRole("button", { name: "Reset scores" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, reset scores" }));
    await flushPromises();

    const sentTexts = view.backend.puts.map((put) => JSON.stringify(put.value));
    expect(sentTexts.some((text) => text.includes('"scores":[]') && text.includes('"round":1'))).toBe(true);
  });
});
