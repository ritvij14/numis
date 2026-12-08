# Feature: Patterns

> **Module doc for pattern matchers.** Read this before adding or modifying any pattern in `src/patterns/`.
> Part of: numis — see CLAUDE.md for full project context.
> Status: Stable
> Last updated: 2026-05-18 (fixed lint errors in ranges.ts — prefer-const and unused vars)

---

## What This Feature Does

Provides 12 independent pattern matchers that recognize different monetary expression formats. Each pattern is a modular unit with `match*` (returns null if no match) and `parse*` (throws if invalid) functions. Patterns are consumed by the RegexPipeline in Stage 3 (numeric detection), except for `ranges.ts` which is consumed in Stage 2 (before numeric detection) to enable early range detection.

---

## Files & Ownership

```
src/patterns/
├── abbreviations.ts           # ISO-4217 currency codes (USD, EUR, GBP)
├── contextualPhrases.ts       # Contextual expressions ("a dollar and 23 cents")
├── minorUnitsOnly.ts          # Minor unit-only values ("75 cents", "50 pence")
├── negativeNumbers.ts         # Negative amount detection ("-$100", "minus 50")
├── numbersWithSeparators.ts   # Formatted numbers ("1,234.56")
├── numericWordCombos.ts       # Abbreviated numbers ("10k", "5m", "2bn")
├── plainNumbers.ts            # Basic numeric values ("123", "45.67")
├── regionalFormats.ts         # International formats ("€1.234,56")
├── slangTerms.ts              # Monetary slang ("buck", "quid", "fiver")
├── symbols.ts                 # Currency symbols ("$", "€", "£", "¥")
├── wordedNumbers.ts           # Worded numbers ("one hundred", "half million")
└── ranges.ts                  # Range expressions ("$10 - $20", "50 to 100 USD")

src/
└── parseAll.ts                # parseAll function and MONETARY_PATTERNS array
```

**What lives here vs. elsewhere:**
- Pattern matching logic → individual files in `src/patterns/`
- Pipeline orchestration → `src/regexPipeline.ts` (consumes patterns)
- Public exports → `src/index.ts` (re-exports pattern functions)

---

## Pattern Overview

| Pattern | Description | Examples |
|---------|-------------|----------|
| `symbols` | Currency symbols (Unicode + text) | `$100`, `€50`, `£20.50`, `₹500`, `R$10` |
| `abbreviations` | ISO-4217 codes | `USD 100`, `50 EUR`, `GBP 20.50` |
| `wordedNumbers` | English worded numbers | `one hundred`, `twenty-five`, `half a million` |
| `numericWordCombos` | Number + suffix | `10k`, `5m`, `2bn`, `1.5b` |
| `slangTerms` | Informal currency words | `buck`, `quid`, `fiver`, `tenner`, `grand` |
| `contextualPhrases` | Articles + currency + units | `a hundred dollars`, `the fifty euros`, `five euros and fifty cents` |
| `minorUnitsOnly` | Minor unit expressions | `75 cents`, `50 pence`, `a quarter` |
| `regionalFormats` | Locale-specific number formats | `€1.234,56`, `1'234.56 CHF`, `R$ 1.234,56` |
| `numbersWithSeparators` | Thousand/decimal separators | `1,234.56`, `1.234,56` |
| `plainNumbers` | Basic digits | `123`, `45.67`, `999` |
| `negativeNumbers` | Negative indicators | `-$100`, `minus 50 euros`, `-€25.99` |
| `ranges` | Monetary ranges | `$10 - $20`, `50 to 100 USD`, `10k - 1M` |

---

## Pattern Interface Contract

Every pattern follows this interface:

```typescript
// The match function - returns null if no match
export function match<PatternName>(input: string, defaultCurrency?: string): <PatternName>ParseResult | null;

// The parse function - throws if invalid
export function parse<PatternName>(input: string, defaultCurrency?: string): <PatternName>ParseResult;

// Result type
export interface <PatternName>ParseResult {
  value: number;      // The parsed numeric amount
  currency?: string;  // ISO-4217 code (if detected)
  raw: string;        // The matched substring
}
```

