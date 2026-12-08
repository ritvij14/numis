# ReDoS Scanner Report — numis

**Date:** 2026-12-08T15:11:27.853Z
**Scanner:** safe-regex (static) + dynamic timeout (3000ms)
**Inventory:** docs/infra/redos-inventory.md

## Summary

| Category | Count |
|----------|-------|
| PASS | 68 |
| NEEDS_REVIEW | 52 |
| FAIL | 0 |
| SKIPPED | 0 |
| **Total** | **120** |

---

## NEEDS_REVIEW — safe-regex Flagged (Dynamic Passed)

### src/parseAll.ts:111
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:171
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:191
```typescript
/\b([A-Z]{3})(?:\s*)(\d+(?:,\d{3})*(?:\.\d+)?|\d+)(?:\s*)(?:-|–|—|to|through)(?:\s*)(\1)(?:\s*)(\d+(?:,\d{3})*(?:\.\d+)?|\d+)/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.18ms
- **Worst payload:** range-bomb

### src/parseAll.ts:211
```typescript
/\b(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s*)(?:-|–|—|to|through)(?:\s*)(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)\b/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.17ms
- **Worst payload:** nested-periods

### src/parseAll.ts:232
```typescript
/\b(\d+(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s+(?:dollars?|euros?|pounds?|dirhams?|rupees?| francs?|yen|yuan|usd|eur|gbp|chf|inr|cny|jpy|krw))?\b/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.53ms
- **Worst payload:** long-a

### src/parseAll.ts:252
```typescript
/\b(?:between|from|range\s+of)\s*([$€£¥₹]|\b[A-Z]{3}\b|\d+(?:\s*\w+)?)(?:\s*)(?:-|–|—|to|through|and)\s*(?:\1|\d+(?:\s*\w+)?|[\w\s]+?dollars?|[\w\s]+?euros?|[\w\s]+?pounds?)\b/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.08ms
- **Worst payload:** long-a

