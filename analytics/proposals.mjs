import {readdirSync,readFileSync} from 'node:fs'
export function proposals(repo) {
  return readdirSync('proposals').sort()
    .filter(name=>name.endsWith('.md') && !['template.md','README.md'].includes(name))
    .map(name=>{
      const text=readFileSync('proposals/'+name,'utf8')
      const title=text.split(/\r?\n/)[0].replace(/^#\s+/,'').trim()
      if(!title || !/^[a-z0-9-]+\.md$/.test(name)) throw Error('Check proposal name or title: '+name)
      return {title,url:repo+'/blob/main/proposals/'+name,status:'proposal'}
    })
}
export function proposalList(entries) {
  if(!entries.length) return '<p>No proposals have been merged yet. The first one can be a short research question.</p>'
  return '<ul>'+entries.map(({title,url})=>'<li><a href="'+url+'">'+title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</a></li>').join('')+'</ul>'
}
