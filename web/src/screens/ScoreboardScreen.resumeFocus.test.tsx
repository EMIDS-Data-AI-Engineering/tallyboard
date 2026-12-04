// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { resumeUrl, ROUND_ONE_COMPLETE, ROUND_ONE_ONLY_SOFIA } from "../../tests/support/resumeScreen";
import { sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

describe("Resume focus on arrival", () => {
  it("a resumed fully scored round moves no focus until Dismiss, which focuses Start round", async () => {
    await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_COMPLETE)] });

    expect(document.activeElement).toBe(document.body);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Start round 2" }));
  });

  it("a resumed mid-round game moves no focus", async () => {
    await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_ONLY_SOFIA)] });

    expect(document.activeElement).toBe(document.body);
  });
});
