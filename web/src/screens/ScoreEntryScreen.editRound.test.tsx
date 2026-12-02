// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { confirmButton, confirmPoints, openGameAt, pointsInput, scoreEntryUrl, type SeedScore } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const SOFIA_IN_TWO_ROUNDS: SeedScore[] = [
  { player: "Sofia", round: 1, points: 5 },
  { player: "Sofia", round: 2, points: 3 },
];
const SECOND_ROUND = 2;
const editingRoundOne = () => openGameAt(scoreEntryUrl("Sofia", 1), { scores: SOFIA_IN_TWO_ROUNDS, round: SECOND_ROUND });

describe("Score Entry editing an earlier round", () => {
  it("AC3 editing Round 1 shows 'Edit Round 1 score' and \"This replaces Sofia's Round 1 score\", not the current-round banner text", async () => {
    await editingRoundOne();

    expect(screen.getByRole("heading", { level: 2, name: "Edit Round 1 score" })).toBeTruthy();
    expect(screen.getByText("This replaces Sofia's Round 1 score")).toBeTruthy();
    expect(screen.queryByText(/Scores you enter are saved to Round/)).toBeNull();
    expect(screen.queryByRole("heading", { level: 2, name: "Round 2" })).toBeNull();
  });

  it("AC3 editing Round 1 labels the field 'Round 1 points' and the delete action 'Delete Round 1 score'", async () => {
    await editingRoundOne();

    expect(pointsInput().getAttribute("id")).toBeTruthy();
    expect(screen.getByLabelText("Round 1 points")).toBe(pointsInput());
    expect(pointsInput().value).toBe("5");
    expect(screen.getByRole("button", { name: "Delete Round 1 score" })).toBeTruthy();
  });

  it("AC3 replacing an earlier-round value is re-confirmed through the overwrite panel naming Round 1", async () => {
    const { saveAttempts } = await editingRoundOne();

    fireEvent.change(pointsInput(), { target: { value: "9" } });
    fireEvent.click(confirmButton());

    expect(screen.getByText(/overwrite existing score\?/i)).toBeTruthy();
    expect(screen.getByText(/already has/).textContent).toContain("for Round 1");
    expect(saveAttempts).toEqual([]);
  });

  it("AC4 saving an earlier-round edit stores the score under the edited round and not the current round", async () => {
    const { sessionStore } = await editingRoundOne();

    confirmPoints(9);

    const session = sessionStore.find("game-1");
    expect(session.scores).toHaveLength(2);
    expect(session.scores).toContainEqual({ player: "Sofia", round: 1, points: 9 });
    expect(session.scores).toContainEqual({ player: "Sofia", round: 2, points: 3 });
    expect(session.round).toBe(SECOND_ROUND);
  });

  it("AC3 an invalid or future round parameter falls back to the current round while a valid one is honoured", async () => {
    const { router } = await openGameAt(scoreEntryUrl("Sofia"), { scores: SOFIA_IN_TWO_ROUNDS, round: SECOND_ROUND });
    const goTo = (url: string) => act(() => router.navigate(url));

    await goTo(scoreEntryUrl("Sofia", 1));
    expect(screen.getByRole("heading", { level: 2, name: "Edit Round 1 score" })).toBeTruthy();

    for (const invalid of ["0", "3", "abc"]) {
      await goTo(`${scoreEntryUrl("Sofia")}&round=${invalid}`);
      expect(screen.getByText("Scores you enter are saved to Round 2")).toBeTruthy();
      expect(screen.getByLabelText("Round 2 points")).toBe(pointsInput());
    }
  });
});
