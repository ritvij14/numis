# Testing

> Comprehensive test suite documentation for the numis library.

---

## Test Organization

### Pattern-Specific Tests (`test/patterns/`)

Each pattern parser has its own dedicated test file:

| File | Description |
|------|-------------|
| `abbreviations.test.ts` | ISO-4217 currency codes (USD, EUR, GBP, etc.) |
| `contextualPhrases.test.ts` | Contextual monetary expressions ("a dollar and 23 cents") |
| `negativeNumbers.test.ts` | Negative amount detection ("-$100", "minus 50"; brackets are not negative) |
| `numbersWithSeparators.test.ts` | Formatted numbers ("1,234.56", "1.234,56") |
| `numericWordCombos.test.ts` | Abbreviated numbers ("10k", "5m", "2bn") |
| `plainNumbers.test.ts` | Basic numeric values ("123", "45.67") |
| `regionalFormats.test.ts` | International number formats ("€1.234,56", "1'234.56 CHF") |
| `slangTerms.test.ts` | Monetary slang ("bucks", "quid", "fiver", "grand") |
| `symbols.test.ts` | Currency symbols ("$", "€", "£", "¥") |
| `wordedNumbers.test.ts` | Worded numbers ("one hundred", "half a million") |
| `minorUnitsOnly.test.ts` | Minor currency units only ("75 cents", "50 pence") |

### Core Functionality Tests

| File | Description |
|------|-------------|
| `parseMoney.test.ts` | Integration tests for the main `parseMoney()` API |
| `regexPipeline.test.ts` | Tests for the regex pipeline architecture |
| `currencyData.test.ts` | Tests for currency code lookups and validation |
| `errors.test.ts` | Tests for custom error types (ValueOverflowError, MoneyParseError) |

### Feature Tests

| File | Description |
|------|-------------|
| `defaultCurrency.test.ts` | Default currency fallback behavior |
| `lazyInit.test.ts` | Lazy initialization of currency maps |
| `decimalMagnitude.test.ts` | Decimal multipliers (0.5m = 500k) |
| `magnitudeAbbreviations.test.ts` | Magnitude abbreviations mil, mill, mln, mio, bil, bln |
| `parseAllCoverage.test.ts` | Every README format found by `parseAll`, plus non-money text that must stay empty |
| `euroThousands.test.ts` | `€1.500` = 1,500 in euros; `$1.500` and `1.500 KWD` stay 1.5 |
| `edgeCaseFixes.test.ts` | `$5 million dollars`, `a dollar and a half`, `between X and Y` in parseMoney, parseAll `defaultCurrency` |
| `property.test.ts` | Property-based tests using fast-check |

### Demo Application Tests

| File | Description |
|------|-------------|
| `examplePrompts.test.ts` | Validates all example prompts from `demo/src/examplePromptsData.js`. Contains 118+ test cases covering all supported monetary expression formats. |

### Package Tests (`test/package/`)

Every other suite imports from `src/`, so it never sees what npm users install. `entryPoints.test.ts` checks the published package itself:

1. Runs `npm run build`, then `npm pack` to make the real tarball.
2. Installs the tarball with `npm install` into a temporary project.
3. Loads it with real `node` through `require("numis")` and `import ... from "numis"`, and checks `parseMoney("$100")` returns `amount: 100, currency: "USD"`.
4. Typechecks a `.cts` and an `.mts` consumer with `tsc` (`moduleResolution: NodeNext`, `skipLibCheck: false`). A `@ts-expect-error` line proves the types are real and not `any`.
5. Runs every prompt in `demo/src/examplePromptsData.js` through `parseMoney` and `parseAll` in the installed ESM, CJS and UMD builds (UMD loaded like a `<script>` tag), plus one invalid `defaultCurrency` call. Results, error class and the list of exported names must equal what `src/` gives. `src/` correctness is covered by the other suites; this only checks the shipped builds behave the same.

This suite runs on every `npm test`, so `npm test` always does a full build first.

`NUMIS_CONSUMER_NODE` picks the Node binary that loads the package (default: the Node running Jest). The build tooling needs Node 20+, so CI builds on Node 22 and loads the package on Node 18, 20, 22 and 24 (`package-on-node-versions` job in `.github/workflows/ci.yml`).

---

## Running Tests

```bash
# Run all tests
npm test

# Run a single test file
npx jest test/patterns/slangTerms.test.ts

# Run tests matching a pattern
npx jest --testNamePattern="slang"

# Run tests for example prompts
npx jest test/examplePrompts.test.ts

# Run tests in watch mode
npx jest --watch

# Run only the package tests, loading the package with another Node binary
NUMIS_CONSUMER_NODE="$(nvm which 18)" npx jest test/package

# ReDoS check: rebuilds docs/infra/redos-inventory.md from src/, then writes
# docs/infra/redos-scanner-report.md
npm run redos-scan
```

The scanner cannot run regexes built at runtime (`new RegExp(...)` from pieces). `test/redosPublicApi.test.ts` times those through `parseAll` and `parseMoney` with 5,000-character inputs; add a payload there when you add such a regex.

---

## Test Coverage

- **Unit tests** — Individual pattern parsers and utilities
- **Integration tests** — Full parsing pipeline via `parseMoney()`
- **Property-based tests** — Randomized testing for edge cases
- **Demo validation tests** — All demo application examples
- **Error handling tests** — Invalid inputs and edge cases

---

## Adding New Tests

When adding new features or patterns:

1. Add pattern-specific tests in `test/patterns/`
2. Add integration tests in `test/parseMoney.test.ts`
3. Add example prompts to `demo/src/examplePromptsData.js`
4. Add corresponding tests to `test/examplePrompts.test.ts`
5. Run the full test suite to ensure no regressions

---

## Test Conventions

- Use descriptive test names that document expected behavior
- Group related tests using `describe()` blocks
- Include edge cases and error conditions
- Add comments for non-obvious test scenarios
- Use `toBeCloseTo()` for floating-point comparisons when dealing with fractions
