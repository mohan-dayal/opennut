import {audience,film} from './analytics/launch.mjs'
import {roles,options} from './interest/roles.mjs'
import { costing } from './analytics/budget.mjs'
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import { proposals, proposalList } from './analytics/proposals.mjs'
import { catalog } from './analytics/catalog.mjs'
import { funding, expenseChart } from './analytics/finance.mjs'
import { nutrition } from './analytics/pilot.mjs'
import { dashboard } from './analytics/dashboard.mjs'

import {topics} from './community/topics.mjs'
const preview = process.env.VERCEL_ENV === 'preview'
const practice = preview || process.env.COMMUNITY_ENABLED !== 'yes'
const join = readFileSync('pages/join.html','utf8')
  .replace('{{topics}}',topics.map(t=>'<option>'+t+'</option>').join(''))
  .replace('id="poll" hidden',preview||(!practice&&process.env.COMMUNITY_POLL==='yes')?'id="poll"':'id="poll" hidden')
  .replace('id="enrol" hidden',practice?'id="enrol" data-practice hidden':'id="enrol" hidden')
  .replace('name="email" required',practice?'name="email" value="grower@example.org" readonly required':'name="email" required')
  .replace('Join the research community',practice?'Try joining the community':'Join the research community')
  .replace('Follow the farm trial, receive project news and invite others.',practice?'Try the invitation process with a sample account. Real email registration is closed.':'Follow the farm trial, receive project news and invite others.')
const repo = 'https://github.com/opennut-ai/opennut'
const ideas = proposals(repo)
const origin = process.env.SITE_URL || 'https://opennut.org'
const pages = {
  '': ['Research', 'An ark for farming knowledge'],
  uae: ['UAE setup','UAE setup partners for OpenNut'],
  share: ['Share','Share OpenNut'],
  community: ['Community','OpenNut community ideas and collaboration'], 
  roles: ['Open roles', 'Open volunteer and partner roles'],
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
  const body = key === 'dashboard' ? dashboard() : readFileSync('pages/' + (key || 'index') + '.html', 'utf8').replaceAll('{{topics}}',topics.map(t=>'<li>'+t+'</li>').join('')).replaceAll('{{film}}',film).replaceAll('{{filmCaption}}',process.env.LAUNCH_VIDEO_ID?'Amal Jose Alex · Sharjah, UAE · <a href="#message">Read the message</a>':'A possible research plot · Concept illustration').replaceAll('{{roles}}',roles).replaceAll('{{options}}',options).replaceAll('{{nutrition}}',nutrition).replaceAll('{{costing}}',costing).replaceAll('{{repo}}', repo).replaceAll('{{funding}}',()=>funding(2)).replaceAll('{{expenses}}',expenseChart).replaceAll('{{proposals}}',()=>proposalList(ideas)).replaceAll('{{count}}',String(JSON.parse(readFileSync('website/data/observations.json')).length))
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
<meta name="referrer" content="strict-origin-when-cross-origin">
${preview?'<meta name="robots" content="noindex,nofollow">':''}
<script defer src="/visit.js"></script>
</head>
<body${preview?' data-preview="true"':''}${practice?' data-practice':''}>
${preview?'<aside><strong>OpenNut staging</strong> · Review only. Submissions and visit recording are disabled.</aside>':''}
<header>
<a class="brand" href="/"><img src="/assets/nut.svg" width="44" height="42" alt="">OpenNut</a>
<nav aria-label="Main">${['community','pilot','dashboard','data'].map(k => link(k,key)).join(' ')}</nav>
<div class="reach">
${audience()}
<details id="site-menu">
<summary aria-label="Menu"><svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14"/></svg></summary>
<nav class="flyout" aria-label="Explore OpenNut">
<div class="small-nav">${['pilot','dashboard','data'].map(k => link(k,key)).join(' ')}</div>
${['community','volunteer','roles','uae','industries','expenses','investors'].map(k => link(k,key)).join(' ')}
<a href="${repo}">GitHub</a>
</nav></details>
</div></header>
<main>
${(preview?body.replaceAll(/<form [^>]+>/g,'<fieldset disabled>').replaceAll('</form>','</fieldset>'):body).replace('{{benchmarks}}',()=>readFileSync('pages/benchmarks.html','utf8')).replace('{{join}}',()=>join).replace('Join the community',practice?'Try the community demo':'Join the community')}</main>
<footer>
<span>OpenNut · Inception stage</span>
<nav aria-label="More">${link('community',key)} ${link('industries',key)} ${link('investors',key)} ${link('expenses',key)} ${link('privacy',key)}
<a href="${repo}/blob/main/LICENSE">MIT license</a>
<a href="${repo}/blob/main/CONTRIBUTING.md">Contribute ↗</a></nav>
<p hidden id="choice"><span id="consent-info">Share online status, visits, views, visible time and selected clicks? Time is also saved in this tab. For presence alone, open the online count and choose “Show me online”.</span> <a href="/privacy/">Privacy</a> <button type="button" id="consent">Allow counts</button> <button type="button" id="decline">Decline</button></p>
</footer>
</body>
</html>
`)
}
writeFileSync('dist/sitemap.xml', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  paths.map(k => '<url><loc>' + origin + path(k) + '</loc></url>').join('\n') + '\n</urlset>\n')
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')

catalog(origin,paths.map(path),repo,ideas)

// Field teams can take one script-free file to a plot with no connection.
const pilotHtml=readFileSync('dist/pilot/index.html','utf8').split('<main>')[1].split('</main>')[0]
const offline=pilotHtml
  .replace('<p><a download href="/data/pilot-01-fieldbook.html">Save the offline field guide and templates</a></p>','')
  .replaceAll('<details>','<details open>')
  .replace(/src="(\/assets\/[a-z]+\.svg)"/g,(_,path)=>'src="data:image/svg+xml;base64,'+readFileSync('dist'+path).toString('base64')+'"')
  .replace(/href="\/data\/(pilot-01[\w.-]*\.(csv|json))"/g,(_,file,ext)=>{
    const mime=ext==='csv'?'text/csv':'application/json'
    return 'download="'+file+'" href="data:'+mime+';base64,'+readFileSync('dist/data/'+file).toString('base64')+'"'
  })
  .replaceAll('" download>', '">')
  .replaceAll('href="/','href="'+origin+'/')
writeFileSync('dist/data/pilot-01-fieldbook.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>OpenNut · Pilot 01 field guide</title><style>${readFileSync('website/style.css','utf8')}</style></head>
<body><main><small>OpenNut · Offline edition</small>
<p>Save this file locally. The figures and pilot downloads are embedded. References and community links require a connection. Check the <a href="${origin}/pilot/">online edition</a> for revisions.</p>
${offline}</main></body></html>`)
