import {funding} from './finance.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
const load = name => JSON.parse(readFileSync('website/data/'+name+'.json'))
const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const dateLabel = date => new Date(date).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
const sum = values => values.reduce((a,b)=>a+b,0)
function graph(title,points) {
  if (!points.length) return ''
  const peak = Math.max(1,...points.map(p=>p[1]))
  const start = Date.parse(points[0][0])
  const span = Date.parse(points.at(-1)[0])-start
  const x = date => 45+530*(Date.parse(date)-start)/(span||1)
  const y = n => 130-110*n/peak
  const line = points.map(([date,n],i)=>{
    const connected = i && Date.parse(date)-Date.parse(points[i-1][0])===86400000
    return (connected?'L':'M')+x(date)+' '+y(n)
  }).join(' ')
  const dots = points.map(([date,n])=>'<circle cx="'+x(date)+'" cy="'+y(n)+'" r="3"><title>'+date+' · '+n+'</title></circle>').join('')
  return `<figure><svg viewBox="0 0 600 170" role="img" aria-label="${title}, ${points.length} observations. Latest value ${points.at(-1)[1]}">
  <path d="M45 20H575 M45 130H575" stroke="#bbb"/>
  <text x="35" y="25" text-anchor="end">${peak}</text><text x="35" y="134" text-anchor="end">0</text>
  <path d="${line}" fill="none" stroke="black" stroke-width="2"/>${dots}
  <text x="45" y="156">${points[0][0]}</text>
  ${span?'<text x="575" y="156" text-anchor="end">'+points.at(-1)[0]+'</text>':''}
  </svg><figcaption>${title} · ${points.length===1?'First observation':'UTC'}</figcaption></figure>`
}
function breakdown(days) {
  const regions = new Intl.DisplayNames('en',{type:'region'})
  const sections = []
  for(const [key,title] of Object.entries({country:'Countries',device:'Devices',browser:'Browsers',system:'Operating systems',source:'Referral channels',path:'Pages'})){
    const counts = new Map()
    for(const day of days) for(const [name,n] of Object.entries(day.groups[key]||{})){
      if(Number.isSafeInteger(n) && n>=5) counts.set(name,(counts.get(name)||0)+n)
    }
    if(!counts.size) continue
    const rows = [...counts].sort((a,b)=>b[1]-a[1]).map(([name,n])=>{
      const label = key==='country' && /^[A-Z]{2}$/.test(name)?regions.of(name):name
      return '<tr><th scope="row">'+escape(label)+'</th><td>'+n+'</td></tr>'
    })
    sections.push('<table><caption>'+title+' · '+(key==='path'?'page views':'estimated visits')+'</caption><tbody>'+rows.join('')+'</tbody></table>')
  }
  return sections.join('') || '<p>No groups have reached the publication threshold yet.</p>'
}
function credits(){
  const {people,head}=load('contributors')
  const rows=people.map(({login,commits})=>{
    if(!/^[A-Za-z0-9-]{1,39}$/.test(login) || !Number.isSafeInteger(commits)) throw Error('Invalid public credit')
    return '<tr><th scope="row"><a href="https://github.com/opennut-ai/opennut/commits/main/?author='+login+'">@'+login+'</a></th><td>'+commits+'</td></tr>'
  })
  return `<h3 id="contributors">Volunteer contributions</h3>
<p>${people.length===1?'One GitHub account has contributed':people.length+' GitHub accounts have contributed'} to the project so far, excluding bots.</p>
<table><caption>Public GitHub accounts by authored commits</caption><thead><tr><th scope="col">Volunteer</th><th scope="col">Commits</th></tr></thead><tbody>${rows.join('')}</tbody></table>
<p>We count commits on <a href="https://github.com/opennut-ai/opennut/commits/${escape(head)}/">main at the last snapshot</a> with a linked human GitHub account. Reviews, discussion, offline work and some co-authored changes are outside this count.</p>
<a href="/volunteer/">Volunteer by submitting a proposal →</a>`
}
function actionBars(days){
  const sums=new Map()
  for(const day of days)for(const [key,n] of Object.entries(day.groups.action||{}))if(n>=5)sums.set(key,(sums.get(key)||0)+n)
  const peak=Math.max(...sums.values())
  return [...sums].sort((a,b)=>b[1]-a[1]).map(([name,n])=>`<div class="action-row">${escape(name)} <b>${n}</b><i style="width:${100*n/peak}%"></i></div>`).join('')||'<p>Waiting for qualifying clicks on the film, field plan, GitHub, project links and downloads.</p>'
}
export function dashboard(history=load('history')) {
  const {github,web,start}=history
  const dates=[...new Set([...Object.keys(web),...Object.keys(github)])].sort()
  const last=Object.keys(github).sort().at(-1)
  const g=github[last]
  const days=Object.values(web)
  const end=Object.keys(web).sort().at(-1)
  const points=(series,key)=>dates.filter(d=>series[d]).map(d=>[d,series[d][key]])
  const partial=history.partial
  const recorded=partial?[...days,partial]:days
  const total=key=>recorded.length?sum(recorded.map(d=>d[key])):'Pending'
  const stamp=partial && dateLabel(partial.asOf)+' at '+partial.asOf.slice(11,16)+' UTC'
  const rows=dates.map(d=>[d,web[d]?.visits,web[d]?.views,github[d]?.stars,github[d]?.forks,github[d]?.watchers,github[d]?.openIssues,github[d]?.openPulls,github[d]?.contributors,github[d]?.commits,web[d]?.visibleSeconds,web[d]?.actions])
  writeFileSync('dist/data/daily.csv', ['date_utc,estimated_visits,page_views,stars,forks,watchers,open_issues,open_pull_requests,contributors,authored_commits,visible_seconds,actions',...rows.map(r=>r.join(','))].join('\n')+'\n')
  return `<h1>Public dashboard</h1>
<p>OpenNut’s public research record began on <time datetime="${start}">${dateLabel(start)}</time>, when we opened the GitHub repository. We archive new counts daily.</p>
<nav aria-label="Dashboard"><a href="#reach">Website</a> <a href="#spread">Visitor sources</a> <a href="#community">GitHub</a> <a href="#money">Finances</a> <a href="#archive">Open data</a></nav>
<section id="reach">
{{benchmarks}}
${readFileSync('pages/progress.html','utf8')}
<p id="live-status">Live counts require JavaScript. The saved report follows below.</p>
<dl class="metrics" data-live hidden>
${[['activeTabs','Online now · estimated tabs'],['today.visits','Visits today'],['totals.visits','Total visits'],['totals.sessions','Total opt-ins'],].map(([key,label])=>'<div><dt>'+label+'</dt><dd data-count="'+key+'">—</dd></div>').join('')}
</dl>
<p>Visible seconds measure time in foreground tabs, including idle time. Actions count selected clicks, not completed tasks. We show seconds on days with five opt-ins and actions on days with five clicks. A dash means data is unavailable or below the threshold.</p>
<details><summary>How counting works</summary>
<p>Only visitors who opt in are counted. Use “Show me online” for presence only. A visible tab signals every 15 seconds. We show the higher count from the current and previous intervals. Visits and views require separate analytics consent. Total opt-ins count times sharing began in a tab. One person can contribute more than once. We cannot identify unique people.</p>
<p>Daily counts reset at midnight UTC. Totals start on 27 December 2026. <a href="/privacy/">Measurement and privacy</a></p>
</details>
<h3>What visitors do</h3>
${actionBars(days)}
<p>Each named action needs five clicks on a completed UTC day. Counts start when measurement is enabled. <a href="/data/history.json">Open daily JSON</a> · <a href="/data/daily.csv">Daily CSV</a></p>
<details><summary>Saved daily report</summary>
<p>${partial?'Recorded through <time datetime="'+partial.asOf+'">'+stamp+'</time>.':end?'Recorded through '+dateLabel(end)+'.':'Awaiting the first snapshot.'} Counting began partway through 27 December 2026. Earlier traffic is unknown.</p>
<dl class="metrics"><div><dt>Estimated visits</dt><dd>${total('visits')}</dd></div><div><dt>Page views</dt><dd>${total('views')}</dd></div></dl>
${partial?'<p>The totals include '+partial.visits+' estimated visits and '+partial.views+' page views on '+dateLabel(partial.asOf)+' so far.</p>':''}
${total('views')===0?'<p><strong>No opted-in views recorded at that snapshot.</strong> People may have visited without sharing counts.</p>':''}
<p>We update daily around 02:23 UTC. Charts and breakdowns cover completed days only.${end?'':' The first charts will appear after the first UTC day closes.'}</p>
${graph('Estimated visits per day',points(web,'visits'))}
${graph('Page views per day',points(web,'views'))}
<p>Only opted-in page loads contribute to these figures. We count a visit when sharing begins or a page loads with an external or missing referrer. This estimates arrivals, not unique people. Repeat visits and some automated traffic can raise counts. Blockers and privacy preferences can lower them.</p>
</details><h3>Where interest comes from</h3>
<p>Each group needs at least five observations in a UTC day to appear. These totals include only qualifying days and may be lower than the overall figures. Countries are approximate. <a href="/privacy/">How we count</a></p>
${breakdown(days)}</section>
${readFileSync('pages/spread.html','utf8')}
<section id="community"><h2>GitHub activity</h2>
<p><a href="https://github.com/opennut-ai/opennut">opennut-ai/opennut</a> · ${dateLabel(last)}</p>
<dl class="metrics">${[['Stars',g.stars],['Forks',g.forks],['Watchers',g.watchers],['Open issues',g.openIssues],['Open pull requests',g.openPulls]].map(([k,n])=>'<div><dt>'+k+'</dt><dd>'+n+'</dd></div>').join('')}</dl>
${graph('GitHub stars',points(github,'stars'))}
${credits()}</section>
<section id="money"><h2>Financial record</h2>
<p><a href="/investors/">Outside investment is closed.</a> OpenNut has no bank account. We record verified expenses manually.</p>
${funding()}</section>
<section id="archive"><h2>Open data</h2>
<p><a href="/data/">Open data library</a> · <a href="/data/daily.csv" download>Daily CSV</a> · <a href="/data/history.json">Full history (JSON)</a> · <a href="/data/ledger.json">Ledger (JSON)</a> · <a href="https://github.com/opennut-ai/opennut/tree/main/analytics">Methods and code</a></p>
<p>Browse the <a href="https://github.com/opennut-ai/opennut/tree/main/website/data">GitHub database</a> or check the <a href="https://github.com/opennut-ai/opennut/actions/workflows/dashboard.yml">daily pipeline</a>.</p>
<p>Blank entries mean no observation. GitHub counts are snapshots. The table and daily CSV cover completed UTC days for website traffic. The JSON history also includes the latest partial day.</p>
<table><caption>Latest 30 observations</caption><thead><tr><th scope="col">Date (UTC)</th><th scope="col">Visits</th><th scope="col">Views</th><th scope="col">Stars</th></tr></thead>
<tbody>${rows.slice(-30).reverse().map(([d,v,p,s])=>'<tr><th scope="row">'+d+'</th><td>'+(v??'—')+'</td><td>'+(p??'—')+'</td><td>'+(s??'—')+'</td></tr>').join('')}</tbody></table></section>`
}
