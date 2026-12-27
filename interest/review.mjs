// Run only in a private terminal. Never write responses into the public tree.
import {list,get} from '@vercel/blob'
const rows=[]
let cursor
do {
  const page=await list({prefix:'interest-v1/',cursor})
  for(const {pathname} of page.blobs) {
    const item=await get(pathname,{access:'private',useCache:false})
    if(!item) continue
    const {received,role,topic,registration,email}=await new Response(item.stream).json()
    rows.push({received,role,topic,registration,contactable:!!email,...(process.argv.includes('--contacts')?{email}:{})})
  }
  cursor=page.cursor
} while(cursor)
console.log('Unverified responses',rows.length)
for(const key of ['topic','registration','contactable']){
  console.log(key,Object.fromEntries([...new Set(rows.map(r=>r[key]))].map(v=>[v,rows.filter(r=>r[key]===v).length])))
}
if(process.argv.includes('--contacts')) console.table(rows)
