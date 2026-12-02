// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { confirmButton, openGameAt, pointsInput, scoreEntryUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const TWO_ROUNDS = [
  { player: "Sofia", round: 1, points: 10 },
  { player: "Sofia", round: 2, points: 5 },
  { player: "Jane Doe", round: 1, points: 4 },
];
const DELETE_BUTTON = /delete round 2 score/i;

const deleteButton = () => screen.getByRole("button", { name: DELETE_BUTTON });
const yesDelete = () => screen.getByRole("button", { name: "Yes, delete" });

async function openDeletePanel(options: Parameters<typeof openGameAt>[1] = { scores: TWO_ROUNDS }) {
  const opened = await openGameAt(scoreEntryUrl("Sofia"), options);
  fireEvent.click(deleteButton());
  return opened;
}

describe("Score Entry delete", () => {
  it("AC4 shows 'Delete Round N score' only when the player has a score for the current round", async () => {
    await openGameAt(scoreEntryUrl("Jane Doe"), { scores: TWO_ROUNDS });

    expect(screen.queryByRole("button", { name: DELETE_BUTTON })).toBeNull();
    cleanup();
    await openGameAt(scoreEntryUrl("Sofia"), { scores: TWO_ROUNDS });
    expect(screen.getByRole("button", { name: DELETE_BUTTON })).toBeTruthy();
  });

  it("AC4 Delete opens the confirmation with the old value and the new total, and saves nothing yet", async () => {
    const { saveAttempts } = await openDeletePanel();

    expect(screen.getByText("Delete Sofia's Round 2 score of 5? New total would be 10.")).toBeTruthy();
    expect(saveAttempts).toEqual([]);
  });

  it("AC4 focus moves to 'Yes, delete' when the confirmation opens", async () => {
    await openDeletePanel();

    expect(document.activeElement).toBe(yesDelete());
  });

  it("AC4 Cancel closes the confirmation, saves nothing and returns focus to the Delete button", async () => {
    const { saveAttempts, sessionStore } = await openDeletePanel();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("button", { name: "Yes, delete" })).toBeNull();
    expect(saveAttempts).toEqual([]);
    expect(sessionStore.find("game-1")?.scores).toEqual(TWO_ROUNDS);
    expect(document.activeElement).toBe(deleteButton());
  });

  it("AC4 editing the points field closes the confirmation and leaves focus in the field", async () => {
    await openDeletePanel();
    pointsInput().focus();

    fireEvent.change(pointsInput(), { target: { value: "7" } });

    expect(screen.queryByRole("button", { name: "Yes, delete" })).toBeNull();
    expect(document.activeElement).toBe(pointsInput());
  });

  it("AC4 'Yes, delete' removes the score and returns to the Scoreboard with the recalculated total", async () => {
    const { router, sessionStore } = await openDeletePanel();

    fireEvent.click(yesDelete());

    const sofiaScores = sessionStore.find("game-1")?.scores.filter((entry) => entry.player === "Sofia");
    expect(sofiaScores).toEqual([{ player: "Sofia", round: 1, points: 10 }]);
    expect(router.state.location.pathname).toBe("/games/game-1");
    expect(screen.getByRole("link", { name: /^Enter score for Sofia, total 10(, leader)?$/ })).toBeTruthy();
  });

  it("AC4 a failed delete shows an alert and stays on Score Entry", async () => {
    const { router } = await openDeletePanel({ scores: TWO_ROUNDS, failSaves: true });

    fireEvent.click(yesDelete());

    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    expect(router.state.location.pathname).toBe("/games/game-1/score");
  });

  it("AC4 the overwrite and delete confirmations are never shown together", async () => {
    await openDeletePanel();

    fireEvent.change(pointsInput(), { target: { value: "7" } });
    fireEvent.submit(pointsInput().closest("form") as HTMLFormElement);

    expect(screen.queryByRole("button", { name: "Yes, delete" })).toBeNull();
    expect(screen.getByRole("button", { name: "Yes, overwrite" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(deleteButton());
    expect(screen.queryByRole("button", { name: "Yes, overwrite" })).toBeNull();
    expect(confirmButton).toBeTypeOf("function");
  });

  it("AC4 has no jest-axe violations with the delete confirmation open", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openDeletePanel();

    expect((await axe(container)).violations).toEqual([]);
  });
});
