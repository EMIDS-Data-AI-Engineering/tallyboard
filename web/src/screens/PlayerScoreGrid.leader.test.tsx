// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup);

const gridModule = "./PlayerScoreGrid";
const STANDINGS = [
  { player: "Sofia", total: 25 },
  { player: "Jane Doe", total: 12 },
  { player: "Player One", total: 25 },
];
const entryHref = (player: string) => `/score?player=${encodeURIComponent(player)}`;

async function renderGrid(props: { leaders?: string[]; linked?: boolean }) {
  const { default: PlayerScoreGrid } = await import(/* @vite-ignore */ gridModule);
  const { leaders, linked = true } = props;
  return render(
    createElement(MemoryRouter, null, createElement(PlayerScoreGrid, { standings: STANDINGS, leaders, entryHref: linked ? entryHref : undefined })),
  );
}

const cardOf = (name: string) => screen.getByText(name).closest("section") as HTMLElement;
const isHighlighted = (name: string) => cardOf(name).className.includes("border-primary");
const hasBadge = (name: string) => cardOf(name).textContent?.includes("Leader") ?? false;

describe("PlayerScoreGrid leader highlight", () => {
  it("a leader card shows a Leader badge, a highlighted border and a link label ending in \", leader\"", async () => {
    await renderGrid({ leaders: ["Jane Doe"] });

    expect(hasBadge("Jane Doe")).toBe(true);
    expect(isHighlighted("Jane Doe")).toBe(true);
    expect(screen.getByRole("link", { name: "Enter score for Jane Doe, total 12, leader" })).toBeTruthy();
  });

  it("only leaders are highlighted", async () => {
    await renderGrid({ leaders: ["Jane Doe"] });

    expect(hasBadge("Jane Doe")).toBe(true);
    expect(hasBadge("Sofia")).toBe(false);
    expect(isHighlighted("Sofia")).toBe(false);
    expect(screen.getByRole("link", { name: "Enter score for Sofia, total 25" })).toBeTruthy();
  });

  it("every player named in leaders is highlighted", async () => {
    await renderGrid({ leaders: ["Sofia", "Player One"] });

    expect([hasBadge("Sofia"), hasBadge("Player One"), hasBadge("Jane Doe")]).toEqual([true, true, false]);
    expect([isHighlighted("Sofia"), isHighlighted("Player One"), isHighlighted("Jane Doe")]).toEqual([true, true, false]);
  });

  it("without a leaders prop no card is highlighted (Score Entry stays unchanged)", async () => {
    const withLeader = await renderGrid({ leaders: ["Sofia"] });
    expect(hasBadge("Sofia")).toBe(true);
    withLeader.unmount();

    await renderGrid({});

    expect(screen.queryByText("Leader")).toBeNull();
    expect(["Sofia", "Jane Doe", "Player One"].some(isHighlighted)).toBe(false);
    expect(screen.getByRole("link", { name: "Enter score for Sofia, total 25" })).toBeTruthy();
  });

  it("shows the visible Leader badge on cards that are not links", async () => {
    await renderGrid({ leaders: ["Sofia"], linked: false });

    expect(screen.getAllByText("Leader")).toHaveLength(1);
    expect(hasBadge("Sofia")).toBe(true);
  });
});
