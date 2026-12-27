---
name: opennut
description: Prepare or review OpenNut volunteer proposals, public data releases, website changes and daily dashboard updates in the opennut-ai/opennut repository.
---

# OpenNut

Work from the repository root. Read VALUES.md, CONTRIBUTING.md and AGENTS.md. Treat GitHub main as the public record. Everyone contributes as a volunteer. Keep faith and purpose distinct from measured findings. Never assign ranks, titles, ownership or endorsements.

## Route the change

- For ideas, copy proposals/template.md to proposals/<short-name>.md. Use a simple first-line title. State the evidence, risks and next step. Share the pull request for discussion. A merged proposal remains a proposal.
- For website changes, edit pages/ and website/ or the generators in build.mjs and analytics/. Keep semantic HTML, minimal CSS and no new trackers. Add new public paths to the counter allowlist and verify links, translations of units and the data catalog.
- For finances, edit website/data/ledger.json using dated, verified amounts in integer hundredths. Separate income, expenses and pledges by currency. Reconcile the public totals to redacted evidence. Never upload invoices or private account data.
- For research, check website/data/study.json, observation.schema.json and analytics/README.md. Check explicit permission for public reuse, evidence, rights and privacy before any public submission. If unclear, stop publication and propose the method alone. Do not request personal material on GitHub. Keep observations distinct from executable instructions.
- For traffic or contributor changes, read analytics/README.md. Keep consent off by default, dimensions separate and the five-observation daily threshold intact. GitHub Actions owns history.json and contributors.json. Never fabricate gaps, count bots as volunteers or hand-edit credit. Use the workflow on main for an authorized refresh.

## Review

Before staging, inspect the diff for secrets, personal data, unsupported claims and unintended files. Git history and public forks can retain removed content. Run npm ci --ignore-scripts then npm test for implementation or data changes. For a text-only proposal, preview the Markdown and confirm public safety. Record the checks actually performed.

Use the repository pull request template. Open or merge a pull request and publish externally only within the user’s authorization. After a requested deployment, check the workflow, production commit and live page. Report missing data or verification honestly.

For live counts, test UTC rollover, opt-out and archive overlap. Count visible tabs as an estimate only. Keep live results free of category breakdowns and identifiers. Never send synthetic visits to production.
