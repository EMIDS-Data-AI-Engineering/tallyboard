// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { createStoredPlayerRegistry } from "../playerRegistry/storedPlayerRegistry";
import AddPlayerForm from "./AddPlayerForm";

afterEach(cleanup);

function renderForm() {
  const registry = createStoredPlayerRegistry(createInMemoryLocalStore());
  render(
    <main>
      <AddPlayerForm registry={registry} onRegistered={() => {}} />
    </main>,
  );
}

function submitName(name: string) {
  fireEvent.change(screen.getByLabelText("Add new player"), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Add player" }));
}

async function expectNoAxeViolations() {
  const results = await axe(document.body);
  expect(results.violations).toEqual([]);
}

describe("AddPlayerForm", () => {
  it("keeps an empty status region mounted before anything is submitted", () => {
    renderForm();

    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("refuses a blank name with an alert linked to the input", () => {
    renderForm();

    submitName("   ");

    const alert = screen.getByRole("alert");
    const input = screen.getByLabelText("Add new player");
    expect(input.getAttribute("aria-describedby")).toContain(alert.id);
  });

  it("announces 'Player added!' for a new name", () => {
    renderForm();

    submitName("Sofia");

    expect(screen.getByRole("status").textContent).toContain("Player added!");
    expect(screen.getByRole("status").textContent).toContain("Sofia has been saved to the registry.");
  });

  it("announces 'Already saved' for a name differing only in case", () => {
    renderForm();
    submitName("Sofia");

    submitName("sofia");

    expect(screen.getByRole("status").textContent).toContain("Already saved");
    expect(screen.getByRole("status").textContent).toContain("Sofia is already in the registry.");
  });

  it("has no axe violations when idle", async () => {
    renderForm();

    await expectNoAxeViolations();
  });

  it("has no axe violations in the error state", async () => {
    renderForm();
    submitName("");

    await expectNoAxeViolations();
  });

  it("has no axe violations in the success state", async () => {
    renderForm();
    submitName("Sofia");

    await expectNoAxeViolations();
  });
});
