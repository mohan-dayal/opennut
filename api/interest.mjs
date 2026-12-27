import {register} from '../interest/register.mjs'
import {list,put,del} from '@vercel/blob'

export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Robots-Tag','noindex')
  res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'; base-uri 'none'")
  const h=req.headers
  if (process.env.VERCEL_ENV!=='production' || req.method!=='POST' ||
      h.origin!=='https://opennut.org' || h.host!=='opennut.org' ||
      h['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded' ||
      Number(h['content-length'])>2048) return res.status(403).end()
  let result
  try {
    const body=typeof req.body==='string'?Object.fromEntries(new URLSearchParams(req.body)):req.body
    result=await register(body,{list,put,del})
  } catch {
    result=[503,'We could not confirm the request. Please try again later.']
  }
  // Only fixed messages and a server-generated hexadecimal receipt reach this page.
  const [status,message,code]=result
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.status(status).end(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Funding research | OpenNut</title><main><h1>OpenNut funding research</h1>
<p>${message}</p>${code?'<textarea readonly rows="3" cols="24" aria-label="Withdrawal code">'+code+'</textarea>':''}
<p><a href="/investors/#interest">Return to funding research</a> · <a href="/investors/#withdraw">Withdraw a response</a></p></main></html>`)
}
