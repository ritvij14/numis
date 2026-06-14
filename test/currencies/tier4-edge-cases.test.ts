import { describe, expect, test } from "@jest/globals";
import { parseMoney } from "../../src/parseMoney";
import { buildCurrencyFixture, runCurrencyFixtures } from "./_currencyTestUtils";

/**
 * Tier 4: Edge Cases — Zero-digit and Three-digit Subunit Currencies
 *
 * Currencies with digits !== 2 are a common source of off-by-100 errors.
 * This tier documents the expected behavior when decimal inputs are supplied
 * to zero-digit (no subunit) and three-digit subunit currencies.
 *
 * Current pipeline behavior: numeric values are parsed as raw JavaScript floats.
 * The parser does NOT validate or truncate subunit precision.  Tests here
 * codify that lenient behavior so any future strict-subunit work will have
 * a clear baseline.
 */

describe("Tier 4 — Zero-digit subunit currencies (digits === 0)", () => {
  runCurrencyFixtures([
    // ── Major zero-digit currencies ──
    buildCurrencyFixture("JPY", "Yen", "¥", 0, [
      {
        input: "100.5 JPY",
        expectedAmount: 100.5,
        expectedCurrency: "JPY",
        description: "preserves decimal for zero-digit currency (lenient parse)",
      },
      {
        input: "¥100.5",
        expectedAmount: 100.5,
        expectedCurrency: "JPY",
        description: "preserves decimal via symbol for zero-digit currency",
      },
      {
        input: "0.99 JPY",
        expectedAmount: 0.99,
        expectedCurrency: "JPY",
        description: "handles sub-1 decimal for zero-digit currency",
      },
    ]),

    buildCurrencyFixture("KRW", "Won", "₩", 0, [
      {
        input: "100.5 KRW",
        expectedAmount: 100.5,
        expectedCurrency: "KRW",
        description: "preserves decimal for zero-digit currency (lenient parse)",
      },
      {
        input: "₩100.5",
        expectedAmount: 100.5,
        expectedCurrency: "KRW",
        description: "preserves decimal via symbol for zero-digit currency",
      },
    ]),

    // ── Additional zero-digit currencies (regional coverage) ──
    buildCurrencyFixture("VND", "Dong", "₫", 0, [
      {
        input: "100.5 VND",
        expectedAmount: 100.5,
        expectedCurrency: "VND",
        description: "preserves decimal for zero-digit Dong",
      },
    ]),

    buildCurrencyFixture("CLP", "Chilean Peso", undefined, 0, [
      {
        input: "100.5 CLP",
        expectedAmount: 100.5,
        expectedCurrency: "CLP",
        description: "preserves decimal for zero-digit Chilean Peso",
      },
    ]),

    buildCurrencyFixture("BIF", "Burundi Franc", undefined, 0, [
      {
        input: "100.5 BIF",
        expectedAmount: 100.5,
        expectedCurrency: "BIF",
        description: "preserves decimal for zero-digit Burundi Franc",
      },
    ]),

    buildCurrencyFixture("KMF", "Comorian Franc", undefined, 0, [
      {
        input: "100.5 KMF",
        expectedAmount: 100.5,
        expectedCurrency: "KMF",
        description: "preserves decimal for zero-digit Comorian Franc",
      },
    ]),

    buildCurrencyFixture("GNF", "Guinean Franc", undefined, 0, [
      {
        input: "100.5 GNF",
        expectedAmount: 100.5,
        expectedCurrency: "GNF",
        description: "preserves decimal for zero-digit Guinean Franc",
      },
    ]),

    buildCurrencyFixture("DJF", "Djibouti Franc", undefined, 0, [
      {
        input: "100.5 DJF",
        expectedAmount: 100.5,
        expectedCurrency: "DJF",
        description: "preserves decimal for zero-digit Djibouti Franc",
      },
    ]),

    buildCurrencyFixture("RWF", "Rwanda Franc", undefined, 0, [
      {
        input: "100.5 RWF",
        expectedAmount: 100.5,
        expectedCurrency: "RWF",
        description: "preserves decimal for zero-digit Rwanda Franc",
      },
    ]),

    buildCurrencyFixture("XAF", "CFA Franc BEAC", undefined, 0, [
      {
        input: "100.5 XAF",
        expectedAmount: 100.5,
        expectedCurrency: "XAF",
        description: "preserves decimal for zero-digit CFA Franc BEAC",
      },
    ], true),

    buildCurrencyFixture("XOF", "CFA Franc BCEAO", undefined, 0, [
      {
        input: "100.5 XOF",
        expectedAmount: 100.5,
        expectedCurrency: "XOF",
        description: "preserves decimal for zero-digit CFA Franc BCEAO",
      },
    ]),

    buildCurrencyFixture("XPF", "CFP Franc", undefined, 0, [
      {
        input: "100.5 XPF",
        expectedAmount: 100.5,
        expectedCurrency: "XPF",
        description: "preserves decimal for zero-digit CFP Franc",
      },
    ]),

    buildCurrencyFixture("VUV", "Vatu", undefined, 0, [
      {
        input: "100.5 VUV",
        expectedAmount: 100.5,
        expectedCurrency: "VUV",
        description: "preserves decimal for zero-digit Vatu",
      },
    ]),

    buildCurrencyFixture("UGX", "Uganda Shilling", undefined, 0, [
      {
        input: "100.5 UGX",
        expectedAmount: 100.5,
        expectedCurrency: "UGX",
        description: "preserves decimal for zero-digit Uganda Shilling",
      },
    ]),
  ]);
});

