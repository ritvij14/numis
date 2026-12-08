/**
 * Fixes from the second PR #37 review: which number an ISO code belongs to,
 * range phrases in ordinary text, positions, overflow in ranges, negative
 * euro amounts and currencies after "between" ranges.
 */
import { ValueOverflowError } from "../src/errors";
import { parseAll } from "../src/parseAll";
import { parseMoney } from "../src/parseMoney";

const summary = (input: string) => parseAll(input).map((r) => [r.raw, r.amount, r.currency]);

describe("an ISO code between two numbers", () => {
  test.each([
    ["Invoice 2025 USD 1,200", [["USD 1,200", 1200, "USD"]]],
    ["Order #12345 USD 99", [["USD 99", 99, "USD"]]],
    ["$50 EUR 20", [["$50", 50, "USD"], ["EUR 20", 20, "EUR"]]],
    ["1 EUR 2 EUR 3 EUR", [["1 EUR", 1, "EUR"], ["2 EUR", 2, "EUR"], ["3 EUR", 3, "EUR"]]],
    ["I paid 50 EUR 20 USD", [["50 EUR", 50, "EUR"], ["20 USD", 20, "USD"]]],
    ["USD 50 EUR 20", [["USD 50", 50, "USD"], ["EUR 20", 20, "EUR"]]],
  ])("%s", (input, expected) => {
    expect(summary(input)).toEqual(expected);
  });
});

describe("a currency after a between range applies to the whole range", () => {
  test.each([
    ["between 100 and 200 AUD", 100, 200, "AUD"],
    ["between 100 and 200 €", 100, 200, "EUR"],
    ["between 5 and 10 pesos", 5, 10, "MXN"],
    ["between 5 and 10 cents", 0.05, 0.1, "USD"],
    ["between 5 and 10 pence", 0.05, 0.1, "GBP"],
    ["5 to 10 cents", 0.05, 0.1, "USD"],
  ])("%s", (input, min, max, currency) => {
    const expected = { isRange: true, min, max, currency };
    expect(parseMoney(input)).toMatchObject(expected);
    expect(parseAll(input)).toMatchObject([{ raw: input, ...expected }]);
  });

  test("a detected currency wins over defaultCurrency", () => {
    expect(parseAll("between 100 and 200 AUD", { defaultCurrency: "USD" })).toMatchObject([
      { currency: "AUD" },
    ]);
    expect(parseAll("between 100 and 200 AUD")[0].currencyWasDefault).toBeUndefined();
  });

  test("cents follow defaultCurrency like single amounts do", () => {
    expect(parseMoney("between 5 and 10 cents", { defaultCurrency: "EUR" })).toMatchObject({
      min: 0.05,
      max: 0.1,
      currency: "EUR",
    });
  });

  test.each(["between 2 and 5 AND more", "between 2 and 5 ABC days"])(
    "%s: a capitalised word that is not a currency is ignored",
    (input) => {
      expect(parseMoney(input).isRange).toBeFalsy();
    }
  );
});

describe("negative amounts in European format keep their cents", () => {
  test.each([
    ["-€1.234,56", -1234.56, "EUR"],
    ["minus €1.234,56", -1234.56, "EUR"],
    ["-$1,234.56", -1234.56, "USD"],
    ["-€5,50", -5.5, "EUR"],
  ])("%s", (input, amount, currency) => {
    expect(parseAll(input)).toMatchObject([{ raw: input, startIndex: 0, amount, currency }]);
  });
});

describe("overflow in magnitude ranges", () => {
  test.each([
    "10000000000 mil to 20000000000 mil",
    "5 to 10000000000 million",
    "1 mil to 10000000000 mil dollars",
  ])("%s throws ValueOverflowError", (input) => {
    expect(() => parseMoney(input)).toThrow(ValueOverflowError);
    expect(() => parseAll(input)).toThrow(ValueOverflowError);
  });
});

describe("a number before an amount is not part of it", () => {
  test.each([
    ["1 2 dollars", "2 dollars", 2, 2, "USD"],
    ["room 3 2 bucks", "2 bucks", 7, 2, "USD"],
  ])("%s", (input, raw, startIndex, amount, currency) => {
    expect(parseAll(input)).toMatchObject([{ raw, startIndex, amount, currency }]);
  });

  test.each([
    ["5 hundred dollars", 500],
    ["1.5 million dollars", 1_500_000],
    ["two hundred and fifty dollars", 250],
  ])("%s still joins", (input, amount) => {
    expect(parseAll(input)).toMatchObject([{ raw: input, amount, currency: "USD" }]);
  });
});

describe("a range phrase with an ordinary word before the second number", () => {
  test.each(["from 2019 to the 2023 season", "between 5 and the 10th"])("%s", (input) => {
    expect(parseAll(input)).toEqual([]);
  });

  test.each([
    ["between USD 5 and USD 10", 5, 10, "USD"],
    ["from R$ 5 to R$ 10", 5, 10, "BRL"],
  ])("%s still works", (input, min, max, currency) => {
    expect(parseAll(input)).toMatchObject([{ type: "range", min, max, currency }]);
  });
});
