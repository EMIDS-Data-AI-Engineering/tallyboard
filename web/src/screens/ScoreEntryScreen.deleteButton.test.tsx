// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openGameAt, scoreEntryUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const SCORES = [
  { player: "Sofia", round: 1, points: 10 },
  { player: "Sofia", round: 2, points: 5 },
];

const openWithDelete = () => openGameAt(scoreEntryUrl("Sofia"), { scores: SCORES });
const deleteButton = () => screen.getByRole("button", { name: "Delete Round 2 score" });

describe("Score Entry action row on a narrow screen", () => {
  it("AC1 lets the action row wrap so nothing clips at 320px", async () => {
    await openWithDelete();

    const row = deleteButton().parentElement as HTMLElement;
    for (const expected of ["flex", "flex-wrap", "gap-4"]) expect(row.classList.contains(expected)).toBe(true);
  });

  it("AC1 keeps each action's label on one line at 375px", async () => {
    await openWithDelete();

    expect(deleteButton().classList.contains("whitespace-nowrap")).toBe(true);
    expect(screen.getByRole("button", { name: "Confirm score" }).classList.contains("whitespace-nowrap")).toBe(true);
  });

  it("AC1 has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await openWithDelete();

    expect(deleteButton().classList.contains("whitespace-nowrap")).toBe(true);
    expect((await axe(container)).violations).toEqual([]);
  });
});
