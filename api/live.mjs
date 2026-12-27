import history from "../website/data/history.json" with {type:"json"}
import {live} from '../analytics/live.mjs'
import {read} from '../analytics/storage.mjs'
export default async function handler(req,res) {
  if(process.env.VERCEL_ENV==='preview' && req.method==='GET'){
    const result=await fetch('https://opennut.org/api/live',{redirect:'error'})
    res.setHeader('Cache-Control','no-store')
    if(!result.ok)return res.status(503).end()
    const data=await result.json()
    const now=Date.parse(data.asOf)
    // Use only archived days and today's production total during the preview.
    if(data.week===undefined){
      const date=new Date(now)
      const since=n=>Object.entries(history.web).reduce((sum,[day,row])=>
        day>=new Date(now-n*86400000).toISOString().slice(0,10)&&day<data.asOf.slice(0,10)?sum+row.visits:sum,data.today.visits)
      data.week=since((date.getUTCDay()+6)%7)
      data.month=since(date.getUTCDate()-1)
      data.partialPeriods=true
    }
    return res.json(data)
  }
  res.setHeader('Cache-Control','no-store')
  if (req.method !== 'GET' || process.env.VERCEL_ENV !== 'production') return res.status(404).end()
  const data = await live(history,read,Date.now())
  res.setHeader('Vercel-CDN-Cache-Control','public, max-age=15')
  res.json(data)
}
