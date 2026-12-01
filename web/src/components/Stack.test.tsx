// @vitest-environment happy-dom
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup);

const stackModule = "./Stack";

async function renderStack(gap: string) {
  const module = await import(/* @vite-ignore */ stackModule);
  const Stack = module.default ?? module.Stack;
  const { container } = render(createElement(Stack, { gap }, createElement("p", null, "one"), createElement("p", null, "two")));
  return container.firstElementChild as HTMLElement;
}

describe("Stack", () => {
  it.each([
    ["cards", "gap-6"],
    ["sections", "gap-10"],
    ["fields", "gap-5"],
  ])("maps %s to the %s design-system gap in a vertical flex column", async (name, gapClass) => {
    const stack = await renderStack(name);

    expect(stack.classList.contains("flex")).toBe(true);
    expect(stack.classList.contains("flex-col")).toBe(true);
    expect(stack.classList.contains(gapClass)).toBe(true);
  });
});
