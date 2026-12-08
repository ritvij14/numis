/**
 * Tests for informal magnitude abbreviations: mil, mill, mln, mio (million)
 * and bil, bln (billion). "mil" always means million, including with
 * Spanish/Portuguese currencies.
 */
import { parseAll } from "../src/parseAll";
import { parseMoney } from "../src/parseMoney";
import {
  matchNumericWordCombo,
  parseNumericWordCombo,
} from "../src/patterns/numericWordCombos";

describe("magnitude abbreviations", () => {
  describe("parseNumericWordCombo (attached suffix)", () => {
    test.each([
      ["5mil", 5_000_000],
      ["2.5mill", 2_500_000],
      ["3mln", 3_000_000],
      ["4mio", 4_000_000],
      ["2bil", 2_000_000_000],
      ["7bln", 7_000_000_000],
      ["5MIL", 5_000_000],
    ])("%s -> %d", (input, expected) => {
      expect(parseNumericWordCombo(input)).toBe(expected);
    });
  });

  describe("matchNumericWordCombo rejects longer words", () => {
    test.each(["5mile", "5miles", "5bill", "5billing", "5mint"])("%s", (input) => {
      expect(matchNumericWordCombo(input)).toBeNull();
    });
  });

  describe("parseMoney", () => {
    test.each([
      ["$5mil", 5_000_000, "USD"],
      ["5 mil dollars", 5_000_000, "USD"],
      ["10 bil USD", 10_000_000_000, "USD"],
      ["2 bln EUR", 2_000_000_000, "EUR"],
      ["5 mio EUR", 5_000_000, "EUR"],
      ["1.5 mln euros", 1_500_000, "EUR"],
      ["5 mil pesos", 5_000_000, "MXN"],
    ])("%s", (input, amount, currency) => {
      const result = parseMoney(input);
      expect(result?.amount).toBe(amount);
      expect(result?.currency).toBe(currency);
    });

    test("5 mill without currency", () => {
      expect(parseMoney("5 mill")?.amount).toBe(5_000_000);
    });

    test("range with abbreviation on the right only", () => {
      const result = parseMoney("1-3 mil dollars");
      expect(result?.isRange).toBe(true);
      expect(result?.min).toBe(1_000_000);
      expect(result?.max).toBe(3_000_000);
      expect(result?.currency).toBe("USD");
    });

    test("comparison operator", () => {
      const result = parseMoney("< 2 bil");
      expect(result?.max).toBe(2_000_000_000);
    });

    test("does not treat 'miles' as million", () => {
      expect(parseMoney("5 miles")?.amount).toBe(5);
    });
  });

  describe("parseAll", () => {
    test("abbreviation on both sides of a range", () => {
      const [result] = parseAll("1 mil to 2 mil");
      expect(result).toMatchObject({ type: "range", min: 1_000_000, max: 2_000_000 });
    });

    test("abbreviation on the right side of a range", () => {
      const [result] = parseAll("1-3 bil euros");
      expect(result).toMatchObject({
        type: "range",
        min: 1_000_000_000,
        max: 3_000_000_000,
        currency: "EUR",
      });
    });

    test("attached single value", () => {
      const [result] = parseAll("It costs 5mil");
      expect(result).toMatchObject({ type: "single", amount: 5_000_000 });
    });

    test("does not treat 'miles' as million", () => {
      const results = parseAll("we drove 5 miles");
      expect(results.some((r) => r.amount === 5_000_000)).toBe(false);
    });
  });
});
