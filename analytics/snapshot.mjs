import {readFileSync, writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {contributors} from './contributors.mjs'
const file='website/data/history.json'
const history=JSON.parse(readFileSync(file))
const iso=d=>d.toISOString().slice(0,10)
const today=iso(new Date())
async function json(url,token) {
  const response=await fetch(url,{redirect:'error',headers:token?{authorization:'Bearer '+token}:{}})
  if (!response.ok) throw Error(url+' returned '+response.status)
  return response.json()
}
const base='https://api.github.com/repos/opennut-ai/opennut'
const github=path=>json(base+path,process.env.GITHUB_TOKEN)
const repo=await github('')
let openPulls=0
for(let page=1;;page++) {
  const batch=await github('/pulls?state=open&per_page=100&page='+page)
  openPulls+=batch.length
  if(batch.length<100) break
}
const head=(await github('/git/ref/heads/main')).object.sha
const people=await contributors(github,head)
const commits=people.reduce((n,p)=>n+p.commits,0)
history.lastSnapshot=new Date().toISOString()
history.github[today]={stars:repo.stargazers_count,forks:repo.forks_count,watchers:repo.subscribers_count,
  openIssues:repo.open_issues_count-openPulls,openPulls,contributors:people.length,commits}

for (const n of Object.values(history.github[today])) assert(Number.isSafeInteger(n)&&n>=0)
for(let t=new Date(history.start+'T00:00:00Z');iso(t)<today;t.setUTCDate(t.getUTCDate()+1)){
  const date=iso(t)
  if(history.web[date] || Date.parse(today)-t.getTime()>=30*86400000) continue
  const day=await json('https://opennut.org/api/report?date='+date,process.env.REPORT_KEY)
  if(day===null)continue
  for(const n of [day.views,day.visits,day.sessions]) assert(Number.isSafeInteger(n)&&n>=0)
  assert(day.visits<=day.views)
  for(const group of Object.values(day.groups)) for(const n of Object.values(group)) assert(Number.isSafeInteger(n)&&n>=5)
  history.web[date]=day
}
// Keep the partial UTC day out of the final archive and daily CSV.
const {asOf,views,visits}=await json('https://opennut.org/api/report?date='+today,process.env.REPORT_KEY)
assert(asOf.slice(0,10)===today && new Date(asOf).toISOString()===asOf)
assert(Number.isSafeInteger(views) && Number.isSafeInteger(visits) && views>=visits && visits>=0)
history.partial={asOf,views,visits}
writeFileSync('website/data/contributors.json',JSON.stringify({asOf:history.lastSnapshot,head,people},null,2)+'\n')
writeFileSync(file,JSON.stringify(history,null,2)+'\n')
