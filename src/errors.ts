export class MoneyParseError extends Error {
  /** Original text that failed to parse (optional). */
  constructor(message: string, public readonly input?: string) {
    super(message);
    this.name = "MoneyParseError";
    Object.setPrototypeOf(this, MoneyParseError.prototype);
  }
}

export class ValueOverflowError extends Error {
  /** Numeric value that exceeded the allowed range (optional). */
  constructor(message: string, public readonly value?: number) {
    super(message);
    this.name = "ValueOverflowError";
    Object.setPrototypeOf(this, ValueOverflowError.prototype);
  }
}

/** Throws ValueOverflowError if any value is beyond Number.MAX_SAFE_INTEGER. */
export function assertSafeValues(values: Array<number | null | undefined>): void {
  for (const value of values) {
    if (value != null && Math.abs(value) > Number.MAX_SAFE_INTEGER) {
      throw new ValueOverflowError(
        `Number ${value} exceeds maximum safe integer (${Number.MAX_SAFE_INTEGER})`
      );
    }
  }
}
