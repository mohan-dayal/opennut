import {randomBytes,createHash} from 'node:crypto'
import {positions} from './roles.mjs'
const path=(prefix,code)=>prefix+createHash('sha256').update(code).digest('hex')+'.json'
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
  const {blobs}=await store.list({prefix,limit:500})
  if(blobs.length>=500) return [503,'The register is full. Please try again later.']
  const code=randomBytes(24).toString('hex')
  const record=application ?
    {received:new Date().toISOString(),role,position,availability,offer:offer.trim(),email,consent:'application-v1',ttlDays} :
    {received:new Date().toISOString(),role,topic,registration,email,consent:ttlDays===365?'research-v2':'research-v1',ttlDays}
  await store.put(path(prefix,code),JSON.stringify(record),{access:'private',addRandomSuffix:false,
    allowOverwrite:false,ttlDays,contentType:'application/json'})
  return [201,'Your response was recorded. Save this private withdrawal code now. We cannot show it again.',code]
}
