/**
 * parseAll must find every format the README lists, using the same values
 * parseMoney gives for the same text.
 */
import { ValueOverflowError } from "../src/errors";
import { MonetaryExpression, parseAll } from "../src/parseAll";

function expectIndicesMatchRaw(input: string, results: MonetaryExpression[]) {
  for (const r of results) {
    expect(input.slice(r.startIndex, r.endIndex)).toBe(r.raw);
  }
}

describe("parseAll format coverage", () => {
  describe("single values", () => {
    test.each<[string, number, string | undefined]>([
      ["50 EUR", 50, "EUR"],
      ["$5m", 5_000_000, "USD"],
      ["$5 million", 5_000_000, "USD"],
      ["$5 mil", 5_000_000, "USD"],
      ["2.5 billion", 2_500_000_000, undefined],
      ["500k EUR", 500_000, "EUR"],
      ["5 million dollars", 5_000_000, "USD"],
      ["2 billion USD", 2_000_000_000, "USD"],
      ["USD 5 million", 5_000_000, "USD"],
      ["5 mn EUR", 5_000_000, "EUR"],
      ["€1.234,56", 1234.56, "EUR"],
      ["€5,50", 5.5, "EUR"],
      ["€1.234.567,89", 1234567.89, "EUR"],
      ["100 €", 100, "EUR"],
      ["50€", 50, "EUR"],
      ["1.234,56 €", 1234.56, "EUR"],
      ["1'234.56 CHF", 1234.56, "CHF"],
      ["R$150", 150, "BRL"],
      ["30 bucks", 30, "USD"],
      ["20 quid", 20, "GBP"],
      ["1 buck", 1, "USD"],
      ["75 cents", 0.75, "USD"],
      ["50 pence", 0.5, "GBP"],
      ["a dollar and 23 cents", 1.23, "USD"],
      ["five euros and fifty cents", 5.5, "EUR"],
      ["a dollar fifty", 1.5, "USD"],
      ["one hundred dollars", 100, "USD"],
      ["two hundred and fifty dollars", 250, "USD"],
      ["twenty-five dollars", 25, "USD"],
      ["fifty euros", 50, "EUR"],
      ["half a million", 500_000, undefined],
      ["quarter million dollars", 250_000, "USD"],
      ["half a billion euros", 500_000_000, "EUR"],
      ["a tenner", 10, "GBP"],
      ["fiver", 5, "GBP"],
      ["2 grand", 2000, "USD"],
      ["a buck fifty", 1.5, "USD"],
    ])("%s", (input, amount, currency) => {
      const results = parseAll(input);
      expect(results).toHaveLength(1);
      expect(results[0]).toMatchObject({ type: "single", raw: input, amount });
      expect(results[0].currency ?? undefined).toBe(currency);
    });

    test("two thirds of a million", () => {
      const [result] = parseAll("two thirds of a million");
      expect(result.amount).toBeCloseTo(666_666.67, 1);
    });
  });

  describe("ranges and comparisons", () => {
    test.each<[string, number | undefined, number | undefined, string | undefined]>([
      ["ten to twenty bucks", 10, 20, "USD"],
      ["one hundred through five hundred euros", 100, 500, "EUR"],
      ["10 to 20 dollars", 10, 20, "USD"],
      ["< 30k", undefined, 30_000, undefined],
      ["> 2 Million USD", 2_000_000, undefined, "USD"],
      ["between $1 million and $2 million", 1_000_000, 2_000_000, "USD"],
    ])("%s", (input, min, max, currency) => {
      const results = parseAll(input);
      expect(results).toHaveLength(1);
      expect(results[0]).toMatchObject({ type: "range", raw: input, isRange: true });
      expect(results[0].min).toBe(min);
      expect(results[0].max).toBe(max);
      expect(results[0].currency ?? undefined).toBe(currency);
    });
  });

  describe("several amounts in one text", () => {
    test("words, European format and slang together", () => {
      const input =
        "The deposit is half a million dollars, rent is €1.234,56 and a tenner for the cab";
      const results = parseAll(input);
      expect(results.map((r) => [r.raw, r.amount, r.currency])).toEqual([
        ["half a million dollars", 500_000, "USD"],
        ["€1.234,56", 1234.56, "EUR"],
        ["a tenner", 10, "GBP"],
      ]);
      expectIndicesMatchRaw(input, results);
    });

    test("slang next to a symbol amount does not throw", () => {
      const input = "I paid 30 bucks and $5 for the cab";
      const results = parseAll(input);
      expect(results.map((r) => [r.raw, r.amount, r.currency])).toEqual([
        ["30 bucks", 30, "USD"],
        ["$5", 5, "USD"],
      ]);
      expectIndicesMatchRaw(input, results);
    });

    test("two currency-word amounts joined by 'and' stay separate", () => {
      const results = parseAll("5 dollars and 10 euros");
      expect(results.map((r) => [r.amount, r.currency])).toEqual([
        [5, "USD"],
        [10, "EUR"],
      ]);
    });

    test("mixed formats with ranges keep their indices", () => {
      const input = "Budget: $5 million, fees 10 to 20 dollars, cap < 30k, plus 50 EUR";
      const results = parseAll(input);
      expect(results.map((r) => r.raw)).toEqual([
        "$5 million",
        "10 to 20 dollars",
        "< 30k",
        "50 EUR",
      ]);
      expectIndicesMatchRaw(input, results);
    });
  });

  describe("things that are not amounts", () => {
    test.each(["Hello world", "we drove 5 miles", "The numbers are 10 - 20"])(
      "%s",
      (input) => {
        expect(parseAll(input)).toEqual([]);
      }
    );

    test("'grand total' is not a thousand dollars", () => {
      const results = parseAll("the grand total is $50");
      expect(results.map((r) => [r.raw, r.amount])).toEqual([["$50", 50]]);
    });

    test("lowercase words after a number are not read as currency codes", () => {
      const results = parseAll("5 million for the house");
      expect(results.map((r) => [r.raw, r.amount, r.currency ?? undefined])).toEqual([
        ["5 million", 5_000_000, undefined],
      ]);
    });
  });

  test("overflow still throws ValueOverflowError", () => {
    expect(() => parseAll("$99999999999999999999")).toThrow(ValueOverflowError);
  });
});
