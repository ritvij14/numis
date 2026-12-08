/**
 * Regex Parsing Pipeline
 * =================================
 * Implements three-stage detection flow:
 *   1. Currency detection (symbols or ISO-4217 codes)
 *   2. Numeric / word-number detection
 *   3. Pattern-specific parsing (10 canonical patterns to be added in `src/patterns/*`)
 *
 * Core Concepts
 * -------------
 * • `PipelineContext` – a mutable accumulator passed through every stage.
 * • `PipelineStep`   – a **pure** function `(input, ctx) => newCtx`.
 * • `RegexPipeline`  – orchestrates an ordered list of `PipelineStep`s.
 *
 * Design Goals
 * ------------
 * • **Minimal & stateless** – safe for concurrent calls in browser / server.
 * • **Extensible** – use `pipeline.addStep()` or build a custom pipeline.
 * • **Typed** – first-class TypeScript types for DX & downstream API.
 *
 * Quick Start for Contributors
 * ---------------------------
 * ```ts
 * // Use the canonical pipeline
 * const pipeline = RegexPipeline.default();
 * const result   = pipeline.run("I paid $10 USD");
 * // -> { original: "I paid $10 USD", currency: "$", amount: 10 }
 *
 * // Create and register a new pattern step
 * import { wordsToNumberStep } from "./patterns/wordNumber.js";
 * const custom = RegexPipeline.default().addStep(wordsToNumberStep);
 * ```
 *
 * When adding new regex steps, **clone** the context (see `clone` helper) instead
 * of mutating it in place to prevent accidental side-effects across stages.
 */
export interface PipelineContext {
  original: string; // Original input string
  currency?: string; // Detected currency symbol or ISO code
  amount?: number; // Numeric amount detected in the string
  matches?: Record<string, unknown>; // Placeholder for additional pattern matches
  defaultCurrency?: string; // Default currency to use when none detected
  currencyWasDefault?: boolean; // True if currency was set from default, not detected
  isNegative?: boolean; // True if the amount should be negative
  /** Indicates whether the parsed value is a range (true) or a single value (false). Defaults to false if not present. */
  isRange?: boolean;
  /** The minimum value of the range. Only populated if isRange is true. */
  min?: number;
  /** The maximum value of the range. Only populated if isRange is true. */
  max?: number;
}

/**
 * A pipeline step takes the raw input and the current context, returning an updated context.
 */
export type PipelineStep = (
  input: string,
  ctx: PipelineContext
) => PipelineContext;

/**
 * Creates a shallow clone of a simple object.
 *
 * @warning Because this is a **shallow** clone, mutations to nested
 * objects will bleed across pipeline stages. Steps should avoid
 * mutating properties of nested objects, or perform their own deep
 * clone when needed.
 */
const clone = <T extends object>(obj: T): T => ({ ...obj });

export interface RunOptions {
  /**
   * Default currency to use when no currency is detected in the input text.
   * Must be a valid ISO-4217 currency code (e.g., "USD", "EUR", "GBP").
   */
  defaultCurrency?: string;
}

export class RegexPipeline {
  private steps: PipelineStep[];

  constructor(steps: PipelineStep[] = []) {
    this.steps = steps;
  }

  /**
   * Run the input through each configured step in sequence.
   * @param input The text to parse
   * @param options Optional configuration including defaultCurrency
   */
  run(input: string, options?: RunOptions): PipelineContext {
    // Defense-in-depth: reject pathologically long inputs before any regex runs
    const MAX_INPUT_LENGTH = 5000;
    if (input.length > MAX_INPUT_LENGTH) {
      throw new MoneyParseError(
        `Input length (${input.length}) exceeds maximum allowed (${MAX_INPUT_LENGTH}).`
      );
    }

    let ctx: PipelineContext = {
      original: input,
      defaultCurrency: options?.defaultCurrency,
    };

    // Detect negative indicators first and get cleaned input for parsing
    const negativeDetection = detectNegative(input);
    const workingInput = negativeDetection.cleanedInput ?? input;

    if (negativeDetection.isNegative) {
      ctx.isNegative = true;
    }

    for (const step of this.steps) {
      // Skip the negative detection step since we already handled it
      if (step === negativeDetectionStep) {
        continue;
      }
      ctx = step(workingInput, ctx);
    }

    // Apply default currency if no currency was detected and a default is specified
    if (!ctx.currency && ctx.defaultCurrency) {
      ctx.currency = ctx.defaultCurrency;
      ctx.currencyWasDefault = true;
    }

    // Apply negative flag to final amount if set
    if (ctx.isNegative && ctx.amount !== undefined) {
      ctx.amount = -Math.abs(ctx.amount);
    }

    // Steps check their own numbers, but a magnitude word can multiply a safe
    // number past the limit ("$10000000000 million")
    for (const value of [ctx.amount, ctx.min, ctx.max]) {
      if (value !== undefined && value !== null && Math.abs(value) > Number.MAX_SAFE_INTEGER) {
        throw new ValueOverflowError(
          `Number ${value} exceeds maximum safe integer (${Number.MAX_SAFE_INTEGER})`
        );
      }
    }

    return ctx;
  }

