"""Publish inert static files from a separate read-only build. Never run PR scripts here."""
import io, json, os, pathlib, re, subprocess, tempfile, time, zipfile

Path = pathlib.Path
repo = 'opennut-ai/opennut'
marker = '<!-- opennut-url-review -->'
site = 'https://opennut.org'
project = 'https://opennut-git-review-pr-{}-a-js-projects.vercel.app'
limit = 20 * 1024 * 1024


def cmd(*args, cwd=None, env=None):
    return subprocess.check_output(args, cwd=cwd, env=env).decode().strip()


def api(path, payload=None, method='GET', pages=False):
    args = ['gh','api','repos/'+repo+'/'+path,'-X',method]
    if pages:
        args += ['--paginate','--slurp']
    if payload is not None:
        args += ['--input','-']
    result = json.loads(subprocess.check_output(args, input=json.dumps(payload).encode() if payload else None))
    return [item for page in result for item in page] if pages else result


def read_zip(blob):
    files = {}
    with zipfile.ZipFile(io.BytesIO(blob)) as z:
        if len(z.infolist()) > 500 or sum(f.file_size for f in z.infolist()) > limit:
            raise ValueError('Preview exceeds 500 files or 20 MiB')
        for entry in z.infolist():
            name = entry.filename
            if entry.is_dir():
                continue
            if not re.fullmatch(r'(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+(?:[.][a-zA-Z0-9_-]+)*[.](?:html|css|js|json|csv|svg|webp|png|jpe?g|ico|txt|xml|pdf|woff2)', name):
                raise ValueError('Unsupported static path')
            if name in files or ((entry.external_attr >> 16) & 0o170000) not in (0,0o100000):
                raise ValueError('Only regular, unique static files allowed')
            files[name] = z.read(entry)
    if 'index.html' not in files:
        raise ValueError('Missing home page')
    return files


def route(name):
    return '/' + name.removesuffix('index.html') if name=='index.html' or name.endswith('/index.html') else '/'+name


def changes(before, after):
    changed = {k for k in before.keys() | after.keys() if before.get(k)!=after.get(k)}
    assets = {'/'+k for k in changed if not k.endswith('.html')}
    for name in before.keys() & after.keys():
        if name.endswith('.html') and any(p.encode() in before[name] or p.encode() in after[name] for p in assets if not p.startswith('/data/')):
            changed.add(name)
    return sorted(changed, key=lambda k:(not k.endswith('.html'),route(k)))


def message(before, after, number, head, base, preview, run_id):
    paths = changes(before,after)
    lines = [marker, '## Website review', '',
             f'[`{head[:8]}`](https://github.com/{repo}/pull/{number}/files) · Compared with main at `{base[:8]}` · [Build](https://github.com/{repo}/actions/runs/{run_id})',
             '',f'[Live site]({site}/) · [Open preview]({preview}/)', '',
             'Before opens the live site. After opens an isolated static preview. Vercel may ask you to sign in. Forms, live analytics and the film are unavailable in this preview.', '']
    if paths:
        lines += ['| URL | Change | Before | After |','|---|---|---|---|']
        for name in paths:
            url = route(name)
            state = 'Added' if name not in before else 'Removed' if name not in after else 'Shared asset' if before[name]==after[name] else 'Updated'
            a = f'[Before]({site}{url})' if name in before else '—'
            b = f'[After]({preview}{url})' if name in after else '—'
            lines.append(f'| `{url}` | {state} | {a} | {b} |')
    else:
        lines += ['No generated public files changed. Review the source diff for backend, test or documentation changes.']
    lines += ['', 'Shared layout changes can affect every page. Check server-side changes separately in the PR diff.']
    return '\n'.join(lines)


