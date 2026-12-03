// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderAt } from "../../tests/support/routing";

afterEach(cleanup);

const shell = () => screen.getByRole("main").closest(".min-h-dvh") as HTMLElement;
const well = () => screen.getByRole("main").closest(".max-w-content") as HTMLElement;

describe("AppLayout without extra vertical scroll", () => {
  it("does not stack bottom padding after the page header's trailing margin, which added scroll to short pages", async () => {
    await renderAt("/");

    expect(shell()).not.toBeNull();
    expect(well().classList.contains("mx-auto")).toBe(true);
    expect(well().classList.contains("pb-8")).toBe(false);
  });

  it("adds no fixed height and no centred scrolling content while fixing it", async () => {
    await renderAt("/");

    expect(well().classList.contains("pb-8")).toBe(false);
    expect(document.body.innerHTML).not.toMatch(/justify-center|overflow-hidden|\bh-screen\b|(?<![\w-])h-dvh\b|min-h-screen/);
  });
});
