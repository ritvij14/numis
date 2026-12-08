/**
 * ParseAll Module
 * ===============
 * Provides functionality to find all monetary expressions in text,
 * including range expressions, as single parsed results.
 */

import { MoneyParseError } from "./errors.js";
import { assertValidDefaultCurrency, parseMoney } from "./parseMoney.js";
import { MINOR_UNIT_WORDS } from "./patterns/minorUnitsOnly.js";
import { parseRange, parseSingleValue } from "./patterns/ranges.js";
import { SLANG_WORDS } from "./patterns/slangTerms.js";
import { NUMBER_WORDS } from "./patterns/wordedNumbers.js";
import type { ParseOptions } from "./types.js";

export { RangeParseResult } from "./types.js";

/**
 * A parsed monetary expression that can be either a single value or a range.
 */
export interface MonetaryExpression {
  /** The type of expression */
  type: "single" | "range";
  /** The original raw text that was matched */
  raw: string;
  /** The start index in the original input string */
  startIndex: number;
  /** The end index in the original input string */
  endIndex: number;
  /** For single values: the numeric amount */
  amount?: number;
  /** For range values: the minimum value */
  min?: number;
  /** For range values: the maximum value */
  max?: number;
  /** The ISO currency code (e.g., 'USD', 'EUR') */
  currency?: string;
  /** Flag indicating if this is a range expression */
  isRange?: boolean;
  /** True if `currency` came from the defaultCurrency option, not the text */
  currencyWasDefault?: boolean;
}

/**
 * Pattern types for MONETARY_PATTERNS array
 */
export type PatternType =
  | "symbolRange"
  | "isoCodeRange"
  | "magnitudeRange"
  | "magnitudeRangeRightOnly"
  | "contextualRange"
  | "comparison"
  | "wordRange"
  | "symbol"
  | "isoCode"
  | "word"
  | "magnitude"
  | "contextual";

/**
 * A regex pattern entry for matching monetary expressions.
 */
export interface MonetaryPattern {
  /** Unique identifier for the pattern */
  type: PatternType;
  /** The regex to match */
  regex: RegExp;
  /** Whether this is a range pattern (must come before single-value patterns) */
  isRange: boolean;
  /** Function to parse the matched text */
  parser: (match: string) => {
    amount?: number;
    min?: number;
    max?: number;
    currency?: string;
    isRange?: boolean;
  } | null;
}

// ---------------------------------------------------------------------------
// Building blocks for the span patterns below. A span pattern only decides
// WHERE an amount is; parseMoney decides its value, so both functions agree.
// ---------------------------------------------------------------------------

/**
 * Case-insensitive alternation that works without the `i` flag, so patterns
 * using it can still require uppercase ISO codes ("50 EUR" but not "5 for").
 */
function anyCase(words: string[]): string {
  return words
    .map((w) => w.replace(/[a-z]/g, (c) => `[${c}${c.toUpperCase()}]`))
    .join("|");
}

