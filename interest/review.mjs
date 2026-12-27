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
    const {received,role,topic,registration,email,ttlDays=90,position,availability,offer}=await new Response(item.stream).json()
    const expires=new Date(Date.parse(received)+ttlDays*86400000).toISOString().slice(0,10)
    const summary=applications?{position,availability}:{topic,registration}
    rows.push({received,role,...summary,expires,contactable:!!email,...(process.argv.includes('--contacts')?{email,offer:JSON.stringify(offer)}:{})})
  }
  cursor=page.cursor
} while(cursor)
console.log('Unverified responses',rows.length)
console.log('Due to expire in 30 days or less',rows.filter(r=>Date.parse(r.expires)<=Date.now()+30*86400000).length)
for(const key of applications?['position','availability']:['topic','registration','contactable']){
  console.log(key,Object.fromEntries([...new Set(rows.map(r=>r[key]))].map(v=>[v,rows.filter(r=>r[key]===v).length])))
}
if(process.argv.includes('--contacts')) console.table(rows)
