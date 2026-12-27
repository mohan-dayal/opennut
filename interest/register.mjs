import {randomBytes,createHash} from 'node:crypto'
const prefix='interest-v1/'
const path=code=>prefix+createHash('sha256').update(code).digest('hex')+'.json'
const oneOf=(value,allowed)=>typeof value==='string' && allowed.includes(value)
export async function register(body,store) {
  if (!body || typeof body!=='object') return [400,'Invalid form.']
  if (body.action==='withdraw') {
    if (typeof body.code!=='string' || !/^[a-f0-9]{48}$/.test(body.code)) return [400,'Check your 48-character withdrawal code.']
    await store.del(path(body.code))
    return [200,'Any response matching that code has been deleted.']
  }
  const {role,topic,registration,email='',consent}=body
  if (!oneOf(role,['individual','organization']) ||
      !oneOf(topic,['investor','grant','equipment','advice']) ||
      !oneOf(registration,['required','helpful','unsure','unnecessary']) ||
      consent!=='yes' || typeof email!=='string' ||
      (email && (email.length>254 || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,63}$/.test(email)))) {
    return [400,'Check your selections, email and consent.']
  }
  const {blobs}=await store.list({prefix,limit:500})
  if(blobs.length>=500) return [503,'The register is full. Please try again later.']
  const code=randomBytes(24).toString('hex')
  const record={received:new Date().toISOString(),role,topic,registration,email,consent:'research-v1'}
  await store.put(path(code),JSON.stringify(record),{access:'private',addRandomSuffix:false,
    allowOverwrite:false,ttlDays:90,contentType:'application/json'})
  return [201,'Your response was recorded. Save this private withdrawal code now. We cannot show it again.',code]
}
