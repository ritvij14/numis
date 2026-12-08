/**
 * Fixes from the fifth PR #37 review: a minus sign inside brackets, symbol
 * ranges with magnitudes or slang, and worded cents ranges.
 */
import { parseAll } from "../src/parseAll";
import { parseMoney } from "../src/parseMoney";

const all = (input: string) =>
  parseAll(input).map((r) => (r.isRange ? [r.raw, r.min, r.max, r.currency] : [r.raw, r.amount, r.currency]));

const money = (input: string) => {
  const r = parseMoney(input);
  return r.isRange ? [r.min, r.max, r.currency] : [r.amount, r.currency];
};

describe("a minus sign inside brackets still counts", () => {
  test.each([
    ["(-$50)", "-$50", -50, "USD"],
    ["Refund (-$50) issued", "-$50", -50, "USD"],
    ["(minus 50 euros)", "minus 50 euros", -50, "EUR"],
    ["($50)", "$50", 50, "USD"],
  ])("%s", (input, raw, amount, currency) => {
    // parseMoney reads a sign only at the start of the input
    if (input.startsWith("(")) expect(money(input)).toEqual([amount, currency]);
    expect(all(input)).toEqual([[raw, amount, currency]]);
  });
});

describe("symbol ranges with a magnitude or slang multiplier", () => {
  test.each([
    ["$1m - $2m", 1000000, 2000000, "USD"],
    ["$1 - 2 grand", 1000, 2000, "USD"],
    ["£2 - 3 tenners", 20, 30, "GBP"],
    // A second amount with its own symbol is complete (same shape as "$100 to $500k")
    ["$1 to $3 million", 1, 3000000, "USD"],
    ["$1 to 2 trillion", 1e12, 2e12, "USD"],
    ["$500 to $2 million", 500, 2000000, "USD"],
  ])("%s", (input, min, max, currency) => {
    expect(money(input)).toEqual([min, max, currency]);
    expect(all(input)).toEqual([[input, min, max, currency]]);
  });
});

describe("worded cents ranges", () => {
  test.each([
    ["between ten and twenty-five cents", 0.1, 0.25],
    ["twenty-five to thirty cents", 0.25, 0.3],
    ["five to twenty cents", 0.05, 0.2],
    ["between 5 and 10 cents", 0.05, 0.1],
  ])("%s", (input, min, max) => {
    expect(money(input)).toEqual([min, max, "USD"]);
    expect(all(input)).toEqual([[input, min, max, "USD"]]);
  });
});
