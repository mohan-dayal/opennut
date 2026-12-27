export const actions=['Play film','Open pilot','Visit GitHub','Open community','Copy project link','Download data','Open roles','Open UAE brief','Open dashboard']
const sources = ['Shared link','Internal','Direct or unknown','GitHub','Search','Social','Other website']
const pages = ['/', '/community/', '/farms/', '/uae/', '/share/', '/pilot/', '/roles/', '/industries/', '/volunteer/', '/investors/', '/expenses/', '/coin/', '/privacy/', '/dashboard/', '/data/']
export function classify(path, source, headers) {
  const ua = headers['user-agent'] || ''
  if (!pages.includes(path) || !sources.includes(source) || !ua || /bot|spider|crawler|headless|preview|lighthouse|curl|wget/i.test(ua)) return
  const code = headers['x-vercel-ip-country']
  const country = /^[A-Z]{2}$/.test(code) ? code : 'Unknown'
  const device = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? 'Tablet' : /Mobi|iPhone/i.test(ua) ? 'Phone' : 'Desktop or other'
  const browser = /Edg/.test(ua) ? 'Edge' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome family' : /Safari/.test(ua) ? 'Safari' : 'Other'
  const system = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Macintosh/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other'
  return {path, source, country, device, browser, system}
}
export function increment(day, event) {
  day.views++
  const entry = event.source !== 'Internal'
  if (entry) day.visits++
  for (const [key,value] of Object.entries(event)) {
    if (!entry && key !== 'path') continue
    const group = day.groups[key] ??= {}
    group[value] = (group[value] || 0) + 1
  }
  return day
}
export function publish({views,visits,groups,sessions=0,seconds=0}) {
  const safe = {}
  for (const [key,group] of Object.entries(groups)) {
    safe[key] = Object.fromEntries(Object.entries(group).filter(([,n]) => n >= 5))
  }
  const result={views,visits,sessions,groups:safe}
  if(sessions>=5&&seconds>0)result.visibleSeconds=seconds
  const clicks=Object.values(groups.action||{}).reduce((n,v)=>n+v,0)
  if(clicks>=5)result.actions=clicks
  return result
}
