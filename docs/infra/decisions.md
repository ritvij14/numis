# Security & Supply Chain Decisions

> Records security tooling choices, audit findings, and supply-chain monitoring setup.

## Decision: Socket.dev CLI + Dependabot Config

**Status:** Adopted (2025-06-09)

**Context:**
We needed automated supply-chain security monitoring for the numis library. GitHub Apps (Socket.dev app, Dependabot alerts) require manual web UI authorization and cannot be fully set up via CLI alone in headless CI environments.

**Decision:**
Use a hybrid approach:

1. **Socket.dev CLI** (`npx socket`) for ad-hoc / CI-based scanning — malware detection, install scripts, version anomalies.
2. **`.github/dependabot.yml`** for ongoing automated version-update PRs.

**Consequences:**
- Dependabot will open weekly grouped PRs for minor/patch devDependency updates.
- Socket CLI requires an API token for full scans; `socket npm audit` works token-less and wraps npm audit.
- No real-time GitHub-native alert feed (Dependabot alerts requires the App); we rely on `npm audit` + PR reviews instead.

---

## Decision: npm audit fix — `@rollup/plugin-terser` major bump

**Status:** Applied (2025-06-09)

**Findings:**
Initial `npm audit --audit-level=moderate` reported 12 vulnerabilities across transitive devDependencies:

| Severity | Count | Packages |
|----------|-------|----------|
| High     | 6     | `flatted`, `glob`, `minimatch`, `picomatch`, `rollup`, `serialize-javascript` |
| Moderate | 5     | `@eslint/plugin-kit`, `ajv`, `brace-expansion`, `js-yaml`, `postcss` |
| Low      | 1     | *(implicit in rollup chain)* |

`npm audit fix` resolved 10 of 12.
The remaining 2 were in `serialize-javascript` (CVE-2024-43796, CVE-2024-46981), pulled in by `@rollup/plugin-terser@0.4.4`.

`npm audit fix --force` bumped `@rollup/plugin-terser` from `^0.4.4` → `^1.0.0` (SemVer major). Post-upgrade:

- `npm audit --audit-level=moderate` → **0 vulnerabilities**
- `npm run build` → **pass**
- `npm test` → **1382/1382 pass**
- UMD bundle size unchanged (terser 5.x behavior stable)

**Consequences:**
- `@rollup/plugin-terser` v1 is stable (uses `serialize-javascript@7.0.5` which patches both CVEs).
- No source code changes required.

---

## Decision: currency-codes dependency review

**Status:** Reviewed (2025-06-09)

**Context:**
`currency-codes@2.2.0` is the sole runtime dependency.

**Findings:**
- Direct dep `currency-codes@2.2.0` — no known CVEs in npm audit or OSV (checked via OSV API).
- Transitive deps: `first-match@0.0.1` (no deps, no install scripts), `nub@0.0.0` (no deps, no install scripts).
- None of the three packages declare `postinstall` / `preinstall` / `install` scripts.
- No deprecated flags, no version anomalies.

**Consequences:**
- Runtime dependency tree is low-risk; continue using `currency-codes`.
- Monitor upstream for updates via Dependabot.

---

## Decision: npm audit fix — Jest 30, rimraf 6, glob/minimatch overrides

**Status:** Applied (2026-12-06)

**Findings:**
`npm audit --audit-level=moderate` failed CI with 39 findings (2 critical, 6 high), all in devDependencies. Runtime deps (`currency-codes`, `first-match`, `nub`) had none.

- `npm audit fix` (no `--force`) cleared 17, including both criticals (`cross-spawn`, `handlebars`).
- The rest came from `glob` (GHSA-c6wh-w8c3-cv3g, fixed in 14.0.6) and `minimatch` (GHSA-c859-jr93-m5j4, fixed in 11.0.8) pulled in by Jest and rimraf. npm's suggested fixes were downgrades (`jest@25`).
- Even the latest Jest (30.5.2) depends on `glob ^13`, so upgrading alone was not enough.

**Decision:**
- Upgrade `jest` 29 → 30, `@types/jest` → 30, `rimraf` 5 → 6.1.4, `ts-jest` range → `^29.4.15` (first range with Jest 30 support).
- `overrides` in `package.json`: `glob` → `^14.0.7` (only Jest's packages use glob), and `minimatch` → `^11.0.10` scoped to `test-exclude` (ESLint needs `minimatch` 3, so no global override).

**Verification:** `npm audit` 0 vulnerabilities; lint; `npm test` on Node 20/22/24; `jest --coverage` (the path that uses the overridden glob/minimatch); build; demo build.

**Consequences:**
- Remove the overrides once Jest's own dependencies use `glob >=14.0.6` and `test-exclude` uses `minimatch >=11.0.8`; check with `npm ls glob minimatch` after removing.
- Jest 30 uses watchman when installed. A broken local watchman install makes Jest fail before running tests; run `npx jest --no-watchman` or reinstall watchman.

---

## Decision: Test the packed package, build on Node 22, load on Node 18+

**Status:** Adopted (2026-12-06, issue #34)

**Context:**
`numis@1.1.2` could not be loaded in Node with either `import` or `require`. Every test imported from `src/`, so nothing checked what npm users install.

**Decision:**
1. `test/package/` packs the real tarball, installs it into a temp project and loads it with `node` and `tsc` (NodeNext). It runs on every `npm test`.
2. The ESM build uses `module: NodeNext`, so relative imports in `src/` must end in `.js`. `dist/cjs/package.json` marks the CJS build as CommonJS.
3. The build tooling (`@rollup/plugin-terser` 1.0) needs Node 20+, but the built package still runs on Node 18. CI builds on Node 22 and loads the package on Node 18, 20, 22 and 24 through `NUMIS_CONSUMER_NODE`.

**Consequences:**
- `npm test` always does a full build first.
- `engines` stays `>=18`; dropping Node 18 would be a user-facing change.

---

## Decision: parseAll finds amounts, parseMoney values them

**Status:** Adopted (2026-12-06)

**Context:**
`parseAll` had its own per-format parsers, separate from `parseMoney`'s. It missed or misread formats the README promises (`€1.234,56` → 1.234, `$5m` → 5, `R$150` → USD, word amounts) and threw on `30 bucks`.

**Decision:**
In `src/parseAll.ts`, the comparison, word-range and single-value patterns only decide where an amount is. The value of each matched span comes from `parseMoney()` (`parseSpan()`). Word amounts follow `parseMoney` too: bare number words count ("one hour" → 1), by user choice.

**Consequences:**
- A format fixed in `parseMoney` is fixed in `parseAll` for free, and the two cannot disagree on a value.
- `parseAll` also inherits `parseMoney` bugs inside a span; keep spans tight (no surrounding words) so whole-sentence bugs like "for" → `XXX` stay out.
- The older range strategies (`findRangeMatches`, the `between/from` pass) still use `parseRange`/`parseSingleValue`.

---

## How to run security scans locally

```bash
# 1. npm audit
npm audit --audit-level=moderate

# 2. Socket.dev CLI (requires API token for full scans)
npx socket npm audit          # wraps npm audit, token-less
npx socket scan create --json .   # requires `socket login` first

# 3. OSV lookup (example)
# curl -d '{"package":{"name":"currency-codes","ecosystem":"npm"}}' \
#   https://api.osv.dev/v1/query
```

## References

- Socket.dev CLI docs: https://docs.socket.dev
- Dependabot config reference: https://docs.github.com/en/code-security/dependabot/dependabot-version-updates/configuration-options-for-the-dependabot.yml-file
- OSV API: https://ossf.github.io/osv-schema/
