import {readFileSync,writeFileSync} from 'node:fs'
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
  const id=process.env.LAUNCH_VIDEO_ID
  const poster=process.env.LAUNCH_POSTER
  if(!id) return '<img src="/assets/farm.webp" width="1280" height="640" alt="An illustration of a possible future research plot">'
  if(poster) writeFileSync('dist/assets/launch.webp',Buffer.from(poster,'base64'))
  if(!/^[\w-]{11}$/.test(id)) throw Error('Invalid YouTube video ID')
  return `<a class="film" data-film="${id}" href="https://www.youtube.com/watch?v=${id}" aria-label="Play the OpenNut introduction on YouTube"><img src="${poster?'/assets/launch.webp':'/assets/farm.webp'}" alt="Amal speaking outdoors in Sharjah" width="1280" height="720"><span>▶　Play film · YouTube</span></a>`
}
