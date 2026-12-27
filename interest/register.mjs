import {randomBytes,createHash} from 'node:crypto'
import {positions} from './roles.mjs'
const path=(prefix,code)=>prefix+createHash('sha256').update(code).digest('hex')+'.json'
// Public invitation handles are separate from application paths and deletion codes.
const inviteFor=pathname=>createHash('sha256').update('farm-invite:'+pathname).digest('hex').slice(0,32)
const oneOf=(value,allowed)=>typeof value==='string' && allowed.includes(value)
export async function register(body,store,application=false) {
  const prefix=application?'applications-v1/':'interest-v1/'
  if (!body || typeof body!=='object') return [400,'Invalid form.']
  if (body.action==='withdraw') {
    if (typeof body.code!=='string' || !/^[a-f0-9]{48}$/.test(body.code)) return [400,'Check your 48-character withdrawal code.']
    await store.del(path(prefix,body.code))
    return [200,'Any response matching that code has been deleted.']
  }
  const {role,topic,registration,email='',consent,position,availability,offer}=body
  // An older funding form may still be open. Honour its shorter notice.
  const ttlDays=!application && consent==='yes'?90:365
  const valid=application ? (
    positions.some(([id])=>id===position) && oneOf(availability,['now','month','later']) &&
    typeof offer==='string' && offer.trim().length>0 && offer.length<=600 && !!email
  ) : (oneOf(topic,['investor','grant','equipment','advice']) &&
      oneOf(registration,['required','helpful','unsure','unnecessary']))
  if (!oneOf(role,['individual','organization']) ||
      !valid ||
      (ttlDays===365 && consent!=='yes-365') || typeof email!=='string' ||
      (email && (email.length>254 || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,63}$/.test(email)))) {
    return [400,'Check your selections, email and consent.']
  }
  const region=application ? (body.region??'') : ''
  if(typeof region!=='string'||region.length>70||/[\x00-\x1f\x7f]/.test(region))return [400,'Check the broad region.']
  const {blobs}=await store.list({prefix,limit:500})
  if(blobs.length>=500) return [503,'The register is full. Please try again later.']
  const code=randomBytes(24).toString('hex')
  const filename=path(prefix,code)
  const invitation=application && body.inviteFarm==='yes' ? inviteFor(filename) : null
  let referredBy=null
  if(application && body.farmCredit==='yes'){
    if(!['farm-partner','uae-farm'].includes(position)||typeof body.farmRef!=='string'||!/^[0-9a-f]{32}$/.test(body.farmRef))
      return [400,'Choose a farm partnership and a valid invitation or clear referral credit.']
    const source=blobs.find(({pathname})=>inviteFor(pathname)===body.farmRef)
    if(source){
      const item=await store.get(source.pathname,{access:'private',useCache:false})
      if(item?.stream){
        const inviter=await new Response(item.stream).json()
        if(inviter.farmInvite===body.farmRef && inviter.email.toLowerCase()!==email.toLowerCase() &&
          Date.parse(inviter.received)+inviter.ttlDays*86400000>Date.now())referredBy=body.farmRef
      }
    }
  }
  const record=application ?
    {received:new Date().toISOString(),role,position,availability,offer:offer.trim(),email,consent:'application-v2',ttlDays,region:region.trim(),farmInvite:invitation,referredBy} :
    {received:new Date().toISOString(),role,topic,registration,email,consent:ttlDays===365?'research-v2':'research-v1',ttlDays}
  await store.put(filename,JSON.stringify(record),{access:'private',addRandomSuffix:false,
    allowOverwrite:false,ttlDays,contentType:'application/json'})
  const note=application && body.farmCredit==='yes' && !referredBy?' We could not match the invitation. Your application stands independently.':''
  return [201,'Your response was recorded.'+note+' Save this private withdrawal code now. We cannot show it again.',code,invitation]
}
