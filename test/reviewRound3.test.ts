/**
 * Fixes from the third PR #37 review: capitalised words that are not
 * currency codes, accounting and dash negatives, worded ranges and
 * currencies after a range.
 */
import { parseAll } from "../src/parseAll";
import { parseMoney } from "../src/parseMoney";

const summary = (input: string) =>
  parseAll(input).map((r) => (r.isRange ? [r.raw, r.min, r.max, r.currency] : [r.raw, r.amount, r.currency]));

describe("only real currency codes take an ISO code from the number before them", () => {
  test.each([
    ["Invoice 2025 USD 1,200 VAT incl.", [["USD 1,200", 1200, "USD"]]],
    ["Invoice 2025 USD 1200 NET", [["USD 1200", 1200, "USD"]]],
    ["Room 12 EUR 80 PER night", [["EUR 80", 80, "EUR"]]],
    ["I paid 50 EUR 20 USD", [["50 EUR", 50, "EUR"], ["20 USD", 20, "USD"]]],
  ])("%s", (input, expected) => {
    expect(summary(input)).toEqual(expected);
  });
});

describe("parseAll keeps dash negatives", () => {
  test.each([
    ["–€5,50", -5.5],
    ["—€5,50", -5.5],
  ])("%s", (input, amount) => {
    expect(summary(input)).toEqual([[input, amount, "EUR"]]);
    expect(parseMoney(input).amount).toBe(amount);
  });
});

describe("brackets are not a minus sign", () => {
  test.each([
    ["(€1.234,56)", "€1.234,56", 1234.56, "EUR"],
    ["($50)", "$50", 50, "USD"],
    ["Balance (€50) due", "€50", 50, "EUR"],
    ["Fee (€50 estimate)", "€50", 50, "EUR"],
    ["Monthly downloads (2 million)", "2 million", 2000000, undefined],
    ["Pick a number (seven)", "seven", 7, undefined],
  ])("%s", (input, raw, amount, currency) => {
    expect(summary(input)).toEqual([[raw, amount, currency]]);
    expect(parseMoney(input).amount).toBeGreaterThanOrEqual(0);
  });

  test("a bracketed range keeps the brackets out of raw", () => {
    expect(summary("Refund (ten to twenty dollars)")).toEqual([
      ["ten to twenty dollars", 10, 20, "USD"],
    ]);
  });
});

describe("phrase ranges", () => {
  test.each([
    ["between five and ten dollars", 5, 10, "USD"],
    ["between one and two euros", 1, 2, "EUR"],
    ["between 100 and 200 PKR", 100, 200, "PKR"],
    ["between 1 and 2 IDR", 1, 2, "IDR"],
    ["between USD 5 and USD 10", 5, 10, "USD"],
  ])("%s", (input, min, max, currency) => {
    expect(summary(input)).toEqual([[input, min, max, currency]]);
  });

  test.each(["from 2019 to QQQ 2023 season", "FROM 2019 TO THE 2023 SEASON"])(
    "%s is not a range",
    (input) => {
      expect(parseAll(input).filter((r) => r.isRange)).toEqual([]);
    }
  );

  test("a fiver or tenner after a range does not multiply only the second number", () => {
    const [range] = parseAll("between 2 and 3 tenners");
    expect([range.min, range.max]).not.toEqual([2, 30]);
  });
});
