/**
 * Fixes from the second PR #37 review: which number an ISO code belongs to,
 * range phrases in ordinary text, positions, overflow in ranges, negative
 * euro amounts and currencies after "between" ranges.
 */
import { parseAll } from "../src/parseAll";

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
