import { describe, expect, test } from "@jest/globals";
import { parseMoney } from "../../src/parseMoney";
import { buildCurrencyFixture, runCurrencyFixtures } from "./_currencyTestUtils";

/**
 * Tier 2: Uncommon Symbols
 *
 * Covers Unicode single-char symbols, multi-char latin symbols, dollar-prefix
 * variants, and currencies with symbol recognition gaps.  All fixtures here
 * are sourced from the P1 "High-traffic real economies" list in the uncommon
 * currencies strategy.
 */

describe("Tier 2 — Uncommon Symbols", () => {
  runCurrencyFixtures([
    // ── Unicode single-char symbols ──
    buildCurrencyFixture("TRY", "Turkish Lira", "₺", 2, [
      // TRY has no known failures
    ]),

    buildCurrencyFixture("UAH", "Hryvnia", "₴", 2, [
      // UAH has no known failures
    ]),

    buildCurrencyFixture("VND", "Dong", "₫", 0, [
      // VND has no known failures
    ]),

    buildCurrencyFixture("YER", "Yemeni Rial", undefined, 2, [
      // YER symbol is ambiguous — ﷼ is shared with IRR.  Explicitly skipped symbol tests.
      {
        input: "﷼100",
        expectedAmount: 100,
        expectedCurrency: "YER",
        description: "parses symbol prefix (no space)",
        skip: "Blocked: ﷼ symbol maps to IRR (shared symbol, IRR listed first)",
      },
      {
        input: "﷼ 100",
        expectedAmount: 100,
        expectedCurrency: "YER",
        description: "parses symbol prefix (with space)",
        skip: "Blocked: ﷼ symbol maps to IRR (shared symbol, IRR listed first)",
      },
    ]),

    // ── Dollar-prefix / multi-char symbols with known failures ──
    buildCurrencyFixture("XCD", "East Caribbean Dollar", undefined, 2, [
      {
        input: "EC$100",
        expectedAmount: 100,
        expectedCurrency: "XCD",
        description: "parses EC$ prefix symbol",
        skip: "Blocked: EC$ not matched by SYMBOL_TO_CODE / SYMBOL_REGEX",
      },
      {
        input: "EC$ 100",
        expectedAmount: 100,
        expectedCurrency: "XCD",
        description: "parses EC$ prefix symbol with space",
        skip: "Blocked: EC$ not matched by SYMBOL_TO_CODE / SYMBOL_REGEX",
      },
    ]),

    buildCurrencyFixture("AWG", "Aruban Florin", "ƒ", 2, [
      {
        input: "ƒ 100",
        expectedAmount: 100,
        expectedCurrency: "AWG",
        description: "parses florin symbol with space",
        skip: "Blocked: ƒ symbol not detected in current pipeline (no match)",
      },
    ]),

    // ── Zero-digit subunit currencies ──
    buildCurrencyFixture("UGX", "Uganda Shilling", undefined, 0, [
      // UGX has no known failures
    ]),

    buildCurrencyFixture("XOF", "CFA Franc BCEAO", undefined, 0, [
      // XOF has no known failures
    ]),

    buildCurrencyFixture("XPF", "CFP Franc", undefined, 0, [
      // XPF has no known failures
    ]),

    buildCurrencyFixture("VUV", "Vatu", undefined, 0, [
      {
        input: "VT 100",
        expectedAmount: 100,
        expectedCurrency: "VUV",
        description: "parses VT symbol",
        skip: "Blocked: VT symbol not detected in current pipeline (no match)",
      },
    ]),

    // ── Name-mapping failures ──
    buildCurrencyFixture("BBD", "Barbados Dollar", undefined, 2, [
      {
        input: "100 barbadian dollar",
        expectedAmount: 100,
        expectedCurrency: "BBD",
        description: "parses adjectival form 'barbadian'",
        skip: "Blocked: adjectival form 'barbadian' not in name-to-code map (dataset says 'Barbados')",
      },
    ], false, { isoBefore: true, isoDecimal: true }),

    buildCurrencyFixture("NAD", "Namibia Dollar", undefined, 2, [
      {
        input: "100 namibian dollar",
        expectedAmount: 100,
        expectedCurrency: "NAD",
        description: "parses adjectival form 'namibian'",
        skip: "Blocked: adjectival form 'namibian' not in name-to-code map (dataset says 'Namibia')",
      },
    ]),

    buildCurrencyFixture("UZS", "Uzbekistan Sum", undefined, 2, [
      {
        input: "1000 uzbekistani som",
        expectedAmount: 1000,
        expectedCurrency: "UZS",
        description: "parses adjectival form 'uzbekistani som'",
        skip: "Blocked: adjectival form 'uzbekistani' not in name-to-code map; 'som' maps to KGS",
      },
    ]),

    // ── Additional dollar-prefix failures (no primary symbol) ──
    buildCurrencyFixture("BSD", "Bahamian Dollar", undefined, 2, [
      {
        input: "B$100",
        expectedAmount: 100,
        expectedCurrency: "BSD",
        description: "parses B$ prefix symbol",
        skip: "Blocked: B$ not matched by SYMBOL_TO_CODE / SYMBOL_REGEX (falls through to bare $ → USD)",
      },
    ]),

    buildCurrencyFixture("BZD", "Belize Dollar", undefined, 2, [
      {
        input: "BZ$100",
        expectedAmount: 100,
        expectedCurrency: "BZD",
        description: "parses BZ$ prefix symbol",
        skip: "Blocked: BZ$ not matched by SYMBOL_TO_CODE / SYMBOL_REGEX (falls through to bare $ → USD)",
      },
    ]),

    buildCurrencyFixture("GYD", "Guyana Dollar", undefined, 2, [
      {
        input: "G$100",
        expectedAmount: 100,
        expectedCurrency: "GYD",
        description: "parses G$ prefix symbol",
        skip: "Blocked: G$ not matched by SYMBOL_TO_CODE / SYMBOL_REGEX (falls through to bare $ → USD)",
      },
    ]),

    buildCurrencyFixture("KYD", "Cayman Islands Dollar", undefined, 2, [
      {
        input: "CI$100",
        expectedAmount: 100,
        expectedCurrency: "KYD",
        description: "parses CI$ prefix symbol",
        skip: "Blocked: CI$ not matched by SYMBOL_TO_CODE / SYMBOL_REGEX (falls through to bare $ → USD)",
      },
    ]),

    // ── Remaining P1 currencies (no known failures) ──
    buildCurrencyFixture("TND", "Tunisian Dinar", undefined, 3, []),
    buildCurrencyFixture("TMT", "Turkmenistan New Manat", undefined, 2, []),
    buildCurrencyFixture("VES", "Bolívar Soberano", undefined, 2, []),
    buildCurrencyFixture("ZMW", "Zambian Kwacha", undefined, 2, []),
    buildCurrencyFixture("BMD", "Bermudian Dollar", undefined, 2, []),
    buildCurrencyFixture("FJD", "Fiji Dollar", undefined, 2, []),
    buildCurrencyFixture("SBD", "Solomon Islands Dollar", undefined, 2, [], false, { isoBefore: true, isoDecimal: true }),
    buildCurrencyFixture("SDG", "Sudanese Pound", undefined, 2, [], true),
  ]);
});
