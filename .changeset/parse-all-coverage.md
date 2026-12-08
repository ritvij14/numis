---
"numis": minor
---

`parseAll` now finds every format the README lists, with the same values as `parseMoney`: European formats (`€1.234,56`), trailing symbols (`100 €`), prefixed dollars (`R$150`, `C$100`), ISO codes after the number (`50 EUR`), magnitudes after symbols and codes (`$5m`, `$5 million`, `USD 5 million`, `2 billion USD`), comparisons (`< 30k`, `> 2 Million USD`), slang (`30 bucks`, `a tenner`), minor units (`75 cents`), compounds (`a dollar and 23 cents`), worded amounts (`half a million dollars`) and worded ranges (`ten to twenty bucks`). `parseAll` no longer throws on `bucks`, `quid` or `cents`. Because worded amounts and slang are now found, ordinary text can return results it did not before: `"one hour"` gives 1 (no currency) and `"The buck stops here"` gives 1 USD. `parseMoney` now reads `$5 million`, `$5 mil` and `5 mn EUR` correctly.
