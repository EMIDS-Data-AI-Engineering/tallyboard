// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import PlayerScoreGrid from "./PlayerScoreGrid";

afterEach(cleanup);

const SOFIA = { player: "Sofia", total: 10 };
const JANE = { player: "Jane Doe", total: 4 };

describe("Read-only player cards name the leader in text", () => {
  it("AC4 a leader's card is a group named with player, total and leader", () => {
    render(<PlayerScoreGrid standings={[SOFIA, JANE]} leaders={["Sofia"]} />);

    expect(screen.getByRole("group", { name: "Sofia, total 10, leader" })).toBeTruthy();
  });

  it("AC4 a non-leader's card is named without leader", () => {
    render(<PlayerScoreGrid standings={[SOFIA, JANE]} leaders={["Sofia"]} />);

    expect(screen.getByRole("group", { name: "Jane Doe, total 4" })).toBeTruthy();
    expect(screen.queryByRole("group", { name: /Jane Doe.*leader/ })).toBeNull();
  });

  it("AC4 every tied leader is named as a leader", () => {
    render(<PlayerScoreGrid standings={[SOFIA, { player: "Jane Doe", total: 10 }]} leaders={["Sofia", "Jane Doe"]} />);

    expect(screen.getByRole("group", { name: "Sofia, total 10, leader" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Jane Doe, total 10, leader" })).toBeTruthy();
  });

  it("AC4 no card is named a leader when there are no leaders", () => {
    render(<PlayerScoreGrid standings={[SOFIA, JANE]} />);

    expect(screen.queryByRole("group", { name: /leader/ })).toBeNull();
    expect(screen.getByRole("group", { name: "Sofia, total 10" })).toBeTruthy();
  });
});
