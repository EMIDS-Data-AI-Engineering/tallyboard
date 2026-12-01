// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup);

const STANDINGS = [
  { player: "Sofia", total: 12 },
  { player: "Jane Doe", total: -4 },
];

async function renderLinkedGrid() {
  const { MemoryRouter } = await import(/* @vite-ignore */ "react-router-dom");
  const { default: PlayerScoreGrid } = await import("./PlayerScoreGrid");
  const entryHref = (player: string) => `/score?player=${encodeURIComponent(player)}`;
  return render(
    <MemoryRouter>
      <PlayerScoreGrid standings={STANDINGS} entryHref={entryHref} />
    </MemoryRouter>,
  );
}

describe("PlayerScoreGrid with entry links", () => {
  it("AC1 each card is a link named 'Enter score for <name>, total <n>'", async () => {
    await renderLinkedGrid();

    const link = screen.getByRole("link", { name: "Enter score for Jane Doe, total -4" });
    expect(link.getAttribute("href")).toBe("/score?player=Jane%20Doe");
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });

  it("AC1 has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderLinkedGrid();

    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect((await axe(container)).violations).toEqual([]);
  });
});
