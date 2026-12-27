import {get,put,BlobPreconditionFailedError} from '@vercel/blob'
import {record} from './live.mjs'
import {db,increment,metrics,merge} from '../community/db.mjs'
const file = date => 'consented-v1/' + date + '.json'
export async function read(date) {
  const value=await blobDay(date)
  if(process.env.DATABASE_URL)await merge(db(),date,value.day)
  return value
}
async function blobDay(date) {
  const result = await get(file(date), {access:'private',useCache:false})
  if (!result) return {day:{views:0, visits:0, groups:{}}}
  return {day:await new Response(result.stream).json(), etag:result.blob.etag}
}
export async function save(date, event) {
  if(process.env.DATABASE_URL)return increment(db(),date,metrics(event))
  for (let attempt=0; attempt<6; attempt++) {
    const {day,etag} = await blobDay(date)
    try {
      await put(file(date), JSON.stringify(record(day,event)), {
        access:'private', ttlDays:30, addRandomSuffix:false, contentType:'application/json',
        ...(etag ? {allowOverwrite:true,ifMatch:etag} : {allowOverwrite:false})
      })
      return
    } catch (error) {
      if (attempt===5 || !(error instanceof BlobPreconditionFailedError || /already exists/.test(error.message))) throw error
      await new Promise(resolve=>setTimeout(resolve, 40 + Math.random()*100*(attempt+1)))
    }
  }
}
