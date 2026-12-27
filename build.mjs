import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import { proposals, proposalList } from './analytics/proposals.mjs'
import { catalog } from './analytics/catalog.mjs'
import { funding, expenseChart } from './analytics/finance.mjs'
import { nutrition } from './analytics/pilot.mjs'
import { dashboard } from './analytics/dashboard.mjs'

const repo = 'https://github.com/opennut-ai/opennut'
const ideas = proposals(repo)
const origin = process.env.SITE_URL || 'https://opennut.org'
const pages = {
  '': ['Research', 'An ark for farming knowledge'],
  pilot: ['Pilot 01', 'Baby bok choy pilot in Chiang Mai'],
  industries: ['Applications', 'Four possible uses for open farm records'],
  volunteer: ['Volunteer', 'Volunteer with the Chiang Mai research project'],
  investors: ['Funding', 'OpenNut funding and personal budget'],
  expenses: ['Expenses', 'OpenNut project expenses'],
  dashboard: ['Dashboard', 'OpenNut public dashboard'],
  data: ['Open data', 'OpenNut public records and field observation schema'],
  coin: ['Coin proposal', 'Status of the proposed OpenNut coin'],
  privacy: ['Privacy', 'Privacy and participation in OpenNut research']
}
const paths = Object.keys(pages)
const path = key => key ? '/' + key + '/' : '/'
const link = (key, active) => '<a href="' + path(key) + '"' +
  (key === active ? ' aria-current="page"' : '') + '>' + pages[key][0] + '</a>'

cpSync('website', 'dist', { recursive: true })
for (const key of paths) {
  const body = key === 'dashboard' ? dashboard() : readFileSync('pages/' + (key || 'index') + '.html', 'utf8').replaceAll('{{nutrition}}',nutrition).replaceAll('{{repo}}', repo).replaceAll('{{funding}}',()=>funding(2)).replaceAll('{{expenses}}',expenseChart).replaceAll('{{proposals}}',()=>proposalList(ideas)).replaceAll('{{count}}',String(JSON.parse(readFileSync('website/data/observations.json')).length))
  const directory = 'dist' + path(key)
  mkdirSync(directory, {recursive: true})
  writeFileSync(directory + 'index.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pages[key][1]} | OpenNut</title>
<meta name="description" content="${pages[key][1]}. ${body.match(/<p>(.*?)<\/p>/s)[1].replace(/<[^>]+>/g, '')}">
<link rel="canonical" href="${origin + path(key)}">
<link rel="describedby" type="application/json" href="/data/catalog.json">
<link rel="icon" href="/assets/nut.svg">
<link rel="stylesheet" href="/style.css">
<script defer src="/visit.js"></script>
</head>
<body>
<header>
<a class="brand" href="/"><img src="/assets/nut.svg" width="44" height="42" alt="">OpenNut</a>
<nav aria-label="Main">${['','industries','volunteer','investors','expenses','dashboard','data'].map(k => link(k,key)).join(' ')} <a href="${repo}">GitHub ↗</a></nav>
</header>
<main>
${body}</main>
<footer>
<span>OpenNut · Inception stage</span>
<nav aria-label="More">${link('coin',key)} ${link('privacy',key)}
<a href="${repo}/blob/main/LICENSE">MIT license</a>
<a href="${repo}/blob/main/CONTRIBUTING.md">Contribute ↗</a></nav>
<p hidden>Share live counts of visits, visible tabs and page views, plus daily country, device, browser and referral summaries in the <a href="/dashboard/">public dashboard</a>? <a href="/privacy/">Details</a> <button type="button" id="consent">Allow aggregate counts</button></p>
</footer>
</body>
</html>
`)
}
writeFileSync('dist/sitemap.xml', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  paths.map(k => '<url><loc>' + origin + path(k) + '</loc></url>').join('\n') + '\n</urlset>\n')
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')

catalog(origin,paths.map(path),repo,ideas)
