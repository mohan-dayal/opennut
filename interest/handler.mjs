import {register} from './register.mjs'
import {list,put,del,get} from '@vercel/blob'

export async function handle(req,res,application=false) {
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Robots-Tag','noindex')
  res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'; base-uri 'none'")
  const h=req.headers
  if (process.env.VERCEL_ENV!=='production' || req.method!=='POST' ||
      h.origin!=='https://opennut.org' || h.host!=='opennut.org' ||
      h['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded' ||
      Number(h['content-length'])>(application?10000:2048)) return res.status(403).end()
  let result
  try {
    const body=typeof req.body==='string'?Object.fromEntries(new URLSearchParams(req.body)):req.body
    result=!application && body?.action!=='withdraw' ? [403,'New survey responses are paused.'] : await register(body,{list,put,del,get},application)
  } catch {
    result=[503,'We could not confirm the request. Please try again later.']
  }
  // Only fixed messages and a server-generated hexadecimal receipt reach this page.
  const [status,message,code,invite]=result
  const link=invite?'https://opennut.org/roles/?role=farm-partner#farm-'+invite:''
  const label=application?'role applications':'funding research'
  const back=application?'/roles/':'/investors/'
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.status(status).end(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>OpenNut | ${label}</title><main><h1>OpenNut ${label}</h1>
<p>${message}</p>${code?'<textarea readonly rows="3" cols="24" aria-label="Withdrawal code">'+code+'</textarea>':''}
${link?'<h2>Invite a farm</h2><p>Share only this link. Keep the withdrawal code above private.</p><p><a href="'+link+'">Farm partnership registration</a></p><textarea rows="5" cols="28" readonly aria-label="Shareable farm invitation">'+link+'</textarea>':''}
<p><a href="${back}">Return to ${label}</a> · <a href="${back}#withdraw">Withdraw a response</a></p></main></html>`)
}
