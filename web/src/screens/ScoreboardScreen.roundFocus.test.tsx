// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { LocalStore } from "../persistence/ports";
import { openGameAt, scoreboardUrl, type SeedScore } from "../../tests/support/scoreEntryScreen";
import { queryVisibleStatus, visibleStatus } from "../../tests/support/visibleStatus";

afterEach(cleanup);

const ROUND_ONE_FULLY_SCORED: SeedScore[] = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
];

const roundHeading = () => screen.getByRole("heading", { level: 2, name: /^Round \d+$/ });
const rosterHeading = () => screen.getByRole("heading", { level: 2, name: "Confirmed players" });
const prompt = () => visibleStatus();
const isBefore = (first: HTMLElement, second: HTMLElement) =>
  Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

const throwingStore: LocalStore = {
  read: () => {
    throw new Error("storage disabled");
  },
  keys: () => [],
  write: () => {
    throw new Error("storage disabled");
  },
};

describe("Scoreboard round card order", () => {
  it("puts the Round card before Confirmed players once the game has started", async () => {
    await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED });

    expect(isBefore(roundHeading(), rosterHeading())).toBe(true);
  });

  it("puts the Round card before Confirmed players when the round was advanced with no scores", async () => {
    await openGameAt(scoreboardUrl, { round: 2 });

    expect(isBefore(roundHeading(), rosterHeading())).toBe(true);
  });

  it("keeps Confirmed players first before the game has started", async () => {
    await openGameAt(scoreboardUrl);

    expect(isBefore(rosterHeading(), roundHeading())).toBe(true);
  });
});

describe("Scoreboard round prompt focus", () => {
  it("moves focus into the prompt when the Scoreboard opens with every player scored", async () => {
    await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED });

    expect(document.activeElement).toBe(prompt());
    expect(prompt().getAttribute("aria-label")).toBe("Start Round 2");
  });

  it("does not move focus into the prompt while a player is unscored", async () => {
    await openGameAt(scoreboardUrl, { scores: [ROUND_ONE_FULLY_SCORED[0]] });

    expect(document.activeElement).toBe(document.body);
  });

  it("does not move focus to a prompt that was already dismissed for this round", async () => {
    const first = await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED });
    fireEvent.click(screen.getByRole("button", { name: "Not now" }));
    cleanup();

    await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED, promptDismissals: first.promptDismissals });

    expect(document.activeElement).toBe(document.body);
  });

  it("moves focus to Next Round after Not now", async () => {
    await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED });

    fireEvent.click(screen.getByRole("button", { name: "Not now" }));

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next Round" }));
  });

  it("still hides the prompt on Not now when the dismissal store throws on read and write", async () => {
    await openGameAt(scoreboardUrl, { scores: ROUND_ONE_FULLY_SCORED, promptDismissals: throwingStore });

    fireEvent.click(screen.getByRole("button", { name: "Not now" }));

    expect(queryVisibleStatus()).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next Round" }));
  });

  it("keeps focus on the new round heading after Next Round moves the Round card", async () => {
    await openGameAt(scoreboardUrl, { scores: [ROUND_ONE_FULLY_SCORED[0]] });

    fireEvent.click(screen.getByRole("button", { name: "Next Round" }));

    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2, name: "Round 2" }));
  });
});
