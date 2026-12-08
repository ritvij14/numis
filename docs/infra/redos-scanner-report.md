# ReDoS Scanner Report — numis

**Date:** 2026-12-08T13:34:35.776Z
**Scanner:** safe-regex (static) + dynamic timeout (3000ms)
**Inventory:** docs/infra/redos-inventory.md

## Summary

| Category | Count |
|----------|-------|
| PASS | 74 |
| NEEDS_REVIEW | 53 |
| FAIL | 0 |
| SKIPPED | 0 |
| **Total** | **127** |

---

## NEEDS_REVIEW — safe-regex Flagged (Dynamic Passed)

### src/parseAll.ts:110
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:168
```typescript
/([$€£¥₹₽₩₺₣₱₦₴₸₫₪])(?:\s*)(\d+(?:,\d{3})*(?:\.\d+)?|\d+)(?:\s*)(?:-|–|—|to|through)(?:\s*)(?:\1)?(?:\s*)(\d+(?:,\d{3})*(?:\.\d+)?|\d+)/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.08ms
- **Worst payload:** dollar-trail

### src/parseAll.ts:188
```typescript
/\b([A-Z]{3})(?:\s*)(\d+(?:,\d{3})*(?:\.\d+)?|\d+)(?:\s*)(?:-|–|—|to|through)(?:\s*)(\1)(?:\s*)(\d+(?:,\d{3})*(?:\.\d+)?|\d+)/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.30ms
- **Worst payload:** range-bomb

