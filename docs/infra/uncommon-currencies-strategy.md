# Strategy: Uncommon Currencies Testing (100+ Currencies)

> Research deliverable for numis — covering taxonomy, test architecture, failure modes, and incremental rollout.
> Date: 2026-06-14
> Based on: uncommonCurrencies.test.ts lines 1-68, source code analysis, and live smoke tests

---

## 1. Currency Taxonomy (179 ISO-4217 currencies)

### 1.1 Symbol Complexity Classification

| Tier | Description | Example Currencies | Count (est.) |
|------|-------------|-------------------|--------------|
| **Tier A: ASCII single-char** | `$`, `£`, `€`, etc. | USD, GBP, EUR | ~10 |
| **Tier B: Unicode single-char** | `₺`, `₴`, `₫`, `₹`, `¥` | TRY, UAH, VND, INR, JPY | ~25 |
| **Tier C: Multi-char latin** | `kr`, `Kč`, `Ft`, `zł`, `RM` | SEK, CZK, HUF, PLN, MYR | ~20 |
| **Tier D: Multi-char with punctuation** | `US$`, `A$`, `R$`, `EC$`, `N$` | USD, AUD, BRL, XCD, NAD | ~30 |
| **Tier E: RTL / Arabic script** | `د.إ`, `ر.س`, `د.ت` | AED, SAR, TND | ~8 |
| **Tier F: No widely-used symbol** | ISO-code only | TMT, CVE, MRU, BIF | ~80 |

### 1.2 Subunit Structure (from currency-codes dataset)

| Structure | Count | Examples |
|-----------|-------|----------|
| **100-based (2 digits)** | 140 | USD, EUR, GBP, TND, TRY |
| **No subunit (0 digits)** | 30 | JPY, VND, UGX, XOF, XPF, VUV, KRW |
| **1000-based (3 digits)** | 7 | TND, JOD, KWD, BHD, OMR, LYD, IQD |
| **Other** | 2 | CLF (4 digits), etc. |

**Key insight:** 30 currencies have no subunit. Testing these requires zero-decimal assertions — a common source of off-by-100 errors if tests assume 2-digit default.

### 1.3 ISO Code Collision Risk

From analysis of the 179-currency dataset, there are **~90 near-collision pairs** (1 character difference). High-risk clusters:

- **Dollar family** (23 codes): AUD, BBD, BMD, BND, BSD, BZD, CAD, FJD, GYD, HKD, JMD, KYD, LRD, NAD, NZD, SBD, SGD, SRD, TTD, TWD, USD, USN, XCD
- **Franc family** (11 codes): BIF, CDF, CHF, CHW, DJF, GNF, KMF, RWF, XAF, XOF, XPF
- **Dinar family** (8 codes): BHD, DZD, IQD, JOD, KWD, LYD, RSD, TND
- **Pound family** (9 codes): EGP, FKP, GBP, GIP, LBP, SDG, SHP, SSP, SYP
- **Rial/Riyal family** (5 codes): IRR, OMR, QAR, SAR, YER
- **Shilling family** (4 codes): KES, SOS, TZS, UGX

**Deprecated codes in dataset:** ZWD (Zimbabwe Dollar → replaced by ZWG/ZWL), MDL (Moldovan Leu — listed but active), XAU (Gold — non-currency commodity).

### 1.4 Regional Grouping Patterns

| Region | Key Traits | Example Currencies |
|--------|-----------|-------------------|
| **Caribbean Dollar Zone** | All use `$` with prefixes | XCD, BSD, BBD, BZD, BMD, KYD, FJD, GYD, SBD |
| **CFA Franc Zone** | No symbol, ISO only | XOF, XAF, XPF |
| **Arabian Peninsula** | RTL symbols, 3-digit subunits | AED, SAR, BHD, KWD, OMR, QAR, JOD |
| **East Africa** | "Shilling" name collision | KES, TZS, UGX, SOS |
| **Southern Africa** | "Rand/Kwacha/Pula" | ZAR, ZMW, BWP, NAD |
| **Pacific Islands** | Small economies, 0-digit subunits | VUV, TOP, WST, SBD, FJD |
| **South Asian Rupees** | `₹` / `Rs` collision | INR, PKR, LKR, NPR, BDT |

---

## 2. Test Architecture Design

### 2.1 Why the Current File Is Problematic

- `test/uncommonCurrencies.test.ts` is **7,971 lines** (excluded from CI via `jest.config.js`)
- All 1,292 test cases currently pass, but the file is **frozen** — excluded from the main suite
- No incremental adoption path: it's all-or-nothing
- No per-currency visibility in CI

