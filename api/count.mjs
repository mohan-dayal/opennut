import {classify} from '../analytics/counters.mjs'
import {save} from '../analytics/storage.mjs'
export default async function handler(req,res) {
  const h = req.headers
  res.setHeader('Cache-Control','no-store')
  if (req.method !== 'POST' || process.env.VERCEL_ENV !== 'production' ||
      !/^(www\.)?opennut\.(org|ai)$|^opennut\.vercel\.app$/.test(h.host) ||
      h.origin !== 'https://'+h.host || h['sec-fetch-site'] !== 'same-origin' ||
      h['x-opennut-consent'] !== 'aggregate-v1' || h.dnt === '1' || h['sec-gpc'] === '1' || Number(h['content-length'])>120) return res.status(403).end()
  let event
  try {
    const [path,source] = JSON.parse(req.body)
    event = classify(path,source,h)
  } catch { return res.status(400).end() }
  if (event) await save(new Date().toISOString().slice(0,10),event)
  res.status(204).end()
}