### src/parseAll.ts:208
```typescript
/\b(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s*)(?:-|–|—|to|through)(?:\s*)(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)\b/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.14ms
- **Worst payload:** range-bomb

### src/parseAll.ts:229
```typescript
/\b(\d+(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s+(?:dollars?|euros?|pounds?|dirhams?|rupees?| francs?|yen|yuan|usd|eur|gbp|chf|inr|cny|jpy|krw))?\b/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.17ms
- **Worst payload:** range-bomb

### src/parseAll.ts:249
```typescript
/\b(?:between|from|range\s+of)\s*([$€£¥₹]|\b[A-Z]{3}\b|\d+(?:\s*\w+)?)(?:\s*)(?:-|–|—|to|through|and)\s*(?:\1|\d+(?:\s*\w+)?|[\w\s]+?dollars?|[\w\s]+?euros?|[\w\s]+?pounds?)\b/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.09ms
- **Worst payload:** long-a

### src/parseAll.ts:271
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:282
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:300
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:314
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:327
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:338
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:349
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/parseAll.ts:457
```typescript
/(?:^|(?<=\s))(?:[-−–—]|minus\s+|negative\s+|\()\s*(?:[$€£¥₹₽₩₺₣₱₦₴₸₫₪]\s*(?:\d+(?:,\d{3})*(?:\.\d+)?|\d+)(?![.,']\d)|(?:\d+(?:,\d{3})*(?:\.\d+)?|\d+)\s*(?:dollars?|euros?|pounds?|cents?|bucks?|quid|dirhams?|rupees?|francs?|yen|yuan|usd|eur|gbp|chf|inr|cny|jpy|krw))\b/gi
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

### src/parseAll.ts:604
```typescript
/([$€£¥₹₽₩₺₣₱₦₴₸₫₪])\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*(?:\1)?\s*(\d+(?:,\d{3})*(?:\.\d+)?)/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.07ms
- **Worst payload:** dollar-trail

### src/parseAll.ts:632
```typescript
/\b([A-Z]{3})\s+(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*\1\s+(\d+(?:,\d{3})*(?:\.\d+)?)/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.04ms
- **Worst payload:** long-a

### src/parseAll.ts:661
```typescript
/\b(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s*)(?:-|–|—|to|through)(?:\s*)(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)\b/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.27ms
- **Worst payload:** mixed-format

### src/parseAll.ts:689
```typescript
/\b(\d+(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s+(?:dollars?|euros?|pounds?|dirhams?|rupees?| francs?|yen|yuan|usd|eur|gbp|chf|inr|cny|jpy|krw))?\b/gi
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.17ms
- **Worst payload:** range-bomb

### src/parseAll.ts:715
```typescript
/\b(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*(\d+(?:,\d{3})*(?:\.\d+)?)\b/g
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.15ms
- **Worst payload:** mixed-format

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
- **Dynamic worst time:** 0.02ms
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
- **Dynamic worst time:** 0.20ms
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
- **Dynamic worst time:** 0.04ms
- **Worst payload:** ambiguous-sep

### src/patterns/numericWordCombos.ts:80
```typescript
/^(\d+(?:,\d{3})*(?:\.\d+)?)(mill|mil|mln|mio|bil|bln|bn|[kmb])$/i
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.05ms
- **Worst payload:** long-a

### src/patterns/numericWordCombos.ts:115
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:90
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:97
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:98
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

### src/patterns/ranges.ts:105
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:125
```typescript
RegExp(<built at runtime>)
```
- **safe-regex:** SKIPPED_DYNAMIC
- **Note:** Built at runtime — timed through parseMoney/parseAll with 5,000-character inputs in test/redosPublicApi.test.ts.

### src/patterns/ranges.ts:329
```typescript
/\b(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)\b/i
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.09ms
- **Worst payload:** long-digits

### src/patterns/ranges.ts:333
```typescript
/\b(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)\b/i
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.09ms
- **Worst payload:** mixed-format

### src/patterns/ranges.ts:337
```typescript
/^(\d+(?:\.\d+)?)/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.01ms
- **Worst payload:** long-a

### src/patterns/ranges.ts:444
```typescript
/\b(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)\b/i
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.09ms
- **Worst payload:** mixed-format

### src/patterns/ranges.ts:448
```typescript
/\b(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)\b/i
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.09ms
- **Worst payload:** mixed-format

### src/patterns/ranges.ts:454
```typescript
/^(\d+(?:\.\d+)?)/
```
- **safe-regex:** UNSAFE
- **Dynamic worst time:** 0.00ms
- **Worst payload:** long-digits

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
- **Dynamic worst time:** 0.01ms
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
- **Dynamic worst time:** 0.00ms
- **Worst payload:** long-digits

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
- **Dynamic worst time:** 0.03ms
- **Worst payload:** long-a

## PASS — No ReDoS Risk Detected

| # | File | Line | Type | safe-regex | Dynamic worst | Payload |
|---|------|------|------|------------|---------------|---------|
| 1 | src/currencyMapBuilder.ts | 33 | literal | SAFE | 0.02ms | long-a |
| 1 | src/parseAll.ts | 105 | literal | SAFE | 0.15ms | repeated-word |
| 16 | src/parseAll.ts | 470 | literal | SAFE | 0.01ms | long-a |
| 17 | src/parseAll.ts | 471 | literal | SAFE | 0.01ms | long-a |
| 18 | src/parseAll.ts | 476 | literal | SAFE | 0.00ms | padded |
| 19 | src/parseAll.ts | 476 | literal | SAFE | 0.08ms | nested-periods |
| 20 | src/parseAll.ts | 478 | literal | SAFE | 0.01ms | long-a |
| 21 | src/parseAll.ts | 480 | literal | SAFE | 0.01ms | long-a |
| 22 | src/parseAll.ts | 482 | literal | SAFE | 0.01ms | long-a |
| 2 | src/patterns/abbreviations.ts | 94 | literal | SAFE | 0.00ms | padded |
| 3 | src/patterns/abbreviations.ts | 148 | literal | SAFE | 0.01ms | long-a |
| 2 | src/patterns/contextualPhrases.ts | 54 | literal | SAFE | 0.10ms | repeated-word |
| 4 | src/patterns/contextualPhrases.ts | 102 | literal | SAFE | 0.01ms | long-a |
| 5 | src/patterns/contextualPhrases.ts | 146 | literal | SAFE | 0.01ms | long-a |
| 1 | src/patterns/minorUnitsOnly.ts | 43 | literal | SAFE | 0.01ms | long-spaces |
| 3 | src/patterns/minorUnitsOnly.ts | 173 | literal | SAFE | 0.04ms | long-a |
| 5 | src/patterns/minorUnitsOnly.ts | 219 | literal | SAFE | 0.01ms | long-spaces |
| 1 | src/patterns/negativeNumbers.ts | 33 | literal | SAFE | 0.02ms | long-a |
| 2 | src/patterns/negativeNumbers.ts | 51 | literal | SAFE | 0.02ms | long-a |
| 3 | src/patterns/negativeNumbers.ts | 73 | literal | SAFE | 0.01ms | long-a |
| 4 | src/patterns/negativeNumbers.ts | 83 | literal | SAFE | 0.00ms | long-a |
| 2 | src/patterns/numbersWithSeparators.ts | 50 | literal | SAFE | 0.00ms | repeated-word |
| 1 | src/patterns/numericWordCombos.ts | 51 | literal | SAFE | 0.01ms | long-spaces |
| 3 | src/patterns/numericWordCombos.ts | 88 | literal | SAFE | 0.00ms | repeated-word |
| 1 | src/patterns/plainNumbers.ts | 35 | literal | SAFE | 0.00ms | long-digits |
| 2 | src/patterns/plainNumbers.ts | 65 | literal | SAFE | 0.02ms | long-a |
| 1 | src/patterns/ranges.ts | 50 | literal | SAFE | 0.01ms | long-a |
| 2 | src/patterns/ranges.ts | 64 | literal | SAFE | 0.02ms | long-a |
| 4 | src/patterns/ranges.ts | 94 | literal | SAFE | 0.01ms | long-a |
| 10 | src/patterns/ranges.ts | 144 | literal | SAFE | 0.01ms | long-a |
| 11 | src/patterns/ranges.ts | 164 | literal | SAFE | 0.01ms | long-a |
| 12 | src/patterns/ranges.ts | 167 | literal | SAFE | 0.01ms | long-a |
| 13 | src/patterns/ranges.ts | 186 | literal | SAFE | 0.01ms | long-a |
| 14 | src/patterns/ranges.ts | 301 | literal | SAFE | 0.12ms | long-a |
| 15 | src/patterns/ranges.ts | 313 | literal | SAFE | 0.07ms | hyphen-bomb |
| 22 | src/patterns/ranges.ts | 534 | literal | SAFE | 0.01ms | long-a |
| 23 | src/patterns/ranges.ts | 544 | literal | SAFE | 0.01ms | long-a |
| 24 | src/patterns/ranges.ts | 565 | literal | SAFE | 0.01ms | mixed-format |
| 25 | src/patterns/ranges.ts | 575 | literal | SAFE | 0.02ms | long-a |
| 26 | src/patterns/ranges.ts | 674 | literal | SAFE | 0.05ms | long-a |
| 27 | src/patterns/ranges.ts | 894 | literal | SAFE | 0.01ms | long-spaces |
| 28 | src/patterns/ranges.ts | 898 | literal | SAFE | 0.01ms | long-a |
| 1 | src/patterns/regionalFormats.ts | 65 | literal | SAFE | 0.01ms | long-a |
| 2 | src/patterns/regionalFormats.ts | 74 | literal | SAFE | 0.01ms | long-a |
| 4 | src/patterns/regionalFormats.ts | 123 | literal | SAFE | 0.01ms | long-a |
| 5 | src/patterns/regionalFormats.ts | 157 | literal | SAFE | 0.02ms | ambiguous-sep |
| 6 | src/patterns/regionalFormats.ts | 167 | literal | SAFE | 0.00ms | repeated-word |
| 7 | src/patterns/regionalFormats.ts | 176 | literal | SAFE | 0.00ms | repeated-word |
| 8 | src/patterns/regionalFormats.ts | 186 | literal | SAFE | 0.00ms | repeated-word |
| 9 | src/patterns/regionalFormats.ts | 198 | literal | SAFE | 0.02ms | mixed-format |
| 10 | src/patterns/regionalFormats.ts | 226 | literal | SAFE | 0.01ms | long-a |
| 12 | src/patterns/regionalFormats.ts | 262 | literal | SAFE | 0.01ms | long-a |
| 13 | src/patterns/regionalFormats.ts | 264 | literal | SAFE | 0.00ms | repeated-word |
| 15 | src/patterns/regionalFormats.ts | 270 | literal | SAFE | 0.00ms | repeated-word |
| 17 | src/patterns/regionalFormats.ts | 390 | literal | SAFE | 0.01ms | long-a |
| 18 | src/patterns/regionalFormats.ts | 396 | literal | SAFE | 0.01ms | long-a |
| 19 | src/patterns/regionalFormats.ts | 401 | literal | SAFE | 0.01ms | long-a |
| 1 | src/patterns/slangTerms.ts | 55 | literal | SAFE | 0.01ms | long-spaces |
| 1 | src/patterns/symbols.ts | 395 | literal | SAFE | 0.00ms | repeated-word |
| 3 | src/patterns/symbols.ts | 445 | literal | SAFE | 0.00ms | repeated-word |
| 2 | src/patterns/wordedNumbers.ts | 147 | literal | SAFE | 0.11ms | long-spaces |
| 3 | src/patterns/wordedNumbers.ts | 148 | literal | SAFE | 0.12ms | long-a |
| 4 | src/patterns/wordedNumbers.ts | 160 | literal | SAFE | 0.01ms | long-spaces |
| 5 | src/patterns/wordedNumbers.ts | 202 | literal | SAFE | 0.01ms | long-spaces |
| 7 | src/patterns/wordedNumbers.ts | 467 | literal | SAFE | 0.01ms | long-spaces |
| 8 | src/patterns/wordedNumbers.ts | 513 | literal | SAFE | 0.01ms | long-spaces |
| 1 | src/regexPipeline.ts | 206 | literal | SAFE | 0.00ms | long-spaces |
| 2 | src/regexPipeline.ts | 210 | literal | SAFE | 0.02ms | long-a |
| 4 | src/regexPipeline.ts | 236 | literal | SAFE | 0.00ms | repeated-word |
| 6 | src/regexPipeline.ts | 271 | literal | SAFE | 0.02ms | long-a |
| 7 | src/regexPipeline.ts | 319 | literal | SAFE | 0.03ms | long-a |
| 8 | src/regexPipeline.ts | 334 | literal | SAFE | 0.03ms | long-a |
| 9 | src/regexPipeline.ts | 376 | literal | SAFE | 0.02ms | long-a |
| 10 | src/regexPipeline.ts | 402 | literal | SAFE | 0.03ms | long-a |

---
*Generated by scripts/redos-scanner.cjs*