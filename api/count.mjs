import {classify,actions} from '../analytics/counters.mjs'
import {slotAt} from '../analytics/live.mjs'
import {save} from '../analytics/storage.mjs'
export default async function handler(req,res) {
  const h = req.headers
  res.setHeader('Cache-Control','no-store')
  if (req.method !== 'POST' || process.env.VERCEL_ENV !== 'production' ||
      !/^(www\.)?opennut\.(org|ai)$|^opennut\.vercel\.app$/.test(h.host) ||
      h.origin !== 'https://'+h.host || h['sec-fetch-site'] !== 'same-origin' ||
      h['x-opennut-consent'] !== 'aggregate-v2' || h.dnt === '1' || h['sec-gpc'] === '1' || Number(h['content-length'])>120) return res.status(403).end()
  const now = Date.now()
  let event
  try {
    const [path,source,first,visible] = typeof req.body==='string'?JSON.parse(req.body):req.body
    if(path==='action'&&actions.includes(source)&&classify('/','Internal',h)){
      event={action:source}
    } else if(path==='online'&&classify('/','Internal',h)){
      event={slot:slotAt(now)}
    } else if(path==='duration'&&Number.isInteger(source)&&source>0&&source<=60&&classify('/','Internal',h)){
      event={seconds:source}
    } else if (path === 'visible' && classify('/','Internal',h)) {
      event = {minute:Math.floor(now/60000)}
    } else {
      const page = classify(path,first===true && source==='Internal' ? 'Direct or unknown' : source,h)
      if (page) event = {page, first:first===true, minute:visible===true ? Math.floor(now/60000) : undefined}
    }
  } catch { return res.status(400).end() }
  if (!event)return res.status(422).end()
  await save(new Date(now).toISOString().slice(0,10),event)
  res.status(204).end()
}
