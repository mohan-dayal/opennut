import {createHash,randomBytes,createHmac} from 'node:crypto'
const hash=s=>createHash('sha256').update(s).digest('hex')
const prefix='outreach-v1/'
const id=code=>hash('invite:'+code).slice(0,32)
const serial=code=>hash('private:'+code)
export function branches(entries,root){
  const children=new Map()
  for(const entry of entries){
    if(!entry.parent || !entry.invite) continue
    if(!children.has(entry.parent))children.set(entry.parent,[])
    children.get(entry.parent).push(entry.invite)
  }
  const seen=new Set([root])
  function show(parent){
    let html=''
    for(const child of children.get(parent)||[]){
      if(seen.has(child)) continue
      seen.add(child)
      html+='<li>Signup'+show(child)+'</li>'
    }
    return html?'<ul>'+html+'</ul>':''
  }
  const tree=show(root)
  return '<p>Connected signups · '+(seen.size-1)+'</p>'+tree
}
export async function network(body,store,key){
  if(!key || !body || typeof body!=='object') return [400,'Request unavailable.']
  const {action,code}=body
  if(!['join','view','delete'].includes(action))return [400,'Unknown request.']
  if(action!=='join' && (typeof code!=='string'||!/^[a-f0-9]{48}$/.test(code)))return [400,'Check your receipt.']
  const {blobs,hasMore}=await store.list({prefix,limit:500})
  if(hasMore) return [503,'Register busy. Please try again.']
  // Only the random relationship keys are needed to display a branch.
  const entries=blobs.map(({pathname})=>{
    const [secret,invite,parent]=pathname.slice(prefix.length).split('/')
    return {secret,invite:invite==='none'?null:invite,parent,pathname}
  })
  if(action==='join'){
    const {email,tree,parent,updates}=body
    if(updates!=='yes'||typeof email!=='string'||email.length>254||!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,63}$/.test(email))return [400,'Check your email and consent.']
    const digest=createHmac('sha256',key).update('outreach:'+email.toLowerCase()).digest('hex')
    if(entries.length>=490)return [503,'The register is full.']
    if(entries.some(e=>e.pathname.endsWith('/'+digest)))return [409,'Unable to add this address. If already registered, use your original receipt.']
    const receipt=randomBytes(24).toString('hex')
    const invite=tree==='yes'?id(receipt):null
    const linked=invite&&parent&&entries.some(e=>e.invite===parent)?parent:'none'
    const path=[prefix+serial(receipt),invite||'none',linked,digest].join('/')
    await store.put(path,JSON.stringify({email,consent:'research-news-v1',tree:!!invite,received:new Date().toISOString(),verified:false}),{access:'private',ttlDays:365,allowOverwrite:false,addRandomSuffix:false,contentType:'application/json'})
    return [201,'<p>Interest recorded. Save this private code to view or withdraw your entry. Never share the code.</p><textarea readonly aria-label="Private code">'+receipt+'</textarea>'+link(invite)]
  }
  const entry=entries.find(e=>e.secret===serial(code))
  if(!entry)return [404,'No current record matches this code.']
  if(action==='delete'){
    await store.del(entry.pathname)
    return [200,'Your entry has been deleted.']
  }
  return [200,entry.invite?link(entry.invite)+branches(entries,entry.invite):'You chose research updates only.']
}
function link(invite){
  return invite?'<p>Share only this invitation link</p><textarea readonly aria-label="Invitation">https://opennut.org/#join-'+invite+'</textarea><p>Counts are unverified signups. They do not confer rewards.</p>':''
}
