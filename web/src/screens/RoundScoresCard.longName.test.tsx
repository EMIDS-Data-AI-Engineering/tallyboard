import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import RoundScoresCard from "./RoundScoresCard";

const UNBREAKABLE_NAME = "Supercalifragilisticexpialidocious-Wolfeschlegelsteinhausenbergerdorff";

function renderCard() {
  return render(
    <MemoryRouter>
      <RoundScoresCard gameId="game-1" round={3} rows={[{ player: UNBREAKABLE_NAME, points: 7, perRound: [7], total: 7 }]} editable />
    </MemoryRouter>,
  );
}

describe("RoundScoresCard with a very long player name", () => {
  it("AC1 lets the name wrap and shrink so it cannot push the page wider than a 320px viewport", () => {
    renderCard();
    const name = screen.getByText(UNBREAKABLE_NAME);
    expect(name).toHaveClass("min-w-0", "break-words");
  });

  it("AC1 has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = renderCard();
    expect((await axe(container)).violations).toEqual([]);
  });
});
