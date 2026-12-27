import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {member} from './members.mjs'
import {merge,metrics,increment} from './db.mjs'
import {publish} from '../analytics/counters.mjs'
const sql=new PGlite()
await sql.exec(readFileSync('community/schema.sql','utf8'))
const now=Date.now(),date=new Date(now).toISOString().slice(0,10)
const call=(b,poll=true)=>sql.transaction(c=>member(c,b,{key:'test',ip:'local',now,poll}))
const create=async(i,parent)=>{
  const email=i+'@example.org'
  const [status,,mail]=await call({action:'request',email})
  assert.equal(status,202)
  const verify={action:'verify',email,pin:mail.pin,updates:'yes',tree:'yes',parent,topic:'Farming',country:'TH'}
  assert.equal((await call({...verify,pin:'zz'}))[0],400)
  const [ok,info]=await call(verify,i<5)
  assert.equal(ok,200)
  assert(!JSON.stringify(info).includes(email))
  assert.equal((await call(verify))[0],400)
  return info
}
const root=await create(0)
const child=await create(1,root.invite)
for(let i=2;i<=5;i++)await create(i,child.invite)
const view=async code=>(await call({action:'view',code}))[1]
assert.deepEqual((await view(root.code)).parents,[0,1,1,1,1])
const again=await create(0,child.invite)
assert.equal(again.created,false)
assert.equal(root.invite,again.invite)
assert((await view(root.code)).error)
assert((await call({action:'delete',code:child.code}))[1].removed)
assert.deepEqual((await view(again.code)).parents,[])
const empty=()=>({groups:{},views:0,visits:0})
await increment(sql,date,metrics({seconds:25}))
assert.equal(publish(await merge(sql,date,empty())).visibleSeconds,undefined)
const page={path:'/',country:'AE',source:'Shared link'}
await Promise.all(Array.from({length:100},()=>increment(sql,date,metrics({page,minute:100,first:true}))))
const result=publish(await merge(sql,date,empty()))
assert.equal(result.visibleSeconds,25)
assert.equal(result.views,100)
assert.deepEqual(result.groups.channel,{Invited:5})
assert.deepEqual(result.groups.region,{TH:5})
assert.equal(result.groups.topic.Farming,5)
assert.equal(result.groups.country.AE,100)
assert(!JSON.stringify(result).includes(root.invite))
await sql.exec("UPDATE members SET joined=now()-interval '366 days';SELECT prune_opennut()")
assert((await view(again.code)).error)
await sql.close()
console.log('Private signup, recovery, tree, expiry and aggregate counter checks passed')