**Key conventions:**
- `match*` returns `null` on failure — never throws
- `parse*` throws on failure — never returns null
- Both accept optional `defaultCurrency` for ambiguous cases
- Result includes `raw` for debugging/traceability

---

## Pattern Priority in Pipeline

In RegexPipeline Stage 3, patterns run in this order — **first match wins**:

1. `numericWordCombos` — `10k`, `5m` must match before plain numeric matches `10`
2. `slangTerms` — `buck`, `quid` before other patterns
3. `wordedNumbers` (fractional) — `half`, `three quarters` before plain numeric
4. `contextualPhrases` — complex phrases before simpler ones
5. `minorUnitsOnly` — `75 cents` after contextual (which handles "dollar and 75 cents")
6. `regionalFormats` — checked on original input (not cleaned) to preserve locale info
7. `plainNumbers` — digits and decimals
8. `wordedNumbers` — full worded numbers last

---

## Pattern Details

### symbols.ts

Matches currency symbols (Unicode and text variants).

**Examples:** `$100`, `€50`, `£20.50`, `¥1000`, `₹500`, `₽100`, `R$10`

**Key behavior:**
- Maps 150+ symbols to ISO codes
- Handles symbols before OR after number (`100$`)
- Ambiguous symbols (`$`) default to most common currency (USD)
- Uses `defaultCurrency` to resolve when multiple currencies share a symbol

### abbreviations.ts

Matches ISO-4217 three-letter currency codes.

**Examples:** `USD 100`, `50 EUR`, `GBP 20.50`, `JPY 1000`

**Key behavior:**
- Case-insensitive matching
- Code can appear before or after amount
- Validates code against ISO-4217 data

### wordedNumbers.ts

Converts English words to numbers.

**Examples:** `one hundred`, `twenty-five`, `two thousand five hundred`, `half a million`, `quarter billion`

**Key behavior:**
- Handles 0-19, tens (20-90), scales (hundred, thousand, million, billion, trillion)
- Fractional magnitudes: `half`, `quarter`, `third`, `two thirds`
- Hyphens and `and` are normalized (`twenty-three`, `one hundred and fifty`)
- **2026-12-06:** Mixed numbers `<whole> and <a half | a quarter | three quarters> [magnitude]` (`one and a half` = 1.5, `2 and a quarter million` = 2,250,000), via `MIXED_NUMBER_REGEX` in `parseFractionalWordedNumber`. `TRAILING_FRACTIONS` is shared with contextual phrases (`a dollar and a half`) and slang (`a buck and a half`, `two and a half bucks`). Thirds are not supported here.

### numericWordCombos.ts

Matches numbers with suffix multipliers.

**Examples:** `10k`, `5m`, `2bn`, `1.5b`, `500K`, `2.5M`, `1,000k`, `2,500m`

**Key behavior:**
- Case-insensitive (k/K, m/M, b/B)
- Decimal multipliers work (`1.5m` = 1,500,000)
- Suffixes: k/K (thousand), m/M (million), b/B (billion)
- **2026-04-04:** Added comma separator support (`1,000k` → 1,000,000, `2,500m` → 2,500,000,000)
- **2026-12-06:** Added abbreviation suffixes `mil`, `mill`, `mln`, `mio` (million) and `bil`, `bln` (billion), e.g. `5mil` → 5,000,000. `mil` always means million, even with Spanish/Portuguese currencies (`5 mil pesos` → 5,000,000 MXN, not 5,000)

### slangTerms.ts

Maps informal currency words to values.

**Examples:** `buck`, `quid`, `fiver` (5), `tenner` (10), `grand` (1000)

**Key behavior:**
- Hard-coded slang → currency mappings
- `buck(s)` → USD $1
- `quid` → GBP £1
- `fiver` → GBP £5
- `tenner` → GBP £10
- `grand` → USD $1000

### contextualPhrases.ts

Complex phrases with articles and optional minor units.

**Examples:** `a hundred dollars`, `the fifty euros`, `five euros and fifty cents`, `a dollar and 23 cents`, `10 million`, `5 thousand`