### 2.2 Proposed Architecture: Tiered Test Modules

```
test/
├── currencies/
│   ├── tier1-common.test.ts          # Already passing (USD, EUR, GBP, JPY, etc.)
│   ├── tier2-uncommon-symbols.test.ts   # Unicode + multi-char symbols
│   ├── tier3-uncommon-names.test.ts     # Name-based detection only
│   ├── tier4-edge-cases.test.ts         # 0-digit, 3-digit, deprecated codes
│   └── _currencyTestUtils.ts       # Shared test builder
├── uncommonCurrencies.test.ts      # Legacy monolith (retain, do not run in CI)
└── ...existing tests
```

### 2.3 Shared Test Builder (`_currencyTestUtils.ts`)

A declarative fixture-driven approach:

```typescript
// Each currency defined as a fixture object
interface CurrencyFixture {
  code: string;
  name: string;
  symbol?: string;
  digits: number;
  testCases: CurrencyTestCase[];
}

interface CurrencyTestCase {
  input: string;
  expectedAmount: number;
  expectedCurrency: string;
  description: string;
  skip?: string; // reason if currently failing
}

// Auto-generates describe/test blocks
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
```

### 2.4 Clear Pass/Fail Reporting Per Currency

Use Jest's `--verbose` flag + custom reporter if needed:

```bash
# Run only tier 2 tests with per-currency output
npx jest test/currencies/ --verbose --testNamePattern="TRY|UAH|VND"
```

For CI, aggregate counts per tier:
```bash
npx jest test/currencies/ --json --outputFile=./tmp/currency-results.json
node scripts/report-currency-coverage.js ./tmp/currency-results.json
```

### 2.5 Handling Currencies That Currently FAIL Parsing

Use `test.skip` with a `skip` reason string:

```typescript
{
  input: "EC$100",
  expectedAmount: 100,
  expectedCurrency: "XCD",
  description: "parses East Caribbean Dollar prefix symbol",
  skip: "Blocked: EC$ not in SYMBOL_TO_CODE map (detected as CAD)"
}
```

This produces visible `○ skipped` output in Jest without breaking CI.

---

## 3. Failure Mode Analysis

Based on live smoke tests against the current codebase:

### 3.1 Symbol Recognition Gaps

| Symbol | Expected | Actual | Root Cause |
|--------|----------|--------|------------|
| `EC$` | XCD | CAD | Not in `CURRENCY_SYMBOL_MAP` or `SYMBOL_TO_CODE` |
| `B$` | BSD | USD | Not in symbol map; bare `$` matched first |
| `BZ$` | BZD | USD | Same — prefix variants missing |
| `Z$` | ZWD | USD | ZWD deprecated; symbol not mapped |
| `G$` | GYD | USD | Same |
| `CI$` | KYD | USD | Not in symbol map |
| `VT` | VUV | (none) | `VT` not in `CURRENCY_SYMBOL_MAP` |
| `ƒ` | AWG | (none) | Not in `SYMBOL_TO_CODE` minimal map (but IS in `CURRENCY_SYMBOL_MAP`) |
| `F` | XPF | (none) | Single-letter collision risk: `F` not mapped |
| `K` | ZMW | MMK | Mapped to `MMK` in `CURRENCY_SYMBOL_MAP`; ambiguous |

**Diagnosis:** The `SYMBOL_TO_CODE` in `regexPipeline.ts` (9 symbols) is a **minimal quick-win map**. The comprehensive `CURRENCY_SYMBOL_MAP` in `symbols.ts` (~100 symbols) is **not wired into the pipeline's currency detection step**. The pipeline only uses `SYMBOL_REGEX` built from `SYMBOL_TO_CODE`, not from `CURRENCY_SYMBOL_MAP`.

### 3.2 Subunit Parsing Edge Cases

| Currency | Digits | Risk |
|----------|--------|------|
| TND | 3 | "1.250 TND" parsed as 1.25 (losing the 3rd decimal) |
| VND | 0 | "100.5 VND" — should this be 100 or 100.5? |
| UGX | 0 | Same as VND: decimal inputs for zero-digit currencies |
| JOD | 3 | "1.5 JOD" — ambiguous: 1.500 or 1.5? |

**Current behavior:** The pipeline parses the numeric part first, then attaches currency. It does NOT validate whether the amount has more decimal places than the currency's `digits` allow. This is correct for lenient parsing, but tests should document expected behavior.

### 3.3 Unicode / Normalization Issues

