// @vitest-environment happy-dom
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { confirmPoints, scoreEntryUrl, sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const GAME_KEY = "tallyboard.game:game-1";

describe("Score Entry auto-save", () => {
  it("writes the full session with every round score to localStorage before the Scoreboard renders", async () => {
    const earlier = { player: "Jane Doe", round: 1, points: 4 };
    const { router, local } = await openWithAutoSave(scoreEntryUrl("Sofia"), { seed: [sessionWith([earlier])] });
    const storedWhenScoreboardOpened: unknown[] = [];
    router.subscribe((state) => {
      if (state.location.pathname === "/games/game-1") storedWhenScoreboardOpened.push(local.read(GAME_KEY));
    });

    confirmPoints(10);

    expect(storedWhenScoreboardOpened[0]).toMatchObject({ scores: [earlier, { player: "Sofia", round: 1, points: 10 }] });
  });
});
