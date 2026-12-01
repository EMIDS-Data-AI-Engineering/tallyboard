// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { confirmButton, openGameAt, pointsInput, scoreEntryUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

async function submit(value: string) {
  const opened = await openGameAt(scoreEntryUrl("Sofia"));
  fireEvent.change(pointsInput(), { target: { value } });
  fireEvent.click(confirmButton());
  return opened;
}

describe("Score Entry validation", () => {
  it.each(["abc", "1.5", "1e3", " ", ""])(
    "AC4 %j blocks submission, shows the validation alert, sets aria-invalid and saves nothing",
    async (value) => {
      const { router, saveAttempts } = await submit(value);

      expect(screen.getByRole("alert").textContent).not.toBe("");
      expect(pointsInput().getAttribute("aria-invalid")).toBe("true");
      expect(saveAttempts).toEqual([]);
      expect(router.state.location.pathname).toBe("/games/game-1/score");
    },
  );

  it.each([
    ["0", 0],
    ["-0", 0],
    ["42", 42],
  ])("accepts the integer %s", async (value, points) => {
    const { sessionStore } = await submit(value);

    expect(sessionStore.find("game-1")?.scores).toEqual([{ player: "Sofia", round: 1, points }]);
  });
});
