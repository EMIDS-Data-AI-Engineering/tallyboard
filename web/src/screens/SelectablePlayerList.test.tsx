// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const listModule = "./SelectablePlayerList";
const CHECK_MARK = "✓";

afterEach(cleanup);

async function renderList(names: string[], selectedNames: string[] = [], onToggle = vi.fn()) {
  const { default: SelectablePlayerList } = await import(/* @vite-ignore */ listModule);
  return render(createElement(SelectablePlayerList, { names, selectedNames, onToggle }));
}

describe("SelectablePlayerList", () => {
  it("renders each player as an aria-pressed toggle button", async () => {
    await renderList(["Sofia", "Player One"], ["Sofia"]);

    expect(screen.getByRole("button", { name: "Sofia" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Player One" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("shows a check mark on selected players only, so selection is not colour alone", async () => {
    await renderList(["Sofia", "Player One"], ["Sofia"]);

    expect(screen.getByRole("button", { name: "Sofia" }).textContent).toContain(CHECK_MARK);
    expect(screen.getByRole("button", { name: "Player One" }).textContent).not.toContain(CHECK_MARK);
  });

  it("calls the toggle callback with the tapped player's name", async () => {
    const onToggle = vi.fn();
    await renderList(["Sofia", "Player One"], [], onToggle);

    fireEvent.click(screen.getByRole("button", { name: "Player One" }));

    expect(onToggle).toHaveBeenCalledExactlyOnceWith("Player One");
  });

  it("shows an empty-registry message instead of buttons when there are no players", async () => {
    await renderList([]);

    expect(screen.queryAllByRole("button")).toEqual([]);
    expect(screen.getByText(/no players/i)).toBeTruthy();
  });

  it("has no axe violations when filled or empty", async () => {
    const { axe } = await import("jest-axe");
    const filled = await renderList(["Sofia", "Player One"], ["Sofia"]);
    expect((await axe(filled.container)).violations).toEqual([]);
    cleanup();

    const empty = await renderList([]);
    expect((await axe(empty.container)).violations).toEqual([]);
  });
});
