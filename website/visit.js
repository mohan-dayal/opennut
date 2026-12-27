// Send fixed categories only. No full URL, query or visitor ID.
const preview=document.body?.dataset.preview==='true'
const invite=/^#join-([0-9a-f]{32})$/.exec(location.hash||'')?.[1]
const shared=!!invite||location.hash==='#shared'
if (!preview && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl && !navigator.webdriver) {
  function count(first) {
    let source = 'Direct or unknown'
    if (document.referrer) {
      const host = new URL(document.referrer).hostname.toLowerCase()
      source = /^(www\.)?opennut\.(org|ai)$/.test(host) || host === location.hostname ? 'Internal'
        : /(^|\.)github\.com$/.test(host) ? 'GitHub'
        : /(^|\.)(google|bing|duckduckgo|yahoo|baidu)\./.test(host) ? 'Search'
        : /(^|\.)(x|linkedin|instagram|facebook|reddit|t|twitter)\.(com|co)$/.test(host) ? 'Social'
        : 'Other website'
    }
    send([location.pathname,shared?'Shared link':source,first,claimMinute()])
  }
  function send(payload) {
    fetch('/api/count', {method:'POST', credentials:'omit', referrerPolicy:'origin',
      keepalive:true, headers:{'X-OpenNut-Consent':'aggregate-v2'}, body:JSON.stringify(payload)}).catch(() => {})
  }
  const toggle = document.querySelector('#consent')
  const choice=toggle.closest('p')
  const decline=document.querySelector('#decline')
  const label=document.querySelector('#consent-info')
  const key = 'opennut-counts-v3'
  let sent = false
  const pulseKey = key+'-minute'
  function claimMinute() {
    if (document.visibilityState !== 'visible' || document.prerendering || sessionStorage.getItem(key) !== 'yes') return
    const minute = String(Math.floor(Date.now()/60000))
    if (sessionStorage.getItem(pulseKey) === minute) return
    sessionStorage.setItem(pulseKey,minute)
    return true
  }
  function pulse() {
    if (claimMinute()) send(['visible'])
  }
  function refresh(first=false) {
    const allowed = sessionStorage.getItem(key) === 'yes'
    toggle.textContent = allowed ? 'Stop sharing counts' : 'Allow counts'
    if(decline){
      const undecided=!sessionStorage.getItem(key)
      choice.classList.toggle('consent-banner',undecided)
      decline.hidden=label.hidden=!undecided
    }
    if (allowed && !sent && !document.prerendering) {
      sent = true
      count(first===true)
    }
  }
  try {
    refresh()
    pulse()
    setInterval(pulse,15000)
    document.addEventListener('visibilitychange',pulse)
    toggle.closest('p').hidden = false
    decline?.addEventListener('click',()=>{sessionStorage.setItem(key,'no');refresh()})
    toggle.addEventListener('click', () => {
      if (sessionStorage.getItem(key) === 'yes') { sessionStorage.setItem(key,'no'); sessionStorage.removeItem(pulseKey) }
      else sessionStorage.setItem(key,'yes')
      refresh(true)
      pulse()
    })
    document.addEventListener('prerenderingchange',refresh)
    window.addEventListener('pageshow',refresh)
  } catch { /* Storage unavailable. Leave measurement off. */ }
}

// Reading public numbers is independent of sharing counts.
const panel = document.querySelector('#audience')
if (panel) {
  const status = document.querySelector('#live-status')
  const live = document.querySelector('dl[data-live]')
  let busy=false
  const invalidate=()=>{
    panel.removeAttribute('data-online')
    for(const field of document.querySelectorAll('[data-count]'))field.textContent='—'
    if(live)live.hidden=true
    if(status)status.textContent='Live counts unavailable. See the saved report below.'
  }
  async function update(){
    if(busy||document.visibilityState!=='visible')return
    busy=true
    try {
      const response=await fetch('/api/live',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)})
      if(!response.ok)throw Error()
      const data=await response.json()
      const stamp=new Date(data.asOf).toISOString().slice(0,19).replace('T',' ')
      for(const field of document.querySelectorAll('[data-count]')){
        const value=field.dataset.count.split('.').reduce((obj,k)=>obj[k],data)
        if(!Number.isSafeInteger(value)||value<0)throw Error()
        field.textContent=value.toLocaleString('en')
      }
      panel.dataset.online='true'
      const share=document.querySelector('#share-link')
      share.textContent=data.activeTabs?'Share ↗':'Invite a friend ↗'
      if(live)live.hidden=false
      if(status)status.textContent='Updated '+stamp+' UTC · Refreshes every 30 seconds'
    }catch{invalidate()}finally{busy=false}
  }
  update()
  setInterval(update,30000)
  document.addEventListener('visibilitychange',update)
  document.addEventListener('keydown',e=>{if(e.key==='Escape')panel.open=false})
  document.addEventListener('click',e=>{if(!panel.contains(e.target))panel.open=false})
  if(window.matchMedia('(hover:hover)').matches){
    let expanded=false
    panel.addEventListener('mouseenter',()=>{if(!panel.open){expanded=true;panel.open=true}})
    panel.addEventListener('mouseleave',()=>{if(expanded)panel.open=false;expanded=false})
  }
}
const film=document.querySelector('[data-film]')
film?.addEventListener('click',event=>{
  event.preventDefault()
  const frame=document.createElement('iframe')
  frame.title='OpenNut introduction on YouTube'
  frame.allow='autoplay; fullscreen'
  frame.src='https://www.youtube-nocookie.com/embed/'+film.dataset.film+'?autoplay=1'
  film.replaceWith(frame)
  frame.focus()
})
const position=document.querySelector('select[name=position]')
if(position){
  const role=new URLSearchParams(location.search).get('role')
  if([...position.options].some(o=>o.value===role))position.value=role
}
const copy=document.querySelector('#copy')
if(copy&&navigator.clipboard){
  copy.hidden=false
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText('https://opennut.org/#shared');copy.textContent='Copied'}
    catch{copy.textContent='Copy the link above'}
  }
}
if(invite){
  for(const a of document.querySelectorAll('a[href="/share/"]'))a.hash='join-'+invite
  const parent=document.querySelector('input[name=parent]')
  if(parent){
    const tree=document.querySelector('input[name=tree]')
    tree.addEventListener('change',()=>{parent.value=tree.checked?invite:''})
    tree.closest('p').scrollIntoView({block:'center'})
  }
}
