// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import SessionRosterList from "./SessionRosterList";

afterEach(cleanup);

describe("Session roster Remove buttons", () => {
  it("AC1 every Remove button shows the shared keyboard focus ring", () => {
    render(<SessionRosterList names={["Sofia", "Jane Doe"]} onRemove={() => undefined} />);

    const removeButtons = screen.getAllByRole("button", { name: /^Remove .* from roster$/ });

    expect(removeButtons).toHaveLength(2);
    for (const button of removeButtons) {
      for (const ringClass of FOCUS_RING_CLASSES.split(" ")) expect(button.classList.contains(ringClass)).toBe(true);
    }
  });
});
