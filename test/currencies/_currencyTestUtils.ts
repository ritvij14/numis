import { describe, expect, test } from "@jest/globals";
import { parseMoney } from "../../src/parseMoney";

/**
 * Shared test utilities for the tiered currency test suite.
 *
 * Provides a declarative, fixture-driven API so each currency is defined as
 * data rather than imperative describe/test boilerplate.
 */

/** One test case for a currency. */
export interface CurrencyTestCase {
  input: string;
  expectedAmount: number;
  expectedCurrency: string;
  description: string;
  skip?: string; // reason if currently failing — produces test.skip
}

/** A currency fixture groups test cases under a describe block. */
export interface CurrencyFixture {
  code: string;
  name: string;
  symbol?: string;
  digits: number;
  testCases: CurrencyTestCase[];
}

/**
 * Auto-generates Jest describe/test blocks from an array of currency fixtures.
 *
 * Usage:
 *   runCurrencyFixtures([
 *     {
 *       code: "TRY",
 *       name: "Turkish Lira",
 *       symbol: "₺",
 *       digits: 2,
 *       testCases: [
 *         { input: "₺100", expectedAmount: 100, expectedCurrency: "TRY", description: "parses symbol prefix" },
 *       ],
 *     },
 *   ]);
 */
export function runCurrencyFixtures(fixtures: CurrencyFixture[]): void {
  for (const f of fixtures) {
    describe(`${f.name} (${f.code})`, () => {
      for (const tc of f.testCases) {
        const testFn = tc.skip ? test.skip : test;
        testFn(tc.description, () => {
          const result = parseMoney(tc.input);
          expect(result.currency).toBe(tc.expectedCurrency);
          expect(result.amount).toBe(tc.expectedAmount);
        });
      }
    });
  }
}

/**
 * Convenience builder that generates the standard boilerplate test cases
 * (ISO before, ISO after, ISO with decimal, name singular, name plural)
 * and appends any custom cases supplied by the caller.
 *
 * @param code       ISO-4217 code
 * @param name       Official currency name (e.g. "Turkish Lira")
 * @param symbol     Optional primary symbol
 * @param digits     Decimal digits (0, 2, 3, …)
 * @param custom     Additional test cases (symbol tests, edge cases, skip-list items)
 * @param skipPlural If true, the auto-generated plural name test is skipped
 * @param skipStd    Optional flags to skip auto-generated standard cases (isoBefore, isoDecimal)
 * @returns a CurrencyFixture ready for runCurrencyFixtures
 */
export function buildCurrencyFixture(
  code: string,
  name: string,
  symbol: string | undefined,
  digits: number,
  custom: CurrencyTestCase[] = [],
  skipPlural: boolean = false,
  skipStd?: { isoBefore?: boolean; isoDecimal?: boolean }
): CurrencyFixture {
  const testCases: CurrencyTestCase[] = [];

  // --- ISO code before amount ---
  testCases.push({
    input: `${code} 100`,
    expectedAmount: 100,
    expectedCurrency: code,
    description: "parses ISO code before amount",
    skip: skipStd?.isoBefore ? `Blocked: ${code} substring-matches shorter symbol before ISO step` : undefined,
  });

  // --- ISO code after amount ---
  testCases.push({
    input: `100 ${code}`,
    expectedAmount: 100,
    expectedCurrency: code,
    description: "parses ISO code after amount",
  });

  // --- ISO with decimal ---
  if (digits > 0) {
    const decimalStr = digits === 3 ? "100.250" : "100.50";
    const expectedDecimal = digits === 3 ? 100.25 : 100.5;
    testCases.push({
      input: `${code} ${decimalStr}`,
      expectedAmount: expectedDecimal,
      expectedCurrency: code,
      description: "parses ISO code with decimal",
      skip: skipStd?.isoDecimal ? `Blocked: ${code} substring-matches shorter symbol before ISO step` : undefined,
    });
  }

  // --- Name singular (lowercase, without code suffix) ---
  const nameSingular = name.toLowerCase();
  testCases.push({
    input: `100 ${nameSingular}`,
    expectedAmount: 100,
    expectedCurrency: code,
    description: "parses currency name singular",
  });

  // --- Name plural ---
  const namePlural = `${nameSingular}s`;
  testCases.push({
    input: `100 ${namePlural}`,
    expectedAmount: 100,
    expectedCurrency: code,
    description: "parses currency name plural",
    skip: skipPlural ? "Blocked: plural form maps to wrong currency (e.g. 'pounds' → GBP, 'shillings' → KES)" : undefined,
  });

  // --- Symbol tests ---
  if (symbol) {
    testCases.push({
      input: `${symbol}100`,
      expectedAmount: 100,
      expectedCurrency: code,
      description: "parses symbol prefix (no space)",
    });
    testCases.push({
      input: `${symbol} 100`,
      expectedAmount: 100,
      expectedCurrency: code,
      description: "parses symbol prefix (with space)",
    });
  }

  return {
    code,
    name,
    symbol,
    digits,
    testCases: [...testCases, ...custom],
  };
}
