// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";
import { typeIntoTarget, openGameAt, scoreCellTarget, scoreboardUrl, undoButton, type SeedScore } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const sessionStoreModule = "../games/GameSessionStore";
const STANDINGS_HEADING = /live standings/i;
const JANE_FOUR_SOFIA_TEN: SeedScore[] = [
  { player: "Jane Doe", round: 1, points: 4 },
  { player: "Sofia", round: 1, points: 10 },
];
const JANE_FOUR_SOFIA_THREE: SeedScore[] = [
  { player: "Jane Doe", round: 1, points: 4 },
  { player: "Sofia", round: 1, points: 3 },
];

const standings = () => screen.getByRole("region", { name: STANDINGS_HEADING });
const cardOf = (name: string) => within(standings()).getByText(name).closest("section") as HTMLElement;
const isLeader = (name: string) => cardOf(name).className.includes("border-primary") && (cardOf(name).textContent ?? "").includes("Leader");
const leaderBadgeCount = () => within(standings()).queryAllByText("Leader").length;
const highlightedCards = () => Array.from(standings().querySelectorAll("section")).filter((card) => card.className.includes("border-primary"));

async function openThreePlayerGame(scores: SeedScore[]) {
  const { createInMemoryGameSessionStore } = await import(/* @vite-ignore */ sessionStoreModule);
  const sessionStore = createInMemoryGameSessionStore();
  sessionStore.save({
    id: SAMPLE_GAME_ID,
    name: "Friday Rummy",
    createdAt: "2026-01-05T09:07:00.000Z",
    roster: ["Sofia", "Jane Doe", "Player One"],
    scores,
    completedAt: null,
    round: 1,
  });
  return renderAt(scoreboardUrl, [], { store: createInMemoryLocalStore(), sessionStore });
}

describe("Scoreboard leader highlight", () => {
  it("AC1 Live standings highlights the player with the highest total after a round of scores", async () => {
    await openGameAt(scoreboardUrl, { scores: JANE_FOUR_SOFIA_TEN });

    expect(isLeader("Sofia")).toBe(true);
    expect(isLeader("Jane Doe")).toBe(false);
    expect(leaderBadgeCount()).toBe(1);
    expect(screen.getByRole("link", { name: "Enter score for Sofia, total 10, leader" })).toBeTruthy();
  });

  it("AC1 an ended game's Scoreboard still shows the Leader badge", async () => {
    await openGameAt(scoreboardUrl, { scores: JANE_FOUR_SOFIA_TEN, completedAt: "2026-01-05T10:00:00.000Z" });

    expect(leaderBadgeCount()).toBe(1);
    expect(cardOf("Sofia").textContent).toContain("Leader");
  });

  it("AC1 jest-axe finds no violations with one leader", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openGameAt(scoreboardUrl, { scores: JANE_FOUR_SOFIA_TEN });

    expect(isLeader("Sofia")).toBe(true);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("AC2 a score saved through Score Entry that changes the lead moves the highlight on return to the Scoreboard", async () => {
    await openGameAt(scoreCellTarget("Jane Doe"), { scores: JANE_FOUR_SOFIA_THREE });
    typeIntoTarget(20);

    expect(isLeader("Jane Doe")).toBe(true);
    expect(isLeader("Sofia")).toBe(false);
  });

  it("AC2 Undo of that score moves the highlight back to the previous leader", async () => {
    await openGameAt(scoreCellTarget("Sofia"), { scores: JANE_FOUR_SOFIA_THREE });
    typeIntoTarget(10);
    expect(isLeader("Sofia")).toBe(true);

    fireEvent.click(undoButton());

    expect(isLeader("Jane Doe")).toBe(true);
    expect(isLeader("Sofia")).toBe(false);
  });

  it("AC3 two players tied for first both get the highlight and the third does not", async () => {
    await openThreePlayerGame([
      { player: "Sofia", round: 1, points: 8 },
      { player: "Jane Doe", round: 1, points: 8 },
      { player: "Player One", round: 1, points: 1 },
    ]);

    expect([isLeader("Sofia"), isLeader("Jane Doe"), isLeader("Player One")]).toEqual([true, true, false]);
    expect(leaderBadgeCount()).toBe(2);
  });

  it("AC3 jest-axe finds no violations with a tie for first", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openThreePlayerGame([
      { player: "Sofia", round: 1, points: 8 },
      { player: "Jane Doe", round: 1, points: 8 },
    ]);

    expect(leaderBadgeCount()).toBe(2);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("AC4 a game with no scores shows no Leader badge or highlighted card", async () => {
    const unscored = await openGameAt(scoreboardUrl);

    expect(leaderBadgeCount()).toBe(0);
    expect(highlightedCards()).toEqual([]);
    unscored.unmount();

    await openGameAt(scoreboardUrl, { scores: JANE_FOUR_SOFIA_TEN });
    expect(leaderBadgeCount()).toBe(1);
  });

  it("AC4 no highlight straight after Reset scores", async () => {
    await openGameAt(scoreboardUrl, { scores: JANE_FOUR_SOFIA_TEN });
    expect(leaderBadgeCount()).toBe(1);

    fireEvent.click(screen.getByRole("button", { name: "Reset scores" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, reset scores" }));

    expect(leaderBadgeCount()).toBe(0);
    expect(highlightedCards()).toEqual([]);
  });

  it("the Score Entry screen shows no leader highlight, only the Scoreboard it returns to", async () => {
    await openGameAt(scoreCellTarget("Sofia"), { scores: JANE_FOUR_SOFIA_THREE });
    expect(screen.queryByText("Leader")).toBeNull();

    typeIntoTarget(50);

    expect(isLeader("Sofia")).toBe(true);
  });
});
