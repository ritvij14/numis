# File Tree

> **Auto-generated. Do not edit manually.**
> Updated automatically after agent sessions via the shared `Stop` hook.
> To regenerate manually: `bash scripts/generate-tree.sh`
> Last generated: 2026-06-14 14:49:10 UTC

---

```
[tree command not available — install with: brew install tree / apt-get install tree]\n\n├── .agents
  ├── config.toml
  ├── generate-codex-config.sh
  ├── hooks.json
  ├── mcp.json
├── AGENTS.md
  ├── skills
    ├── git-push
      ├── SKILL.md
    ├── sync-dataconnect
      ├── SKILL.md
    ├── tm-analyze-project
      ├── SKILL.md
    ├── tm-auto-implement
      ├── SKILL.md
    ├── tm-command-pipeline
      ├── SKILL.md
    ├── tm-next-task
      ├── SKILL.md
    ├── tm-smart-workflow
      ├── SKILL.md
    ├── wrap-up
      ├── SKILL.md
├── .claude
├── CLAUDE.md
  ├── settings.json
  ├── skills
├── .codex
  ├── config.toml
  ├── hooks.json
  ├── skills
├── demo
  ├── index.html
  ├── main.js
  ├── package.json
  ├── package-lock.json
  ├── postcss.config.mjs
  ├── public
    ├── favicon.svg
    ├── llms.txt
    ├── og-image.png
    ├── og-image.svg
    ├── robots.txt
    ├── sitemap.xml
  ├── README.md
  ├── scripts
    ├── inject-noscript.cjs
    ├── noscript-template.html
  ├── src
    ├── App.jsx
    ├── Documentation.jsx
    ├── examplePromptsData.js
    ├── ExamplePrompts.jsx
    ├── main.jsx
    ├── SyntaxHighlighter.jsx
  ├── style.css
  ├── vite.config.mjs
├── docs
  ├── features
    ├── core-parsing.md
    ├── currency-data.md
    ├── demo-site-seo.md
    ├── errors.md
    ├── _feature-directory-index-template.md
    ├── _feature-template.md
    ├── patterns.md
  ├── infra
    ├── decisions.md
    ├── file-tree.md
    ├── redos-audit.md
    ├── redos-inventory.md
    ├── redos-scanner-report.md
    ├── testing.md
├── eslint.config.cjs
├── .github
  ├── dependabot.yml
  ├── workflows
    ├── ci.yml
    ├── deploy-demo.yml
├── .gitignore
├── jest.config.js
├── LICENSE
├── .mcp.json
├── package.json
├── package-lock.json
├── README.md
├── rollup.config.js
├── .scripts
├── scripts
  ├── generate-currency-fixtures.cjs
  ├── generate-tree.sh
  ├── on-session-stop.sh
  ├── redos-scanner.cjs
  ├── update_structure.sh
├── src
  ├── currencyData.ts
  ├── currencyMapBuilder.ts
  ├── errors.ts
  ├── index.ts
  ├── parseAll.ts
  ├── parseMoney.ts
  ├── patterns
    ├── abbreviations.ts
    ├── contextualPhrases.ts
    ├── minorUnitsOnly.ts
    ├── negativeNumbers.ts
    ├── numbersWithSeparators.ts
    ├── numericWordCombos.ts
    ├── plainNumbers.ts
    ├── ranges.ts
    ├── regionalFormats.ts
    ├── slangTerms.ts
    ├── symbols.ts
    ├── wordedNumbers.ts
  ├── regexPipeline.ts
  ├── types
    ├── currency-codes.d.ts
  ├── types.ts
├── .taskmaster
  ├── CLAUDE.md
  ├── config.json
  ├── docs
    ├── numis-spec.md
  ├── state.json
  ├── tasks
    ├── tasks.json
    ├── tasks.json.new
  ├── templates
    ├── example_prd_rpg.txt
    ├── example_prd.txt
├── test
  ├── centsOnly.test.ts
  ├── compare.test.ts
  ├── currencyData.test.ts
  ├── decimalMagnitude.test.ts
  ├── defaultCurrency.test.ts
  ├── errors.test.ts
  ├── examplePrompts.test.ts
  ├── lazyInit.test.ts
  ├── parseAll.audit.test.ts
  ├── parseAllRange.test.ts
  ├── parseAll.test.ts
  ├── parseMoneyRange.test.ts
  ├── parseMoney.test.ts
  ├── patterns
    ├── abbreviations.test.ts
    ├── contextualPhrases.test.ts
    ├── minorUnitsOnly.test.ts
    ├── negativeNumbers.test.ts
    ├── numbersWithSeparators.test.ts
    ├── numericWordCombos.test.ts
    ├── plainNumbers.test.ts
    ├── ranges.test.ts
    ├── regionalFormats.test.ts
    ├── slangTerms.test.ts
    ├── symbols.test.ts
    ├── wordedNumbers.test.ts
  ├── property.test.ts
  ├── redos
    ├── contextualPhrases.test.ts
    ├── inputCap.test.ts
    ├── payloads.test.ts
    ├── wordedNumbers.test.ts
  ├── regexPipeline.test.ts
  ├── regression
    ├── minorUnits.test.ts
  ├── uncommonCurrencies.test.ts
├── tsconfig.cjs.json
├── tsconfig.json
```

---

## Notes

- Excluded from tree: node_modules .git dist build out .next .nuxt coverage .cache .turbo .taskmaster/cache __pycache__ .pytest_cache venv .venv env .env target .dart_tool build Pods .gradle .idea .vscode *.egg-info
- Max depth shown: 6 levels
- To show deeper: edit `MAX_DEPTH` in `scripts/generate-tree.sh`
