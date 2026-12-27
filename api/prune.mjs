import {db} from '../community/db.mjs'
export default async function handler(req,res){
  if(process.env.VERCEL_ENV!=='production'||!process.env.CRON_SECRET||req.headers.authorization!=='Bearer '+process.env.CRON_SECRET)return res.status(403).end()
  if(process.env.DATABASE_URL)await db().query('SELECT prune_opennut()')
  res.status(204).end()
}
