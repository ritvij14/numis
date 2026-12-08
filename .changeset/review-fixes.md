---
"numis": minor
---

- `parseMoney("between 2 and 5 days, fee $40")` gives $40 again: `between X and Y` is a range only when it has a currency or magnitude. Long runs of spaces after "between" no longer slow parsing down.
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
