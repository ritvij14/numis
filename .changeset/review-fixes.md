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
- `parseAll("50 EUR 20 USD")` returns 50 EUR and 20 USD (it returned only "EUR 20").
