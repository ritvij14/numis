/**
 * Fixes from the fourth PR #37 review: range separators inside words,
 * multipliers after a range, worded second amounts and European decimals
 * in symbol ranges.
 */
import { parseAll } from "../src/parseAll";
import { parseMoney } from "../src/parseMoney";

const ranges = (input: string) =>
  parseAll(input).map((r) => (r.isRange ? [r.raw, r.min, r.max, r.currency] : [r.raw, r.amount, r.currency]));

const money = (input: string) => {
  const r = parseMoney(input);
  return r.isRange ? [r.min, r.max, r.currency] : [r.amount, r.currency];
};

describe("'to' and 'through' separate a range only as whole words", () => {
  test.each([
    ["between 1 and 2 TOP", [1, 2, "TOP"]],
    ["5 - 10 Toronto dollars", [5, 10, "USD"]],
  ])("parseMoney %s", (input, expected) => {
    expect(money(input)).toEqual(expected);
  });
});

describe("a multiplier after a range applies to the first number when it stays smaller", () => {
  test.each([
    ["between 2 and 3 tenners", 20, 30, "GBP"],
    ["2 to 3 tenners", 20, 30, "GBP"],
    ["5 to 10 grand", 5000, 10000, "USD"],
    ["between 5 and 10 grand", 5000, 10000, "USD"],
    ["1-3 Million dirhams", 1000000, 3000000, "AED"],
    ["900 to 2 grand", 900, 2000, "USD"],
    ["$500 to 2 million", 500, 2000000, "USD"],
    ["500 to 2 million dollars", 500, 2000000, "USD"],
    ["between 500 and 2 million dollars", 500, 2000000, "USD"],
    ["$1 - 3 million", 1000000, 3000000, "USD"],
  ])("%s", (input, min, max, currency) => {
    expect(money(input)).toEqual([min, max, currency]);
    expect(ranges(input)).toEqual([[input, min, max, currency]]);
  });
});

describe("a worded second amount is read in full", () => {
  test.each([
    ["between five and two hundred dollars", 5, 200, "USD"],
    ["from one hundred to two hundred dollars", 100, 200, "USD"],
    ["between ten and twenty five euros", 10, 25, "EUR"],
  ])("%s", (input, min, max, currency) => {
    expect(money(input)).toEqual([min, max, currency]);
    expect(ranges(input)).toEqual([[input, min, max, currency]]);
  });
});

describe("parseAll reads European decimals in symbol ranges", () => {
  test.each([
    ["€10,50 - €20,00", 10.5, 20],
    ["€10,50 – €20,00", 10.5, 20],
    ["€10,50 –€20,00", 10.5, 20],
    ["€1.234,56 - €2.000,00", 1234.56, 2000],
  ])("%s", (input, min, max) => {
    expect(ranges(input)).toEqual([[input, min, max, "EUR"]]);
    expect(money(input)).toEqual([min, max, "EUR"]);
  });

  test("US decimals still work", () => {
    expect(ranges("$10.50 - $20.00")).toEqual([["$10.50 - $20.00", 10.5, 20, "USD"]]);
  });
});
