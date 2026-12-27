import {readFileSync} from 'node:fs'
import {live} from '../analytics/live.mjs'
import {read} from '../analytics/storage.mjs'
const history = JSON.parse(readFileSync('website/data/history.json','utf8'))
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store')
  if (req.method !== 'GET' || process.env.VERCEL_ENV !== 'production') return res.status(404).end()
  const data = await live(history,read,Date.now())
  res.setHeader('Vercel-CDN-Cache-Control','public, max-age=15')
  res.json(data)
}
