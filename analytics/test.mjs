import assert from 'node:assert/strict'
import {classify,increment,publish} from './counters.mjs'
import {dashboard} from './dashboard.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const headers = {'user-agent':'Mozilla iPhone Mobile Safari','x-vercel-ip-country':'TH'}
const day={views:0,visits:0,groups:{}}
assert(!classify('/','Direct or unknown',{'user-agent':'Googlebot'}))
assert(!classify('/?name=private','GitHub',headers))
assert(!classify('/','private referrer',headers))
for(let n=0;n<4;n++) increment(day,classify('/','GitHub',headers))
assert(!JSON.stringify(publish(day)).includes('TH'))
increment(day,classify('/','GitHub',headers))
increment(day,classify('/volunteer/','Internal',headers))
const safe=publish(day)
assert.equal(safe.groups.country.TH,5)
assert.equal(safe.views,6)
assert.equal(safe.visits,5)
assert(!JSON.stringify(safe).includes('/volunteer/'))
const csv=readFileSync('dist/data/daily.csv')
try {
  const github=Object.fromEntries(['2026-12-27','2026-12-28'].map((d,i)=>[d,{stars:i,forks:0,watchers:0,openIssues:0,openPulls:0}]))
  const html=dashboard({start:'2026-12-27',github,web:{'2026-12-27':safe,'2026-12-28':{views:0,visits:0,groups:{}}}})
  const partial={asOf:'2026-12-29T02:23:00.000Z',visits:1,views:2}
  const snapshot=dashboard({start:'2026-12-27',github,web:{'2026-12-27':safe},partial})
  assert(snapshot.includes('visits</dt><dd>6') && snapshot.includes('views</dt><dd>8'))
  assert(!readFileSync('dist/data/daily.csv','utf8').includes('2026-12-29'))
  const empty=dashboard({start:'2026-12-27',github,web:{},partial:{...partial,visits:0,views:0}})
  assert(empty.includes('No opted-in views recorded') && !empty.includes('Estimated visits per day'))
  dashboard({start:'2026-12-27',github,web:{'2026-12-27':safe,'2026-12-28':{views:0,visits:0,groups:{}}}})
  assert(html.includes('Thailand')&&html.includes('AED 953.56')&&html.includes('L575'))
  assert(readFileSync('dist/data/daily.csv','utf8').includes('2026-12-28,0,0,1'))
} finally {writeFileSync('dist/data/daily.csv',csv)}

const {contributors}=await import('./contributors.mjs')
const accounts=await contributors(async()=>['one','two','one',null,'bot'].map(login=>({
  author:login?{type:login==='bot'?'Bot':'User',login}:null
})),'head')
assert.deepEqual(accounts,[{login:'one',commits:2},{login:'two',commits:1}])
const archive=JSON.parse(readFileSync('dist/data/archive.json'))
for(const entry of archive.catalog.files) {
  const data=readFileSync('dist/data/'+entry.name,'utf8')
  assert.deepEqual(archive.files[entry.name],entry.name.endsWith('.csv')?data:JSON.parse(data))
}

const {proposalList}=await import('./proposals.mjs')
assert(proposalList([{title:'One < two & three',url:'https://github.com/'}]).includes('One &lt; two &amp; three'))
// Consent tests use isolated browser substitutes and no network.
const {runInNewContext}=await import('node:vm')
const events=[],store=new Map(),handlers={}
const button={closest:()=>({}),addEventListener:(name,fn)=>{handlers[name]=fn}}
const context={
  document:{referrer:'https://github.com/example?private=1',querySelector:()=>button,addEventListener(){}},
  window:{addEventListener(){}},location:{pathname:'/data/',hostname:'opennut.org'},
  navigator:{},URL,fetch:async(url,options)=>events.push([url,options]),
  sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
}
runInNewContext(readFileSync('website/visit.js','utf8'),context)
assert.equal(events.length,0)
handlers.click()
assert.equal(events.length,1)
assert.equal(events[0][1].body,'["/data/","GitHub"]')
handlers.click()
assert.equal(store.size,0)
const fundingPage=readFileSync('dist/investors/index.html','utf8')
assert(fundingPage.includes('AED 36,725.00') && fundingPage.includes('2.6%'))
assert(fundingPage.includes('Outside investment is closed') && !fundingPage.includes('seeking a sponsor'))
const expensesPage=readFileSync('dist/expenses/index.html','utf8')
assert(expensesPage.includes('AED 808.42') && expensesPage.includes('AED 99.00'))