**Key behavior:**
- Handles articles: `a`, `an`, `the`
- Major + minor unit combinations: `five euros and fifty cents`
- Supports both numeric and worded amounts
- **2026-04-04:** Added support for digit + magnitude without currency (`10 million` → 10,000,000, `5 thousand` → 5,000)
- **2026-12-06:** Digit + abbreviation works the same way (`5 mil dollars`, `2 bln EUR`, `5 mio`)

### minorUnitsOnly.ts

Matches only minor currency units.

**Examples:** `75 cents`, `50 pence`, `a quarter`

**Key behavior:**
- Only matches when no major unit is present
- Supports multiple minor unit names (cents, pence, sen, etc.)
- Runs after contextual phrases (which handle "dollar AND cents")

### regionalFormats.ts

Locale-specific number formats.

**Examples:** `€1.234,56` (European), `1'234.56 CHF` (Swiss), `R$ 1.234,56` (Brazilian)

**Key behavior:**
- Detects locale from currency symbol + number pattern
- European: `.` = thousands, `,` = decimal
- US/UK: `,` = thousands, `.` = decimal
- Swiss: `'` = thousands
- **2026-12-06:** A single dot followed by exactly 3 digits is a decimal point (`$1.500` = 1.5, `1.500 KWD` = 1.5), except in euros, where it is a thousands separator (`€1.500`, `1.500 €`, `EUR 1.500`, `1.500 euros` = 1,500). Rule lives in `isEuroThousands()`, used by `detectRegionalFormat()` and `parseContextualPhrase()`. Trade-off: English-style 3-decimal euro figures (`€1.799` fuel price) become 1,799.

### numbersWithSeparators.ts

Numbers with thousand/decimal separators.

**Examples:** `1,234.56`, `1.234,56`, `1'234.56`

**Key behavior:**
- Removes separators before parsing
- Returns the numeric value only (no currency detection)

### plainNumbers.ts

Basic digit sequences with optional decimals.

**Examples:** `123`, `45.67`, `999.99`

**Key behavior:**
- Fallback pattern — runs late in priority
- Matches simple digit sequences

### negativeNumbers.ts

Detects negative indicators in input: `-`, `−`, `–`, `—`, `minus`, `negative`. Brackets are not a minus sign, because in ordinary text `(2 million)` is an aside.

**Examples:** `-$100`, `minus 50 euros`, `-€25.99`

**Key behavior:**
- Run in Stage 1 (before currency/numeric detection)
- Sets `isNegative` flag in context
- Amount is negated at the end of pipeline

### ranges.ts

Matches monetary range expressions with min/max values.

**Examples:** `$10 - $20`, `$500 - $1000`, `50 to 100 USD`, `10k - 1M`, `100 through 200 EUR`

**Key behavior:**
- Runs in Stage 2 of pipeline (before numeric detection) via `rangeDetectionStep`
- Imported at top level for browser compatibility (works in Node.js and browsers)
- Separators: `-`, `–`, `—`, `to`, `through` (case-insensitive)
- Returns `RangeParseResult` with `min`, `max`, `currency`, and `raw` fields
- Validates that min < max (returns null for invalid ranges like "100 - 50")
- Uses `Math.min/max` to normalize reversed ranges
- When detected, `numericDetectionStep` is skipped to prevent double processing
- Exports `matchRange` and `parseRange` for direct use

---

## parseAll.ts (Standalone Module)

Located at `src/parseAll.ts`, this module provides batch parsing of all monetary expressions in text.

### Exports

- **`parseAll(input: string, options?: ParseOptions): MonetaryExpression[]`** — Finds all monetary expressions in text, including ranges. `options.defaultCurrency` fills in results with no currency and sets `currencyWasDefault: true` (same validation as `parseMoney`)
- **`MONETARY_PATTERNS: MonetaryPattern[]`** — Array of regex patterns for different monetary types
- **`MonetaryExpression`** — Interface for parsed expressions (single or range)
- **`MonetaryPattern`** — Interface for pattern entries
- **`RangeParseResult`** — Re-exported from types

