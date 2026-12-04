const FORMULA_LEADS = ["=", "+", "-", "@", "\t", "\r"];
const NEEDS_QUOTING = /[",\r\n]/;

const guardFormula = (text: string): string => (FORMULA_LEADS.some((lead) => text.startsWith(lead)) ? `'${text}` : text);

const quoteWhenNeeded = (text: string): string => (NEEDS_QUOTING.test(text) ? `"${text.replace(/"/g, '""')}"` : text);

/** One CSV cell (RFC 4180). Numbers are written raw; text is guarded against spreadsheet formulas and quoted when needed. */
export function csvField(value: string | number): string {
  return typeof value === "number" ? String(value) : quoteWhenNeeded(guardFormula(value));
}
