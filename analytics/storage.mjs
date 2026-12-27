import {get,put,BlobPreconditionFailedError} from '@vercel/blob'
import {increment} from './counters.mjs'
const file = date => 'consented-v1/' + date + '.json'
export async function read(date) {
  const result = await get(file(date), {access:'private',useCache:false})
  if (!result) return {day:{views:0, visits:0, groups:{}}}
  return {day:await new Response(result.stream).json(), etag:result.blob.etag}
}
export async function save(date, event) {
  for (let attempt=0; attempt<6; attempt++) {
    const {day,etag} = await read(date)
    try {
      await put(file(date), JSON.stringify(increment(day,event)), {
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
