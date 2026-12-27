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
  document:{visibilityState:'visible',referrer:'https://github.com/example?private=1',querySelector:s=>s==="#consent"?button:null,addEventListener(){}},
  window:{addEventListener(){}},location:{pathname:'/data/',hostname:'opennut.org'},
  navigator:{},setInterval(fn){handlers.pulse=fn},URL,fetch:async(url,options)=>events.push([url,options]),
  sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
}
runInNewContext(readFileSync('website/visit.js','utf8'),context)
assert.equal(events.length,0)
handlers.click()
handlers.pulse()
assert.equal(events.length,2)
assert.equal(events[0][1].body,'["/data/","GitHub",true]')
assert.equal(events[1][1].body,'["online"]')
handlers.click()
assert(![...store.values()].includes('yes'))
handlers.pulse()
assert.equal(events.length,2)
const fundingPage=readFileSync('dist/investors/index.html','utf8')
assert(fundingPage.includes('AED 36,725.00') && fundingPage.includes('2.6%'))
assert(fundingPage.includes('Outside investment is closed') && !fundingPage.includes('seeking a sponsor'))
const expensesPage=readFileSync('dist/expenses/index.html','utf8')
assert(expensesPage.includes('AED 808.42') && expensesPage.includes('AED 99.00'))

const {record,live}=await import('./live.mjs')
const midnight=Date.parse('2026-12-29T00:00:10Z')
const yesterday={views:0,visits:0,groups:{}}
record(yesterday,{page:classify('/','GitHub',headers),first:true})
record(yesterday,{slot:Math.floor(midnight/15000)-1})
assert(!('active' in publish(yesterday)))
const history={start:'2026-12-27',web:{'2026-12-27':safe},partial:{views:99,visits:99}}
const mockRead=async date=>({day:date==='2026-12-28'?yesterday:{views:0,visits:0}})
const result=await live(history,mockRead,midnight)
assert.deepEqual(result.today,{visits:0,views:0})
assert.deepEqual(result.totals,{visits:6,views:7,sessions:1})
assert.equal(result.activeTabs,1)
const current={views:0,visits:0,groups:{}}
const slot=Math.floor(midnight/15000)
const readNow=async date=>date==='2026-12-29'?{day:current}:mockRead(date)
record(current,{slot})
assert.equal((await live(history,readNow,midnight)).activeTabs,1)
record(current,{slot})
assert.equal((await live(history,readNow,midnight)).activeTabs,2)
assert.equal((await live(history,readNow,midnight+15000)).activeTabs,2)
assert.equal((await live(history,readNow,midnight+30000)).activeTabs,0)
assert(!('pulses' in publish(current)))
assert.equal(result.week,1)
assert.equal(result.month,6)
history.web['2026-12-28']=publish(yesterday)
const later=await live(history,mockRead,midnight+60000)
assert.equal(later.activeTabs,0)
assert.deepEqual(later.totals,result.totals)

const {register}=await import('../interest/register.mjs')
const records=new Map()
const storage={
  list:async()=>({blobs:[]}),
  put:async(path,value,options)=>{
    assert.equal(options.access,'private')
    assert.equal(options.ttlDays,90)
    records.set(path,value)
  },
  del:async path=>records.delete(path)
}
const form={role:'individual',topic:'investor',registration:'required',email:'test@example.org'}
assert.equal((await register(form,storage))[0],400)
assert.equal(records.size,0)
const receipt=await register({...form,consent:'yes',extra:'ignore'},storage)
assert.equal(receipt[0],201)
assert(!JSON.stringify(receipt).includes(form.email))
assert(!JSON.stringify([...records]).includes(receipt[2]))
assert(!JSON.stringify([...records]).includes('ignore'))
assert.equal((await register({action:'withdraw',code:'bad'},storage))[0],400)
assert.equal(records.size,1)
assert.equal((await register({action:'withdraw',code:receipt[2]},storage))[0],200)
assert.equal(records.size,0)

const pilot=JSON.parse(readFileSync('dist/data/pilot-01.json'))
const pilotPage=readFileSync('dist/pilot/index.html','utf8')
assert.equal(pilot.results,null)
assert(classify('/pilot/','GitHub',headers))
assert.equal(Object.values(pilot.groups).flat().length,34)
for (const [name,unit,value,ref] of Object.values(pilot.groups).flat()) {
  assert(value>=0 && (ref===null || ref>0))
  assert(pilotPage.includes(name) && pilotPage.includes(unit))
}
assert(pilotPage.includes('13 kcal</td><td>0.65%'))
assert(pilotPage.includes('45 mg</td><td>50%'))
assert.equal(archive.files['pilot-01-log.csv'].trim().split('\n').length,1)

