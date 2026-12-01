// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

const cardModule = "./NewPlayerCard";

// Contract: <NewPlayerCard registeredNames={string[]} onAdd={(resolvedName: string) => void} />
async function renderCard(registeredNames: string[]) {
  const { default: NewPlayerCard } = await import(/* @vite-ignore */ cardModule);
  const onAdd = vi.fn();
  const view = render(createElement("main", null, createElement(NewPlayerCard, { registeredNames, onAdd })));
  return { onAdd, ...view };
}

function submitName(name: string) {
  fireEvent.change(screen.getByLabelText(/^player name/i), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Add new player to session" }));
}

describe("NewPlayerCard", () => {
  it("AC4 resolves a typed name to the existing registry spelling", async () => {
    const { onAdd } = await renderCard(["Sofia"]);

    submitName("sofia");

    expect(onAdd).toHaveBeenCalledWith("Sofia");
  });

  it("AC1 passes a trimmed new name to onAdd", async () => {
    const { onAdd } = await renderCard(["Sofia"]);

    submitName("  Jane Doe ");

    expect(onAdd).toHaveBeenCalledWith("Jane Doe");
  });

  it("AC3 refuses empty input with an inline alert and does not call onAdd", async () => {
    const { onAdd } = await renderCard([]);

    submitName("");

    expect(screen.getByRole("alert").textContent).not.toBe("");
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderCard(["Sofia"]);
    submitName("");

    expect((await axe(container)).violations).toEqual([]);
  });
});
