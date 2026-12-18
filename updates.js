// Check only the public HTML, never the form or CV contents.
(() => {
  if (!/^https?:$/.test(location.protocol)) return
  const selector = 'meta[name="pathly-build"]'
  const current = Number(document.querySelector(selector).content)
  const page = new URL(location.href)
  if (page.searchParams.get('build') === String(current)) {
    page.searchParams.delete('build')
    history.replaceState(history.state, '', page)
  }
  const notice = document.createElement('div')
  notice.setAttribute('role', 'status')
  notice.hidden = true
  notice.style.cssText = 'padding:12px 5%;background:#edf3ff;color:#123f99;text-align:center;font:14px/1.5 Arial,sans-serif'
  notice.textContent = 'ახალი ვერსია მზადაა. მუშაობა შეგიძლია გააგრძელო. გვერდი ავტომატურად განახლდება, როცა CV-ს გაასუფთავებ და დიალოგს დახურავ.'
  document.querySelector('header').after(notice)
  let checking = false, pending = 0, last = 0, navigating = false
  function applyUpdate() {
    if (!pending || navigating || document.hidden) return
    // A reload must never discard a CV, a custom vacancy or analysis.
    if (document.querySelector('#cv').value.length ||
        !document.querySelector('#results').hidden ||
        document.querySelector('dialog[open]') ||
        (typeof custom !== 'undefined' && custom !== null)) {
      notice.textContent = typeof custom !== 'undefined' && custom !== null
        ? 'ახალი ვერსია მზადაა. დამატებული ვაკანსიის შესანარჩუნებლად განახლებას გადავდებთ. ახალი ვერსია სხვა ჩანართში გახსენი.'
        : 'ახალი ვერსია მზადაა. მუშაობა შეგიძლია გააგრძელო. გვერდი განახლდება, როცა CV-ს გაასუფთავებ და დიალოგს დახურავ.'
      notice.hidden = false
      return
    }
    navigating = true
    const next = new URL('index.html', location.href)
    next.search = location.search
    next.hash = location.hash
    if (Number(next.searchParams.get('build')) >= pending) return
    next.searchParams.set('build', String(pending))
    location.replace(next.href)
  }
  async function check() {
    if (pending) return applyUpdate()
    if (document.hidden || checking || Date.now()-last < 5000 || !navigator.onLine) return
    checking = true
    last = Date.now()
    const controller = new AbortController()
    const timeout = setTimeout(()=>controller.abort(), 9000)
    try {
      const url = new URL('index.html', location.href)
      url.searchParams.set('check', String(Date.now()))
      const response = await fetch(url, {cache:'no-store', signal:controller.signal, credentials:'omit', referrerPolicy:'no-referrer'})
      if (!response.ok) return
      const html = await response.text()
      const version = Number(html.match(/<meta name="pathly-build" content="(\d+)">/)?.[1])
      if (Number.isSafeInteger(version) && version > current) {
        pending = version
        applyUpdate()
      }
    } catch { /* Keep the current version usable when offline. */ }
    finally { clearTimeout(timeout); checking = false }
  }
  window.addEventListener('pageshow', check)
  window.addEventListener('online', check)
  document.addEventListener('visibilitychange', check)
  document.querySelector('dialog').addEventListener('close', applyUpdate)
  document.querySelector('#clear').addEventListener('click', applyUpdate)
  setInterval(check, 45000)
})()
