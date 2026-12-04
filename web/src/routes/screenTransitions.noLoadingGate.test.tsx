// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { loadingIndicators, openLargeGame } from "../../tests/support/largeGameScreens";
import { SCREEN_EXPECTATIONS } from "../../tests/support/routing";

afterEach(cleanup);

const heading = (title: string) => screen.queryByRole("heading", { level: 1, name: title });

describe("Screen transitions without a loading gate", () => {
  it.each(SCREEN_EXPECTATIONS)("AC3 %s at %s renders its heading immediately with no loading indicator", async (title, path) => {
    await openLargeGame(path);

    expect(heading(title)).toBeTruthy();
    expect(loadingIndicators()).toEqual([]);
  });
});
