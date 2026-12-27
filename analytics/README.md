# Public dashboard

The archive starts with the public repository on 27 December 2026 UTC. The first website day is partial. Do not extrapolate or replace missing observations with zero.

## Collection

Only after explicit opt-in for the tab, the deferred script in website/visit.js sends a known path and a broad source category to the same origin. Add new paths to counters.mjs. A page view is an accepted page load. An estimated visit is a first opt-in or a load with no known internal referrer. Reloads, blocked scripts, privacy settings, automation, missing referrers, network failures, country estimates, device classification and service quotas can all change the counts. They are unsuitable for identifying people.

The production count function uses a private Vercel Blob store. Staging counters expire after 30 days. The public GitHub archive is permanent. Each UTC date has one JSON file with separate histograms and totals. Conditional writes prevent concurrent updates from silently replacing each other. Each category is released only on days with at least five observations. This is a reporting threshold, not a guarantee of anonymity. The report API requires REPORT_KEY and rejects future days. For the current day it returns only a timestamp and two totals. Each run replaces history.partial. Never append partial counts to history.web or daily.csv. The dashboard adds them once to the headline totals. Keep the store token in production only and the report key in production and GitHub Actions secrets only.

## Daily archive

The Daily public dashboard workflow starts around 02:23 UTC or manually from Actions on main. It backfills missing completed days within the 30-day counter window from the report API, takes a current public GitHub snapshot and commits website/data/history.json and website/data/contributors.json. GitHub Actions can delay or suspend scheduled runs. Check the last workflow result and restart from Actions after inactivity. Missing completed-day counters stay blank. The next run retries within the backfill window. GitHub snapshot gaps stay blank. A rerun replaces the current GitHub snapshot, never a completed website day.

The build writes the dashboard and daily.csv from versioned JSON. Use git clone --mirror for an offline copy of published history. No host credentials are needed to rebuild the public site. Preserve the Git history as well as the JSON files.

## Finances

Amounts in website/data/ledger.json are integer hundredths of AED or USD. Types are expense, income and personal_budget. The budget is held personally and excluded from income. The chart compares USD and AED at a stated planning rate and makes no assumption about reimbursement. A null date means unknown. Use a reviewed pull request for transactions, reconcile against a receipt and update the linked expense or funding page. Record any future transfer separately and review account status and chart labels before publication. Never commit bank details or original invoices. No automated access to financial accounts is used.

Run node build.mjs, node check.mjs and node analytics/test.mjs. Install the locked npm dependencies with npm ci for the server functions and JSON Schema validation. The public site builds without them.

## Data releases

Run npm ci and node analytics/validate.mjs before field releases. Use public aliases, never personal identifiers. Verify consent, provenance, privacy and reuse rights outside GitHub first. The validator checks shape and links only. Never put private or unreviewed material into Git or a pull request.

## Live counts

GET /api/live returns asOf (UTC), activeTabs estimated by the larger of the current and previous 15-second buckets, today (visits and views), and totals (visits, views and sessions). Sessions count opt-in starts. The website requests public numbers every five seconds while visible. Responses may be edge cached for two seconds. Reads do not count as views. Keep consent versioned and off by default. After consent, a visible tab checks every 2.5 seconds and sends at most one presence signal per 15-second interval. Show me online opts into presence alone. Hide me stops presence. Stop sharing counts disables both. Tab duplication, clock differences, re-enrollment, network failures and automated requests can affect estimates. These are unaudited signals, never unique people or evidence of investment demand.

Only aggregate interval counts enter private storage. Never include interval buckets in historical reports or publish live breakdowns. Combine completed GitHub days with unarchived counters within the storage window. Never add history.partial to live totals. Check the daily workflow for gaps before counters expire.

The green header indicator reads the public totals every five seconds. Preview can read production aggregates without write credentials. Country summaries come from the published daily archive, never the live stream. No age data is collected. A #shared or invitation link can add a broad Shared link arrival only with consent. No invite code enters the counters. Decline and withdrawal keep measurement off for the tab.

With DATABASE_URL configured the counter writes sharded SQL aggregates and adds prior Blob totals on reads. See community/README.md before switching. Consent v5 includes allowlisted action counts and visible seconds, held in session storage and sent in capped intervals. UTC days require five session starts to publish visibleSeconds. Total actions need five daily clicks. Each action category needs five on a completed day. GET /api/live includes activity and unarchived trend rows, without category data. Missing figures are null. Never add the partial snapshot twice. Signup channel, generation, optional region and topic use separate five-observation groups. Region is volunteered signup country. Country is a visit estimate. Never cross-tabulate. Invite links, membership codes and addresses are excluded. Public counts use UTC including Monday week boundaries. A local clock is display only.
