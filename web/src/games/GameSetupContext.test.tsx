// @vitest-environment happy-dom
import { renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

const contextModule = "./GameSetupContext";

describe("useGameSetup", () => {
  it("returns the store, clock and id generator given to the provider", async () => {
    const { GameSetupProvider, useGameSetup } = await import(/* @vite-ignore */ contextModule);
    const setup = { store: { save: async () => {} }, clock: () => new Date(0), generateId: () => "id-1" };
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(GameSetupProvider, setup, children);

    const { result } = renderHook(() => useGameSetup(), { wrapper });

    expect(result.current).toMatchObject(setup);
  });

  it("throws when no provider is mounted", async () => {
    const { useGameSetup } = await import(/* @vite-ignore */ contextModule);

    expect(() => renderHook(() => useGameSetup())).toThrow();
  });
});
