// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderAt } from "../../tests/support/routing";

afterEach(cleanup);

describe("HomeScreen Game History action", () => {
  it("AC3 offers a Game History button", async () => {
    await renderAt("/");

    expect(screen.getByRole("button", { name: "Game History" })).toBeTruthy();
  });

  it("AC3 Game History navigates to /history", async () => {
    const { router } = await renderAt("/");

    fireEvent.click(screen.getByRole("button", { name: "Game History" }));

    expect(router.state.location.pathname).toBe("/history");
    expect(screen.getByRole("heading", { level: 1, name: "Game History" })).toBeTruthy();
  });
});
