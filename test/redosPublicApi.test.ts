/**
 * Regexes built at runtime cannot be checked by scripts/redos-scanner.cjs,
 * so they are timed here through the public API with near-miss inputs at
 * the 5,000-character limit.
 */
import { parseAll } from "../src/parseAll";
import { parseMoney } from "../src/parseMoney";

const LIMIT = 5000;
const payloads: Record<string, string> = {
  "spaces before a code": "5" + " ".repeat(LIMIT - 10) + "EUR 5",
  "repeated number and code": "1 EUR ".repeat(830),
  "repeated code and number": "EUR 1 ".repeat(830),
  "digits and spaces": "1 ".repeat(2490) + "EUR 5",
  "between and spaces": "between" + " ".repeat(LIMIT - 20) + "pending",
  "repeated between": "between 1 and ".repeat(350),
  "repeated from to": "from 1 to ".repeat(490),
  "repeated minus": "- ".repeat(2490) + "5 €",
  "commas": "1,".repeat(2490) + " EUR 5",
  "trailing euro signs": "1€ ".repeat(1666),
  "negative trailing euros": "-1 € ".repeat(1000),
  "negative European amounts": "-€1.234,56 ".repeat(450),
  "number words": "one two ".repeat(600),
  "numbers before a unit": "1 2 dollars ".repeat(400),
  "comparisons": "< 5 ".repeat(1240),
  "cents ranges": "5 to 10 cents ".repeat(350),
  "European symbol ranges": "€1,1.1 - €".repeat(450),
  "symbol range digits": "$" + "1,".repeat(2490) + " - $5",
  "worded range second side": "between five and two " + "hundred ".repeat(620),
  "repeated worded ranges": "from one to two hundred and ".repeat(175),
};

describe("runtime-built regexes stay fast at the input limit", () => {
  test.each(Object.entries(payloads))("%s", (_name, payload) => {
    const input = payload.slice(0, LIMIT);
    const start = performance.now();
    for (const parse of [parseAll, parseMoney]) {
      try {
        parse(input);
      } catch {
        // Only the time matters here
      }
    }
    expect(performance.now() - start).toBeLessThan(500);
  });
});
