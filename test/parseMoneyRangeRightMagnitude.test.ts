/**
 * Tests for magnitude-on-right range expressions via parseMoney.
 * These verify that the multiplier from the right side propagates to the left bound.
 */
import { describe, expect, test } from "@jest/globals";
import { parseMoney } from "../src/parseMoney";

describe("parseMoney - magnitude on right side ranges", () => {
  test('"1-3 Million dirhams" propagates million to both bounds', () => {
    const res = parseMoney("1-3 Million dirhams");
    expect(res.isRange).toBe(true);
    expect(res.min).toBe(1_000_000);
    expect(res.max).toBe(3_000_000);
    expect(res.currency).toBe("AED");
  });

  test('"5 to 10 million euros" propagates million to first bound', () => {
    const res = parseMoney("5 to 10 million euros");
    expect(res.isRange).toBe(true);
    expect(res.min).toBe(5_000_000);
    expect(res.max).toBe(10_000_000);
    expect(res.currency).toBe("EUR");
  });

  test('"1-3 billion USD" propagates billion to both bounds', () => {
    const res = parseMoney("1-3 billion USD");
    expect(res.isRange).toBe(true);
    expect(res.min).toBe(1_000_000_000);
    expect(res.max).toBe(3_000_000_000);
    expect(res.currency).toBe("USD");
  });

  test('"2 to 5 thousand pounds" propagates thousand to first bound', () => {
    const res = parseMoney("2 to 5 thousand pounds");
    expect(res.isRange).toBe(true);
    expect(res.min).toBe(2_000);
    expect(res.max).toBe(5_000);
    expect(res.currency).toBe("GBP");
  });

  test('"1.5-3 million" (no currency, magnitude only on right)', () => {
    const res = parseMoney("1.5-3 million");
    expect(res.isRange).toBe(true);
    expect(res.min).toBe(1_500_000);
    expect(res.max).toBe(3_000_000);
  });

  test('does not break when both sides already have magnitude', () => {
    const res = parseMoney("5k to 10k");
    expect(res.isRange).toBe(true);
    expect(res.min).toBe(5_000);
    expect(res.max).toBe(10_000);
  });
});
