import { next } from '@vercel/functions'

const opening = Date.parse('2027-01-01T00:00:00+04:00')
const privateHeaders = {
  'Cache-Control':'private, no-store',
  'X-Robots-Tag':'noindex, nofollow, noarchive',
  'Referrer-Policy':'no-referrer'
}
function page(content, status=200) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>OpenNut · January 1, 2027</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#050505;color:white;min-height:100svh;display:grid;place-items:center;font:15px monospace}
video{display:block;width:100vw;height:100svh;object-fit:contain;background:black}
main{width:min(88vw,26rem)}h1{font:500 clamp(27px,6vw,38px) Arial,sans-serif;letter-spacing:-.04em}
input,button{font:inherit;border:1px solid #888;padding:1rem;display:block;margin:.6rem 0 1.5rem;width:100%;background:black;color:white}
input{letter-spacing:.2em}button{cursor:pointer;color:black;background:white}small{letter-spacing:.13em;color:#ccc}
i{display:block;height:5px;background:repeating-linear-gradient(90deg,#eee 0 9px,transparent 9px 13px);margin:2rem 0}
@media(prefers-reduced-motion:no-preference){i{animation:scan .85s steps(24)}input:focus{border-color:white}@keyframes scan{from{width:0}to{width:100%}}}
</style></head><body>${content}</body></html>`,{status,headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; media-src 'self'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"}})
}
export default async function middleware(request) {
  const url=new URL(request.url)
  const path=url.pathname
  const stage=process.env.VERCEL_ENV==='preview' && process.env.VERCEL_GIT_COMMIT_REF==='staging'
  const waiting=process.env.VERCEL_ENV==='production' && Date.now()<opening
  if(!stage && !waiting) return next()
  if(path==='/robots.txt') return new Response('User-agent: *\nDisallow: /\n',{headers:privateHeaders})
  if(stage){
    const key=process.env.STAGE_SESSION?.trim()
    const pass=process.env.STAGE_PASS?.trim()
    if(!key || !pass) return page('<main>Staging locked.</main>',503)
    if(path==='/unlock' && request.method==='POST'){
      if(request.headers.get('origin')!==url.origin || !request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded') || Number(request.headers.get('content-length'))>512) return page('<main>Invalid request.</main>',403)
      const form=new URLSearchParams(await request.text())
      if(form.get('username')==='community' && form.get('password')===pass){
        const welcome=page('<main><small>OPENNUT / ACCESS GRANTED</small><i></i><h1>Welcome to the community.</h1><a style="color:white" href="/">Enter staging →</a></main>')
        welcome.headers.set('Set-Cookie','__Host-stage='+key+'; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200')
        return welcome
      }
    }
    if(!request.headers.get('cookie')?.split(/;\s*/).includes('__Host-stage='+key))
      return page(`<main><small>OPENNUT / STAGING</small><i></i><h1>Community access</h1>
      ${path==='/unlock'?'<p role="alert">Access denied. Check your credentials.</p>':''}
      <form method="post" action="/unlock"><label>Username<input name="username" required autocomplete="username" maxlength="48"></label>
      <label>Access code<input name="password" type="password" required autocomplete="current-password" maxlength="64"></label>
      <button>Unlock</button></form><small>01 JAN 2027 · 00:00 UAE</small></main>`,401)
    if(path.startsWith('/api/'))return new Response(null,{status:403,headers:privateHeaders})
    return next({headers:privateHeaders})
  }
  if(['/film/opennut.mp4','/film/poster.jpg','/film/captions.vtt','/api/report','/api/prune'].includes(path)) return next()
  if(request.method!=='GET' && request.method!=='HEAD' || path.startsWith('/api/')) return new Response(null,{status:503,headers:privateHeaders})
  return page('<video controls playsinline preload="metadata" aria-label="OpenNut launch film" poster="/film/poster.jpg" src="/film/opennut.mp4"><track kind="captions" srclang="en" label="English" src="/film/captions.vtt"></video>')
}
