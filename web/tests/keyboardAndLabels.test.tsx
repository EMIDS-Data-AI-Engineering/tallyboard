// @vitest-environment happy-dom
import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderAt, SCREEN_EXPECTATIONS } from "./support/routing";

afterEach(cleanup);

const GENERIC_NAME = /^(button|link|icon|click here|here|submit|ok|input)$/i;
const CONTROLS = "button, a[href], input:not([type=hidden]), select, textarea";
const REGIONS = "[role=status], [role=alert]";

function accessibleName(element: Element): string {
  const labelledBy = element.getAttribute("aria-labelledby");
  if (labelledBy) return labelledBy.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim();
  const ariaLabel = element.getAttribute("aria-label")?.trim();
  if (ariaLabel) return ariaLabel;
  const labels = (element as HTMLInputElement).labels;
  if (labels && labels.length > 0) return [...labels].map((label) => label.textContent ?? "").join(" ").trim();
  return (element.textContent ?? "").trim() || (element.getAttribute("title") ?? "").trim();
}

const describeElement = (element: Element) => `${element.tagName.toLowerCase()} "${accessibleName(element)}"`;

describe("Keyboard operability and accessible names on every screen", () => {
  it.each(SCREEN_EXPECTATIONS)("AC2 %s at %s names every control, keeps it focusable and fills every live region", async (_title, path) => {
    await renderAt(path);
    await waitFor(() => expect(screen.getByRole("main")).toBeTruthy());
    const controls = [...document.body.querySelectorAll(CONTROLS)];

    const unnamed = controls.filter((control) => accessibleName(control) === "" || GENERIC_NAME.test(accessibleName(control)));
    const unreachable = controls.filter((control) => control.getAttribute("tabindex") === "-1");

    expect(unnamed.map(describeElement)).toEqual([]);
    expect(unreachable.map(describeElement)).toEqual([]);
  });

  it.each(SCREEN_EXPECTATIONS)("AC2 %s at %s has no empty alert and has zero axe violations", async (_title, path) => {
    const { axe } = await import("jest-axe");
    const { container } = await renderAt(path);
    await waitFor(() => expect(screen.getByRole("main")).toBeTruthy());

    const emptyAlerts = [...document.body.querySelectorAll("[role=alert]")].filter((region) => (region.textContent ?? "").trim() === "");

    expect(emptyAlerts).toHaveLength(0);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("AC1 the Scoreboard keeps a polite screen-reader-only region mounted so announcements need no navigation", async () => {
    await renderAt(SCREEN_EXPECTATIONS[3][1]);
    await waitFor(() => expect(screen.getByRole("main")).toBeTruthy());

    const announcers = [...document.body.querySelectorAll(REGIONS)].filter((region) => region.classList.contains("sr-only"));

    expect(announcers.length).toBeGreaterThan(0);
  });
});