// Bounded so long digit/comma runs stay linear; real amounts are far shorter.
const NUM = String.raw`(?:\d[\d,.']{0,40}\d|\d)`;
const SYMBOL = String.raw`(?:[A-Z]{1,2}\$|[$€£¥₹₽₩₺₣₱₦₴₸₫₪])`;
const ISO = String.raw`[A-Z]{3}\b`;
const MAG_LETTERS = ["k", "m", "b"];
const MAG_WORDS = ["thousand", "million", "billion", "trillion", "mn", "bn", "mill", "mil", "mln", "mio", "bil", "bln"];
const CURRENCY_WORDS = ["dollars?", "euros?", "pounds?", "pesos?", "rupees?", "francs?", "dirhams?", "yen", "yuan"];
const UNIT_WORDS = [...CURRENCY_WORDS, ...SLANG_WORDS, ...MINOR_UNIT_WORDS];
// "grand" alone is too often an adjective ("grand total"), so it needs a quantity.
const BARE_SLANG_WORDS = SLANG_WORDS.filter((w) => !w.startsWith("grand"));
const CENTS_WORDS = ["ten", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const RANGE_SEPARATOR = String.raw`(?:-|–|—|to|through)`;

// Case-sensitive pieces (no `i` flag): optional magnitude and a trailing unit.
const MAG_CS = String.raw`(?:\s*(?:${anyCase(MAG_WORDS)})\b|(?:${anyCase(MAG_LETTERS)})\b)`;
const MAG_OPT_CS = `${MAG_CS}?`;
// A trailing symbol only counts when it does not start the next amount ("5m $10").
const TRAILING_UNIT_CS = String.raw`(?:${SYMBOL}(?!\s*\d)|${ISO}|(?:${anyCase(UNIT_WORDS)})\b)`;

// Word-amount pieces (used with the `i` flag).
// `(?!-)` skips compound adjectives like "ten-year" and "half-time".
const WORD = String.raw`(?:${NUMBER_WORDS.join("|")})(?:-(?:${NUMBER_WORDS.join("|")}))?\b(?!-)`;
const TOKEN = String.raw`(?:${NUM}(?:${[...MAG_WORDS, ...MAG_LETTERS].join("|")})?\b|${WORD}|(?:${MAG_WORDS.join("|")})\b)`;
// After "and": a number word ("hundred and fifty") or a mixed-number fraction ("one and a half")
const JOINED = String.raw`(?:\s+(?:of\s+)?(?:an?\s+)?${TOKEN}|\s+and\s+(?:${WORD}|(?:a|one)\s+(?:half|quarter)\b|three\s+quarters\b)){0,8}`;
const QUANTITY = String.raw`(?:an?\s+)?${TOKEN}${JOINED}`;
const WORD_QUANTITY = String.raw`(?:an?\s+)?${WORD}${JOINED}`;
const UNIT = String.raw`(?:${UNIT_WORDS.join("|")})\b`;
const TRAILING_FRACTION = String.raw`\s+and\s+(?:(?:a|one)\s+(?:half|quarter)|three\s+quarters)\b`;
const AMOUNT_WITH_UNIT = String.raw`(?:${QUANTITY}\s+(?:an?\s+)?|an?\s+)${UNIT}(?:\s+(?:and\s+)?${QUANTITY}\s+(?:${MINOR_UNIT_WORDS.join("|")})\b|\s+(?:${CENTS_WORDS.join("|")})\b(?!\s+(?:${UNIT}|${WORD}))|${TRAILING_FRACTION})?`;

/**
 * Parses a matched span with parseMoney. Returns null when parseMoney finds
 * no value, or when `requireCurrency` is set and it finds no currency.
 */
function parseSpan(
  text: string,
  requireCurrency = false
): ReturnType<MonetaryPattern["parser"]> {
  const result = parseMoney(text);
  const currency = result.currency || undefined;
  if (requireCurrency && !currency) return null;
  if (result.isRange) {
    if (result.min == null && result.max == null) return null;
    return {
      min: result.min ?? undefined,
      max: result.max ?? undefined,
      currency,
      isRange: true,
    };
  }
  if (result.amount === undefined) return null;
  return { amount: result.amount, currency };
}

/**
 * MONETARY_PATTERNS array containing regex patterns for different monetary types.
 * Range patterns are placed BEFORE single-value patterns to ensure ranges
 * are detected as single expressions.
 */
export const MONETARY_PATTERNS: MonetaryPattern[] = [
  // ============================================
  // RANGE PATTERNS (placed before single-value)
  // ============================================

  // 1. Symbol ranges: "$500 - $1000", "$5–$10", "€100 to €200"
  {
    type: "symbolRange",
    regex:
      /([$€£¥₹₽₩₺₣₱₦₴₸₫₪])(?:\s*)(\d+(?:,\d{3})*(?:\.\d+)?|\d+)(?:\s*)(?:-|–|—|to|through)(?:\s*)(?:\1)?(?:\s*)(\d+(?:,\d{3})*(?:\.\d+)?|\d+)/gi,
    isRange: true,
    parser: (match: string) => {
      const result = parseRange(match);
      if (result && result.min !== null && result.max !== null) {
        return {
          min: result.min,
          max: result.max,
          currency: result.currency ?? undefined,
          isRange: true,
        };
      }
      return null;
    },
  },

  // 2. ISO code ranges: "USD 500 - USD 1000", "EUR 100 to EUR 200"
  {
    type: "isoCodeRange",
    regex:
      /\b([A-Z]{3})(?:\s*)(\d+(?:,\d{3})*(?:\.\d+)?|\d+)(?:\s*)(?:-|–|—|to|through)(?:\s*)(\1)(?:\s*)(\d+(?:,\d{3})*(?:\.\d+)?|\d+)/gi,
    isRange: true,
    parser: (match: string) => {
      const result = parseRange(match);
      if (result && result.min !== null && result.max !== null) {
        return {
          min: result.min,
          max: result.max,
          currency: result.currency ?? undefined,
          isRange: true,
        };
      }
      return null;
    },
  },

  // 3. Magnitude suffix ranges: "10k - 1M", "5 million to 10 million"
  {
    type: "magnitudeRange",
    regex:
      /\b(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s*)(?:-|–|—|to|through)(?:\s*)(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)\b/gi,
    isRange: true,
    parser: (match: string) => {
      const result = parseRange(match);
      if (result && result.min !== null && result.max !== null) {
        return {
          min: result.min,
          max: result.max,
          currency: result.currency ?? undefined,
          isRange: true,
        };
      }
      return null;
    },
  },

  // 3b. Magnitude on right side only: "1-3 Million dirhams", "5 to 10 million euros"
  // This handles cases where only the right side has the magnitude suffix
  {
    type: "magnitudeRangeRightOnly",
    regex:
      /\b(\d+(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s+(?:dollars?|euros?|pounds?|dirhams?|rupees?| francs?|yen|yuan|usd|eur|gbp|chf|inr|cny|jpy|krw))?\b/gi,
    isRange: true,
    parser: (match: string) => {
      const result = parseRange(match);
      if (result && result.min !== null && result.max !== null) {
        return {
          min: result.min,
          max: result.max,
          currency: result.currency ?? undefined,
          isRange: true,
        };
      }
      return null;
    },
  },

  // 4. Contextual phrase ranges: "between $100 and $200", "from $50 to $100"
  {
    type: "contextualRange",
    regex:
      /\b(?:between|from|range\s+of)\s*([$€£¥₹]|\b[A-Z]{3}\b|\d+(?:\s*\w+)?)(?:\s*)(?:-|–|—|to|through|and)\s*(?:\1|\d+(?:\s*\w+)?|[\w\s]+?dollars?|[\w\s]+?euros?|[\w\s]+?pounds?)\b/gi,
    isRange: true,
    parser: (match: string) => {
      const result = parseRange(match);
      if (result && result.min !== null && result.max !== null) {
        return {
          min: result.min,
          max: result.max,
          currency: result.currency ?? undefined,
          isRange: true,
        };
      }
      return null;
    },
  },

  // 4. Comparison operators: "< 30k", "> 2 million", "< 1,000 USD"
  // These are treated as bounded ranges where one side is null.
  // A magnitude or currency is required, so "x > 5" and "<b>5" are not money.
  {
    type: "comparison",
    regex: new RegExp(
      String.raw`[<>]\s*${NUM}(?:${MAG_CS}(?:\s*${TRAILING_UNIT_CS})?|\s*${TRAILING_UNIT_CS})`,
      "g"
    ),
    isRange: true,
    parser: (match: string) => parseSpan(match),
  },

  // 4b. Ranges with a unit or written in words: "10 to 20 dollars", "ten to twenty bucks"
  {
    type: "wordRange",
    regex: new RegExp(
      String.raw`\b(?:${QUANTITY}\s*${RANGE_SEPARATOR}\s*${QUANTITY}\s+${UNIT}|${WORD_QUANTITY}\s*${RANGE_SEPARATOR}\s*${WORD_QUANTITY})`,
      "gi"
    ),
    isRange: true,
    parser: (match: string) => {
      const result = parseSpan(match);
      return result?.isRange ? result : null;
    },
  },

  // ============================================
  // SINGLE VALUE PATTERNS
  // ============================================

  // 5. Currency symbols: "$100", "€1.234,56", "R$150", "$5m", "$5 million dollars"
  {
    type: "symbol",
    regex: new RegExp(
      String.raw`${SYMBOL}\s*${NUM}${MAG_OPT_CS}(?:\s+(?:${anyCase(CURRENCY_WORDS)})\b)?`,
      "g"
    ),
    isRange: false,
    parser: (match: string) => parseSpan(match),
  },

  // 6. ISO currency codes: "USD 100", "EUR 50", "USD 5 million"
  {
    type: "isoCode",
    regex: new RegExp(String.raw`\b${ISO}\s+${NUM}${MAG_OPT_CS}`, "g"),
    isRange: false,
    parser: (match: string) => parseSpan(match, true),
  },

  // 7. Amounts with a currency word, slang or written in words:
  //    "a dollar and 23 cents", "30 bucks", "a tenner", "half a million"
  //    Never starts right after a number, so "5 hundred" is not read as 100.
  {
    type: "word",
    regex: new RegExp(
      String.raw`\b(?<!\d\s*)(?:${AMOUNT_WITH_UNIT}|(?:${BARE_SLANG_WORDS.join("|")})\b|${WORD_QUANTITY})`,
      "gi"
    ),
    isRange: false,
    parser: (match: string) => parseSpan(match),
  },

  // 8. Magnitude suffixes: "10k", "5M", "2bn", "2.5 billion", "500k EUR"
  {
    type: "magnitude",
    regex: new RegExp(
      String.raw`\b${NUM}(?:\s*(?:${anyCase(MAG_WORDS)})|(?:${anyCase(MAG_LETTERS)}))\b(?:\s*${TRAILING_UNIT_CS})?`,
      "g"
    ),
    isRange: false,
    parser: (match: string) => parseSpan(match),
  },

  // 9. Number followed by a currency: "50 EUR", "100 €", "1'234.56 CHF"
  {
    type: "contextual",
    regex: new RegExp(String.raw`\b${NUM}\s*${TRAILING_UNIT_CS}`, "g"),
    isRange: false,
    parser: (match: string) => parseSpan(match, true),
  },
];

// These range types are found by findRangeMatches() and the contextual range
// pass in parseAll(); the main loop only runs the other patterns.
const RANGE_TYPES_FOUND_SEPARATELY = new Set<PatternType>([
  "symbolRange",
  "isoCodeRange",
  "magnitudeRange",
  "magnitudeRangeRightOnly",
  "contextualRange",
]);

/**
 * Parses all monetary expressions in the given text.
 *
 * @param input - The text to search for monetary expressions
 * @param options.defaultCurrency - ISO-4217 code for results with no detected currency
 * @returns An array of MonetaryExpression objects found in the text
 * @throws {MoneyParseError} If defaultCurrency is provided but is not a valid ISO-4217 code
 *
 * @example
 * ```ts
 * const results = parseAll("Price is $100-$200 or $500");
 * // Returns range and single value expressions
 * ```
 */
export function parseAll(input: string, options?: ParseOptions): MonetaryExpression[] {
  assertValidDefaultCurrency(input, options);

  // Defense-in-depth: reject pathologically long inputs before any regex runs
  const MAX_INPUT_LENGTH = 5000;
  if (input.length > MAX_INPUT_LENGTH) {
    throw new MoneyParseError(
      `Input length (${input.length}) exceeds maximum allowed (${MAX_INPUT_LENGTH}).`
    );
  }

  const results: MonetaryExpression[] = [];
  const processedRanges: { start: number; end: number }[] = [];

  // First, handle contextual phrase ranges: "between X and Y", "from X to Y"
  // Use a generous capture and let parseMoney extract the actual value+currency
  const contextualRangeRegex =
    /\b(?:between|from|range\s+of)\s+(.{1,40}?)\s+(?:and|to|through)\s+(.{1,40}?)(?=\s|$|,(?!\d)|\.(?!\d)|;)/gi;
  const trailingMagnitudeRegex = new RegExp(String.raw`^\s*(?:${MAG_WORDS.join("|")})\b`, "i");
  let match: RegExpExecArray | null;

  while ((match = contextualRangeRegex.exec(input)) !== null) {
    let rangeText = match[0];
    const startIndex = match.index;
    let endIndex = startIndex + rangeText.length;

    // The lazy right side stops at the first space, so pull in "million" in "$2 million"
    const magnitudeMatch = input.slice(endIndex).match(trailingMagnitudeRegex);
    if (magnitudeMatch) {
      rangeText += magnitudeMatch[0];
      endIndex += magnitudeMatch[0].length;
    }

    const leftResult = parseSpan(match[1].trim());
    const rightResult = parseSpan(
      match[2].trim() + (magnitudeMatch ? magnitudeMatch[0] : "")
    );
    const leftParsed =
      leftResult?.amount !== undefined
        ? { value: leftResult.amount, currency: leftResult.currency }
        : null;
    const rightParsed =
      rightResult?.amount !== undefined
        ? { value: rightResult.amount, currency: rightResult.currency }
        : null;

    if (leftParsed && rightParsed) {
      // Extend the match to include trailing currency words (e.g., "200 dollars")
      const suffixMatch = input
        .slice(endIndex)
        .match(
          /^(\s+(?:dollars?|euros?|pounds?|cents?|bucks?|quid|dirhams?|rupees?|francs?|yen|yuan|usd|eur|gbp|chf|inr|cny|jpy|krw))/i
        );
      if (suffixMatch) {
        rangeText += suffixMatch[1];
        endIndex += suffixMatch[1].length;
      }

      results.push({
        type: "range",
        raw: rangeText,
        startIndex,
        endIndex,
        min: Math.min(leftParsed.value, rightParsed.value),
        max: Math.max(leftParsed.value, rightParsed.value),
        currency: leftParsed.currency ?? rightParsed.currency ?? undefined,
        isRange: true,
      });
      processedRanges.push({ start: startIndex, end: endIndex });
    }
  }

  // Then, find all range expressions using parseRange
  const rangeMatches = findRangeMatches(input);
  for (const rangeMatch of rangeMatches) {
    // Skip if this position overlaps with a range we already found
    if (isOverlapping(rangeMatch.startIndex, rangeMatch.endIndex, processedRanges)) {
      continue;
    }

    results.push({
      type: "range",
      raw: rangeMatch.raw,
      startIndex: rangeMatch.startIndex,
      endIndex: rangeMatch.endIndex,
      min: rangeMatch.min ?? undefined,
      max: rangeMatch.max ?? undefined,
      currency: rangeMatch.currency ?? undefined,
      isRange: true,
    });
    processedRanges.push({
      start: rangeMatch.startIndex,
      end: rangeMatch.endIndex,
    });
  }

  // Then, find single value expressions, skipping ranges
  // Include negative variants: prefix with -, minus, negative, or parentheses notation
  // IMPORTANT: only match when a currency symbol or word is present — plain numbers
  // like "10 - 20" must NOT be captured as negative values.
  const negativeSingleRegex =
    /(?:^|(?<=\s))(?:[-−–—]|minus\s+|negative\s+|\()\s*(?:[$€£¥₹₽₩₺₣₱₦₴₸₫₪]\s*(?:\d+(?:,\d{3})*(?:\.\d+)?|\d+)|(?:\d+(?:,\d{3})*(?:\.\d+)?|\d+)\s*(?:dollars?|euros?|pounds?|cents?|bucks?|quid|dirhams?|rupees?|francs?|yen|yuan|usd|eur|gbp|chf|inr|cny|jpy|krw))\b/gi;

  let negMatch: RegExpExecArray | null;
  while ((negMatch = negativeSingleRegex.exec(input)) !== null) {
    const rawText = negMatch[0];
    const startIndex = negMatch.index;
    const endIndex = startIndex + rawText.length;

    if (isOverlapping(startIndex, endIndex, processedRanges)) continue;

    // Determine what kind of negative pattern this is
    const trimmed = rawText.trimStart();
    const isParen = trimmed[0] === "(";
    const isMinusWord = /^minus\b/i.test(trimmed);
    const isNegativeWord = /^negative\b/i.test(trimmed);

    // Strip the negative indicator to get the clean value string
    let cleanValue: string;
    if (isParen) {
      cleanValue = rawText.replace(/^\(/, "").replace(/\)$/, "").trim();
    } else if (isMinusWord) {
      cleanValue = rawText.replace(/^minus\s+/i, "").trim();
    } else if (isNegativeWord) {
      cleanValue = rawText.replace(/^negative\s+/i, "").trim();
    } else {
      cleanValue = rawText.replace(/^[-−–—]\s*/, "").trim();
    }

    // Try to parse the clean value with existing single-value logic
    const parsed = parseSingleValue(cleanValue);
    if (parsed && parsed.value !== undefined) {
      results.push({
        type: "single",
        raw: rawText,
        startIndex,
        endIndex,
        amount: -Math.abs(parsed.value),
        currency: parsed.currency,
        isRange: false,
      });
      processedRanges.push({ start: startIndex, end: endIndex });
    }
  }

  // Standard single value expressions (positive)
  for (const pattern of MONETARY_PATTERNS) {
    if (RANGE_TYPES_FOUND_SEPARATELY.has(pattern.type)) continue;

    const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
    let match: RegExpExecArray | null;

    while ((match = regex.exec(input)) !== null) {
      const startIndex = match.index;
      const endIndex = startIndex + match[0].length;

      // Skip if this position overlaps with a range we already found
      if (isOverlapping(startIndex, endIndex, processedRanges)) {
        continue;
      }

      const parsed = pattern.parser(match[0]);
      if (parsed?.isRange) {
        results.push({
          type: "range",
          raw: match[0],
          startIndex,
          endIndex,
          min: parsed.min,
          max: parsed.max,
          currency: parsed.currency,
          isRange: true,
        });
        processedRanges.push({ start: startIndex, end: endIndex });
      } else if (parsed && parsed.amount !== undefined) {
        results.push({
          type: "single",
          raw: match[0],
          startIndex,
          endIndex,
          amount: parsed.amount,
          currency: parsed.currency,
          isRange: false,
        });

        // Mark this position as processed
        processedRanges.push({ start: startIndex, end: endIndex });
      }
    }
  }

  if (options?.defaultCurrency) {
    for (const result of results) {
      if (!result.currency) {
        result.currency = options.defaultCurrency;
        result.currencyWasDefault = true;
      }
    }
  }

  // Sort results by start index
  return results.sort((a, b) => a.startIndex - b.startIndex);
}

/**
 * Finds all range expressions in the input string.
 * Uses multiple strategies to detect different range formats.
 */
function findRangeMatches(input: string): Array<{
  raw: string;
  startIndex: number;
  endIndex: number;
  min: number | null;
  max: number | null;
  currency: string | null;
}> {
  const matches: Array<{
    raw: string;
    startIndex: number;
    endIndex: number;
    min: number | null;
    max: number | null;
    currency: string | null;
  }> = [];

  // Strategy 1: Look for range patterns with separators
  // Pattern: currency + number + separator + number
  const rangeWithSymbolRegex =
    /([$€£¥₹₽₩₺₣₱₦₴₸₫₪])\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*(?:\1)?\s*(\d+(?:,\d{3})*(?:\.\d+)?)/gi;
  let match: RegExpExecArray | null;

  while ((match = rangeWithSymbolRegex.exec(input)) !== null) {
    const rangeText = match[0];
    const parsed = parseRange(rangeText);
    if (parsed && parsed.min !== null && parsed.max !== null) {
      const startIndex = match.index;
      const endIndex = startIndex + rangeText.length;

      // Check for duplicates
      if (
        !matches.some((m) => startIndex < m.endIndex && endIndex > m.startIndex)
      ) {
        matches.push({
          raw: rangeText,
          startIndex,
          endIndex,
          min: parsed.min,
          max: parsed.max,
          currency: parsed.currency,
        });
      }
    }
  }

  // Strategy 2: Look for ISO code ranges (e.g., "USD 500 - USD 1000")
  const isoCodeRangeRegex =
    /\b([A-Z]{3})\s+(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*\1\s+(\d+(?:,\d{3})*(?:\.\d+)?)/gi;

  while ((match = isoCodeRangeRegex.exec(input)) !== null) {
    const rangeText = match[0];
    const parsed = parseRange(rangeText);
    if (parsed && parsed.min !== null && parsed.max !== null) {
      const startIndex = match.index;
      const endIndex = startIndex + rangeText.length;

      if (
        !matches.some((m) => startIndex < m.endIndex && endIndex > m.startIndex)
      ) {
        matches.push({
          raw: rangeText,
          startIndex,
          endIndex,
          min: parsed.min,
          max: parsed.max,
          currency: parsed.currency,
        });
      }
    }
  }

  // Strategy 3: Contextual phrase ranges are now handled directly in parseAll()
  // (between/ X and Y / from X to Y) — see the contextualRangeRegex in parseAll().

  // Strategy 3b: Magnitude on BOTH sides (e.g., "5k to 10k", "1M - 2M", "1 million to 10 million")
  const magnitudeBothSidesRegex =
    /\b(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s*)(?:-|–|—|to|through)(?:\s*)(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)\b/gi;

  while ((match = magnitudeBothSidesRegex.exec(input)) !== null) {
    const rangeText = match[0];
    const parsed = parseRange(rangeText);
    if (parsed && parsed.min !== null && parsed.max !== null) {
      const startIndex = match.index;
      const endIndex = startIndex + rangeText.length;

      if (
        !matches.some((m) => startIndex < m.endIndex && endIndex > m.startIndex)
      ) {
        matches.push({
          raw: rangeText,
          startIndex,
          endIndex,
          min: parsed.min,
          max: parsed.max,
          currency: parsed.currency,
        });
      }
    }
  }

  // Strategy 4: Magnitude on right side only (e.g., "1-3 Million dirhams", "5 to 10 million euros")
  // This handles cases where only the right side has the magnitude suffix
  // IMPORTANT: Must come BEFORE plain number ranges to avoid matching "5 to 10" before "5 to 10 million"
  const magnitudeRightOnlyRegex =
    /\b(\d+(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*(\d+(?:\.\d+)?)\s*(k|thousand|m|mn|million|mil|mill|mln|mio|b|bn|billion|bil|bln)(?:\s+(?:dollars?|euros?|pounds?|dirhams?|rupees?| francs?|yen|yuan|usd|eur|gbp|chf|inr|cny|jpy|krw))?\b/gi;

  while ((match = magnitudeRightOnlyRegex.exec(input)) !== null) {
    const rangeText = match[0];
    const parsed = parseRange(rangeText);
    if (parsed && parsed.min !== null && parsed.max !== null) {
      const startIndex = match.index;
      const endIndex = startIndex + rangeText.length;

      if (
        !matches.some((m) => startIndex < m.endIndex && endIndex > m.startIndex)
      ) {
        matches.push({
          raw: rangeText,
          startIndex,
          endIndex,
          min: parsed.min,
          max: parsed.max,
          currency: parsed.currency,
        });
      }
    }
  }

  // Strategy 5: Look for plain number ranges (e.g., "100 - 200")
  const plainNumberRangeRegex =
    /\b(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:-|–|—|to|through)\s*(\d+(?:,\d{3})*(?:\.\d+)?)\b/g;

  while ((match = plainNumberRangeRegex.exec(input)) !== null) {
    const rangeText = match[0];
    // Only consider if it looks like a monetary range (has a currency nearby)
    const beforeText = input
      .slice(Math.max(0, match.index - 10), match.index)
      .toLowerCase();
    const afterText = input
      .slice(
        match.index + rangeText.length,
        match.index + rangeText.length + 20
      )
      .toLowerCase();

    if (
      beforeText.includes("$") ||
      beforeText.includes("eur") ||
      beforeText.includes("usd") ||
      afterText.includes("$") ||
      afterText.includes("eur") ||
      afterText.includes("usd") ||
      beforeText.includes("price") ||
      beforeText.includes("cost") ||
      beforeText.includes("amount") ||
      beforeText.includes("between") ||
      beforeText.includes("from")
    ) {
      const parsed = parseRange(rangeText);
      if (parsed && parsed.min !== null && parsed.max !== null) {
        const startIndex = match.index;
        const endIndex = startIndex + rangeText.length;

        if (
          !matches.some(
            (m) => startIndex < m.endIndex && endIndex > m.startIndex
          )
        ) {
          matches.push({
            raw: rangeText,
            startIndex,
            endIndex,
            min: parsed.min,
            max: parsed.max,
            currency: parsed.currency,
          });
        }
      }
    }
  }

  return matches;
}

/**
 * Checks if a range overlaps with any processed ranges.
 */
function isOverlapping(
  start: number,
  end: number,
  processed: Array<{ start: number; end: number }>
): boolean {
  return processed.some((p) => start < p.end && end > p.start);
}

export default parseAll;
