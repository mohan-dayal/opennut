import history from "../website/data/history.json" with {type:"json"}
import {live} from '../analytics/live.mjs'
import {read} from '../analytics/storage.mjs'
export default async function handler(req,res) {
  if(process.env.VERCEL_ENV==='preview' && req.method==='GET'){
    const result=await fetch('https://opennut.org/api/live',{redirect:'error'})
    res.setHeader('Cache-Control','no-store')
    if(!result.ok)return res.status(503).end()
    return res.json(await result.json())
  }
  res.setHeader('Cache-Control','no-store')
  if (req.method !== 'GET' || process.env.VERCEL_ENV !== 'production') return res.status(404).end()
  const data = await live(history,read,Date.now())
  res.setHeader('Vercel-CDN-Cache-Control','public, max-age=15')
  res.json(data)
}
