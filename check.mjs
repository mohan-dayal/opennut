import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const read = path => readFileSync('dist' + path, 'utf8')
const routes = [...read('/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname)
assert(routes.includes('/'))
for (const route of routes) {
  const html = read(route + 'index.html')
  assert.equal(html.match(/<h1>/g)?.length, 1, route)
  assert(!/<script|{{/.test(html.replace('<script defer src="/visit.js"></script>', '')), route)
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (url.startsWith('https://')) continue
    const {pathname,hash} = new URL(url, 'https://opennut.org' + route)
    const file = pathname.endsWith('/') ? pathname + 'index.html' : pathname
    assert(existsSync('dist' + file), route + ' links to ' + url)
    if (hash) assert(read(file).includes('id="' + hash.slice(1) + '"'), url)
  }
}
console.log(routes.length + ' pages checked')

// Test fixtures belong outside the site. Check the generated downloads as well as the UI.
const publicArchive=JSON.parse(read('/data/archive.json'))
const artifacts=['/visit.js','/data/archive.json','/data/pilot-01-fieldbook.html','/llms.txt',
  ...routes.map(route=>route+'index.html'),...publicArchive.catalog.files.map(file=>'/data/'+file.name)]
for(const path of artifacts){
  assert.doesNotMatch(read(path),/fictional signups|explore sample data|2000-01-\d\d|join-sample|practice signup|try the community demo|data-practice|grower@example\.org|0123456789|illustrations only · no yield forecast/i,path)
}
const archived=publicArchive.files['history.json']
if(archived.partial)assert(!Object.hasOwn(archived.web,archived.partial.asOf.slice(0,10)),'Partial day overlaps completed traffic')
for(const [date,day] of Object.entries(archived.web)){
  assert(date>=archived.start && date<archived.lastSnapshot.slice(0,10),'Unexpected traffic date')
  assert(Number.isSafeInteger(day.visits)&&Number.isSafeInteger(day.views)&&day.visits>=0&&day.views>=day.visits)
  for(const group of Object.values(day.groups))for(const count of Object.values(group))assert(Number.isSafeInteger(count)&&count>=5)
  if(day.visibleSeconds!==undefined)assert(day.sessions>=5&&Number.isSafeInteger(day.visibleSeconds)&&day.visibleSeconds>0)
  if(day.actions!==undefined)assert(Number.isSafeInteger(day.actions)&&day.actions>=5)
}
console.log(artifacts.length+' public artifacts checked for demo content and archive consistency')
