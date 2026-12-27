# Working on OpenNut

- Read README.md, VALUES.md, CONTRIBUTING.md and .agents/skills/opennut/SKILL.md. Keep all public copy in plain English.
- Use semantic HTML in pages/. Add routes and shared markup in build.mjs. Start each page with one h1 and include an introductory paragraph. Use descriptive links and stable section IDs.
- Deliver static HTML. The only client script is the first-party aggregate counter. Avoid external fonts, other trackers, redundant schema markup and unnecessary dependencies. Keep website/style.css monochrome and justify new rules in the pull request.
- Give illustrations meaningful alt text and intrinsic dimensions. Identify imagined scenes as concepts. Lazy-load below the fold.
- Keep proposals, commitments and verified outcomes distinct. Require a maintainer source for changes to roles, funding, legal status or findings. Never imply affiliation, compensation or a token launch.
- Never commit private data, secrets, raw field recordings, precise locations or identifiable family records. Stop and alert a maintainer if a change would expose them.
- Run node build.mjs and node check.mjs. Review narrow and wide layouts, keyboard access and links. Do not commit dist/ or deploy without authorization.
- Read analytics/README.md before changing counts. Never publish raw events or groups below the daily threshold. Keep history generated, update the ledger only with verified entries, and test with node analytics/test.mjs.

Private incorporation research is documented in interest/README.md. Keep all submissions, contact details and withdrawal codes out of GitHub, analytics and public data. Never treat a response as financial approval or a commitment.

Use the staging branch for the Vercel preview. Run VERCEL_ENV=preview npm test and npm test locally. Verify the preview banner, disabled forms and absence of live counters. Do not copy production credentials into Preview. Merging into main deploys the live site.
