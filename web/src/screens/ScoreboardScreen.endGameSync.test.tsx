// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { flushPromises } from "../../tests/support/failingStores";
import { JANE_LEADS } from "../../tests/support/gameSummaryScreen";
import { scoreboardUrl, sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

describe("Scoreboard End Game backup", () => {
  it("AC2 sends the ended game with its completedAt to the backend after End Game is confirmed", async () => {
    const view = await openWithAutoSave(scoreboardUrl, { seed: [sessionWith(JANE_LEADS)] });

    fireEvent.click(screen.getByRole("button", { name: "End Game" }));
    fireEvent.click(screen.getByRole("button", { name: "End game" }));
    await flushPromises();

    expect(view.backend.puts.some((put) => /"completedAt":"/.test(JSON.stringify(put.value)))).toBe(true);
  });
});
