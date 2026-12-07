// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openGameAt, scoreboardUrl } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const editButton = (name: string) => screen.getByRole("button", { name: `Edit name for ${name}` });

describe("Renaming a player from the Scoreboard by keyboard", () => {
  it("AC1 Cancel returns focus to the player's Edit button", async () => {
    await openGameAt(scoreboardUrl);
    fireEvent.click(editButton("Sofia"));

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(document.activeElement).toBe(editButton("Sofia"));
  });

  it("AC1 Save returns focus to the renamed player's Edit button", async () => {
    await openGameAt(scoreboardUrl);
    fireEvent.click(editButton("Sofia"));
    fireEvent.change(screen.getByRole("textbox", { name: /^New name for/ }), { target: { value: "Sofie" } });

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(document.activeElement).toBe(editButton("Sofie"));
  });
});
