// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { resumeNotice, totalLink } from "../../tests/support/resumeScreen";
import { savedGame } from "../../tests/support/savedGamesFixtures";

afterEach(cleanup);

const midRound = savedGame({ id: "game-a", name: "Friday Rummy", scores: [{ player: "Sofia", round: 1, points: 6 }], round: 1 });

describe("Saved Games Resume", () => {
  it("tapping Resume opens the resume route showing the restored Scoreboard", async () => {
    await openWithAutoSave("/games", { seed: [midRound] });

    fireEvent.click(screen.getByRole("button", { name: /Friday Rummy/ }));
    fireEvent.click(screen.getByRole("link", { name: "Resume" }));

    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
    expect(totalLink("Sofia", 6)).toBeTruthy();
    expect(resumeNotice().textContent).toContain("Session restored. Round 1: Jane Doe still to score.");
  });
});