  /**
   * Append a new step to the pipeline. Returns `this` for fluent chaining.
   */
  addStep(step: PipelineStep): this {
    this.steps.push(step);
    return this;
  }

  /**
   * Factory that returns a pipeline pre-configured with the default steps.
   */
  static default(): RegexPipeline {
    return new RegexPipeline([
      negativeDetectionStep,
      currencyDetectionStep,
      comparisonDetectionStep,
      rangeDetectionStep,
      numericDetectionStep,
      patternSpecificStep,
    ]);
  }
}

// ---------------------------------------------------------------------------
// Default Step Implementations
// ---------------------------------------------------------------------------
import { getCurrencyByCode } from "./currencyData.js";
import { getNameToCodeMap } from "./currencyMapBuilder.js";
import { MoneyParseError, ValueOverflowError } from "./errors.js";
import { matchContextualPhrase } from "./patterns/contextualPhrases.js";
import { matchNumericWordCombo } from "./patterns/numericWordCombos.js";
import { matchSlangTerm } from "./patterns/slangTerms.js";
import { matchFractionalWordedNumber, matchWordedNumber } from "./patterns/wordedNumbers.js";
import { matchRegionalFormat } from "./patterns/regionalFormats.js";
import { detectNegative } from "./patterns/negativeNumbers.js";
import { matchMinorUnitOnly } from "./patterns/minorUnitsOnly.js";
import { findContextualRanges, MAGNITUDE_WORDS, matchComparisonOperator, matchRange, rangeSeparatorRegex } from "./patterns/ranges.js";
import { CURRENCY_SYMBOL_MAP } from "./patterns/symbols.js";

// ---------------------------------------------------------------------------
// Currency helpers
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// Currency helpers — built from comprehensive CURRENCY_SYMBOL_MAP
// ---------------------------------------------------------------------------

/**
 * Build a fast single-code lookup from CURRENCY_SYMBOL_MAP.
 * For ambiguous symbols (e.g., "$" → multiple codes), the first code is the default.
 */
const symbolToSingleCode: Record<string, string> = {};
for (const [symbol, codes] of Object.entries(CURRENCY_SYMBOL_MAP)) {
  if (codes.length > 0) {
    symbolToSingleCode[symbol] = codes[0];
  }
}

/**
 * Regex that matches any currency symbol from CURRENCY_SYMBOL_MAP.
 * Keys are sorted by length descending so longer symbols match first (e.g., "US$" before "$").
 * Multi-char symbols use alternation; single-char symbols use a character class.
 */
const SYMBOL_REGEX = (() => {
  const keys = Object.keys(CURRENCY_SYMBOL_MAP);
  const sorted = keys.sort((a, b) => b.length - a.length);

  const parts = sorted.map((s) => {
    const esc = s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Add word-boundary guards for alphabetic-only symbols
    // so they don't false-match inside English words
    // (e.g., "LL" in "dollars", "BD" in "aboard")
    if (/^[a-zA-Z]+$/.test(s)) {
      return `(?<![a-zA-Z])${esc}(?![a-zA-Z])`;
    }
    return esc;
  });

  return new RegExp(parts.join('|'));
})();

// ---------------------------------------------------------------------------
// Numeric helpers (suffix multipliers)
// ---------------------------------------------------------------------------

/** 0) Negative number detection step - must run first */
const negativeDetectionStep: PipelineStep = (input, ctx) => {
  const out = clone(ctx);
  const detection = detectNegative(input);

  if (detection.isNegative) {
    out.isNegative = true;
  }

  return out;
};