### Pattern Order

Range patterns are placed BEFORE single-value patterns in `MONETARY_PATTERNS` to ensure ranges are detected as single expressions:

1. **Symbol ranges:** `$500 - $1000`, `€50 - €100`
2. **ISO code ranges:** `USD 500 - USD 1000`
3. **Magnitude ranges:** `10k - 1M`, `5 million to 10 million`
4. **Contextual ranges:** `between $100 and $200`, `from $50 to $100`
5. **Comparisons:** `< 30k`, `> 2 Million USD` (need a magnitude or a real currency, so `x > 5` and `> 5 FPS` are ignored)
6. **Word ranges:** `ten to twenty bucks`, `10 to 20 dollars`
7. Single-value patterns (symbol, ISO code, word, magnitude, contextual)

The first five range types are found by `findRangeMatches()` and the `between/from` pass; the main loop runs the rest in array order and skips anything overlapping an earlier match.

**2026-12-08:**
- `findContextualRanges()` in `ranges.ts` finds `between X and Y` / `from X to Y` / `range of X to Y` for both `parseAll` and `parseMoney`. Each side is at most 40 characters and starts with a non-space, so long whitespace cannot cause slow backtracking. A magnitude or currency word after the second amount is included and applies to the whole range (`between 1 and 2 million euros` = 1M–2M EUR).
- `parseMoney` treats `between X and Y` as a range only when that phrase has a currency or magnitude, so `between 2 and 5 days, fee $40` gives $40.
- Each pattern's `parser(match, options)` receives the `parseAll` options and passes them to `parseMoney`, so ambiguous symbols resolve the same way (`$50` with `defaultCurrency: "CAD"` is CAD).
- A sign right before a match (`-50 €`, `minus 50€`) is included in it.
- An ISO code between two numbers belongs to the number after it (`Invoice 2025 USD 1,200` = USD 1,200), unless that number has its own real ISO code after it (`50 EUR 20 USD`, `1 EUR 2 EUR 3 EUR`). Capitalised words such as `VAT` or `PER` do not count (`ISO_CODE` in `ranges.ts` lists every ISO 4217 code).
- The second side of a phrase range may start only with a real ISO code or symbol (`between USD 5 and USD 10`), so `from 2019 to the 2023 season` is not a range and `between five and ten dollars` is 5–10 USD. The phrase regex has no `i` flag; its keywords use `anyCase()`.
- The currency after a phrase range can be any currency word, slang, minor unit, ISO 4217 code or symbol (`between 100 and 200 PKR`, `between 2 and 3 tenners`).
- A worded second amount is read in full (`between five and two hundred dollars` = 5–200 USD).
- `spreadMultiplier()` in `ranges.ts`: a magnitude or `grand`/`fiver`/`tenner` after the second number also multiplies the first, unless the first has its own or would become the larger one (`5 to 10 grand` = 5,000–10,000, `900 to 2 grand` = 900–2,000, `$500 to 2 million` = 500–2,000,000). Both numbers must be digits.
- `rangeSeparatorRegex`: `to`/`through` do not split inside words (`TOP`, `Toronto`) but may touch digits (`10to20`).
- `parseAll` symbol ranges share `SYMBOL_RANGE`, which reads European/Swiss numbers, a magnitude on each side and `grand`/`fiver`/`tenner` after the second number (`€10,50 - €20,00`, `$1 - 3 million`, `$1 - 2 grand`).
- A second amount with its own symbol is complete, so its multiplier does not spread: `$100 to $500k` = 100–500,000 (and so `$1 to $3 million` = 1–3,000,000).
- A minus sign may follow an opening bracket (`(-$50)` = -50); the bracket itself is never a sign.
- `parseSingleValue` keeps a leading symbol on magnitude amounts (`$1m` is USD); a trailing `k` is not read as the kyat symbol.
- Cents ranges accept up to six words per side (`between ten and twenty-five cents`). Minor units of 100 or more are rejected by `minorUnitsOnly`, so `between five and two hundred cents` is not a cents range.
- In `parseAll`, a `-`, `−`, `–`, `—`, `minus` or `negative` right before the amount makes it negative (`–€5,50` = -5.5). Brackets do not (`(€50)` = 50) in either function.
- `matchRange(input, defaultCurrency?)` reads minor-unit ranges (`5 to 10 cents` = 0.05–0.10 USD, or the default currency).
- Number words and magnitudes join into one amount, bare digits do not (`1 2 dollars` is `2 dollars`).
- `parseAll` checks every result for overflow with the same `assertSafeValues()` as `parseMoney`.

