import {read} from '../analytics/storage.mjs'
import {publish} from '../analytics/counters.mjs'
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store')
  if (!process.env.REPORT_KEY || req.headers.authorization !== 'Bearer '+process.env.REPORT_KEY) return res.status(403).end()
  const date = req.query.date
  const now = new Date().toISOString()
  if (date === now.slice(0,10)) {
    const {views,visits} = (await read(date)).day
    return res.json({asOf:now,views,visits})
  }
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || date < '2026-12-27' || date >= new Date().toISOString().slice(0,10)) return res.status(400).end()
  const {day}=await read(date)
  // A missing daily counter cannot establish that there were zero views.
  if(!day.views&&!day.visits&&!day.sessions&&!day.seconds&&!day.pulses&&!Object.keys(day.groups||{}).length)return res.json(null)
  res.json(publish(day))
}
