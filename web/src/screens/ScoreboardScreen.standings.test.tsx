// @vitest-environment happy-dom
import { cleanup, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";

afterEach(cleanup);

const sessionStoreModule = "../games/GameSessionStore";
const STANDINGS_HEADING = /live standings/i;

interface Entry {
  player: string;
  round: number;
  points: number;
}

async function openScoreboard(roster: string[], scores: Entry[] = []) {
  const { createInMemoryGameSessionStore } = await import(/* @vite-ignore */ sessionStoreModule);
  const sessionStore = createInMemoryGameSessionStore();
  sessionStore.save({
    id: SAMPLE_GAME_ID,
    name: "Friday Rummy",
    createdAt: "2026-01-05T09:07:00.000Z",
    roster,
    scores,
    completedAt: null,
    round: 1,
  });
  return renderAt(`/games/${SAMPLE_GAME_ID}`, [], { store: createInMemoryLocalStore(), sessionStore });
}

const standings = () => screen.getByRole("region", { name: STANDINGS_HEADING });

/** The smallest element around the player's name that also holds a total and no other player's name. */
function cardOf(name: string, roster: string[]): HTMLElement {
  const others = roster.filter((other) => other !== name);
  let card = within(standings()).getByText(name);
  while (card.parentElement && card.parentElement !== standings()) {
    const parentText = card.parentElement.textContent ?? "";
    if (others.some((other) => parentText.includes(other))) break;
    card = card.parentElement;
  }
  return card;
}

describe("Scoreboard live standings", () => {
  it("every roster player has a card in the live standings showing their cumulative total", async () => {
    const roster = ["Sofia", "Player One", "Jane Doe"];
    await openScoreboard(roster, [
      { player: "Sofia", round: 1, points: 30 },
      { player: "Sofia", round: 2, points: -5 },
      { player: "Player One", round: 1, points: 12 },
    ]);

    expect(cardOf("Sofia", roster).textContent).toContain("25");
    expect(cardOf("Player One", roster).textContent).toContain("12");
    expect(cardOf("Jane Doe", roster).textContent).toContain("0");
  });

  it("each player's total shows 0 before any score is entered", async () => {
    const roster = ["Sofia", "Jane Doe"];
    await openScoreboard(roster);

    for (const name of roster) {
      expect(cardOf(name, roster).textContent).toMatch(/\b0\b/);
    }
  });

  it("lists the players in roster order", async () => {
    const roster = ["Sofia", "Player One", "Jane Doe"];
    await openScoreboard(roster);

    const order = within(standings()).getAllByText(/Sofia|Player One|Jane Doe/).map((node) => node.textContent);
    expect(order).toEqual(roster);
  });

  it("keeps the confirmed players section alongside the standings", async () => {
    await openScoreboard(["Sofia"]);

    expect(standings()).toBeTruthy();
    expect(screen.getByRole("region", { name: /confirmed players/i })).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("has no axe violations with a 12-player roster", async () => {
    const { axe } = await import("jest-axe");
    const roster = Array.from({ length: 12 }, (_, index) => `Player ${index + 1}`);
    const { container } = await openScoreboard(roster);

    expect(standings()).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});
