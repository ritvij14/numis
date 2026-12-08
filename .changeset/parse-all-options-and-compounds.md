---
"numis": minor
---

- `parseAll(text, { defaultCurrency })` now accepts the same option as `parseMoney`; results with no detected currency get it and are marked `currencyWasDefault: true`.
- `parseMoney("between $100 and $200")` now returns a range (it returned only the first amount). Like every range result, `amount` is `undefined`; read `min` and `max`.
- `"$5 million dollars"` gives 5,000,000 (it gave 1,000,000).
- Fractions after a currency or slang word: `"a dollar and a half"` = 1.5, `"two dollars and a quarter"` = 2.25, `"five euros and three quarters"` = 5.75, `"a buck and a half"` = 1.5.
- Mixed numbers: `"one and a half dollars"` = 1.5 (it gave 0.5), `"two and a half million"` = 2,500,000, `"two and a half bucks"` = 2.5, `"one and a half grand"` = 1500. `parseAll` returns them as one amount instead of splitting them.
