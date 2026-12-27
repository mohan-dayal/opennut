// Send fixed categories only. No full URL, query or visitor ID.
if (navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl && !navigator.webdriver) {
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
    send([location.pathname,source,first,claimMinute()])
  }
  function send(payload) {
    fetch('/api/count', {method:'POST', credentials:'omit', referrerPolicy:'origin',
      keepalive:true, headers:{'X-OpenNut-Consent':'aggregate-v2'}, body:JSON.stringify(payload)}).catch(() => {})
  }
  const toggle = document.querySelector('#consent')
  const key = 'opennut-counts-v2'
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
    toggle.textContent = allowed ? 'Stop sharing counts' : 'Allow aggregate counts'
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
    toggle.addEventListener('click', () => {
      if (sessionStorage.getItem(key) === 'yes') { sessionStorage.removeItem(key); sessionStorage.removeItem(pulseKey) }
      else sessionStorage.setItem(key,'yes')
      refresh(true)
      pulse()
    })
    document.addEventListener('prerenderingchange',refresh)
    window.addEventListener('pageshow',refresh)
  } catch { /* Storage unavailable. Leave measurement off. */ }
}

// Reading public numbers is independent of sharing counts.
const panel = document.querySelector('[data-live]')
if (panel) {
  const status = document.querySelector('#live-status')
  let busy = false
  async function update() {
    if (busy || document.visibilityState !== 'visible') return
    busy = true
    try {
      const response = await fetch('/api/live',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)})
      if (!response.ok) throw Error()
      const data = await response.json()
      const stamp = new Date(data.asOf).toISOString().slice(0,19).replace('T',' ')
      for (const field of panel.querySelectorAll('[data-count]')) {
        const value = field.dataset.count.split('.').reduce((obj,k)=>obj[k],data)
        if (!Number.isSafeInteger(value) || value < 0) throw Error()
        field.textContent = value.toLocaleString('en')
      }
      panel.hidden = false
      if (status) status.textContent = 'Updated '+stamp+' UTC · Refreshes every 30 seconds'
    } catch {
      panel.hidden = true
      if (status) status.textContent = 'Live counts unavailable. See the saved report below.'
    } finally { busy = false }
  }
  update()
  setInterval(update,30000)
  document.addEventListener('visibilitychange',update)
}
