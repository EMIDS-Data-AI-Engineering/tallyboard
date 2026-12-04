// @vitest-environment happy-dom
import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderAt, SCREEN_EXPECTATIONS } from "./support/routing";

afterEach(cleanup);

const TABBABLE = "button, a[href], input:not([type=hidden]), select, textarea";

const isDisabled = (element: Element) => (element as HTMLButtonElement).disabled === true;

describe("Every screen is operable by keyboard", () => {
  it.each(SCREEN_EXPECTATIONS)("AC1 %s at %s: every enabled control takes keyboard focus", async (_title, path) => {
    await renderAt(path);
    await waitFor(() => expect(screen.getByRole("main")).toBeTruthy());

    const unfocusable = [...document.body.querySelectorAll(TABBABLE)]
      .filter((control) => !isDisabled(control))
      .filter((control) => {
        (control as HTMLElement).focus();
        return document.activeElement !== control;
      });

    expect(unfocusable.map((control) => control.outerHTML.slice(0, 80))).toEqual([]);
  });

  it.each(SCREEN_EXPECTATIONS)("AC1 %s at %s: the page begins with the skip link before any other control", async (_title, path) => {
    await renderAt(path);
    await waitFor(() => expect(screen.getByRole("main")).toBeTruthy());

    const first = document.body.querySelector(TABBABLE);

    expect(first?.getAttribute("href")).toBe("#main-content");
  });
});

describe("The announcer lives in the layout", () => {
  it.each(SCREEN_EXPECTATIONS)("AC3 %s at %s: a polite screen-reader-only region is mounted from the first render", async (_title, path) => {
    await renderAt(path);
    await waitFor(() => expect(screen.getByRole("main")).toBeTruthy());

    const outsideMain = screen.getAllByRole("status").filter((region) => !screen.getByRole("main").contains(region));

    expect(outsideMain.some((region) => region.classList.contains("sr-only") && region.getAttribute("aria-live") === "polite")).toBe(true);
  });
});
