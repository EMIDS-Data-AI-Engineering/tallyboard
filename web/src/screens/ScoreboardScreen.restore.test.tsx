// @vitest-environment happy-dom
import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { createScriptedRemote } from "../../tests/support/failingStores";
import { scoreboardUrl, sessionWith } from "../../tests/support/scoreEntryScreen";
import { visibleStatus } from "../../tests/support/visibleStatus";

afterEach(cleanup);

const GAME_KEY = "tallyboard.game:game-1";
const backedUp = sessionWith([{ player: "Sofia", round: 1, points: 42 }]);

describe("Scoreboard restore from the backup copy", () => {
  it("a corrupt local copy is restored from the backend by id with a notice", async () => {
    const backend = createScriptedRemote({ [GAME_KEY]: backedUp });
    const { local } = await openWithAutoSave(scoreboardUrl, { backend, raw: { [GAME_KEY]: "{broken" } });

    await waitFor(() => expect(visibleStatus().textContent).toMatch(/restored from the backup copy/i));
    expect(screen.getAllByText("42").length).toBeGreaterThan(0);
    expect(local.read(GAME_KEY)).toEqual(backedUp);
  });

  it("a missing local copy is restored from the backend", async () => {
    await openWithAutoSave(scoreboardUrl, { backend: createScriptedRemote({ [GAME_KEY]: backedUp }) });

    await waitFor(() => expect(visibleStatus().textContent).toMatch(/restored from the backup copy/i));
  });

  it("with no usable backup the local copy stays untouched and a warning shows", async () => {
    const { local } = await openWithAutoSave(scoreboardUrl, { raw: { [GAME_KEY]: "{broken" } });

    await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/left unchanged/i));
    expect(local.backing.get(GAME_KEY)).toBe("{broken");
  });
});
