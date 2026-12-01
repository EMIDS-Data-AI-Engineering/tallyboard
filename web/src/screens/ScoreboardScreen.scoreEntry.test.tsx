// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const COMPLETED_AT = "2026-01-05T10:00:00.000Z";

describe("Scoreboard to Score Entry", () => {
  it("AC1 tapping a player card opens Score Entry labelled with that player's name and 'Round 1'", async () => {
    const { router } = await openGameAt(scoreboardUrl);

    fireEvent.click(screen.getByRole("link", { name: /enter score for jane doe/i }));

    expect(router.state.location.pathname).toBe("/games/game-1/score");
    expect(screen.getByRole("heading", { level: 1, name: "Score Entry" })).toBeTruthy();
    expect(screen.getByText("Jane Doe")).toBeTruthy();
    expect(screen.getByText("Round 1")).toBeTruthy();
  });

  it("AC1 player cards of an ended game are not links", async () => {
    await openGameAt(scoreboardUrl);
    expect(screen.getAllByRole("link", { name: /enter score for/i })).toHaveLength(2);
    cleanup();

    await openGameAt(scoreboardUrl, { completedAt: COMPLETED_AT });

    expect(screen.queryByRole("link", { name: /enter score for/i })).toBeNull();
  });
});
