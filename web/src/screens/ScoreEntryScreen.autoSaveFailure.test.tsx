// @vitest-environment happy-dom
import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { createScriptedRemote, withFailingWrites } from "../../tests/support/failingStores";
import { confirmPoints, scoreEntryUrl, sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

describe("Score Entry auto-save failures", () => {
  it("a failed local write shows a not-saved alert and stays on the screen", async () => {
    const { router } = await openWithAutoSave(scoreEntryUrl("Sofia"), { seed: [sessionWith()], wrapLocal: withFailingWrites });

    confirmPoints(10);

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(router.state.location.pathname).toBe("/games/game-1/score");
  });

  it("a failed sync shows the sync warning on the Scoreboard while the score stays saved locally", async () => {
    const backend = createScriptedRemote();
    backend.setMode("fail");
    const { local } = await openWithAutoSave(scoreEntryUrl("Sofia"), { seed: [sessionWith()], backend });

    confirmPoints(10);

    await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/backup copy could not be updated/i));
    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
    expect(local.read("tallyboard.game:game-1")).toMatchObject({ scores: [{ player: "Sofia", points: 10 }] });
  });
});
