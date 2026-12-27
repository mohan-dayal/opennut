import {readFileSync,cpSync} from 'node:fs'
const history=JSON.parse(readFileSync('website/data/history.json'))
export function audience(){
  const counts=new Map()
  for(const day of Object.values(history.web)){
    for(const [country,n] of Object.entries(day.groups.country??{})){
      if(/^[A-Z]{2}$/.test(country)&&Number.isSafeInteger(n)&&n>=5) counts.set(country,(counts.get(country)||0)+n)
    }
  }
  const names=new Intl.DisplayNames('en',{type:'region'})
  const items=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([c,n])=>'<li>'+names.of(c)+' · '+n+'</li>')
  return readFileSync('pages/audience.html','utf8').replace('{{countries}}',items.length?'<ul>'+items.join('')+'</ul>':'<p>No country totals to show yet.</p>')
}
export function film(){
  cpSync('film/poster.jpg','dist/film/poster.jpg')
  if(process.env.VERCEL_ENV==='preview' && process.env.VERCEL_GIT_COMMIT_REF!=='staging')
    return '<img src="/film/poster.jpg" alt="OpenNut launch film poster. Earth at sunrise." width="1920" height="1080">'
  cpSync('film/opennut.mp4','dist/film/opennut.mp4')
  cpSync('film/captions.vtt','dist/film/captions.vtt')
  return '<video controls playsinline preload="metadata" aria-label="OpenNut launch film" poster="/film/poster.jpg" src="/film/opennut.mp4"><track kind="captions" srclang="en" label="English" src="/film/captions.vtt"></video>'
}