def deploy(files, number, head, folder):
    branch=f'review-pr-{number}'
    folder.mkdir()
    for name,data in files.items():
        path=folder/'dist'/name
        path.parent.mkdir(exist_ok=True,parents=True)
        if name.endswith('.html'):
            # Unmerged proposals do not exist on main yet.
            data=data.replace(f'https://github.com/{repo}/blob/main/proposals/'.encode(),
                              f'https://github.com/{repo}/blob/{head}/proposals/'.encode())
        path.write_bytes(data)
    # Fixed configuration only. No functions, package manifests, hooks or workflow files.
    policy="default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'"
    config=dict(framework=None,installCommand='echo static',buildCommand='echo static',outputDirectory='dist',
                headers=[dict(source='/(.*)',headers=[dict(key='X-Robots-Tag',value='noindex, nofollow'),
                    dict(key='Content-Security-Policy',value=policy),dict(key='Referrer-Policy',value='no-referrer')])])
    (folder/'vercel.json').write_text(json.dumps(config))
    def git(*args):
        return cmd('git','-c','credential.helper=!gh auth git-credential',*args,cwd=folder)
    git('init','-q')
    git('config','user.name','github-actions[bot]')
    git('config','user.email','41898282+github-actions[bot]@users.noreply.github.com')
    git('add','-f','--','dist','vercel.json')
    git('commit','-qm',f'Static review of PR {number} at {head}')
    remote=f'https://github.com/{repo}.git'
    ref='refs/heads/'+branch
    existing=git('ls-remote',remote,ref)
    old=existing.split()[0] if existing else ''
    if old:
        git('fetch','-q','--depth=1',remote,ref)
        if not git('log','-1','--format=%s','FETCH_HEAD').startswith(f'Static review of PR {number} at '):
            raise ValueError('Reserved branch is occupied')
    if api(f'pulls/{number}')['head']['sha']!=head:
        raise ValueError('Newer revision exists')
    git('push','--force-with-lease='+ref+':'+old,remote,'HEAD:'+ref)
    return git('rev-parse','HEAD')


def main():
    run_id=int(os.environ['RUN'])
    run=api(f'actions/runs/{run_id}')
    if run['path']!='.github/workflows/site.yml' or run['conclusion']!='success':
        raise ValueError('Unexpected build')
    entries=api(f'actions/runs/{run_id}/artifacts')['artifacts']
    if len(entries)!=1 or entries[0]['size_in_bytes']>limit:
        raise ValueError('Expected one bounded preview artifact')
    item=entries[0]
    match=re.fullmatch(r'pages-([1-9][0-9]*)-([a-f0-9]{40})-([a-f0-9]{40})',item['name'])
    if not match:
        raise ValueError('Invalid metadata')
    number,base,head=match.groups()
    pr=api(f'pulls/{number}')
    if pr['state']!='open' or pr['base']['ref']!='main' or pr['head']['sha']!=head:
        return
    if run['event']=='pull_request' and (run['head_sha']!=head or run['head_repository']['id']!=pr['head']['repo']['id']):
        raise ValueError('Source does not match this PR')
    # GitHub may reuse a merge ref when only CI configuration changed.
    # Only accept a base from trusted main with identical website inputs.
    cmd('git','merge-base','--is-ancestor',base,'HEAD')
    cmd('git','diff','--quiet',base,'HEAD','--','.',':!.github')
    blob=subprocess.check_output(['gh','api',f"repos/{repo}/actions/artifacts/{item['id']}/zip"])
    files=read_zip(blob)
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp)
        # Build the trusted baseline without write credentials.
        cmd('node','build.mjs',env={'PATH':os.environ['PATH'],'VERCEL_ENV':'preview'})
        before={str(p.relative_to('dist')):p.read_bytes() for p in Path('dist').rglob('*') if p.is_file()}
        sha=deploy(files,number,head,root/'review')
    for _ in range(36):
        state=next((s['state'] for s in api(f'commits/{sha}/status')['statuses'] if s['context']=='Vercel'),None)
        if state=='success':
            break
        if state in ('error','failure'):
            raise ValueError('Static deployment failed')
        time.sleep(5)
    else:
        raise TimeoutError('Vercel did not report ready')
    if api(f'pulls/{number}')['head']['sha']!=head:
        return
    body=message(before,files,number,head,base,project.format(number),run_id)
    comments=api(f'issues/{number}/comments?per_page=100',pages=True)
    existing=next((c for c in comments if c['user']['login']=='github-actions[bot]' and c['body'].startswith(marker)),None)
    if existing:
        api(f"issues/comments/{existing['id']}",{'body':body},'PATCH')
    else:
        api(f'issues/{number}/comments',{'body':body},'POST')


if __name__=='__main__':
    main()
