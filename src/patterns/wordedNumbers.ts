/**
 * Worded Numbers Pattern Parser
 * ==============================
 * Handles monetary patterns with worded numbers (e.g., 'one hundred dollars', 'twenty-three').
 *
 * Pattern Examples:
 * - "one"
 * - "twenty"
 * - "one hundred"
 * - "two thousand"
 * - "one million"
 * - "twenty-three"
 * - "one hundred fifty"
 * - "two thousand five hundred"
 * - "quarter million" (250,000)
 * - "half of a billion" (500,000,000)
 * - "two thirds of a million" (666,666.67)
 *
 * This parser converts English worded numbers into their numeric equivalents.
 * It handles basic numbers (0-19), tens (20-90), scale words (hundred, thousand, million, billion, trillion),
 * and fractional magnitudes (half million, quarter billion, etc.).
 */

import { ValueOverflowError } from "../errors.js";

/**
 * Mapping of basic number words to their numeric values (0-19)
 */
const BASIC_NUMBERS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};

/**
 * Mapping of tens words to their numeric values (20-90)
 */
const TENS: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

/**
 * Mapping of scale words to their numeric multipliers
 */
const SCALES: Record<string, number> = {
  hundred: 100,
  thousand: 1000,
  million: 1000000,
  billion: 1000000000,
  trillion: 1000000000000,
};

/**
 * Mapping of fractional words to their numeric values
 */
const FRACTIONS: Record<string, number> = {
  half: 0.5,
  halves: 0.5,
  quarter: 0.25,
  quarters: 0.25,
  third: 1 / 3,
  thirds: 1 / 3,
};

/** Fractions that can follow "<amount> <unit> and" ("a dollar and a half", "a grand and a half"). */
export const TRAILING_FRACTIONS: Record<string, number> = {
  "a half": 0.5,
  "one half": 0.5,
  "a quarter": 0.25,
  "one quarter": 0.25,
  "three quarters": 0.75,
};

const MIXED_NUMBER_REGEX = new RegExp(
  `^(.+?) and (${Object.keys(TRAILING_FRACTIONS).join("|")})` +
    `(?: (?:of )?(?:a )?(${Object.keys(SCALES).join("|")}))?$`
);

/** Every single word that can be part of a worded number. */
export const NUMBER_WORDS: string[] = [
  ...Object.keys(BASIC_NUMBERS),
  ...Object.keys(TENS),
  ...Object.keys(SCALES),
  ...Object.keys(FRACTIONS),
];

/**
 * Mapping of multiplier words for fractions (e.g., "two thirds", "three quarters")
 */
const FRACTION_MULTIPLIERS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
};

/**
 * Result of parsing a worded number pattern.
 */
export interface WordedNumberParseResult {
  value: number;
  raw: string;
}

/**
 * Normalizes a worded number string by:
 * - Converting to lowercase
 * - Removing extra whitespace
 * - Handling hyphens in compound numbers (e.g., "twenty-three")
 *
 * @param input - The input string to normalize
 * @returns Normalized string
 */
function normalizeInput(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\band\b/g, "") // Remove "and" (e.g., "one hundred and fifty" -> "one hundred fifty")
    .trim();
}

/**
 * Splits a worded number string into tokens, handling hyphens.
 *
 * @param input - The normalized input string
 * @returns Array of word tokens
 */
function tokenize(input: string): string[] {
  // Split by spaces and hyphens, but keep hyphenated numbers together initially
  const words = input.split(/\s+/);
  const tokens: string[] = [];

  for (const word of words) {
    // Handle hyphenated numbers like "twenty-three"
    if (word.includes("-")) {
      const parts = word.split("-");
      tokens.push(...parts);
    } else {
      tokens.push(word);
    }
  }

  return tokens.filter((t) => t.length > 0);
}

