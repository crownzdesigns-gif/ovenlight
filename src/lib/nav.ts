/*
 * In-page navigation. Links scroll smoothly (instantly under reduced motion) to their section;
 * the fixed header's height is handled by `scroll-padding-top` on <html> (index.css).
 * While a nav scroll is in flight the story skips its splashes, so flying past six layers
 * in one second doesn't fire six bursts at once.
 */
let until = 0

export const navigating = () => performance.now() < until

export function go(href: string) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  until = performance.now() + 1600
  window.addEventListener('scrollend', () => (until = 0), { once: true })
  if (href === '#top') window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  else document.querySelector(href)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(null, '', href === '#top' ? location.pathname : href)
}

/** onClick for <a href="#section">: keeps the real href (open in new tab, copy link) but scrolls in-page. */
export const onNav = (e: React.MouseEvent<HTMLAnchorElement>) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  const href = e.currentTarget.getAttribute('href')
  if (!href?.startsWith('#')) return
  e.preventDefault()
  go(href)
}
