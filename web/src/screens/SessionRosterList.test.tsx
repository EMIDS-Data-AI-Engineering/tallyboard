// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const rosterModule = "./SessionRosterList";
const REGION_NAME = /session roster/i;

afterEach(cleanup);

async function renderRoster(names: string[], onRemove: (name: string) => void = () => {}) {
  const { default: SessionRosterList } = await import(/* @vite-ignore */ rosterModule);
  return render(createElement(SessionRosterList, { names, onRemove }));
}

describe("SessionRosterList", () => {
  it("shows the roster names and their count", async () => {
    await renderRoster(["Sofia", "Player One"]);

    const region = screen.getByRole("region", { name: REGION_NAME });

    expect(within(region).getAllByRole("listitem").map((row) => row.textContent)).toEqual(["Sofia", "Player One"]);
    expect(within(region).getByText(/2 players/i)).toBeTruthy();
  });

  it("calls onRemove with the name when its remove button is pressed", async () => {
    const onRemove = vi.fn();
    await renderRoster(["Jnae"], onRemove);

    fireEvent.click(screen.getByRole("button", { name: "Remove Jnae from roster" }));

    expect(onRemove).toHaveBeenCalledWith("Jnae");
  });

  it("shows the empty hint and no rows when the roster is empty", async () => {
    await renderRoster([]);

    expect(screen.queryAllByRole("listitem")).toEqual([]);
    expect(screen.getByText(/no players selected/i)).toBeTruthy();
  });

  it("has no axe violations when filled or empty", async () => {
    const { axe } = await import("jest-axe");
    const filled = await renderRoster(["Sofia"]);
    expect((await axe(filled.container)).violations).toEqual([]);
    cleanup();

    const empty = await renderRoster([]);
    expect((await axe(empty.container)).violations).toEqual([]);
  });
});