describe("Tier 4 — Three-digit subunit currencies (digits === 3)", () => {
  runCurrencyFixtures([
    // ── All 7 ISO-4217 three-digit currencies ──
    buildCurrencyFixture("TND", "Tunisian Dinar", undefined, 3, [
      {
        input: "1.250 TND",
        expectedAmount: 1.25,
        expectedCurrency: "TND",
        description: "parses 3-decimal input (trailing zero dropped by parseFloat)",
      },
      {
        input: "1.255 TND",
        expectedAmount: 1.255,
        expectedCurrency: "TND",
        description: "parses 3-decimal input with non-zero final digit",
      },
    ]),

    buildCurrencyFixture("JOD", "Jordanian Dinar", undefined, 3, [
      {
        input: "1.250 JOD",
        expectedAmount: 1.25,
        expectedCurrency: "JOD",
        description: "parses 3-decimal input (trailing zero dropped by parseFloat)",
      },
      {
        input: "1.255 JOD",
        expectedAmount: 1.255,
        expectedCurrency: "JOD",
        description: "parses 3-decimal input with non-zero final digit",
      },
    ]),

    buildCurrencyFixture("KWD", "Kuwaiti Dinar", undefined, 3, [
      {
        input: "1.250 KWD",
        expectedAmount: 1.25,
        expectedCurrency: "KWD",
        description: "parses 3-decimal input (trailing zero dropped by parseFloat)",
      },
      {
        input: "1.255 KWD",
        expectedAmount: 1.255,
        expectedCurrency: "KWD",
        description: "parses 3-decimal input with non-zero final digit",
      },
    ]),

    buildCurrencyFixture("BHD", "Bahraini Dinar", undefined, 3, [
      {
        input: "1.250 BHD",
        expectedAmount: 1.25,
        expectedCurrency: "BHD",
        description: "parses 3-decimal input (trailing zero dropped by parseFloat)",
      },
      {
        input: "1.255 BHD",
        expectedAmount: 1.255,
        expectedCurrency: "BHD",
        description: "parses 3-decimal input with non-zero final digit",
      },
    ]),

    buildCurrencyFixture("OMR", "Rial Omani", undefined, 3, [
      {
        input: "1.250 OMR",
        expectedAmount: 1.25,
        expectedCurrency: "OMR",
        description: "parses 3-decimal input (trailing zero dropped by parseFloat)",
      },
      {
        input: "1.255 OMR",
        expectedAmount: 1.255,
        expectedCurrency: "OMR",
        description: "parses 3-decimal input with non-zero final digit",
      },
    ], true),

    buildCurrencyFixture("LYD", "Libyan Dinar", undefined, 3, [
      {
        input: "1.250 LYD",
        expectedAmount: 1.25,
        expectedCurrency: "LYD",
        description: "parses 3-decimal input (trailing zero dropped by parseFloat)",
      },
      {
        input: "1.255 LYD",
        expectedAmount: 1.255,
        expectedCurrency: "LYD",
        description: "parses 3-decimal input with non-zero final digit",
      },
    ]),

    buildCurrencyFixture("IQD", "Iraqi Dinar", undefined, 3, [
      {
        input: "1.250 IQD",
        expectedAmount: 1.25,
        expectedCurrency: "IQD",
        description: "parses 3-decimal input (trailing zero dropped by parseFloat)",
      },
      {
        input: "1.255 IQD",
        expectedAmount: 1.255,
        expectedCurrency: "IQD",
        description: "parses 3-decimal input with non-zero final digit",
      },
    ]),
  ]);
});
