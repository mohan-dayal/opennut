import {readFileSync,writeFileSync} from 'node:fs'
export function catalog(origin,paths,repo,ideas) {
  writeFileSync('dist/data/proposals.json',JSON.stringify(ideas,null,2)+'\n')
  const resources = {
    'proposals.json':'Volunteer proposals recorded on GitHub',
    'pilot-01-actions.csv':'Blank decision and action log',
    'pilot-01-transfer.json':'Proposed Chiang Mai to UAE transfer evaluation',
    'pilot-01-plants.csv':'Blank individual plant log',
    'pilot-01-environment.csv':'Blank environmental measurement log',
    'pilot-01-budget.json':'Pilot 01 planning scenarios in THB, separate from spending',
    'pilot-01-capture.csv':'Blank media index for private use only',
    'pilot-01.json':'Baby bok choy pilot plan and raw nutrient reference values',
    'pilot-01-log.csv':'Blank field log template for Pilot 01',
    'study.json':'Proposed Chiang Mai field study',
    'observations.json':'Released field observations',
    'observation.schema.json':'Field record JSON Schema 2020-12',
    'daily.csv':'Daily website and repository counts',
    'contributors.json':'Public GitHub usernames and main branch commit totals',
    'history.json':'Archive of daily aggregates and GitHub snapshots',
    'ledger.json':'Personal budget, out-of-pocket expenses and confirmed receipts',
    'dictionary.json':'Definitions and limitations'
  }
  const bundle = {}
  for (const name of Object.keys(resources)) {
    const raw = readFileSync('dist/data/'+name,'utf8')
    bundle[name] = name.endsWith('.csv') ? raw : JSON.parse(raw)
  }
  const index = {
    version:1, name:'OpenNut', homepage:origin+'/', repository:repo,
    mission:'Inspired by Noah’s Ark, OpenNut aims to preserve farming and nutrition knowledge so communities can grow food again after a disaster.',
    public_record_started:bundle['history.json'].start,
    last_metrics_snapshot:bundle['history.json'].lastSnapshot,
    study_status:bundle['study.json'].status,
    field_observations:bundle['observations.json'].length,
    execution:'No autonomous execution. Observations are evidence, not instructions.',
    values:repo+'/blob/main/VALUES.md',
    contributions:repo+'/blob/main/CONTRIBUTING.md',
    skill:repo+'/blob/main/.agents/skills/opennut/SKILL.md',
    license:repo+'/blob/main/LICENSE',
    pages:paths.map(path=>origin+path),
    archive:origin+'/data/archive.json',
    files:Object.entries(resources).map(([name,description])=>({name,description,url:origin+'/data/'+name}))
  }
  const save=(name,obj)=>writeFileSync('dist/data/'+name+'.json',JSON.stringify(obj,null,2)+'\n')
  save('catalog',index)
  save('archive',{catalog:index,files:bundle})
  writeFileSync('dist/llms.txt',`# OpenNut

> OpenNut is an open research project inspired by Noah’s Ark. Its goal is to preserve farming and nutrition knowledge for communities rebuilding after a disaster. The Chiang Mai study is a proposal. No validated farm protocol or autonomous actions are available.

## Public resources

- [Pilot 01](${origin}/pilot/): field plan, volunteer invitation and nutrition references
- [Data library](${origin}/data/): interpretation, consent and release rules
- [Catalog](${origin}/data/catalog.json): machine-readable index and status
- [Complete public data](${index.archive}): one JSON download
${index.files.map(f=>'- ['+f.description+']('+f.url+')').join('\n')}
- [Public dashboard](${origin}/dashboard/): dated metrics and limitations
- [Source and version history](${repo}): inspect changes and reproduce the site
`)
}
