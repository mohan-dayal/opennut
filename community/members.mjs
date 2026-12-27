import {randomBytes,createHmac} from 'node:crypto'
import {increment} from './db.mjs'
const hex=n=>randomBytes(n).toString('hex')
const valid=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/.test(s)
const invalid=[400,{error:'Check the code or request a new one.'}]
const limited=[429,{error:'Too many attempts. Please try again later.'}]
import {topics} from './topics.mjs'
export async function member(c,b,{key,ip,now=Date.now(),poll=false}){
  const hash=x=>createHmac('sha256',key).update(x).digest('hex')
  const one=async(sql,args)=>(await c.query(sql,args)).rows[0]
  async function allow(name,max,ms){
    const bucket=hash(name+Math.floor(now/ms))
    const row=await one(`INSERT INTO quotas VALUES($1,1,now()+interval '1 hour')
      ON CONFLICT(bucket) DO UPDATE SET hits=quotas.hits+1 RETURNING hits`,[bucket])
    return row.hits<=max
  }
  if(!await allow('requests'+ip,60,60000))return limited
  const email=typeof b.email==='string'?b.email.trim().toLowerCase():''
  const address=hash('mail'+email)
  let code=b.code,created=false
  if(['request','verify'].includes(b.action)){
    if(email.length>254||!/^[-a-z0-9._+]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email))return [400,{error:'Check the email address.'}]
    if(b.action==='request'){
      if(!await allow(address,3,3600000)||!await allow('send'+ip,10,3600000)||!await allow('global',500,3600000))return limited
      const pin=hex(5)
      await c.query(`INSERT INTO challenges VALUES($1,$2,now()+interval '15 minutes',0)
        ON CONFLICT(address) DO UPDATE SET digest=excluded.digest,expires=excluded.expires,attempts=0`,[address,hash(address+pin)])
      return [202,{sent:true},{email,pin}]
    }
    const challenge=await one('UPDATE challenges SET attempts=attempts+1 WHERE address=$1 AND expires>now() AND attempts<5 RETURNING digest',[address])
    if(!challenge||!valid(b.pin,10)||challenge.digest!==hash(address+b.pin))return invalid
    await c.query("DELETE FROM members WHERE email=$1 AND joined<=now()-interval '365 days'",[email])
    const old=await one('SELECT id FROM members WHERE email=$1 FOR UPDATE',[email])
    if(!old&&b.updates!=='yes')return [400,{error:'To join, confirm the research updates choice.'}]
    await c.query('DELETE FROM challenges WHERE address=$1',[address])
    code=hex(24)
    if(old)await c.query('UPDATE members SET receipt=$1 WHERE email=$2',[hash(code),email])
    else{
      const tree=b.tree==='yes'
      const parent=tree&&valid(b.parent,32)?await one("SELECT id,depth FROM members WHERE id=$1 AND invitations AND joined>now()-interval '365 days' FOR KEY SHARE",[b.parent]):null
      const depth=parent?parent.depth+1:0
      if(parent&&depth>100)return [400,{error:'Invitation depth limit reached. Join without a link.'}]
      await c.query('INSERT INTO members(id,email,consent,parent,depth,invitations,receipt) VALUES($1,$2,$3,$4,$5,$6,$7)',
        [hex(16),email,'research-v2',parent?.id??null,depth,tree,hash(code)])
      const groups=[['channel',parent?'Invited':'Independent'],['generation',depth>=5?'5+':String(depth)]]
      if(poll&&topics.includes(b.topic))groups.push(['topic',b.topic])
      if(poll&&/^[A-Z]{2}$/.test(String(b.country))&&typeof b.country==='string')groups.push(['region',b.country])
      await increment(c,new Date(now).toISOString().slice(0,10),groups)
      created=true
    }
  }
  if(!valid(code,48))return invalid
  if(b.action==='delete'){
    const deleted=await one('DELETE FROM members WHERE receipt=$1 RETURNING id',[hash(code)])
    return deleted?[200,{removed:true}]:invalid
  }
  if(!['verify','view'].includes(b.action))return invalid
  const user=await one("SELECT id,invitations FROM members WHERE receipt=$1 AND joined>now()-interval '365 days'",[hash(code)])
  if(!user)return invalid
  const result={created}
  if(b.action==='verify')result.code=code
  if(user.invitations){
    result.invite=user.id
    const {rows}=await c.query(`WITH RECURSIVE branch AS (
      SELECT id,parent,0 AS level FROM members WHERE id=$1
      UNION ALL SELECT m.id,m.parent,b.level+1 FROM members m JOIN branch b ON m.parent=b.id
      WHERE b.level<10 AND m.joined>now()-interval '365 days'
    ) SELECT * FROM branch LIMIT 502`,[user.id])
    const indexes=new Map(rows.map((r,i)=>[r.id,i]))
    result.parents=rows.slice(1,501).map(r=>indexes.get(r.parent))
  }
  return [200,result,b.action==='verify'&&result.invite?{email,invite:result.invite}:undefined]
}
