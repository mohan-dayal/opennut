import pg from 'pg'
let pool
export function db(){
  if(!process.env.DATABASE_URL) throw Error('Missing private database')
  return pool??=new pg.Pool({connectionString:process.env.DATABASE_URL,max:3,connectionTimeoutMillis:4000,
    statement_timeout:5000,idleTimeoutMillis:10000}).on('error',()=>console.error('Database unavailable'))
}
export async function transaction(fn){
  const c=await db().connect()
  try{
    await c.query('BEGIN')
    const result=await fn(c)
    await c.query('COMMIT')
    return result
  }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
}
// Spread concurrent increments over independent rows. Never persist an event or visitor ID.
export async function increment(c,date,items){
  const rows=items.filter(([,k,n=1])=>k&&n).sort(([a],[b])=>a.localeCompare(b))
  if(!rows.length)return
  await c.query(`INSERT INTO metrics(day,shard,dimension,label,n)
    SELECT $1,$2,d,k,n FROM unnest($3::text[],$4::text[],$5::bigint[]) AS x(d,k,n)
    ON CONFLICT(day,shard,dimension,label) DO UPDATE SET n=metrics.n+excluded.n`,
    [date,Math.floor(Math.random()*32),rows.map(r=>r[0]),rows.map(r=>r[1]),rows.map(r=>r[2]??1)])
}
export function metrics({page,first,minute,seconds,slot,action}){
  const counts=[]
  if(action)counts.push(['action',action])
  if(slot!=null)counts.push(['pulses',String(slot)])
  if(minute!=null)counts.push(['active',String(minute)])
  if(seconds)counts.push(['total','seconds',seconds])
  if(page){
    counts.push(['total','views'])
    if(first)counts.push(['total','sessions'])
    if(page.source!=='Internal')counts.push(['total','visits'])
    for(const entry of Object.entries(page))if(entry[0]==='path'||page.source!=='Internal')counts.push(entry)
  }
  return counts
}
export async function merge(c,date,day){
  const {rows}=await c.query(`SELECT dimension,label,sum(n)::text AS n FROM metrics WHERE day=$1 AND (dimension<>'pulses' OR label >= floor(extract(epoch from now())/15-3)::bigint::text) GROUP BY dimension,label`,[date])
  for(const {dimension:d,label:k,n} of rows){
    const into=d==='total'?day:['active','pulses'].includes(d)?(day[d]??={}):(day.groups[d]??={})
    into[k]=(into[k]||0)+Number(n)
  }
  return day
}
