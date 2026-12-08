# File Tree

> **Auto-generated. Do not edit manually.**
> Updated automatically after agent sessions via the shared `Stop` hook.
> To regenerate manually: `bash scripts/generate-tree.sh`
> Last generated: 2026-12-08 14:31:44 UTC

---

```
/Users/ritvij14/Desktop/Projects/numis
├── .agents
│   ├── skills
│   │   ├── git-push
│   │   │   └── SKILL.md
│   │   ├── sync-dataconnect
│   │   │   └── SKILL.md
│   │   ├── tm-analyze-project
│   │   │   └── SKILL.md
│   │   ├── tm-auto-implement
│   │   │   └── SKILL.md
│   │   ├── tm-command-pipeline
│   │   │   └── SKILL.md
│   │   ├── tm-next-task
│   │   │   └── SKILL.md
│   │   ├── tm-smart-workflow
│   │   │   └── SKILL.md
│   │   └── wrap-up
│   │       └── SKILL.md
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
│   │   ├── ci.yml
│   │   └── deploy-demo.yml
│   └── dependabot.yml
├── .scripts
│   └── update_structure.sh
├── .taskmaster
│   ├── docs
│   │   └── numis-spec.md
│   ├── reports
│   │   └── task-complexity-report.json
│   ├── tasks
│   │   ├── tasks.json
│   │   └── tasks.json.new
│   ├── templates
│   │   ├── example_prd_rpg.txt
│   │   └── example_prd.txt
│   ├── CLAUDE.md
│   ├── config.json
│   └── state.json
├── demo
│   ├── public
│   │   ├── favicon.svg
│   │   ├── llms.txt
│   │   ├── og-image.png
│   │   ├── og-image.svg
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── scripts
│   │   ├── inject-noscript.cjs
│   │   └── noscript-template.html
│   ├── src
│   │   ├── App.jsx
│   │   ├── Documentation.jsx
│   │   ├── ExamplePrompts.jsx
│   │   ├── examplePromptsData.js
│   │   ├── main.jsx
│   │   └── SyntaxHighlighter.jsx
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
│   │   ├── _feature-directory-index-template.md
│   │   ├── _feature-template.md
│   │   ├── core-parsing.md
│   │   ├── currency-data.md
│   │   ├── demo-site-seo.md
│   │   ├── errors.md
│   │   └── patterns.md
│   ├── infra
│   │   ├── changesets-workflow.md
│   │   ├── decisions.md
│   │   ├── file-tree.md
│   │   ├── redos-audit.md
│   │   ├── redos-inventory.md
│   │   ├── redos-scanner-report.md
│   │   ├── testing.md
│   │   └── uncommon-currencies-strategy.md
│   └── .DS_Store
├── scripts
│   ├── generate-currency-fixtures.cjs
│   ├── generate-tree.sh
│   ├── on-session-stop.sh
│   ├── redos-inventory.cjs
│   └── redos-scanner.cjs
├── src
│   ├── patterns
│   │   ├── abbreviations.ts
│   │   ├── contextualPhrases.ts
│   │   ├── minorUnitsOnly.ts
│   │   ├── negativeNumbers.ts
│   │   ├── numbersWithSeparators.ts
│   │   ├── numericWordCombos.ts
│   │   ├── plainNumbers.ts
│   │   ├── ranges.ts
│   │   ├── regionalFormats.ts
│   │   ├── slangTerms.ts
│   │   ├── symbols.ts
│   │   └── wordedNumbers.ts
│   ├── types
│   │   └── currency-codes.d.ts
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
│   │   └── uncommonCurrencies.test.ts
│   ├── currencies
│   │   ├── _currencyTestUtils.ts
│   │   ├── tier2-uncommon-symbols.test.ts
│   │   └── tier4-edge-cases.test.ts
│   ├── package
│   │   └── entryPoints.test.ts
│   ├── patterns
│   │   ├── abbreviations.test.ts
│   │   ├── contextualPhrases.test.ts
│   │   ├── minorUnitsOnly.test.ts
│   │   ├── negativeNumbers.test.ts
│   │   ├── numbersWithSeparators.test.ts
│   │   ├── numericWordCombos.test.ts
│   │   ├── plainNumbers.test.ts
│   │   ├── ranges.test.ts
│   │   ├── regionalFormats.test.ts
│   │   ├── slangTerms.test.ts
│   │   ├── symbols.test.ts
│   │   └── wordedNumbers.test.ts
│   ├── redos
│   │   ├── contextualPhrases.test.ts
│   │   ├── inputCap.test.ts
│   │   ├── payloads.test.ts
│   │   └── wordedNumbers.test.ts
│   ├── regression
│   │   └── minorUnits.test.ts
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

## Notes

- Excluded from tree: node_modules .git dist build out .next .nuxt coverage .cache .turbo .taskmaster/cache __pycache__ .pytest_cache venv .venv env .env target .dart_tool build Pods .gradle .idea .vscode *.egg-info
- Max depth shown: 6 levels
- To show deeper: edit `MAX_DEPTH` in `scripts/generate-tree.sh`
