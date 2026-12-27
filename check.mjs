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
