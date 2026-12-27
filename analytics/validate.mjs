import Ajv from 'ajv/dist/2020.js'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const load=name=>JSON.parse(readFileSync('website/data/'+name+'.json'))
const validate=new Ajv({strict:true}).compile(load('observation.schema'))
const records=load('observations')
assert(Array.isArray(records))
const ids=new Map()
const positions=new Set()
for(const record of records) {
  assert(validate(record),JSON.stringify(validate.errors))
  assert(!ids.has(record.id),'Duplicate observation ID')
  const position=[record.study,record.plot,record.sequence].join('/')
  assert(!positions.has(position),'Duplicate plot sequence')
  positions.add(position)
  ids.set(record.id,record)
}
for(const record of records) for(const id of record.previous||[]){
  const prior=ids.get(id)
  assert(prior && prior.study===record.study && prior.plot===record.plot && prior.sequence<record.sequence,'Invalid observation link')
}
// A synthetic validator fixture, never included in the website.
const fixture={id:'test',plot:'example',study:'chiang-mai-01',sequence:1,month:'2026-12',
  crop:null,conditions:'test',task:'test',inputs:[],outcome:'test',measurements:[],
  source:'test',license:'MIT',execution:'observation-only',
  review:{evidence:'reviewed',privacy:'reviewed',rights:'cleared',consent:'no-human-data'}}
assert(validate(fixture))
assert(!validate({...fixture,email:'private'}))
assert(!validate({...fixture,review:{}}))
assert(!validate({...fixture,execution:'run'}))
console.log(records.length+' field records validated')
