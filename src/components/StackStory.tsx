import { createRef, useEffect, useMemo, useRef, useState } from 'react'
import { classic, cost, hero, usd, reveal, story } from '../content'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { SPEC } from '../lib/ingredients'
import { burst } from '../lib/splash'
import { navigating } from '../lib/nav'
import { Stack } from './Stack'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const easeOut = (t: number) => 1 - (1 - t) ** 3

/*
 * The scroll story. The section is (steps + 2) screens tall; its stage is sticky.
 * Progress p maps onto "layer time" t = p × (steps + 1):
 *   layer i falls during t ∈ [i, i + 0.75] from 110vh above, eased out, with a short squash
 *   (scaleY .9) in the last 15% so it lands with weight.
 * Splashes: when a layer's fall crosses IMPACT going down it splashes on landing; when it
 * crosses back going up (scrolling in reverse) it splashes again as it tears off, smaller.
 * A jump of more than one layer in a frame (anchor link, scrollbar drag) skips splashes.
 * Transforms go straight to the DOM in one rAF; only the step index touches React.
 */
const FALL = 0.75
const SQUASH_START = 0.85
const IMPACT = 0.86

export function StackStory({ onOrder }: { onOrder: () => void }) {
  const reduced = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const refs = useMemo(() => story.map(() => createRef<HTMLDivElement>()), [])
  const anchors = useMemo(() => story.map(() => createRef<HTMLDivElement>()), [])
  const [stepIdx, setStepIdx] = useState(reduced ? story.length - 1 : -1)
  const steps = story.length

  useEffect(() => {
    if (reduced) {
      setStepIdx(steps - 1)
      refs.forEach((r) => r.current && ((r.current.style.transform = 'none'), (r.current.style.opacity = '1')))
      return
    }
    let raf = 0
    let last = -2
    let lastT: number | null = null
    const landed = refs.map(() => false)

    const paint = () => {
      raf = 0
      const el = section.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const span = el.offsetHeight - window.innerHeight
      const p = clamp(-rect.top / span)
      const t = p * (steps + 1)
      const smooth = lastT !== null && Math.abs(t - lastT) < 1 && !navigating()

      refs.forEach((r, i) => {
        const node = r.current
        if (!node) return
        const d = clamp((t - i) / FALL)
        const y = (1 - easeOut(d)) * -1.1 * window.innerHeight
        const squash = d > SQUASH_START ? 1 - 0.1 * Math.sin(((d - SQUASH_START) / (1 - SQUASH_START)) * Math.PI) : 1
        node.style.transform = `translate3d(0, ${y}px, 0) scaleY(${squash})`
        node.style.transformOrigin = '50% 100%'
        node.style.opacity = d > 0 ? '1' : '0'

        const now = d >= IMPACT
        if (now !== landed[i]) {
          landed[i] = now
          const a = anchors[i].current
          if (smooth && a) burst(a, SPEC[story[i].layer].splash, now ? 1 : 0.55)
        }
      })

      lastT = t
      const idx = Math.min(steps - 1, Math.floor(t + 0.25) - 1)
      if (idx !== last) {
        last = idx
        setStepIdx(idx)
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [reduced, refs, anchors, steps])

  const s = stepIdx >= 0 ? story[stepIdx] : null
  const bg = s?.bg ?? '#f1e4d0'
  const ink = s?.ink ?? '#2a1a10'
  const done = stepIdx === steps - 1

  return (
    <section ref={section} aria-label="How the Ovenlight Classic is built" style={{ height: reduced ? 'auto' : `${(steps + 2) * 100}vh` }}>
      <div
        className={`${reduced ? 'min-h-dvh' : 'sticky top-0 h-dvh'} relative overflow-hidden transition-[background-color,color] duration-700 ease-out`}
        style={{ background: bg, color: ink }}
      >
        {/* Soft spotlight behind the stage, so every background colour gets depth */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_45%_55%_at_72%_58%,rgba(255,255,255,.16),transparent_70%)]" aria-hidden />

        <div className="relative mx-auto grid h-full max-w-7xl grid-rows-[auto_1fr] items-center gap-2 px-5 pb-8 pt-24 sm:px-10 md:grid-cols-[1fr_1fr] md:grid-rows-1 md:gap-6 md:pt-20">
          {/* Copy: hero first, then each layer's line */}
          <div className="relative z-10 md:min-h-[22rem]" aria-live="polite">
            {s ? (
              <div key={stepIdx} className="rise">
                <p className="text-xs font-semibold uppercase tracking-[.25em] opacity-70">{s.kicker}</p>
                <h2 className="mt-3 max-w-[12ch] text-balance font-serif text-[2.6rem] font-extrabold leading-[.95] sm:text-7xl">{s.title}</h2>
                <p className="mt-4 max-w-sm text-pretty text-sm leading-relaxed opacity-80 sm:mt-5 sm:text-base">{s.body}</p>
                <ol className="mt-6 flex gap-2 sm:mt-8" aria-hidden>
                  {story.map((_, i) => (
                    <li key={i} className="h-1 w-8 rounded-full transition-opacity duration-500" style={{ background: ink, opacity: i <= stepIdx ? 0.9 : 0.2 }} />
                  ))}
                </ol>
              </div>
            ) : (
              <div className="rise">
                <p className="text-xs font-semibold uppercase tracking-[.25em] opacity-70">{hero.eyebrow}</p>
                <h1 className="mt-3 font-serif text-6xl font-extrabold leading-[.9] sm:text-8xl">
                  {hero.title[0]}
                  <br />
                  {hero.title[1]}
                  <br />
                  <em className="font-medium">{hero.title[2]}</em>
                </h1>
                <p className="mt-5 max-w-sm text-pretty text-sm leading-relaxed opacity-80 sm:text-base">{hero.sub}</p>
                <p className="mt-8 text-xs font-semibold uppercase tracking-[.25em]">
                  {hero.scroll} <span className="inline-block motion-safe:animate-bounce">↓</span>
                </p>
              </div>
            )}
          </div>

          {/* Stage */}
          <div className={`relative mx-auto flex h-full w-full max-w-[520px] items-end justify-center md:items-center md:pb-0 ${done ? 'pb-[19vh]' : 'pb-[8vh]'} transition-[padding] duration-500 ease-out`}>
            <Stack
              layers={classic}
              layerRefs={refs}
              anchorRefs={anchors}
              plate
              eager
              className="w-[74%] max-w-[300px] md:w-[86%] md:max-w-none"
              label="The Ovenlight Classic: brioche bun, beef smash patty, aged cheddar, green leaf, beef tomato, sesame top"
            />
          </div>
        </div>

        {done && (
          <div className="rise absolute inset-x-0 bottom-6 z-20 flex flex-col items-center gap-3 px-5 sm:flex-row sm:justify-center">
            <p className="font-serif text-xl italic">{reveal.title}</p>
            <button
              onClick={onOrder}
              className="rounded-full bg-[#f8ead8] px-6 py-3 text-sm font-bold text-[#2a1a10] shadow-lg transition-[scale,background-color] duration-150 ease-out hover:bg-white active:scale-[.96]"
            >
              {reveal.cta} · <span className="tabular-nums">{usd(cost(classic))}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
