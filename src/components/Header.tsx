import { useEffect, useRef, useState } from 'react'
import { brand, nav } from '../content'
import { onNav } from '../lib/nav'

const CROSS = 'transition-[opacity,scale,filter] duration-200 [transition-timing-function:cubic-bezier(0.2,0,0,1)]'
const HIDDEN = 'scale-[.25] opacity-0 blur-[4px]'

/** Tracks which section sits in the middle band of the viewport, for the active link. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const seen = new Map<string, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting))
        setActive(ids.find((id) => seen.get(id)) ?? null)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [ids])
  return active
}

const ids = nav.map((n) => n.href.slice(1))

export function Header({ count }: { count: number }) {
  const [open, setOpen] = useState(false)
  const active = useActiveSection(ids)
  const root = useRef<HTMLElement>(null)

  // Close the mobile menu on Escape, on a click outside, or when the viewport grows past md.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const mq = window.matchMedia('(min-width: 768px)')
    const onMq = () => mq.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    mq.addEventListener('change', onMq)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  const link = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setOpen(false)
    onNav(e)
  }

  return (
    // Header floats over the story as a cream pill, so it stays legible on every step colour
    <header ref={root} className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="relative mx-auto max-w-7xl">
        <div className="flex items-center justify-between rounded-full bg-cream/85 py-2.5 pl-6 pr-2.5 text-cocoa shadow-[0_1px_0_rgba(255,255,255,.6)_inset,0_10px_30px_-12px_rgba(0,0,0,.35)] backdrop-blur sm:pl-7">
          <a href="#top" onClick={link} className="leading-none" aria-label={`${brand.name}, back to top`}>
            <span className="block font-serif text-2xl font-extrabold">{brand.name}</span>
            <span className="hidden text-[10px] uppercase tracking-[.3em] sm:block">{brand.sub}</span>
          </a>

          <nav aria-label="Main" className="hidden gap-7 text-sm font-semibold md:flex">
            {nav.map((n) => {
              const on = active === n.href.slice(1)
              return (
                <a
                  key={n.label}
                  href={n.href}
                  onClick={link}
                  aria-current={on ? 'true' : undefined}
                  className="group relative py-2 transition-opacity duration-150 hover:opacity-100"
                >
                  {n.label}
                  {/* Underline: grows in on hover, stays (in caramel) for the current section */}
                  <span
                    className={`absolute inset-x-0 bottom-0.5 h-0.5 origin-left rounded-full transition-[scale,background-color] duration-200 ease-out ${on ? 'scale-x-100 bg-caramel' : 'scale-x-0 bg-cocoa group-hover:scale-x-100'}`}
                    aria-hidden
                  />
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="relative grid size-11 place-items-center rounded-full transition-[background-color,scale] duration-150 ease-out hover:bg-cocoa/5 active:scale-[.96] md:hidden"
            >
              <svg className={`absolute ${CROSS} ${open ? HIDDEN : ''}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
              <svg className={`absolute ${CROSS} ${open ? '' : HIDDEN}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <a
              href="#order"
              onClick={link}
              className="flex min-h-11 items-center gap-2 rounded-full bg-cocoa pl-5 pr-2 text-sm font-bold text-cream transition-[scale] duration-150 ease-out active:scale-[.96]"
            >
              Order
              <span
                className={`grid size-7 place-items-center rounded-full text-xs tabular-nums transition-[background-color,color] duration-200 ${count ? 'bg-caramel text-white' : 'bg-white/10 text-cream/70'}`}
                aria-label={`${count} in order`}
              >
                {count}
              </span>
            </a>
          </div>
        </div>

        {/* Mobile menu: same cream surface as the pill, drops just below it */}
        <nav
          id="mobile-nav"
          aria-label="Main"
          inert={!open}
          className={`absolute inset-x-0 top-[calc(100%+8px)] origin-top rounded-[28px] bg-cream/95 p-2 text-cocoa shadow-[0_1px_0_rgba(255,255,255,.6)_inset,0_18px_40px_-14px_rgba(0,0,0,.45)] backdrop-blur transition-[opacity,translate,scale] duration-200 ease-out md:hidden ${open ? '' : 'pointer-events-none -translate-y-2 scale-[.98] opacity-0'}`}
        >
          <ul>
            {nav.map((n) => {
              const on = active === n.href.slice(1)
              return (
                <li key={n.label}>
                  <a
                    href={n.href}
                    onClick={link}
                    aria-current={on ? 'true' : undefined}
                    className={`flex min-h-12 items-center justify-between rounded-[20px] px-5 font-serif text-2xl font-extrabold transition-[background-color] duration-150 hover:bg-cocoa/5 ${on ? 'bg-cocoa/5' : ''}`}
                  >
                    {n.label}
                    {on && <span className="size-2 rounded-full bg-caramel" aria-hidden />}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}
