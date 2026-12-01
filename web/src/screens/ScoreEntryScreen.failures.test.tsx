// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { confirmButton, openGameAt, pointsInput, scoreEntryUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

describe("Score Entry save failure", () => {
  it("AC2 a failed save shows an alert and does not navigate", async () => {
    const { router } = await openGameAt(scoreEntryUrl("Sofia"), { failSaves: true });

    fireEvent.change(pointsInput(), { target: { value: "-5" } });
    fireEvent.click(confirmButton());

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(router.state.location.pathname).toBe("/games/game-1/score");
  });
});
