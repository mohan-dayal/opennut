import {transaction} from '../community/db.mjs'
import {member} from '../community/members.mjs'
export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store')
  const h=req.headers,env=process.env
  if(env.VERCEL_ENV!=='production'||req.method!=='POST'||h.origin!=='https://opennut.org'||h.host!=='opennut.org'||
    h['sec-fetch-site']!=='same-origin'||h['content-type']!=='application/json'||Number(h['content-length'])>2048)
    return res.status(403).end()
  try{
    const b=req.body
    if(!b||typeof b!=='object'||JSON.stringify(b).length>2048)return res.status(400).end()
    if(!env.COMMUNITY_KEY||!env.DATABASE_URL||env.COMMUNITY_KEY.length<32)throw Error()
    if(['request','verify'].includes(b.action)&&(!env.RESEND_API_KEY||env.COMMUNITY_ENABLED!=='yes'))throw Error()
    const [status,data,mail]=await transaction(c=>member(c,b,{key:env.COMMUNITY_KEY,ip:h['x-vercel-forwarded-for']||req.socket.remoteAddress,poll:env.COMMUNITY_POLL==='yes'}))
    if(mail){
      const sent=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(7000),
        headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
        body:JSON.stringify({from:'OpenNut <community@opennut.org>',to:[mail.email],subject:mail.invite?'Your OpenNut invitation link':'Your OpenNut verification code',
          text:mail.invite?'Your shareable invitation is https://opennut.org/share/#join-'+mail.invite+'. To manage or withdraw, verify your email at https://opennut.org/share/ .': 'Your private code is '+mail.pin+'. Enter it on https://opennut.org/share/ within 15 minutes to join or recover access to your invitation link. Never share this code. If you did not request it, ignore this message.'})}).catch(()=>null)
      if(mail.invite)data.inviteSent=!!sent?.ok
      else if(!sent?.ok)throw Error()
    }
    res.status(status).json(data)
  }catch{res.status(503).json({error:'We could not confirm this request. Try again later or recover access by email.'})}
}
