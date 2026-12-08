/**
 * Follow-up fixes: symbol + magnitude + currency word, "and a half" style
 * fractions after a currency, "between X and Y" in parseMoney, and the
 * defaultCurrency option for parseAll.
 */
import { MoneyParseError } from "../src/errors";
import { parseAll } from "../src/parseAll";
import { parseMoney } from "../src/parseMoney";

describe("symbol + magnitude + currency word", () => {
  test.each([
    ["$5 million dollars", 5_000_000, "USD"],
    ["€2 million euros", 2_000_000, "EUR"],
    ["$1.5 billion dollars", 1_500_000_000, "USD"],
  ])("%s", (input, amount, currency) => {
    expect(parseMoney(input)).toMatchObject({ amount, currency });
    expect(parseAll(input)).toMatchObject([{ raw: input, amount, currency }]);
  });
});

describe("fraction after a currency word", () => {
  test.each([
    ["a dollar and a half", 1.5, "USD"],
    ["two dollars and a quarter", 2.25, "USD"],
    ["five euros and three quarters", 5.75, "EUR"],
    ["ten pounds and a half", 10.5, "GBP"],
  ])("%s", (input, amount, currency) => {
    expect(parseMoney(input)).toMatchObject({ amount, currency });
    expect(parseAll(input)).toMatchObject([{ raw: input, amount, currency }]);
  });

  test.each([
    ["a buck and a half", 1.5, "USD"],
    ["a grand and a half", 1500, "USD"],
  ])("slang: %s", (input, amount, currency) => {
    expect(parseMoney(input)).toMatchObject({ amount, currency });
    expect(parseAll(input)).toMatchObject([{ raw: input, amount, currency }]);
  });

  test("half a dollar is still 0.5", () => {
    expect(parseMoney("half a dollar")).toMatchObject({ amount: 0.5, currency: "USD" });
  });

  test("a dollar and 50 cents is unchanged", () => {
    expect(parseMoney("a dollar and 50 cents")).toMatchObject({ amount: 1.5, currency: "USD" });
  });
});

describe("whole number and a fraction", () => {
  test.each<[string, number, string | undefined]>([
    ["one and a half dollars", 1.5, "USD"],
    ["three and a quarter pounds", 3.25, "GBP"],
    ["ten and three quarters euros", 10.75, "EUR"],
    ["one and a half million euros", 1_500_000, "EUR"],
    ["two and a half million", 2_500_000, undefined],
    ["one and a half", 1.5, undefined],
    ["1 and a half dollars", 1.5, "USD"],
    ["two and a half bucks", 2.5, "USD"],
    ["one and a half grand", 1500, "USD"],
  ])("%s", (input, amount, currency) => {
    const money = parseMoney(input);
    expect(money.amount).toBe(amount);
    expect(money.currency || undefined).toBe(currency);
    const all = parseAll(input);
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ raw: input, amount });
    expect(all[0].currency).toBe(currency);
  });

  test("in a sentence", () => {
    const input = "It cost one and a half million dollars, plus $5";
    expect(parseAll(input).map((r) => [r.raw, r.amount])).toEqual([
      ["one and a half million dollars", 1_500_000],
      ["$5", 5],
    ]);
  });

  test("a trailing 'and' does not turn 'one and a half' into one half", () => {
    expect(parseMoney("one and a half and two").amount).toBe(1.5);
  });

  test("thirds are not joined, so parseAll never labels 1.33 as 0.33", () => {
    const results = parseAll("one and a third dollars");
    expect(results.some((r) => r.raw === "one and a third dollars")).toBe(false);
  });

  test.each([
    ["half and half", 0.5],
    ["bread and half a million", 500_000],
    ["5 bucks and a tenner", 5],
    ["bread and a tenner", 10],
  ])("unchanged: %s", (input, amount) => {
    expect(parseMoney(input).amount).toBe(amount);
  });
});

describe("parseMoney: between X and Y", () => {
  test.each([
    ["between $100 and $200", 100, 200, "USD"],
    ["between €1.000 and €2.000", 1000, 2000, "EUR"],
    ["between 5 and 10 dollars", 5, 10, "USD"],
    ["The price is between $1,000 and $2,000.", 1000, 2000, "USD"],
    ["between $1 million and $2 million", 1_000_000, 2_000_000, "USD"],
  ])("%s", (input, min, max, currency) => {
    expect(parseMoney(input)).toMatchObject({ isRange: true, min, max, currency });
  });

  test("'between' without two amounts stays a single value", () => {
    const result = parseMoney("I paid $100 between Monday and Friday");
    expect(result.isRange).toBeFalsy();
    expect(result.amount).toBe(100);
  });
});

describe("parseAll defaultCurrency option", () => {
  test("fills in the currency only where none was found", () => {
    const results = parseAll("Paid 100 USD and 5 million later", { defaultCurrency: "EUR" });
    expect(results.map((r) => [r.raw, r.currency, r.currencyWasDefault])).toEqual([
      ["100 USD", "USD", undefined],
      ["5 million", "EUR", true],
    ]);
  });

  test("applies to ranges", () => {
    expect(parseAll("10k to 20k", { defaultCurrency: "GBP" })).toMatchObject([
      { type: "range", currency: "GBP", currencyWasDefault: true },
    ]);
  });

  test("no option keeps currency undefined", () => {
    const [result] = parseAll("5 million");
    expect(result.currency).toBeUndefined();
    expect(result.currencyWasDefault).toBeUndefined();
  });

  test("invalid code throws MoneyParseError like parseMoney", () => {
    expect(() => parseAll("5 million", { defaultCurrency: "NOPE" })).toThrow(MoneyParseError);
  });
});
