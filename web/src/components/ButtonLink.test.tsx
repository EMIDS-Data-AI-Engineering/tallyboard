// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

const buttonLinkModule = "./ButtonLink";

afterEach(cleanup);

async function renderLink(variant?: string) {
  const { ButtonLink } = await import(/* @vite-ignore */ buttonLinkModule);
  return render(
    <MemoryRouter>
      <ButtonLink to="/target" variant={variant}>Go</ButtonLink>
    </MemoryRouter>,
  );
}

describe("ButtonLink", () => {
  it("AC1 renders a link to the target", async () => {
    await renderLink();

    expect(screen.getByRole("link", { name: "Go" })).toHaveAttribute("href", "/target");
  });

  it("AC1 looks like the primary button by default", async () => {
    await renderLink();

    expect(screen.getByRole("link", { name: "Go" }).className).toMatch(/bg-primary/);
  });

  it("AC1 uses the requested variant's colours", async () => {
    await renderLink("secondary");

    expect(screen.getByRole("link", { name: "Go" }).className).toMatch(/bg-secondary/);
  });

  it("AC1 has a 44px touch target", async () => {
    await renderLink();

    expect(screen.getByRole("link", { name: "Go" }).className).toMatch(/min-h-11/);
  });
});