/**
 * Parses a fractional worded number string and returns the numeric value.
 *
 * Handles patterns like:
 * - "half" -> 0.5
 * - "a half" -> 0.5
 * - "quarter" -> 0.25
 * - "a quarter" -> 0.25
 * - "three quarters" -> 0.75
 * - "one third" -> 0.333...
 * - "two thirds" -> 0.666...
 * - "quarter million" -> 250000
 * - "half billion" -> 500000000
 * - "quarter of a million" -> 250000
 * - "two thirds of a billion" -> 666666666.67
 *
 * @param input - The fractional worded number string to parse
 * @returns The parsed numeric value
 * @throws {Error} If the input format is invalid
 */
export function parseFractionalWordedNumber(input: string): number {
  if (!input || typeof input !== "string") {
    throw new Error("Input must be a non-empty string");
  }

  // Mixed number: "one and a half", "2 and a quarter million" (before "and" is stripped)
  const mixed = MIXED_NUMBER_REGEX.exec(input.toLowerCase().trim().replace(/\s+/g, " "));
  if (mixed) {
    const whole = /^\d+(?:\.\d+)?$/.test(mixed[1])
      ? parseFloat(mixed[1])
      : parseWordedNumber(mixed[1]);
    const result = (whole + TRAILING_FRACTIONS[mixed[2]]) * (mixed[3] ? SCALES[mixed[3]] : 1);
    if (result > Number.MAX_SAFE_INTEGER) {
      throw new ValueOverflowError(
        `Number ${result} exceeds maximum safe integer (${Number.MAX_SAFE_INTEGER})`
      );
    }
    return result;
  }

  const normalized = normalizeInput(input);
  const tokens = tokenize(normalized);

  if (tokens.length === 0) {
    throw new Error(`Invalid fractional worded number: "${input}"`);
  }

  // Filter out "a" tokens for processing
  const filteredTokens = tokens.filter((t) => t !== "a");

  if (filteredTokens.length === 0) {
    throw new Error(`Invalid fractional worded number: "${input}"`);
  }

  // Helper function to find and extract magnitude word from tokens
  const extractMagnitude = (
    toks: string[],
    startIndex: number
  ): { magnitude: number; magnitudeIndex: number } | null => {
    for (let i = startIndex; i < toks.length; i++) {
      if (toks[i] in SCALES) {
        return { magnitude: SCALES[toks[i]], magnitudeIndex: i };
      }
    }
    return null;
  };

  // Case 1: Single fraction word (e.g., "half", "quarter", "third")
  if (filteredTokens.length === 1) {
    const word = filteredTokens[0];
    if (word in FRACTIONS) {
      return FRACTIONS[word];
    }
    throw new Error(`Unrecognized fractional word: "${word}"`);
  }

  // Case 2: Multiplier + fraction (e.g., "two thirds", "three quarters")
  if (filteredTokens.length === 2) {
    const [multiplierWord, fractionWord] = filteredTokens;
    if (multiplierWord in FRACTION_MULTIPLIERS && fractionWord in FRACTIONS) {
      const multiplier = FRACTION_MULTIPLIERS[multiplierWord];
      const fraction = FRACTIONS[fractionWord];
      return multiplier * fraction;
    }
    // Fall through to check for fraction + magnitude pattern
  }

  // Case 3: Fraction + magnitude (e.g., "quarter million", "half billion")
  // Also handles: Fraction + "of" + magnitude (e.g., "quarter of million")
  // Look for a fraction word in the first 1-2 tokens
  let fractionValue: number | null = null;
  let fractionEndIndex = -1;

  // Try single fraction word (e.g., "quarter million")
  if (filteredTokens[0] in FRACTIONS) {
    fractionValue = FRACTIONS[filteredTokens[0]];
    fractionEndIndex = 0;
  }
  // Try multiplier + fraction (e.g., "two thirds million")
  else if (
    filteredTokens.length >= 2 &&
    filteredTokens[0] in FRACTION_MULTIPLIERS &&
    filteredTokens[1] in FRACTIONS
  ) {
    const multiplier = FRACTION_MULTIPLIERS[filteredTokens[0]];
    const fraction = FRACTIONS[filteredTokens[1]];
    fractionValue = multiplier * fraction;
    fractionEndIndex = 1;
  }

  if (fractionValue !== null && fractionEndIndex !== -1) {
    // Look for magnitude word after the fraction
    let searchStartIndex = fractionEndIndex + 1;

    // Handle "of" token between fraction and magnitude (e.g., "quarter of million")
    if (
      searchStartIndex < filteredTokens.length &&
      filteredTokens[searchStartIndex] === "of"
    ) {
      searchStartIndex++;
    }

    // Extract magnitude if present
    const magnitudeInfo = extractMagnitude(filteredTokens, searchStartIndex);
    if (magnitudeInfo) {
      const result = fractionValue * magnitudeInfo.magnitude;

      // Check for overflow
      if (result > Number.MAX_SAFE_INTEGER) {
        throw new ValueOverflowError(
          `Number ${result} exceeds maximum safe integer (${Number.MAX_SAFE_INTEGER})`
        );
      }

      return result;
    }
  }

  // If we have exactly 2 tokens and tried the multiplier+fraction pattern above,
  // throw the appropriate error
  if (filteredTokens.length === 2) {
    const [multiplierWord, fractionWord] = filteredTokens;
    throw new Error(
      `Invalid fractional pattern: "${multiplierWord} ${fractionWord}"`
    );
  }

  throw new Error(`Invalid fractional worded number: "${input}"`);
}

