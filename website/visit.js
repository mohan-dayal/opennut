// Send fixed categories only. No full URL, query or visitor ID.
if (navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl && !navigator.webdriver) {
  function count() {
    let source = 'Direct or unknown'
    if (document.referrer) {
      const host = new URL(document.referrer).hostname.toLowerCase()
      source = /^(www\.)?opennut\.(org|ai)$/.test(host) || host === location.hostname ? 'Internal'
        : /(^|\.)github\.com$/.test(host) ? 'GitHub'
        : /(^|\.)(google|bing|duckduckgo|yahoo|baidu)\./.test(host) ? 'Search'
        : /(^|\.)(x|linkedin|instagram|facebook|reddit|t|twitter)\.(com|co)$/.test(host) ? 'Social'
        : 'Other website'
    }
    fetch('/api/count', {method:'POST', credentials:'omit', referrerPolicy:'origin',
      keepalive:true, headers:{'X-OpenNut-Consent':'aggregate-v1'}, body:JSON.stringify([location.pathname,source])}).catch(() => {})
  }
  const toggle = document.querySelector('#consent')
  const key = 'opennut-counts-v1'
  let sent = false
  function refresh() {
    const allowed = sessionStorage.getItem(key) === 'yes'
    toggle.textContent = allowed ? 'Stop sharing counts' : 'Allow aggregate counts'
    if (allowed && !sent && !document.prerendering) {
      sent = true
      count()
    }
  }
  try {
    refresh()
    toggle.closest('p').hidden = false
    toggle.addEventListener('click', () => {
      if (sessionStorage.getItem(key) === 'yes') sessionStorage.removeItem(key)
      else sessionStorage.setItem(key,'yes')
      refresh()
    })
    document.addEventListener('prerenderingchange',refresh)
    window.addEventListener('pageshow',refresh)
  } catch { /* Storage unavailable. Leave measurement off. */ }
}
