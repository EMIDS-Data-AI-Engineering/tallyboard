// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { dismissButton, ENDED_AT, resumeNotice, resumeUrl, ROUND_ONE_COMPLETE, ROUND_ONE_ONLY_SOFIA } from "../../tests/support/resumeScreen";
import { sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

async function expectNoViolations(container: HTMLElement) {
  expect((await axe(container)).violations).toEqual([]);
}

describe("Resume accessibility", () => {
  it("has no axe violations with the mid-round notice", async () => {
    const { container } = await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_ONLY_SOFIA)] });

    expect(resumeNotice()).toBeTruthy();
    await expectNoViolations(container);
  });

  it("has no axe violations with the complete-round notice", async () => {
    const { container } = await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_COMPLETE)] });

    expect(resumeNotice()).toBeTruthy();
    await expectNoViolations(container);
  });

  it("has no axe violations after the notice is dismissed", async () => {
    const { container } = await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_ONLY_SOFIA)] });

    fireEvent.click(dismissButton());

    await expectNoViolations(container);
  });

  it("has no axe violations for an ended game", async () => {
    const { container } = await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_COMPLETE, ENDED_AT)] });

    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
    await expectNoViolations(container);
  });
});
