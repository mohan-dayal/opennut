// Send fixed categories only. No URL, query, visitor ID or local storage.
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
      keepalive:true, body:JSON.stringify([location.pathname,source])}).catch(() => {})
  }
  if (document.prerendering) document.addEventListener('prerenderingchange', count, {once:true})
  else count()
}