/**
 * Parses a worded number string and returns the numeric value.
 *
 * Algorithm:
 * 1. Tokenize the input into individual words
 * 2. Process tokens left to right
 * 3. Accumulate values based on scale words (hundred, thousand, million, billion)
 * 4. Handle compound numbers (e.g., "twenty-three")
 *
 * @param input - The worded number string to parse (e.g., 'one hundred', 'twenty-three')
 * @returns The parsed numeric value
 * @throws {ValueOverflowError} If the number exceeds Number.MAX_SAFE_INTEGER
 * @throws {Error} If the input format is invalid
 */
export function parseWordedNumber(input: string): number {
  if (!input || typeof input !== "string") {
    throw new Error("Input must be a non-empty string");
  }

  const normalized = normalizeInput(input);
  const tokens = tokenize(normalized);

  if (tokens.length === 0) {
    throw new Error(`Invalid worded number: "${input}"`);
  }

  let total = 0;
  let current = 0;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    // Check if it's a basic number (0-19)
    if (token in BASIC_NUMBERS) {
      current += BASIC_NUMBERS[token];
    }
    // Check if it's a tens word (20-90)
    else if (token in TENS) {
      current += TENS[token];
    }
    // Check if it's a scale word (hundred, thousand, million, billion)
    else if (token in SCALES) {
      const scale = SCALES[token];

      // If current is 0, assume "a" or implicit "one" (e.g., "a hundred" = 100)
      if (current === 0) {
        current = 1;
      }

      current *= scale;

      // For hundred, keep accumulating in current
      // For thousand and above, add to total and reset current
      if (scale >= 1000) {
        total += current;
        current = 0;
      }
    }
    // Handle "a" as implicit "one" (e.g., "a hundred")
    else if (token === "a") {
      // "a" is handled implicitly when we encounter a scale word
      continue;
    } else {
      throw new Error(`Unrecognized word in number: "${token}"`);
    }
  }

  // Add any remaining current value to total
  const result = total + current;

  // Check for overflow
  if (result > Number.MAX_SAFE_INTEGER) {
    throw new ValueOverflowError(
      `Number ${result} exceeds maximum safe integer (${Number.MAX_SAFE_INTEGER})`
    );
  }

  return result;
}

// ---------------------------------------------------------------------------
// Tokenization-first candidate scanning (ReDoS-safe)
// ---------------------------------------------------------------------------

/** Set of all known worded-number tokens for validation. */
const ALL_WORDED_WORDS = new Set([
  ...Object.keys(BASIC_NUMBERS),
  ...Object.keys(TENS),
  ...Object.keys(SCALES),
  "a",
  "and",
]);

