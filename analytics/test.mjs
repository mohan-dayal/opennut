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
