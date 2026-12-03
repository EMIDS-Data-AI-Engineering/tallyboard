// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { resumeUrl, ROUND_ONE_COMPLETE, ROUND_ONE_ONLY_SOFIA } from "../../tests/support/resumeScreen";
import { sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

describe("Resume focus on arrival", () => {
  it("a resumed fully scored round focuses the Next Round prompt", async () => {
    await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_COMPLETE)] });

    const startButton = screen.getByRole("button", { name: "Start Round 2" });
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement?.contains(startButton)).toBe(true);
  });

  it("a resumed mid-round game moves no focus", async () => {
    await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_ONLY_SOFIA)] });

    expect(document.activeElement).toBe(document.body);
  });
});
