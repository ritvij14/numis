# numis

## 1.2.0

### Minor Changes

- eb406b4: Euro amounts with one dot and exactly three digits after it are now read as thousands, as the README already promised: `€1.500`, `1.500 €`, `EUR 1.500` and `1.500 euros` give 1,500 (they gave 1.5). Dollars and other currencies are unchanged (`$1.500` = 1.5, `1.500 KWD` = 1.5). `parseAll("between $1,000 and $2,000")` no longer cuts the second amount at the comma or dot.
- 88e9171: Recognize magnitude abbreviations `mil`, `mill`, `mln`, `mio` (million) and `bil`, `bln` (billion), e.g. `5mil`, `5 mil dollars`, `2 bln EUR`, `1-3 bil euros`. `mil` always means million.
- d1e2be1: `parseAll` now finds every format the README lists, with the same values as `parseMoney`: European formats (`€1.234,56`), trailing symbols (`100 €`), prefixed dollars (`R$150`, `C$100`), ISO codes after the number (`50 EUR`), magnitudes after symbols and codes (`$5m`, `$5 million`, `USD 5 million`, `2 billion USD`), comparisons (`< 30k`, `> 2 Million USD`), slang (`30 bucks`, `a tenner`), minor units (`75 cents`), compounds (`a dollar and 23 cents`), worded amounts (`half a million dollars`) and worded ranges (`ten to twenty bucks`). `parseAll` no longer throws on `bucks`, `quid` or `cents`. Because worded amounts and slang are now found, ordinary text can return results it did not before: `"one hour"` gives 1 (no currency) and `"The buck stops here"` gives 1 USD. `parseMoney` now reads `$5 million`, `$5 mil` and `5 mn EUR` correctly.
- 17f26e9: - `parseAll(text, { defaultCurrency })` now accepts the same option as `parseMoney`; results with no detected currency get it and are marked `currencyWasDefault: true`.
  - `parseMoney("between $100 and $200")` now returns a range (it returned only the first amount). Like every range result, `amount` is `undefined`; read `min` and `max`.
  - `"$5 million dollars"` gives 5,000,000 (it gave 1,000,000).
  - Fractions after a currency or slang word: `"a dollar and a half"` = 1.5, `"two dollars and a quarter"` = 2.25, `"five euros and three quarters"` = 5.75, `"a buck and a half"` = 1.5.
  - Mixed numbers: `"one and a half dollars"` = 1.5 (it gave 0.5), `"two and a half million"` = 2,500,000, `"two and a half bucks"` = 2.5, `"one and a half grand"` = 1500. `parseAll` returns them as one amount instead of splitting them.
- da6a119: - `parseMoney("between 2 and 5 days, fee $40")` gives $40 again: `between X and Y` is a range only when it has a currency or magnitude. Long runs of spaces after "between" no longer slow parsing down.
  - `parseAll` and `parseMoney`: `"between 1 and 2 million euros"` = 1,000,000–2,000,000 EUR, and `"between 5 and 10 dollars"` gets USD.
  - `€0.285` and `0.285 euros` stay 0.285 (the euro thousands rule read them as 285).
  - `parseAll("-50 €")` and `parseAll("minus 50€")` give -50 with the sign in `raw`.
  - `"$10000000000 million"` and `"9999999999 million dollars"` throw `ValueOverflowError` (they gave 1e16 and 1,000,000).
  - `parseAll(text, { defaultCurrency })` resolves `$` and cents the same way as `parseMoney` (`"$50"` with CAD is CAD). `MonetaryPattern.parser` receives the options as an optional second argument.
  - `parseAll("latency > 5 FPS")` returns nothing; comparisons need a magnitude or a real currency.
  - `parseAll("50 EUR 20 USD")` returns 50 EUR and 20 USD (it returned only "EUR 20"), and `"1 EUR 2 EUR 3 EUR"` returns all three. A code before a number still belongs to it: `"Invoice 2025 USD 1,200 VAT incl."` is USD 1,200.
  - `"between 100 and 200 AUD"` and `"between 100 and 200 PKR"` are ranges in that currency in both functions (any ISO 4217 code, symbol or currency word after the second amount now counts). `"between five and ten dollars"` is 5–10 USD. `"5 to 10 cents"` and `"between 5 and 10 cents"` give 0.05–0.10 USD (they gave 5–10). `matchRange` takes an optional `defaultCurrency` for minor units.
  - `"10000000000 mil to 20000000000 mil"` throws `ValueOverflowError` in `parseAll` too.
  - `parseAll("-€1.234,56")` and `"–€1.234,56"` give -1234.56 (they gave -1234).
  - **Behaviour change:** brackets are no longer a minus sign in `parseMoney` or `parseAll`. `"($50)"` gives 50 (it gave -50), so text like `"Monthly downloads (2 million)"` or `"Fee (€50 estimate)"` is not read as negative. Use `-`, `minus` or `negative` for negative amounts.
  - `parseAll("1 2 dollars")` reports `"2 dollars"` at index 2, not the whole text.
  - **Behaviour change:** a multiplier after a range applies to both numbers when the first stays smaller: `"5 to 10 grand"` = 5,000–10,000 USD (was 5–10,000), `"between 2 and 3 tenners"` = 20–30 GBP, `"1 - 2 grand"` = 1,000–2,000. `"$500 to 2 million"` = 500–2,000,000 (`parseAll` threw, `parseMoney` gave 2,000,000).
  - `"between five and two hundred dollars"` = 5–200 USD (was 2–5 or 700).
  - `parseMoney("between 1 and 2 TOP")` and `"5 - 10 Toronto dollars"` are ranges: "to" inside a word no longer splits a range.
  - `parseAll("€10,50 - €20,00")` and `"$1 - 3 million"` are ranges (10.50–20.00 EUR, 1M–3M USD).
  - A minus sign inside brackets counts: `"(-$50)"` = -50 (brackets alone do not).
  - `parseAll("$1m - $2m")` keeps USD; `parseAll("$1 - 2 grand")` = 1,000–2,000 like `parseMoney`; `"$1 to 2 trillion"` = 1T–2T.
  - `"between ten and twenty-five cents"` = 0.10–0.25 USD.

## 1.1.3

### Patch Changes

- c7a79d2: Fix loading numis in Node.js: `import` no longer fails with `ERR_MODULE_NOT_FOUND` and `require` no longer fails with `exports is not defined`. TypeScript projects using `moduleResolution: NodeNext` now get real types (#34).

## 1.1.2

### Patch Changes

- fix for magnitudes in ranges

## 1.1.1

### Patch Changes

- f7eda33: final upgrades, fixes for parseAll, tests for uncommon currencies

## 1.1.0

### Minor Changes

- 35eedda: security updates and cleanup