/** 0) Comparison operator detection step (< or >) - runs before range detection */
const comparisonOperatorRegex = /^<|>\s*/i;
const comparisonDetectionStep: PipelineStep = (input, ctx) => {
  const out = clone(ctx);

  // Quick check: if no comparison operator at start, skip
  if (!comparisonOperatorRegex.test(input)) {
    return out;
  }

  const result = matchComparisonOperator(input);

  if (result) {
    out.isRange = true;
    out.min = result.min ?? undefined;
    out.max = result.max ?? undefined;
    if (result.currency) {
      out.currency = result.currency;
    }
  }

  return out;
};

/** 1) Range detection step - runs before numeric detection to identify range expressions */
const rangeDetectionStep: PipelineStep = (input, ctx) => {
  const out = clone(ctx);

  // "and" is a range separator only in "between X and Y", and only when that
  // phrase is about money, so "between 2 and 5 days, fee $40" stays $40.
  const between = findContextualRanges(input).find((r) =>
    /^between\b/i.test(input.slice(r.start))
  );
  if (between) {
    const betweenResult = matchRange(`${between.left} - ${between.right}`);
    const hasMagnitude = new RegExp(
      String.raw`\d\s*(?:[kmb]|${MAGNITUDE_WORDS.join("|")})\b`,
      "i"
    ).test(`${between.left} ${between.right}`);
    if (betweenResult && (betweenResult.currency || hasMagnitude)) {
      out.isRange = true;
      out.min = betweenResult.min ?? undefined;
      out.max = betweenResult.max ?? undefined;
      if (betweenResult.currency) {
        out.currency = betweenResult.currency;
      }
      return out;
    }
  }

  // Quick check: if no range separator, skip loading the module
  if (!rangeSeparatorRegex.test(input)) {
    return out;
  }

  const result = matchRange(input);

  if (result) {
    out.isRange = true;
    out.min = result.min ?? undefined;
    out.max = result.max ?? undefined;
    if (result.currency) {
      out.currency = result.currency;
    }
  }

  return out;
};

/** 2) Currency detection step */
const currencyDetectionStep: PipelineStep = (input, ctx) => {
  const out = clone(ctx);

  // 1) Known currency symbols first (quick win, 1-char to 3-char tokens)
  const symbolMatch = SYMBOL_REGEX.exec(input);
  if (symbolMatch) {
    const detected = symbolMatch[0];
    out.currency = symbolToSingleCode[detected] ?? detected;
    return out;
  }

  // 2) ISO code (3 letters) — search all 3-letter word tokens and return the first valid currency.
  const isoCandidates = input.match(/\b[A-Za-z]{3}\b/g) ?? [];
  for (const candidate of isoCandidates) {
    const upper = candidate.toUpperCase();
    if (getCurrencyByCode(upper)) {
      out.currency = upper;
      break;
    }
  }

  // If currency already identified by ISO code, skip name detection.
  if (out.currency) {
    return out;
  }

  // 3) Full currency names or significant words (length ≥3) within them (e.g., "Euro", "Peso", "Yen", "dollars").
  const nameCandidates = input.match(/\b[A-Za-z]{3,}\b/g) ?? [];
  const nameToCode = getNameToCodeMap();

  // Try multi-word phrases first (up to 4 words) before falling back to single words
  // This ensures "new zealand dollar" matches before "new" alone, avoiding false matches
  const maxPhraseLength = Math.min(nameCandidates.length, 4);

  for (let phraseLen = maxPhraseLength; phraseLen >= 2; phraseLen--) {
    for (let i = 0; i <= nameCandidates.length - phraseLen; i++) {
      const phrase = nameCandidates.slice(i, i + phraseLen).join(' ').toLowerCase();
      const code = nameToCode[phrase];
      if (code) {
        out.currency = code;
        return out;  // Found a multi-word phrase match!
      }
    }
  }

  // Fallback to single-word matching
  for (const token of nameCandidates) {
    const lookupToken = token.toLowerCase();
    const code = nameToCode[lookupToken];
    if (code) {
      out.currency = code;
      break;
    }
  }

  return out;
};

