/**
 * In euro amounts, a single dot followed by exactly three digits is a
 * thousands separator ("€1.500" = 1,500), as written in most euro countries.
 * Other currencies keep reading it as a decimal point.
 */
import { parseAll } from "../src/parseAll";
import { parseMoney } from "../src/parseMoney";

describe("euro thousands separator", () => {
  describe("parseMoney reads a dot + 3 digits in euros as thousands", () => {
    test.each([
      ["€1.500", 1500],
      ["1.500 €", 1500],
      ["EUR 1.500", 1500],
      ["1.500 EUR", 1500],
      ["1.500 euros", 1500],
      ["€12.500", 12500],
      ["Rent is €950.000 a year", 950000],
    ])("%s -> %d", (input, amount) => {
      const result = parseMoney(input);
      expect(result.amount).toBe(amount);
      expect(result.currency).toBe("EUR");
    });

    test("range", () => {
      const result = parseMoney("€1.000 - €2.000");
      expect(result).toMatchObject({ isRange: true, min: 1000, max: 2000, currency: "EUR" });
    });
  });

  describe("unchanged cases", () => {
    test.each([
      ["€1.5", 1.5],
      ["€1.50", 1.5],
      ["€1.500,50", 1500.5],
      ["€1.234.567", 1234567],
      ["$1.500", 1.5],
      ["1.500 KWD", 1.5],
      ["£1.500", 1.5],
    ])("%s -> %d", (input, amount) => {
      expect(parseMoney(input).amount).toBeCloseTo(amount, 5);
    });
  });

  describe("parseAll", () => {
    test("single value", () => {
      expect(parseAll("Deposit: €1.500")).toMatchObject([
        { raw: "€1.500", amount: 1500, currency: "EUR" },
      ]);
    });

    test("symbol range", () => {
      expect(parseAll("€1.000 - €2.000")).toMatchObject([
        { type: "range", min: 1000, max: 2000, currency: "EUR" },
      ]);
    });

    test("between ... and ... keeps the whole right-hand amount", () => {
      expect(parseAll("between €1.000 and €2.000")).toMatchObject([
        { type: "range", raw: "between €1.000 and €2.000", min: 1000, max: 2000, currency: "EUR" },
      ]);
    });

    test("between ... and ... with US thousands", () => {
      expect(parseAll("between $1,000 and $2,000")).toMatchObject([
        { type: "range", raw: "between $1,000 and $2,000", min: 1000, max: 2000, currency: "USD" },
      ]);
    });
  });
});
