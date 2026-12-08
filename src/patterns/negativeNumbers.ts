/**
 * Negative Number Detection
 * ==========================
 * Detects negative monetary amounts using a prefix: "-", "minus", "negative".
 * Brackets are not a minus sign: "(2 million)" in prose is an aside.
 *
 * This module provides utilities for detecting negative indicators
 * in monetary strings, which should be applied early in the pipeline
 * before numeric parsing.
 */

export interface NegativeDetectionResult {
  isNegative: boolean;
  cleanedInput?: string; // Input with negative indicators removed
}

/**
 * Detects a negative prefix: "-", "minus", "negative".
 *
 * @param input The text to check for negative indicators
 * @returns Detection result with isNegative flag and optionally cleaned input
 */
// A bracket is not a sign itself, but a sign inside one still counts: "(-$50)".
const NEGATIVE_PREFIX = /^\(?\s*(?:[-−–—]|minus\b|negative\b)\s*/i;

export function detectNegative(input: string): NegativeDetectionResult {
  const trimmed = input.trim();

  // Pattern matches these at the start of the string (with optional whitespace)
  const prefixMatch = NEGATIVE_PREFIX.exec(trimmed);
  if (prefixMatch) {
    return {
      isNegative: true,
      cleanedInput: trimmed.slice(prefixMatch[0].length).trim(),
    };
  }

  // No negative indicators found
  return {
    isNegative: false,
  };
}

/**
 * Checks if the input has a negative prefix.
 * @param input The text to check
 * @returns true if the input starts with a negative prefix
 */
export function hasNegativePrefix(input: string): boolean {
  const trimmed = input.trim();
  return NEGATIVE_PREFIX.test(trimmed);
}

/**
 * Removes negative indicators from the input.
 * This is useful for passing the cleaned value to downstream parsers.
 * @param input The text to clean
 * @returns The input with negative indicators removed
 */
export function removeNegativeIndicators(input: string): string {
  const detection = detectNegative(input);
  return detection.cleanedInput ?? input;
}