| Currency | Symbol | Unicode Codepoint | Risk |
|----------|--------|-------------------|------|
| Vietnamese Đồng | `₫` | U+20AB | OK — mapped |
| Iranian Rial | `﷼` | U+FDFC | Mapped to IRR, but YER also uses `﷼` |
| Tunisian Dinar | `د.ت` | U+062F.U+002E.U+062A | Not mapped at all |
| Armenian Dram | `֏` | U+058F | Mapped to AMD |
| Georgian Lari | `₾` | U+20BE | Mapped to GEL |
| Azerbaijani Manat | `₼` | U+20BC | Mapped to AZN |

**Risk:** RTL symbols like `د.ت` are composite (Arabic letter + period + Arabic letter). The current `buildSymbolRegex()` escapes metacharacters but may not handle RTL composition correctly. Needs explicit test coverage.

### 3.4 ISO Code vs Symbol Ambiguity

| Input | Expected | Actual | Why |
|-------|----------|--------|-----|
| "100 CFA" | XOF | XOF | OK — mapped via name lookup |
| "100 F" | XPF | (none) | `F` not in symbol map; no 3-letter code match |
| "100 K" | ZMW | MMK | `K` in symbol map maps to MMK |

**Name-based disambiguation gaps:**
- "100 barbadian dollar" → USD (expected BBD). The currency-codes dataset says "Barbados Dollar", not "Barbadian Dollar". The word "barbadian" is not in the name-to-code map.
- "100 namibian dollar" → USD (expected NAD). Same: "Namibia Dollar" vs "Namibian".
- "1000 uzbekistani som" → KGS (expected UZS). "Som" maps to Kyrgyzstan Som; "uzbekistani" alone doesn't match "Uzbekistan Sum".

**Root cause:** `getNameToCodeMap()` tokenizes currency names and maps individual words. It does NOT handle adjectival forms ("Barbadian" vs "Barbados") or country-name mismatches.

---

## 4. Rollout Strategy: Incremental Adoption

### 4.1 Priority Order (Which Currencies to Fix First)

| Priority | Currencies | Rationale |
|----------|-----------|-----------|
| **P0: Symbol gaps in existing map** | EC$, B$, BZ$, Z$, G$, CI$, VT, ƒ (as prefix) | These are "almost working" — symbol map additions only |
| **P1: High-traffic real economies** | TRY, UAH, VND, TND, VES, XCD, AWG, BSD, BBD, BZD, BMD, KYD, FJD, GYD, NAD, SBD, SDG, VUV | 26 proposed currencies; all have ISO codes in dataset |
| **P2: Name-mapping adjective fixes** | Barbadian → Barbados, Namibian → Namibia, Uzbekistani → Uzbekistan | Requires `currencyMapBuilder.ts` override additions |
| **P3: Zero-digit subunit currencies** | UGX, VND, XOF, XPF, VUV, JPY, KRW, etc. | Need explicit tests for no-decimal behavior |
| **P4: Three-digit subunit currencies** | TND, JOD, KWD, BHD, OMR, LYD, IQD | Edge case: `.toFixed(3)` rounding in tests |
| **P5: Deprecated codes** | ZWD, HRK, etc. | Document as "historical support"; may require manual entry |

### 4.2 How to Handle Currencies That Can't Be Fixed Immediately

**Approach: Skip-list with tickets**

1. Add failing test cases with `test.skip("description", () => {...})`
2. Include a `skipReason` field in the fixture: `"Blocked: requires symbol map update (see Issue #N)"`
3. Track in a markdown file: `docs/infra/currency-skip-list.md`
4. Revisit monthly or per-release

**Benefits:**
- Tests are "written" — they just don't run
- When the fix lands, remove `.skip` — instant verification
- No risk of forgotten requirements

### 4.3 CI Integration Without Breaking the Main Suite

**Phase 1 (Current):**
```javascript
// jest.config.js — keep uncommonCurrencies excluded
module.exports = {
  testPathIgnorePatterns: [
    '<rootDir>/test/uncommonCurrencies.test.ts',      // legacy monolith
  ],
};
```

**Phase 2 (Add tiered tests, still excluded):**
```javascript
module.exports = {
  testPathIgnorePatterns: [
    '<rootDir>/test/uncommonCurrencies.test.ts',        // legacy
    '<rootDir>/test/currencies/',                       // new tiered tests (initially)
  ],
};
```

**Phase 3 (Promote tiers into CI incrementally):**
```javascript
module.exports = {
  testPathIgnorePatterns: [
    '<rootDir>/test/uncommonCurrencies.test.ts',
    // '<rootDir>/test/currencies/' — REMOVED: tiered tests now in CI
  ],
};
```

