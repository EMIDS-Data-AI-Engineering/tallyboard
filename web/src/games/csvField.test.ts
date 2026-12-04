import { describe, expect, it } from "vitest";

// Loaded at call time so a missing module fails the calling test only.
const fieldModule = "./csvField";
const loadCsvField = async () => (await import(/* @vite-ignore */ fieldModule)).csvField;

describe("csvField", () => {
  it("AC2 writes plain text unchanged", async () => {
    const csvField = await loadCsvField();

    expect(csvField("Sofia")).toBe("Sofia");
  });

  it.each([
    [14, "14"],
    [0, "0"],
    [-5, "-5"],
  ])("AC2 writes the number %s raw so a negative is not altered", async (value, expected) => {
    const csvField = await loadCsvField();

    expect(csvField(value)).toBe(expected);
  });

  it("AC2 wraps text containing a comma in quotes", async () => {
    const csvField = await loadCsvField();

    expect(csvField("Doe, Jane")).toBe('"Doe, Jane"');
  });

  it("AC2 wraps text containing a quote in quotes and doubles the inner quotes", async () => {
    const csvField = await loadCsvField();

    expect(csvField('Jane "JD" Doe')).toBe('"Jane ""JD"" Doe"');
  });

  it.each([["line\nfeed"], ["carriage\rreturn"]])("AC2 wraps text containing a line break in quotes: %j", async (text) => {
    const csvField = await loadCsvField();

    expect(csvField(text)).toBe(`"${text}"`);
  });

  it.each(["=", "+", "-", "@"])("AC2 adds an apostrophe before text starting with %s so a spreadsheet does not run it", async (lead) => {
    const csvField = await loadCsvField();

    expect(csvField(`${lead}SUM(A1)`)).toBe(`'${lead}SUM(A1)`);
  });

  it("AC2 adds an apostrophe before text starting with a tab", async () => {
    const csvField = await loadCsvField();

    expect(csvField("\tpadded")).toBe("'\tpadded");
  });

  it("AC2 guards and then quotes text starting with a carriage return", async () => {
    const csvField = await loadCsvField();

    expect(csvField("\rpadded")).toBe(`"'\rpadded"`);
  });

  it("AC2 guards and quotes text that both starts with a formula character and contains a comma", async () => {
    const csvField = await loadCsvField();

    expect(csvField("=1,2")).toBe(`"'=1,2"`);
  });

  it("AC2 leaves a formula character in the middle of text alone", async () => {
    const csvField = await loadCsvField();

    expect(csvField("A-B=C")).toBe("A-B=C");
  });

  it("AC2 writes empty text as an empty cell", async () => {
    const csvField = await loadCsvField();

    expect(csvField("")).toBe("");
  });
});