/** Set of all known fractional-word tokens for validation. */
const ALL_FRACTION_WORDS = new Set([
  ...Object.keys(FRACTIONS),
  ...Object.keys(FRACTION_MULTIPLIERS),
  ...Object.keys(SCALES),
  "a",
  "of",
  "and", // "one and a half"; never starts a run (see matchFractionalWordedNumber)
]);

function isValidWordedToken(token: string): boolean {
  const lower = token.toLowerCase();
  if (lower.includes("-")) {
    return lower.split("-").every((part) => part.length > 0 && ALL_WORDED_WORDS.has(part));
  }
  return ALL_WORDED_WORDS.has(lower);
}

function isValidFractionToken(token: string): boolean {
  const lower = token.toLowerCase();
  if (lower.includes("-")) {
    return lower.split("-").every((part) => part.length > 0 && ALL_FRACTION_WORDS.has(part));
  }
  return ALL_FRACTION_WORDS.has(lower);
}

// Maximum token count for a realistic worded-number phrase.
// Longest practical English worded number is well under 30 tokens.
const MAX_WORDED_WINDOW = 30;

// Maximum token count for a realistic fractional phrase.
// e.g. "two thirds of a billion" = 5 tokens; cap generously at 12.
const MAX_FRACTION_WINDOW = 12;

/**
 * Attempts to match and parse a fractional worded number from a string.
 * Returns null if no fractional worded number is found.
 *
 * @param input - The string to search for a fractional worded number
 * @returns Parse result with value and raw match, or null if not found
 */
export function matchFractionalWordedNumber(
  input: string
): WordedNumberParseResult | null {
  if (!input || typeof input !== "string") {
    return null;
  }

  const tokens = input.split(/\s+/).filter((t) => t.length > 0);

  let i = 0;
  while (i < tokens.length) {
    // Skip tokens that are not valid fractional words; a run never starts with "and"
    while (
      i < tokens.length &&
      (!isValidFractionToken(tokens[i]) || tokens[i].toLowerCase() === "and")
    ) {
      i++;
    }
    if (i >= tokens.length) break;

    // Build maximal run of consecutive valid fractional tokens
    let j = i;
    while (j < tokens.length && isValidFractionToken(tokens[j])) {
      j++;
    }

    // Only try prefixes up to the bounded window to avoid O(n²) on long garbage runs.
    const windowEnd = Math.min(j, i + MAX_FRACTION_WINDOW);
    for (let end = windowEnd - 1; end >= i; end--) {
      // "one and a half and" would lose its "and" and misparse as "one half"
      if (tokens[end].toLowerCase() === "and") continue;
      const candidate = tokens.slice(i, end + 1).join(" ");
      try {
        const value = parseFractionalWordedNumber(candidate);
        return { value, raw: candidate };
      } catch {
        // continue
      }
    }

    i = j;
  }

  return null;
}

export function matchWordedNumber(
  input: string
): WordedNumberParseResult | null {
  if (!input || typeof input !== "string") {
    return null;
  }

  const tokens = input.split(/\s+/).filter((t) => t.length > 0);

  let i = 0;
  while (i < tokens.length) {
    // Skip tokens that are not valid worded-number words
    while (i < tokens.length && !isValidWordedToken(tokens[i])) {
      i++;
    }
    if (i >= tokens.length) break;

    // Build maximal run of consecutive valid worded-number tokens
    let j = i;
    while (j < tokens.length && isValidWordedToken(tokens[j])) {
      j++;
    }

    // Only try prefixes up to the bounded window to avoid O(n²) on long garbage runs.
    const windowEnd = Math.min(j, i + MAX_WORDED_WINDOW);
    for (let end = windowEnd - 1; end >= i; end--) {
      const candidate = tokens.slice(i, end + 1).join(" ");
      try {
        const value = parseWordedNumber(candidate);
        return { value, raw: candidate };
      } catch {
        // continue
      }
    }

    i = j;
  }

  return null;
}
