// @vitest-environment happy-dom
import { cleanup, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it } from "vitest";
import { openSummary, TWO_ROUNDS_FULLY_SCORED } from "../../tests/support/roundSummaryScreen";

afterEach(cleanup);

const standingsRegion = () => screen.getByRole("region", { name: /cumulative standings/i });
const standingsRow = (player: string) => within(standingsRegion()).getByRole("row", { name: new RegExp(player) });

describe("Round Summary screen", () => {
  it("AC1 has one heading naming the task and an intro with game name and round", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    expect(screen.getAllByRole("heading", { level: 1 }).map((heading) => heading.textContent)).toEqual(["Round Summary"]);
    expect(screen.getByText("Friday Rummy · Round 2")).toBeTruthy();
  });

  it("AC1 shows each player's round score in a 'Round N scores' card", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    const card = screen.getByRole("heading", { name: "Round 2 scores" }).closest("section, div") as HTMLElement;
    expect(card.textContent).toMatch(/Sofia.*5/);
    expect(card.textContent).toMatch(/Jane Doe.*7/);
  });

  it("AC1 shows each player's updated cumulative total", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    expect(standingsRow("Sofia").textContent).toMatch(/Sofia.*10.*5.*15/);
    expect(standingsRow("Jane Doe").textContent).toMatch(/Jane Doe.*4.*7.*11/);
  });

  it("AC1 lists players in roster order without ranking them", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    const rows = within(standingsRegion()).getAllByRole("row").slice(1);
    expect(rows.map((row) => row.textContent?.slice(0, 5))).toEqual(["Sofia", "Jane "]);
    expect(screen.queryByText(/leader|rank|1st|winning/i)).toBeNull();
  });

  it("AC1 counts a past round's total only through that round", async () => {
    await openSummary(1, { scores: TWO_ROUNDS_FULLY_SCORED });

    expect(standingsRow("Sofia").textContent).not.toMatch(/15/);
    expect(standingsRow("Sofia").textContent).toMatch(/Sofia.*10/);
  });

  it("AC1 puts the standings in a labelled, keyboard-focusable scroll region", async () => {
    await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    expect(standingsRegion()).toHaveAttribute("tabindex", "0");
    expect(standingsRegion().className).toMatch(/overflow-x-auto/);
  });

  it("AC1 has no accessibility violations", async () => {
    const { container } = await openSummary(2, { scores: TWO_ROUNDS_FULLY_SCORED });

    expect(standingsRegion()).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});