### src/parseAll.ts:274
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:285
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:303
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:317
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:330
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:341
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:352
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:460
```typescript
/(?:^|(?<=[\s(]))(?:[-−–—]|minus\s+|negative\s+)\s*(?:[$€£¥₹₽₩₺₣₱₦₴₸₫₪]\s*(?:\d+(?:,\d{3})*(?:\.\d+)?|\d+)(?![.,']\d)|(?:\d+(?:,\d{3})*(?:\.\d+)?|\d+)\s*(?:dollars?|euros?|pounds?|cents?|bucks?|quid|dirhams?|rupees?|francs?|yen|yuan|usd|eur|gbp|chf|inr|cny|jpy|krw))\b/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.13ms
- **Worst payload:** long-a

### src/parseAll.ts:505
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:596
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:624
```typescript
/\b([A-Z]{3})\s+(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*\1\s+(\d+(?:,\d{3})*(?:\.\d+)?)/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.09ms
- **Worst payload:** long-spaces

### src/parseAll.ts:653
```typescript
/\b(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s*)(?:-|–|—|to|through)(?:\s*)(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)\b/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.15ms
- **Worst payload:** range-bomb

### src/parseAll.ts:681
```typescript
/\b(\d+(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s+(?:dollars?|euros?|pounds?|dirhams?|rupees?| francs?|yen|yuan|usd|eur|gbp|chf|inr|cny|jpy|krw))?\b/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.17ms
- **Worst payload:** range-bomb

### src/parseAll.ts:707
```typescript
/\b(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*(\d+(?:,\d{3})*(?:\.\d+)?)\b/g
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.12ms
- **Worst payload:** long-digits

### src/patterns/abbreviations.ts:45
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/contextualPhrases.ts:39
```typescript
/^(?:[a-z]{0,2}\$|[^\w\s(\-])?(\d+(?:\.\d+)?)$/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.02ms
- **Worst payload:** long-a

### src/patterns/contextualPhrases.ts:70
```typescript
/^\d+(?:\.\d+)?$/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.01ms
- **Worst payload:** long-a

### src/patterns/minorUnitsOnly.ts:62
```typescript
/^\d+(?:\.\d+)?$/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.00ms
- **Worst payload:** long-digits

### src/patterns/minorUnitsOnly.ts:205
```typescript
/\b(?:a|an|the|\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion)\s+(?:dollar|dollars|euro|euros|pound|pounds|yen|yuan|peso|pesos|rupee|rupees|franc|francs|krona|kronor|shekel|shekels|dinar|dinars|dirham|dirhams|[A-Z]{3})\s+(?:and\s+)?(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\s+(?:cent|cents|penny|pennies|pence)\b/i
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.19ms
- **Worst payload:** long-a

### src/patterns/numbersWithSeparators.ts:26
```typescript
/^(\d{1,3}(,\d{3})*(\.\d+)?|\d+\.\d+|\d+)$/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.02ms
- **Worst payload:** long-a

### src/patterns/numbersWithSeparators.ts:80
```typescript
/\b(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+)\b/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.03ms
- **Worst payload:** long-a

### src/patterns/numericWordCombos.ts:80
```typescript
/^(\d+(?:,\d{3})*(?:\.\d+)?)(mill|mil|mln|mio|bil|bln|bn|[kmb])$/i
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.04ms
- **Worst payload:** long-a

### src/patterns/numericWordCombos.ts:115
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:94
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:95
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:99
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:102
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:103
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:104
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:110
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:139
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:271
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:273
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:286
```typescript
/^\d+(?:\.\d+)?/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.01ms
- **Worst payload:** long-a

### src/patterns/regionalFormats.ts:97
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/regionalFormats.ts:245
```typescript
/^\d{1,2},\d{2}(?:,\d{2})*,\d{3}(?:\.\d+)?$/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.03ms
- **Worst payload:** long-a

### src/patterns/regionalFormats.ts:265
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/regionalFormats.ts:271
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/slangTerms.ts:74
```typescript
/^\d+(?:\.\d+)?$/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.00ms
- **Worst payload:** long-digits

### src/patterns/slangTerms.ts:226
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/symbols.ts:406
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/wordedNumbers.ts:98
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/wordedNumbers.ts:204
```typescript
/^\d+(?:\.\d+)?$/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.01ms
- **Worst payload:** dollar-trail

### src/regexPipeline.ts:216
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/regexPipeline.ts:259
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/regexPipeline.ts:449
```typescript
/(?:\b|^)(\d+(?:\.\d+)?)(?:\b|$)/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.02ms
- **Worst payload:** long-a

## PASS — No ReDoS Risk Detected

| # | File | Line | Type | safe-regex | Dynamic worst | Payload |
|---|------|------|------|------------|---------------|---------|
| 1 | src/currencyMapBuilder.ts | 33 | literal | SAFE | 0.02ms | long-a |
| 1 | src/parseAll.ts | 106 | literal | SAFE | 0.15ms | repeated-word |
| 16 | src/parseAll.ts | 472 | literal | SAFE | 0.01ms | long-a |
| 17 | src/parseAll.ts | 473 | literal | SAFE | 0.01ms | long-a |
| 18 | src/parseAll.ts | 478 | literal | SAFE | 0.01ms | long-a |
| 19 | src/parseAll.ts | 480 | literal | SAFE | 0.02ms | long-a |
| 20 | src/parseAll.ts | 482 | literal | SAFE | 0.01ms | long-a |
| 2 | src/patterns/abbreviations.ts | 94 | literal | SAFE | 0.00ms | repeated-word |
| 3 | src/patterns/abbreviations.ts | 148 | literal | SAFE | 0.01ms | long-a |
| 2 | src/patterns/contextualPhrases.ts | 54 | literal | SAFE | 0.01ms | long-a |
| 4 | src/patterns/contextualPhrases.ts | 102 | literal | SAFE | 0.01ms | long-a |
| 5 | src/patterns/contextualPhrases.ts | 146 | literal | SAFE | 0.01ms | long-a |
| 1 | src/patterns/minorUnitsOnly.ts | 43 | literal | SAFE | 0.01ms | long-spaces |
| 3 | src/patterns/minorUnitsOnly.ts | 173 | literal | SAFE | 0.02ms | long-a |
| 5 | src/patterns/minorUnitsOnly.ts | 219 | literal | SAFE | 0.08ms | dollar-trail |
| 1 | src/patterns/negativeNumbers.ts | 24 | literal | SAFE | 0.02ms | long-a |
| 2 | src/patterns/numbersWithSeparators.ts | 50 | literal | SAFE | 0.00ms | repeated-word |
| 1 | src/patterns/numericWordCombos.ts | 51 | literal | SAFE | 0.01ms | long-spaces |
| 3 | src/patterns/numericWordCombos.ts | 88 | literal | SAFE | 0.00ms | repeated-word |
| 1 | src/patterns/plainNumbers.ts | 35 | literal | SAFE | 0.00ms | long-digits |
| 2 | src/patterns/plainNumbers.ts | 65 | literal | SAFE | 0.01ms | long-a |
| 1 | src/patterns/ranges.ts | 53 | literal | SAFE | 0.08ms | long-digits |
| 2 | src/patterns/ranges.ts | 67 | literal | SAFE | 0.01ms | long-a |
| 11 | src/patterns/ranges.ts | 158 | literal | SAFE | 0.01ms | long-a |
| 12 | src/patterns/ranges.ts | 178 | literal | SAFE | 0.01ms | long-a |
| 13 | src/patterns/ranges.ts | 181 | literal | SAFE | 0.01ms | long-a |
| 14 | src/patterns/ranges.ts | 200 | literal | SAFE | 0.01ms | long-a |
| 18 | src/patterns/ranges.ts | 336 | literal | SAFE | 0.09ms | long-a |
| 19 | src/patterns/ranges.ts | 348 | literal | SAFE | 0.07ms | hyphen-bomb |
| 20 | src/patterns/ranges.ts | 526 | literal | SAFE | 0.01ms | long-a |
| 21 | src/patterns/ranges.ts | 536 | literal | SAFE | 0.01ms | long-a |
| 22 | src/patterns/ranges.ts | 557 | literal | SAFE | 0.01ms | long-a |
| 23 | src/patterns/ranges.ts | 567 | literal | SAFE | 0.02ms | padded |
| 24 | src/patterns/ranges.ts | 666 | literal | SAFE | 0.04ms | long-a |
| 25 | src/patterns/ranges.ts | 891 | literal | SAFE | 0.01ms | long-spaces |
| 26 | src/patterns/ranges.ts | 895 | literal | SAFE | 0.01ms | long-a |
| 1 | src/patterns/regionalFormats.ts | 65 | literal | SAFE | 0.01ms | long-a |
| 2 | src/patterns/regionalFormats.ts | 74 | literal | SAFE | 0.01ms | long-a |
| 4 | src/patterns/regionalFormats.ts | 123 | literal | SAFE | 0.01ms | long-a |
| 5 | src/patterns/regionalFormats.ts | 157 | literal | SAFE | 0.02ms | ambiguous-sep |
| 6 | src/patterns/regionalFormats.ts | 167 | literal | SAFE | 0.01ms | ambiguous-sep |
| 7 | src/patterns/regionalFormats.ts | 176 | literal | SAFE | 0.00ms | repeated-word |
| 8 | src/patterns/regionalFormats.ts | 186 | literal | SAFE | 0.00ms | repeated-word |
| 9 | src/patterns/regionalFormats.ts | 198 | literal | SAFE | 0.10ms | repeated-word |
| 10 | src/patterns/regionalFormats.ts | 226 | literal | SAFE | 0.07ms | long-a |
| 12 | src/patterns/regionalFormats.ts | 262 | literal | SAFE | 0.02ms | long-a |
| 13 | src/patterns/regionalFormats.ts | 264 | literal | SAFE | 0.00ms | repeated-word |
| 15 | src/patterns/regionalFormats.ts | 270 | literal | SAFE | 0.00ms | repeated-word |
| 17 | src/patterns/regionalFormats.ts | 390 | literal | SAFE | 0.01ms | long-a |
| 18 | src/patterns/regionalFormats.ts | 396 | literal | SAFE | 0.03ms | long-a |
| 19 | src/patterns/regionalFormats.ts | 401 | literal | SAFE | 0.02ms | long-a |
| 1 | src/patterns/slangTerms.ts | 55 | literal | SAFE | 0.01ms | long-spaces |
| 1 | src/patterns/symbols.ts | 395 | literal | SAFE | 0.00ms | repeated-word |
| 3 | src/patterns/symbols.ts | 445 | literal | SAFE | 0.00ms | padded |
| 2 | src/patterns/wordedNumbers.ts | 147 | literal | SAFE | 0.01ms | long-spaces |
| 3 | src/patterns/wordedNumbers.ts | 148 | literal | SAFE | 0.02ms | long-a |
| 4 | src/patterns/wordedNumbers.ts | 160 | literal | SAFE | 0.01ms | long-spaces |
| 5 | src/patterns/wordedNumbers.ts | 202 | literal | SAFE | 0.01ms | long-spaces |
| 7 | src/patterns/wordedNumbers.ts | 467 | literal | SAFE | 0.01ms | long-spaces |
| 8 | src/patterns/wordedNumbers.ts | 513 | literal | SAFE | 0.01ms | padded |
| 1 | src/regexPipeline.ts | 206 | literal | SAFE | 0.00ms | repeated-word |
| 2 | src/regexPipeline.ts | 210 | literal | SAFE | 0.01ms | long-a |
| 4 | src/regexPipeline.ts | 236 | literal | SAFE | 0.00ms | repeated-word |
| 6 | src/regexPipeline.ts | 271 | literal | SAFE | 0.01ms | long-a |
| 7 | src/regexPipeline.ts | 319 | literal | SAFE | 0.11ms | repeated-word |
| 8 | src/regexPipeline.ts | 334 | literal | SAFE | 0.01ms | long-a |
| 9 | src/regexPipeline.ts | 376 | literal | SAFE | 0.01ms | long-a |
| 10 | src/regexPipeline.ts | 402 | literal | SAFE | 0.03ms | long-a |

---
*Generated by scripts/redos-scanner.cjs*