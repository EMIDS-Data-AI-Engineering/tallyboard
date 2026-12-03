// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FIRST_PLAYER, FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY, loadingIndicators, openLargeGame, totalLink } from "../../tests/support/largeGameScreens";
import { SCREEN_EXPECTATIONS } from "../../tests/support/routing";
import { confirmPoints, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const heading = (title: string) => screen.queryByRole("heading", { level: 1, name: title });

describe("Screen transitions without a loading gate", () => {
  it.each(SCREEN_EXPECTATIONS)("AC3 %s at %s renders its heading immediately with no loading indicator", async (title, path) => {
    await openLargeGame(path);

    expect(heading(title)).toBeTruthy();
    expect(loadingIndicators()).toEqual([]);
  });

  it("AC3 Scoreboard to Score Entry to Scoreboard shows no loading indicator at any step", async () => {
    await openLargeGame(scoreboardUrl);
    expect(loadingIndicators()).toEqual([]);

    fireEvent.click(totalLink(FIRST_PLAYER, FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY) as HTMLElement);
    expect(heading("Score Entry")).toBeTruthy();
    expect(loadingIndicators()).toEqual([]);

    confirmPoints(1);
    expect(heading("Scoreboard")).toBeTruthy();
    expect(loadingIndicators()).toEqual([]);
  });
});
