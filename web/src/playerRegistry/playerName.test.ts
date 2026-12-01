import { describe, expect, it } from "vitest";

const playerNameModule = "./playerName";

describe("normalisePlayerName", () => {
  it("trims surrounding whitespace", async () => {
    const { normalisePlayerName } = await import(/* @vite-ignore */ playerNameModule);

    expect(normalisePlayerName("  Sofia  ")).toBe("Sofia");
  });

  it("collapses internal whitespace runs to a single space", async () => {
    const { normalisePlayerName } = await import(/* @vite-ignore */ playerNameModule);

    expect(normalisePlayerName("Mary \t  Ann")).toBe("Mary Ann");
  });

  it("keeps the letter casing the host typed", async () => {
    const { normalisePlayerName } = await import(/* @vite-ignore */ playerNameModule);

    expect(normalisePlayerName("sOfIa")).toBe("sOfIa");
  });

  it("applies NFC normalisation so composed and decomposed accents are equal", async () => {
    const { normalisePlayerName } = await import(/* @vite-ignore */ playerNameModule);

    expect(normalisePlayerName("Jose\u0301")).toBe("Jos\u00e9");
  });

  it.each([["empty", ""], ["whitespace-only", " \t  "]])("rejects %s names", async (_label, raw) => {
    const { normalisePlayerName, InvalidPlayerNameError } = await import(/* @vite-ignore */ playerNameModule);

    expect(() => normalisePlayerName(raw)).toThrow(InvalidPlayerNameError);
  });
});

describe("playerNameKey", () => {
  it("treats ' SOFIA ' as the same key as 'Sofia'", async () => {
    const { playerNameKey } = await import(/* @vite-ignore */ playerNameModule);

    expect(playerNameKey(" SOFIA ")).toBe(playerNameKey("Sofia"));
  });

  it("gives different names different keys", async () => {
    const { playerNameKey } = await import(/* @vite-ignore */ playerNameModule);

    expect(playerNameKey("Sofia")).not.toBe(playerNameKey("Sofie"));
  });

  it("does not fold the German sharp s to ss (documented limitation of toLowerCase)", async () => {
    const { playerNameKey } = await import(/* @vite-ignore */ playerNameModule);

    expect(playerNameKey("Stra\u00dfe")).not.toBe(playerNameKey("Strasse"));
  });
});