**2026-12-06:** Comparison, word-range and all single-value patterns now only locate the text; the value comes from `parseMoney()` on the matched span (`parseSpan()`), so `parseAll` and `parseMoney` agree on European formats (`€1.234,56`), prefixed dollars (`R$150`), trailing symbols (`100 €`), slang (`30 bucks`, `a tenner`), minor units (`75 cents`), compounds (`a dollar and 23 cents`) and worded amounts (`half a million dollars`). Bare number words are found too (`one hour` → 1), except hyphenated compounds like `ten-year`. Bare `grand` needs a quantity (`2 grand`, `a grand`) so `grand total` is ignored.

### Usage

```typescript
import { parseAll } from 'numis';

const results = parseAll('Price is $100-$200 or $500');
// Returns array of MonetaryExpression with type: 'single' | 'range'
```

---

## Adding a New Pattern

1. Create `src/patterns/<newPattern>.ts`
2. Implement `match<NewPattern>()` returning `null` on failure
3. Implement `parse<NewPattern>()` throwing on failure
4. Export result interface and both functions
5. Add to `src/index.ts` exports
6. Add test file `test/patterns/<newPattern>.test.ts`
7. If needed in pipeline, import in `regexPipeline.ts` and call in appropriate priority position

**Key rule:** Always clone the context in pipeline steps, never mutate in place. See existing patterns for the `clone` helper pattern.

---

## Dependencies

**This feature depends on:**
- `src/currencyData.ts` — ISO-4217 validation
- `src/errors.ts` — `ValueOverflowError`
- `src/regexPipeline.ts` — Consumes patterns in Stage 3

**Other features that depend on this:**
- `core-parsing` — RegexPipeline consumes all patterns

---

## Testing

**Each pattern has:**
- Dedicated test file: `test/patterns/<pattern>.test.ts`
- Tests for valid inputs, invalid inputs, edge cases

**Test conventions:**
- Use descriptive test names (`"returns 100 when given 'one hundred'"`)
- Group with `describe()` blocks
- Include error cases

**To run a specific pattern's tests:**
```bash
npm test -- --testPathPattern="patterns/symbols"
```

**Integration tests for ranges:**
- `test/patterns/ranges.test.ts` — Unit tests for range pattern, including validation errors (min > max, same values, currency mismatches, overflow checks)
- `test/parseMoneyRange.test.ts` — Integration tests for parseMoney() with range inputs (isRange flag, min/max values, currency detection, defaultCurrency option)
- `test/parseAllRange.test.ts` — Integration tests for parseAll() with range inputs (start/end indices, multiple ranges, mixed with single values)

---

## Known Issues & Tech Debt

- **Symbol ambiguity** — `$` maps to USD, but could be CAD, AUD, etc.
- **Regional format gaps** — not all locales are covered
- **Worded numbers limited** — only handles English, basic magnitudes

---

## Recent Changes

- 2026-03-31: Documentation created to capture all pattern matchers
- 2026-04-05: Added comprehensive test coverage for ranges — validation error tests, parseMoney() and parseAll() integration tests
- 2026-04-05: Added contextual phrase range tests, mixed format range tests, and demo site updates with range examples
- 2026-04-05: Added ISO code range tests, magnitude suffix range tests (k, M, B), and slang term range tests (bucks, quid, fiver, tenner, grand)
- 2026-04-05: Exported `numericWordCombos` module from index.ts (was internal-only, now public API)
- 2026-04-05: Fixed ParseOptions JSDoc - `defaultCurrency` does not default to "USD", must be explicitly provided