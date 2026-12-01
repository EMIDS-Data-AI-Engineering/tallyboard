// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderAt, SCREEN_EXPECTATIONS } from "../../tests/support/routing";

afterEach(cleanup);

describe("AppLayout", () => {
  it("wraps the routed screen in exactly one main landmark", async () => {
    await renderAt("/players");

    const main = screen.getByRole("main");
    expect(main.id).toBe("main-content");
    expect(main.querySelector("h1")?.textContent?.trim()).toBe("Player Registry");
  });

  it("provides a skip link targeting the main landmark", async () => {
    await renderAt("/");

    const skipLink = screen.getByRole("link", { name: "Skip to main content" });
    expect(skipLink.getAttribute("href")).toBe("#main-content");
  });

  it.each([...SCREEN_EXPECTATIONS.map(([, path]) => path), "/no-such-screen"])(
    "renders the app header with a New game link on %s",
    async (path) => {
      await renderAt(path);

      expect(screen.getByRole("banner").textContent).toContain("Tallyboard");
      expect(screen.getByRole("link", { name: "New game" }).getAttribute("href")).toBe("/games/new");
    },
  );

  it("centres the content well at max-w-content with responsive padding and no fixed height", async () => {
    await renderAt("/");

    const well = screen.getByRole("main").closest(".max-w-content") as HTMLElement | null;
    expect(well).not.toBeNull();
    for (const expected of ["mx-auto", "px-4", "sm:px-6"]) {
      expect(well?.classList.contains(expected)).toBe(true);
    }
    expect(document.body.innerHTML).not.toMatch(/justify-center|overflow-hidden|\bh-screen\b|min-h-screen/);
  });

  it("has no axe violations", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderAt("/");
    expect(screen.queryByRole("main")).not.toBeNull();

    expect((await axe(container)).violations).toEqual([]);
  });
});
