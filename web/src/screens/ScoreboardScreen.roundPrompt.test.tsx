// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { confirmButton, openGameAt, pointsInput, scoreboardUrl, type SeedScore } from "../../tests/support/scoreEntryScreen";
import { visibleStatus } from "../../tests/support/visibleStatus";

afterEach(cleanup);

const COMPLETED_AT = "2026-01-05T10:00:00.000Z";
const ROUND_ONE_FULLY_SCORED: SeedScore[] = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
];
const ONLY_SOFIA_SCORED: SeedScore[] = [{ player: "Sofia", round: 1, points: 3 }];

const nextRoundButton = () => screen.getByRole("button", { name: "Next Round" });
const roundHeading = (round: number) => screen.getByRole("heading", { level: 2, name: `Round ${round}` });
const promptText = (round: number) => screen.queryByText(new RegExp(`Every player has a Round ${round} score`));

async function openScoreboard(options: Parameters<typeof openGameAt>[1] = {}) {
  return openGameAt(scoreboardUrl, options);
}

describe("Scoreboard round prompt", () => {
  it("AC1 prompts to start Round 2 once every player has a Round 1 score", async () => {
    await openScoreboard({ scores: ROUND_ONE_FULLY_SCORED });

    expect(promptText(1)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Start Round 2" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Not now" })).toBeTruthy();
    expect(visibleStatus()).toBeTruthy();
  });

  it("AC1 shows no prompt while a player is still unscored", async () => {
    await openScoreboard({ scores: ONLY_SOFIA_SCORED });

    expect(nextRoundButton()).toBeTruthy();
    expect(promptText(1)).toBeNull();
    expect(screen.queryByRole("button", { name: "Start Round 2" })).toBeNull();
  });

  it("AC1 Not now hides the prompt without advancing or saving the game", async () => {
    const { saveAttempts } = await openScoreboard({ scores: ROUND_ONE_FULLY_SCORED });

    fireEvent.click(screen.getByRole("button", { name: "Not now" }));

    expect(promptText(1)).toBeNull();
    expect(roundHeading(1)).toBeTruthy();
    expect(saveAttempts).toEqual([]);
  });

  it("AC1 a dismissed prompt stays hidden after going to Score Entry and back for the same round", async () => {
    const { router } = await openScoreboard({ scores: ROUND_ONE_FULLY_SCORED });
    fireEvent.click(screen.getByRole("button", { name: "Not now" }));

    fireEvent.click(screen.getByRole("link", { name: /enter score for sofia/i }));
    await act(async () => {
      await router.navigate(scoreboardUrl);
    });

    expect(promptText(1)).toBeNull();
    expect(nextRoundButton()).toBeTruthy();
  });

  it("AC1 Start Round 2 from the prompt advances and saves round 2", async () => {
    const { sessionStore, saveAttempts } = await openScoreboard({ scores: ROUND_ONE_FULLY_SCORED });

    fireEvent.click(screen.getByRole("button", { name: "Start Round 2" }));

    expect(sessionStore.find("game-1")?.round).toBe(2);
    expect(saveAttempts).toHaveLength(1);
    expect(roundHeading(2)).toBeTruthy();
    expect(promptText(1)).toBeNull();
  });

  it("AC1 a dismissal applies to its round only, so the next fully scored round prompts again", async () => {
    const { router } = await openScoreboard({ scores: ROUND_ONE_FULLY_SCORED });
    fireEvent.click(screen.getByRole("button", { name: "Not now" }));
    fireEvent.click(nextRoundButton());

    for (const player of ["Sofia", "Jane Doe"]) {
      fireEvent.click(screen.getByRole("link", { name: new RegExp(`enter score for ${player}`, "i") }));
      fireEvent.change(pointsInput(), { target: { value: "4" } });
      fireEvent.click(confirmButton());
    }

    expect(router.state.location.pathname).toBe(scoreboardUrl);
    expect(promptText(2)).toBeTruthy();
  });

  it("AC1 an ended game shows no prompt and no Next Round", async () => {
    await openScoreboard({ scores: ROUND_ONE_FULLY_SCORED });
    expect(nextRoundButton()).toBeTruthy();
    cleanup();

    await openScoreboard({ scores: ROUND_ONE_FULLY_SCORED, completedAt: COMPLETED_AT });

    expect(promptText(1)).toBeNull();
    expect(screen.queryByRole("button", { name: "Next Round" })).toBeNull();
    expect(screen.queryByRole("heading", { name: /^Round \d+$/ })).toBeNull();
  });

  it("AC1 has no jest-axe violations with the prompt open", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openScoreboard({ scores: ROUND_ONE_FULLY_SCORED });

    expect(promptText(1)).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});

describe("Scoreboard Next Round", () => {
  it("AC2 Next Round advances immediately while players are still unscored and shows Round 2", async () => {
    const { sessionStore, saveAttempts } = await openScoreboard({ scores: ONLY_SOFIA_SCORED });

    fireEvent.click(nextRoundButton());

    expect(roundHeading(2)).toBeTruthy();
    expect(sessionStore.find("game-1")?.round).toBe(2);
    expect(saveAttempts).toHaveLength(1);
  });

  it("AC2 Next Round advances after the prompt is dismissed", async () => {
    await openScoreboard({ scores: ROUND_ONE_FULLY_SCORED });
    fireEvent.click(screen.getByRole("button", { name: "Not now" }));

    fireEvent.click(nextRoundButton());

    expect(roundHeading(2)).toBeTruthy();
  });

  it("AC2 shows how many players have scored and how many are not scored yet", async () => {
    await openScoreboard();

    expect(roundHeading(1)).toBeTruthy();
    expect(screen.getByText("0 of 2 players scored")).toBeTruthy();
    expect(screen.getByText("2 players not scored yet")).toBeTruthy();
  });

  it("AC2 focus moves to the new round heading after advancing", async () => {
    await openScoreboard({ scores: ONLY_SOFIA_SCORED });

    fireEvent.click(nextRoundButton());

    expect(document.activeElement).toBe(roundHeading(2));
  });

  it("AC2 a failed save shows an alert and keeps the current round", async () => {
    await openScoreboard({ scores: ONLY_SOFIA_SCORED, failSaves: true });

    fireEvent.click(nextRoundButton());

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(roundHeading(1)).toBeTruthy();
  });

  it("Begin Game shows only before the game has started", async () => {
    await openScoreboard();
    expect(screen.getByRole("button", { name: "Begin Game" })).toBeTruthy();
    cleanup();

    await openScoreboard({ scores: ONLY_SOFIA_SCORED });
    expect(screen.queryByRole("button", { name: "Begin Game" })).toBeNull();
    cleanup();

    await openScoreboard({ round: 2 });
    expect(screen.queryByRole("button", { name: "Begin Game" })).toBeNull();
  });

  it("AC2 has no jest-axe violations with Next Round visible", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openScoreboard({ scores: ONLY_SOFIA_SCORED });

    expect(nextRoundButton()).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});
