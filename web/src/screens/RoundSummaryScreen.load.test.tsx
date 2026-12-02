// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createLocalGameSessionStore } from "../games/GameSessionStore";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";
import { openGameAt } from "../../tests/support/scoreEntryScreen";
import { openSummary, roundSummaryUrl, TWO_ROUNDS_FULLY_SCORED } from "../../tests/support/roundSummaryScreen";

afterEach(cleanup);

const heading = () => screen.getByRole("heading", { level: 1, name: "Round Summary" });

describe("Round Summary screen loading", () => {
  it("AC1 says the game is not found for an unknown game", async () => {
    await renderAt("/games/unknown/rounds/1");

    expect(heading()).toBeTruthy();
    expect(screen.getByText("Game not found.")).toBeTruthy();
  });

  it("AC1 shows an alert for an unreadable stored game", async () => {
    const store = createInMemoryLocalStore();
    store.write(`tallyboard.game:${SAMPLE_GAME_ID}`, { id: SAMPLE_GAME_ID, roster: [1] });

    await renderAt(roundSummaryUrl(1), [], { store, sessionStore: createLocalGameSessionStore(store) });

    expect(screen.getByRole("alert").textContent).toMatch(/could not be loaded/i);
  });

  it.each(["0", "3", "abc", "1.5"])("AC1 shows a notice instead of scores for round %s of a two-round game", async (round) => {
    await openGameAt(`/games/${SAMPLE_GAME_ID}/rounds/${round}`, { scores: TWO_ROUNDS_FULLY_SCORED });

    expect(heading()).toBeTruthy();
    expect(screen.queryByRole("region", { name: /cumulative standings/i })).toBeNull();
    expect(screen.getByText(/round/i, { selector: "p" })).toBeTruthy();
  });

  it("AC1 shows the scores once the game is found", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    expect(screen.getByRole("region", { name: /cumulative standings/i })).toBeTruthy();
  });
});
