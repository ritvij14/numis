@AGENTS.md
## 3. Repository Structure

> Auto-generated summary of top-level structure. Full tree in `docs/infra/file-tree.md`.
> Updated automatically when top-level directories change.

```
├── .agents
│   ├── skills
│   ├── config.toml
│   ├── generate-codex-config.sh
│   ├── hooks.json
│   ├── mcp.json
│   └── session-changed
├── .changeset
│   ├── config.json
│   ├── euro-thousands.md
│   ├── magnitude-abbreviations.md
│   ├── parse-all-coverage.md
│   ├── parse-all-options-and-compounds.md
│   ├── README.md
│   └── review-fixes.md
├── .claude
│   ├── skills -> ../.agents/skills
│   ├── settings.json -> ../.agents/hooks.json
│   └── settings.local.json
├── .codex
│   ├── skills -> ../.agents/skills
│   ├── config.toml -> ../.agents/config.toml
│   └── hooks.json -> ../.agents/hooks.json
├── .github
│   ├── workflows
│   └── dependabot.yml
├── .scripts
│   └── update_structure.sh
├── .taskmaster
│   ├── docs
│   ├── reports
│   ├── tasks
│   ├── templates
│   ├── CLAUDE.md
│   ├── config.json
│   └── state.json
├── demo
│   ├── public
│   ├── scripts
│   ├── src
│   ├── .DS_Store
│   ├── index.html
│   ├── main.js
│   ├── package-lock.json
│   ├── package.json
│   ├── postcss.config.mjs
│   ├── README.md
│   ├── style.css
│   └── vite.config.mjs
├── docs
│   ├── features
│   ├── infra
│   └── .DS_Store
├── scripts
│   ├── generate-currency-fixtures.cjs
│   ├── generate-tree.sh
│   ├── on-session-stop.sh
│   ├── redos-inventory.cjs
│   └── redos-scanner.cjs
├── src
│   ├── patterns
│   ├── types
│   ├── .DS_Store
│   ├── currencyData.ts
│   ├── currencyMapBuilder.ts
│   ├── errors.ts
│   ├── index.ts
│   ├── parseAll.ts
│   ├── parseMoney.ts
│   ├── regexPipeline.ts
│   └── types.ts
├── test
│   ├── __archive__
│   ├── currencies
│   ├── package
│   ├── patterns
│   ├── redos
│   ├── regression
│   ├── .DS_Store
│   ├── centsOnly.test.ts
│   ├── compare.test.ts
│   ├── currencyData.test.ts
│   ├── currencyMapBuilder.test.ts
│   ├── decimalMagnitude.test.ts
│   ├── defaultCurrency.test.ts
│   ├── edgeCaseFixes.test.ts
│   ├── errors.test.ts
│   ├── euroThousands.test.ts
│   ├── examplePrompts.test.ts
│   ├── lazyInit.test.ts
│   ├── magnitudeAbbreviations.test.ts
│   ├── parseAll.audit.test.ts
│   ├── parseAll.test.ts
│   ├── parseAllCoverage.test.ts
│   ├── parseAllRange.test.ts
│   ├── parseMoney.test.ts
│   ├── parseMoneyRange.test.ts
│   ├── parseMoneyRangeRightMagnitude.test.ts
│   ├── property.test.ts
│   ├── redosPublicApi.test.ts
│   ├── regexPipeline.test.ts
│   ├── reviewFixes.test.ts
│   ├── reviewRound2.test.ts
│   ├── reviewRound3.test.ts
│   ├── reviewRound4.test.ts
│   └── reviewRound5.test.ts
├── .DS_Store
├── .gitignore
├── .mcp.json -> .agents/mcp.json
├── AGENTS.md
├── CHANGELOG.md
├── CLAUDE.md
├── eslint.config.cjs
├── jest.config.js
├── LICENSE
├── package-lock.json
├── package.json
├── README.md
├── rollup.config.js
├── tsconfig.cjs.json
└── tsconfig.json
```

---

