// @vitest-environment happy-dom
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const contextModule = "./GameSetupContext";

afterEach(cleanup);

describe("GameSetupContext", () => {
  it("gives components the provided store, clock and id generator", async () => {
    const { GameSetupProvider, useGameSetup } = await import(/* @vite-ignore */ contextModule);
    const setup = { store: { save: vi.fn() }, clock: () => new Date(0), generateId: () => "game-1" };
    let received: unknown;
    function Probe() {
      received = useGameSetup();
      return null;
    }

    render(createElement(GameSetupProvider, setup, createElement(Probe)));

    expect(received).toMatchObject(setup);
  });

  it("throws when used without a provider", async () => {
    const { useGameSetup } = await import(/* @vite-ignore */ contextModule);
    function Probe() {
      useGameSetup();
      return null;
    }
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(createElement(Probe))).toThrow(/GameSetupProvider/);
  });
});
