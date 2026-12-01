import { describe, expect, it } from "vitest";
import { playerInitials } from "./playerInitials";

describe("playerInitials", () => {
  it("uses the first letter of a one-word name", () => {
    expect(playerInitials("sofia")).toBe("S");
  });

  it("uses the first letters of the first two words", () => {
    expect(playerInitials("Jane Q Doe")).toBe("JQ");
  });

  it("ignores extra whitespace", () => {
    expect(playerInitials("  Player   One ")).toBe("PO");
  });
});