const budget=archive.files['pilot-01-budget.json']
const sum=Object.values(budget.stages).flat().reduce((s,[,n,p])=>s+n*p,0)
assert.equal(sum,42708)
for(const price of ['49,115','60,155','27,621','34,521']) assert(pilotPage.split('฿'+price).length>=3)
for(const kind of ['plants','environment','capture','actions']) assert.equal(archive.files['pilot-01-'+kind+'.csv'].trim().split('\n').length,1)
const fieldbook=readFileSync('dist/data/pilot-01-fieldbook.html','utf8')
assert(!fieldbook.includes('<script') && !fieldbook.includes('src="/'))
assert.equal(fieldbook.match(/data:image\/svg\+xml/g).length,2)
for(const [name,data] of Object.entries(archive.files)){
  if(!name.startsWith('pilot-01')) continue
  assert(fieldbook.includes('download="'+name+'"'))
  assert(fieldbook.includes(readFileSync('dist/data/'+name).toString('base64')))
}
assert.equal(archive.files['pilot-01-transfer.json'].autonomous_execution_authorized,false)
const yearlyStore={...storage,put:async(path,value,options)=>{
  assert.equal(options.ttlDays,365)
  assert.equal(options.access,'private')
  records.set(path,value)
}}
const application={position:'uae-farm',role:'individual',email:form.email,availability:'month',offer:'Test for validation'}
assert.equal((await register(application,yearlyStore,true))[0],400)
const submitted=await register({...application,consent:'yes-365'},yearlyStore,true)
assert.equal(submitted[0],201)
assert([...records.keys()][0].startsWith('applications-v1/'))
await register({action:'withdraw',code:submitted[2]},yearlyStore)
assert.equal(records.size,1)
await register({action:'withdraw',code:submitted[2]},yearlyStore,true)
assert.equal(records.size,0)
assert.equal((await register({...form,consent:'yes-365'},yearlyStore))[0],201)
assert(classify('/roles/','Internal',headers))
assert(!JSON.stringify(archive).includes('test@example.org'))

const {network}=await import('../interest/network.mjs')
const contacts=new Map()
const mock={
  list:async()=>({blobs:[...contacts.keys()].map(pathname=>({pathname}))}),
  put:async(path,data,opts)=>{
    assert.equal(opts.access,'private')
    assert.equal(opts.ttlDays,365)
    assert(!path.includes('@'))
    contacts.set(path,data)
  },
  del:async path=>contacts.delete(path)
}
const signup=async (name,parent='',tree='yes')=>{
  const [status,html]=await network({action:'join',email:name+'@example.org',tree,parent,updates:'yes'},mock,'test-only')
  assert.equal(status,201)
  assert(!html.includes('@example.org'))
  return {receipt:html.match(/[a-f0-9]{48}/)[0],invite:html.match(/#join-([a-f0-9]{32})/)?.[1]}
}
const parent=await signup('first')
const child=await signup('second',parent.invite)
await signup('third',child.invite)
await signup('no-tree',parent.invite,'')
const manage=(action,code)=>network({action,code},mock,'test-only')
const tree=(await manage('view',parent.receipt))[1]
assert(tree.includes('signups · 2')&&!tree.includes(child.invite)&&!tree.includes('@example.org'))
assert.equal((await manage('delete',child.receipt))[0],200)
assert((await manage('view',parent.receipt))[1].includes('signups · 0'))
assert.equal((await manage('view',child.receipt))[0],404)
assert.equal((await network({action:'join',email:'test@example.org'},mock,'test-only'))[0],400)
assert.equal((await network({action:'join',email:'first@example.org',updates:'yes'},mock,'test-only'))[0],409)

// Keep sub-threshold action categories and engagement out of the public response.
const engagement={views:5,visits:5,sessions:4,seconds:123,groups:{}}
for(let i=0;i<4;i++)record(engagement,{action:'Play film'})
const sampleActivity=()=>live(history,async()=>({day:engagement}),midnight+60000)
assert.deepEqual((await sampleActivity()).activity,{seconds:null,actions:null})
engagement.sessions++
record(engagement,{action:'Open pilot'})
assert.deepEqual((await sampleActivity()).activity,{seconds:123,actions:5})
assert.deepEqual(publish(engagement).groups.action,{})
record(engagement,{action:'Play film'})
assert.equal(publish(engagement).groups.action['Play film'],5)
assert(!JSON.stringify(await sampleActivity()).includes('Play film'))

// Farm introductions require two opt-ins. Never use a real application store in CI.
{
  const files=new Map()
  const db={
    list:async()=>({blobs:[...files.keys()].map(pathname=>({pathname}))}),
    get:async key=>({stream:files.get(key)}),
    put:async(key,value,opts)=>{assert.equal(opts.access,'private');assert.equal(opts.ttlDays,365);files.set(key,value)},
    del:async key=>files.delete(key)
  }
  const apply=values=>register({...application,consent:'yes-365',position:'farm-partner',...values},db,true)
  assert(classify('/farms/','Internal',headers))
  const inviter=await apply({position:'farm-intro',inviteFarm:'yes'})
  assert.match(inviter[3],/^[a-f0-9]{32}$/)
  assert(!inviter[2].includes(inviter[3]))
  const farm={email:'farm@example.org',region:'Broad region',farmRef:inviter[3]}
  const latest=()=>JSON.parse([...files.values()].at(-1))
  assert.equal((await apply(farm))[0],201)
  assert.equal(latest().referredBy,null)
  assert.equal((await apply({...farm,farmCredit:'yes'}))[0],201)
  assert.equal(latest().referredBy,inviter[3])
  assert.equal(latest().region,farm.region)
  await apply({...farm,farmCredit:'yes',email:application.email})
  assert.equal(latest().referredBy,null)
  assert.equal((await apply({...farm,region:'a'.repeat(71)}))[0],400)
  assert.equal((await apply({...farm,farmCredit:'yes',position:'farm-device'}))[0],400)
  await register({action:'withdraw',code:inviter[2]},db,true)
  assert.equal((await apply({...farm,farmCredit:'yes'}))[0],201)
  assert.equal(latest().referredBy,null)
  for (const position of ['farm-device','farm-record','farm-grow'])assert.equal((await apply({position}))[0],201)
}
