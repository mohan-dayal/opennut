// Run only in a private terminal. Never write responses into the public tree.
import {list,get} from '@vercel/blob'
const applications=process.argv.includes('--applications')
const rows=[]
let cursor
do {
  const page=await list({prefix:applications?'applications-v1/':'interest-v1/',cursor})
  for(const {pathname} of page.blobs) {
    const item=await get(pathname,{access:'private',useCache:false})
    if(!item) continue
    const {received,role,topic,registration,email,ttlDays=90,position,availability,offer,region,farmInvite,referredBy}=await new Response(item.stream).json()
    const expires=new Date(Date.parse(received)+ttlDays*86400000).toISOString().slice(0,10)
    const summary=applications?{position,availability,farmInvite,referredBy}:{topic,registration}
    rows.push({received,role,...summary,expires,contactable:!!email,...(process.argv.includes('--contacts')?{email,region:JSON.stringify(region),offer:JSON.stringify(offer)}:{})})
  }
  cursor=page.cursor
} while(cursor)
console.log('Unverified responses',rows.length)
console.log('Due to expire in 30 days or less',rows.filter(r=>Date.parse(r.expires)<=Date.now()+30*86400000).length)
for(const key of applications?['position','availability']:['topic','registration','contactable']){
  console.log(key,Object.fromEntries([...new Set(rows.map(r=>r[key]))].map(v=>[v,rows.filter(r=>r[key]===v).length])))
}
if(applications){
  const active=new Map(rows.filter(r=>r.farmInvite).map((r,i)=>[r.farmInvite,i+1]))
  const counts={}
  for(const row of rows){
    row.inviter=active.get(row.referredBy)
    row.invitation=active.get(row.farmInvite)
    if(row.inviter)counts[row.inviter]=(counts[row.inviter]??0)+1
    delete row.farmInvite
    delete row.referredBy
  }
  console.log('Farm applications by active invitation (private, unverified)',counts)
}
if(process.argv.includes('--contacts')) console.table(rows)