/** 2) Numeric / word-number detection (simple digits & decimals for now) */
const numericDetectionStep: PipelineStep = (input, ctx) => {
  // Skip if already processed as a range (to avoid double processing)
  if (ctx.isRange) {
    return ctx;
  }

  const out = clone(ctx);

  // Normalize input: remove common thousand separators (",", "'") to simplify parsing.
  // Note: Regional formats with currency symbols are checked separately on the original input.
  const cleaned = input.replace(/[,']/g, "");

  // ---------------------------------------------------------------------
  // 1) Numeric-word combos (10k, 5m, 2b, 2bn)
  //    Check this FIRST before regional formats to avoid matching "$10" in "$10k"
  // ---------------------------------------------------------------------
  const comboMatch = matchNumericWordCombo(cleaned);
  if (comboMatch) {
    out.amount = comboMatch.value;
    return out;
  }

  // ---------------------------------------------------------------------
  // 3) Slang terms ("buck", "quid", "fiver", "tenner")
  // ---------------------------------------------------------------------
  const slangMatch = matchSlangTerm(cleaned);
  if (slangMatch) {
    out.amount = slangMatch.value;
    out.currency = out.currency ?? slangMatch.currency;
    return out;
  }

  // ---------------------------------------------------------------------
  // 4) Fractional worded numbers ("half", "three quarters", "two thirds")
  // ---------------------------------------------------------------------
  // In "a dollar and a half" the fraction belongs to the contextual phrase (step 5)
  const fractionAfterAnd = /\band\s+(?:a|one|three)\s+(?:half|quarters?)\b/i.test(cleaned);
  const fractionalMatch = matchFractionalWordedNumber(cleaned);
  if (fractionalMatch && !(fractionAfterAnd && matchContextualPhrase(cleaned))) {
    out.amount = fractionalMatch.value;
    return out;
  }

  // ---------------------------------------------------------------------
  // 5) Contextual phrases (articles + currency names/codes, optional minor units)
  // ---------------------------------------------------------------------
  const contextualMatch = matchContextualPhrase(cleaned);
  if (contextualMatch) {
    out.amount = contextualMatch.value;
    out.currency = out.currency ?? contextualMatch.currency;
    return out;
  }

  // ---------------------------------------------------------------------
  // 6) Minor units only ("75 cents", "50 pence")
  //    Must come AFTER contextual (which handles "a dollar and 75 cents")
  //    and BEFORE plain numeric (which would greedily match "75")
  // ---------------------------------------------------------------------
  const minorMatch = matchMinorUnitOnly(cleaned, ctx.defaultCurrency);
  if (minorMatch) {
    out.amount = minorMatch.value;
    out.currency = out.currency ?? minorMatch.currency;
    return out;
  }

  // ---------------------------------------------------------------------
  // 7) Regional formats (check on ORIGINAL input, not cleaned)
  //    Handles: "1.234,56 €", "$1,234.56", "1'234.56 CHF", etc.
  //    Must check before plain numeric to correctly parse European formats
  //    Regional format detection takes precedence over earlier currency detection
  //    because it has more context (symbol + number format together)
  // ---------------------------------------------------------------------
  const regionalMatch = matchRegionalFormat(input, ctx.defaultCurrency);
  if (regionalMatch) {
    out.amount = regionalMatch.amount;
    // Regional parser has more specific info (e.g., "R$" -> BRL), so override
    out.currency = regionalMatch.currencyCode;
    return out;
  }

  // ---------------------------------------------------------------------
  // 8) Plain numeric (digits and decimals)
  // ---------------------------------------------------------------------
  const numMatch = /(?:\b|^)(\d+(?:\.\d+)?)(?:\b|$)/.exec(cleaned);
  if (numMatch) {
    const value = parseFloat(numMatch[1]);
    if (value > Number.MAX_SAFE_INTEGER) {
      throw new ValueOverflowError(
        `Number ${value} exceeds maximum safe integer (${Number.MAX_SAFE_INTEGER})`
      );
    }
    out.amount = value;
    return out;
  }

  // ---------------------------------------------------------------------
  // 9) Worded numbers ("one hundred twenty", "two thousand")
  // ---------------------------------------------------------------------
  const wordedMatch = matchWordedNumber(cleaned);
  if (wordedMatch) {
    out.amount = wordedMatch.value;
    return out;
  }

  return out;
};

/** 3) Placeholder for additional specialized parsing */
const patternSpecificStep: PipelineStep = (input, ctx) => {
  const out = clone(ctx);
  // Future custom regex logic can populate `matches`.
  out.matches = out.matches ?? {};
  return out;
};
