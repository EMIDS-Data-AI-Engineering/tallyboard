// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { queryResumeNotice, resumeUrl, ROUND_ONE_COMPLETE, ROUND_ONE_ONLY_SOFIA } from "../../tests/support/resumeScreen";
import { sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

describe("Resume notice closes when the session changes", () => {
  it("closes after the Next Round prompt's start button and the new round shows", async () => {
    await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_COMPLETE)] });
    expect(queryResumeNotice()).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Start Round 2" }));

    expect(queryResumeNotice()).toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Round 2" })).toBeTruthy();
  });

  it("closes after Reset scores is confirmed", async () => {
    await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_ONLY_SOFIA)] });
    expect(queryResumeNotice()).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Reset scores" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, reset scores" }));

    expect(queryResumeNotice()).toBeNull();
  });
});
