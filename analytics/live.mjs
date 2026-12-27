// Count anonymous pulses, never add adjacent windows (the same tabs may span both).
export const slotAt=ms=>Math.floor(ms/15000)
export function record(day, event) {
  if(event.slot!==undefined){
    const pulses=day.pulses??={}
    pulses[event.slot]=(pulses[event.slot]||0)+1
    for(const k of Object.keys(pulses))if(+k<event.slot-1)delete pulses[k]
    return day
  }
  if(event.action){
    const group=day.groups.action??={}
    group[event.action]=(group[event.action]||0)+1
    return day
  }
  if(event.seconds){day.seconds=(day.seconds||0)+event.seconds;return day}
  if (event.minute !== undefined) {
    const active = day.active ??= {}
    active[event.minute] = (active[event.minute] || 0) + 1
    for (const minute of Object.keys(active)) if (+minute < event.minute - 1) delete active[minute]
    if (!event.page) return day
  }
  if (event.first) day.sessions = (day.sessions || 0) + 1
  return increment(day, event.page)
}
import {increment,publish} from './counters.mjs'

const date = ms => new Date(ms).toISOString().slice(0,10)
export async function live(history, read, now) {
  const today = date(now)
  const slot=slotAt(now)
  const previous=date((slot-1)*15000)
  const days = {...history.web}
  // Bridge midnight until GitHub has archived the previous day.
  for (let i=0; i<30; i++) {
    const key = date(now - i*86400000)
    if (key < history.start) break
    if (!days[key] || previous === key) {
      const {day}=await read(key)
      if(days[key])days[key]={...days[key],pulses:day.pulses}
      else if(key===today||day.views||day.visits||day.sessions||day.pulses||day.seconds||Object.keys(day.groups||{}).length)days[key]=day
    }
  }
  const totals = {views:0, visits:0, sessions:0}
  for (const day of Object.values(days)) {
    for (const key of Object.keys(totals)) totals[key] += day[key] ?? 0
  }
  // Archived days are already suppressed. Apply identical limits to unarchived days.
  const released=Object.entries(days).map(([d,v])=>[d,history.web[d]||publish({...v,groups:v.groups||{}})])
  const sum=k=>released.reduce((n,[,day])=>day[k]===undefined?n:(n??0)+day[k],null)
  const activity={seconds:sum('visibleSeconds'),actions:sum('actions')}
  const trend=released.filter(([d])=>!history.web[d]).map(([date,v])=>({date,views:v.views,visits:v.visits,seconds:v.visibleSeconds??null,actions:v.actions??null}))
  const {views, visits} = days[today]
  const since=daysBack=>Object.entries(days).filter(([d])=>d>=date(now-daysBack*86400000)&&d<=today).reduce((n,[,v])=>n+v.visits,0)
  return {activity,trend,week:since((new Date(now).getUTCDay()+6)%7),month:since(new Date(now).getUTCDate()-1),asOf:new Date(now).toISOString(), activeTabs:Math.max(days[today].pulses?.[slot]??0,days[previous]?.pulses?.[slot-1]??0),
    today:{views,visits}, totals}
}
