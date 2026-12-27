import assert from 'node:assert/strict'
import gate from './middleware.js'
const url='https://test.invalid'
const check=(path,options)=>gate(new Request(url+path,options))
const now=Date.now
Date.now=()=>Date.parse('2026-12-31T19:59:59Z')
process.env.VERCEL_ENV='production'
for(const path of ['/','/dashboard/','/data/archive.json','/volunteer/']){
  const response=await check(path)
  assert.match(await response.text(),/<video controls/)
  assert.match(response.headers.get('cache-control'),/no-store/)
}
assert.equal((await check('/api/apply',{method:'POST'})).status,503)
for(const path of ['/film/opennut.mp4','/api/prune','/api/report'])assert((await check(path)).headers.has('x-middleware-next'))
Date.now=()=>Date.parse('2026-12-31T20:00:00Z')
assert((await check('/')).headers.has('x-middleware-next'))
Date.now=now
Object.assign(process.env,{VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'staging',STAGE_SESSION:'testonly',STAGE_PASS:'stage-test'})
assert.equal((await check('/dashboard/')).status,401)
const login=password=>check('/unlock',{method:'POST',headers:{origin:url},body:new URLSearchParams({username:'community',password})})
assert.equal((await login('wrong')).status,401)
const welcome=await login('stage-test')
assert.equal(welcome.status,200)
const cookie=welcome.headers.get('set-cookie').split(';')[0]
const unlocked=await check('/',{headers:{cookie}})
assert(unlocked.headers.has('x-middleware-next'))
assert.match(unlocked.headers.get('x-robots-tag'),/noindex/)
assert.equal((await check('/api/apply',{headers:{cookie}})).status,403)
console.log('Release boundary and staging access checked')
