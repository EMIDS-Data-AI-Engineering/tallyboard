// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

const formModule = "./PlayerNameForm";
const SUBMIT_LABEL = "Add";
const notice = { title: "Done", message: "Jane Doe was added." };

// Contract: <PlayerNameForm heading hint submitLabel onSubmitName={(raw) => Notice} />
async function renderForm(onSubmitName: (raw: string) => unknown) {
  const { default: PlayerNameForm } = await import(/* @vite-ignore */ formModule);
  const props = { heading: "Add new player", hint: "A hint.", submitLabel: SUBMIT_LABEL, onSubmitName };
  return render(createElement("main", null, createElement(PlayerNameForm, props)));
}

const input = () => screen.getByLabelText(/^player name/i) as HTMLInputElement;
const submit = (value: string) => {
  fireEvent.change(input(), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: SUBMIT_LABEL }));
};

describe("PlayerNameForm", () => {
  it("passes the raw value to the callback, shows its notice and clears the input", async () => {
    const onSubmitName = vi.fn(() => notice);
    await renderForm(onSubmitName);

    submit("  Jane Doe ");

    expect(onSubmitName).toHaveBeenCalledWith("  Jane Doe ");
    expect(screen.getByRole("status").textContent).toContain("Jane Doe was added.");
    expect(input().value).toBe("");
  });

  it("AC3 an invalid name is announced as an alert linked to the input via aria-describedby", async () => {
    const { InvalidPlayerNameError } = await import("../playerRegistry/playerName");
    await renderForm(() => {
      throw new InvalidPlayerNameError();
    });

    submit("");

    const alert = screen.getByRole("alert");
    expect(alert.textContent).not.toBe("");
    expect(input().getAttribute("aria-describedby")).toContain(alert.id);
  });

  it("has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderForm(() => notice);

    expect((await axe(container)).violations).toEqual([]);
  });
});
