import {network} from '../interest/network.mjs'
import {list,put,del} from '@vercel/blob'
export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Robots-Tag','noindex')
  res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'; base-uri 'none'")
  const h=req.headers
  if(process.env.VERCEL_ENV!=='production'||req.method!=='POST'||h.origin!=='https://opennut.org'||h.host!=='opennut.org'||h['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded'||Number(h['content-length'])>1500)return res.status(403).end()
  try{
    const body=typeof req.body==='string'?Object.fromEntries(new URLSearchParams(req.body)):req.body
    if(body?.action==='join')return res.status(410).end()
    const [status,html]=await network(body,{list,put,del},process.env.REPORT_KEY)
    res.setHeader('Content-Type','text/html; charset=utf-8')
    res.status(status).end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OpenNut invitations</title><main><h1>OpenNut invitations</h1>${html}<p><a href="/share/#manage">Manage my entry</a> · <a href="/">OpenNut</a></p></main></html>`)
  }catch{res.status(503).end('We could not confirm your request.')}
}