**Phase 4 (All currencies in CI):**
- Remove all ignore patterns
- Legacy `uncommonCurrencies.test.ts` can be deleted or archived

### 4.4 Documentation Requirements

| Document | Purpose | Audience |
|----------|---------|----------|
| `docs/infra/uncommon-currencies-strategy.md` | This document — overall plan | Maintainers, contributors |
| `docs/infra/currency-skip-list.md` | Living list of skipped currencies and why | Maintainers, release notes |
| `docs/infra/currency-taxonomy.md` | Reference tables (symbols, digits, regions) | Contributors writing tests |
| `test/currencies/README.md` | How to add a new currency test | Contributors |

---

## 5. Concrete Next Steps (Task Breakdown)

### Task A: Wire symbol map into pipeline
**File:** `src/regexPipeline.ts`
**Work:** Replace the minimal `SYMBOL_TO_CODE` (9 entries) with a reference to `CURRENCY_SYMBOL_MAP` from `src/patterns/symbols.ts` (already ~100 entries). The `SYMBOL_REGEX` should be built from the comprehensive map.
**Effort:** Small — the data exists; only the import and regex builder need updating.

### Task B: Fix dollar-prefix symbol collisions
**File:** `src/patterns/symbols.ts`
**Work:** Add missing entries: `EC$`, `B$`, `BZ$`, `Z$`, `G$`, `CI$`, `VT`, `SI$`.
**Effort:** Small — append to `CURRENCY_SYMBOL_MAP`.

### Task C: Add adjective/name overrides to currencyMapBuilder
**File:** `src/currencyMapBuilder.ts`
**Work:** Add manual overrides for adjectival forms: `"barbadian" → "BBD"`, `"namibian" → "NAD"`, `"uzbekistani" → "UZS"`, etc.
**Effort:** Small — append to the `overrides` object.

### Task D: Create tiered test infrastructure
**Files:** `test/currencies/_currencyTestUtils.ts`, `test/currencies/tier2-uncommon-symbols.test.ts`
**Work:**
1. Build the `runCurrencyFixtures()` helper
2. Migrate the first 10-15 proposed currencies into `tier2-uncommon-symbols.test.ts`
3. Add `skip` markers for known failures
**Effort:** Medium — requires fixture authoring.

### Task E: Zero-digit and three-digit test coverage
**File:** `test/currencies/tier4-edge-cases.test.ts`
**Work:** Add explicit tests for currencies with `digits !== 2` to document expected behavior for decimals.
**Effort:** Small — mostly declarative fixtures.

### Task F: Remove uncommonCurrencies.test.ts from jest ignore
**File:** `jest.config.js`
**Work:** Once tiered tests are stable, remove the ignore pattern.
**Effort:** Trivial.

### Task G: Archive legacy monolith
**File:** `test/uncommonCurrencies.test.ts`
**Work:** After tiered tests cover all 78+ currencies and are passing, delete or move to `test/__archive__/uncommonCurrencies.test.ts`.
**Effort:** Trivial.

---

## 6. Appendix: Smoke Test Results (26 Proposed Currencies)

**Test method:** `parseMoney()` called with representative inputs for each of the 26 proposed currencies (79-104).

### Fully passing (ISO + name based)
TND, TRY, TMT, UGX, UAH, VES, VND, YER, ZMW, XOF, XPF, XCD, AWG, BSD, BBD, BZD, BMD, KYD, FJD, GYD, SBD, SDG, VUV

### Symbol-level failures
| Currency | Failing Input | Detected As |
|----------|--------------|-------------|
| XCD | `EC$100` | CAD |
| BSD | `B$100` | USD |
| BZD | `BZ$100` | USD |
| GYD | `G$100` | USD |
| KYD | `CI$100` | USD |
| XCD | `EC$ 100` | CAD |
| ZWD | `Z$100` | USD |
| AWG | `ƒ 100` | (none) |
| XPF | `F 100` | (none) |
| ZMW | `K 100` | MMK |
| VUV | `VT 100` | (none) |

### Name-level failures
| Currency | Failing Input | Detected As |
|----------|--------------|-------------|
| BBD | `100 barbadian dollar` | USD |
| NAD | `100 namibian dollar` | USD |
| UZS | `1000 uzbekistani som` | KGS |

### Unicode symbol successes
`₺`, `₴`, `₫`, `﷼`, `CFA` all correctly mapped.

### Deprecated code note
`ZWD` is not in the `currency-codes` dataset. The current dataset uses `ZWG` (Zimbabwe Gold). Consider supporting `ZWD` as a historical alias.
