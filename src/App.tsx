import { useEffect, useRef, useState } from 'react'
import { assets, brand, classic, cost, footer, grill, locations, usd, nav, order, signature } from './content'
import { Builder, type OrderItem } from './components/Builder'
import { Checkout } from './components/Checkout'
import { Photo } from './components/Photo'
import { Stack } from './components/Stack'
import { StackStory } from './components/StackStory'

let uid = 0

/** "Add to order" that confirms with a cross-faded check instead of a toast. */
function AddButton({ onAdd, disabled }: { onAdd: () => void; disabled: boolean }) {
  const [added, setAdded] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return (
    <button
      disabled={disabled}
      onClick={() => {
        onAdd()
        setAdded(true)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setAdded(false), 1400)
      }}
      className="relative grid min-h-11 place-items-center rounded-full bg-cream px-5 text-sm font-bold text-cocoa transition-[background-color,scale] duration-150 ease-out hover:bg-white active:scale-[.96] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
    >
      <span className={`col-start-1 row-start-1 transition-[opacity,scale,filter] duration-200 [transition-timing-function:cubic-bezier(0.2,0,0,1)] ${added ? 'scale-[.25] opacity-0 blur-[4px]' : ''}`}>{disabled ? order.full.split(' —')[0] : signature.add}</span>
      <span aria-hidden={!added} className={`col-start-1 row-start-1 transition-[opacity,scale,filter] duration-200 [transition-timing-function:cubic-bezier(0.2,0,0,1)] ${added ? '' : 'scale-[.25] opacity-0 blur-[4px]'}`}>Added ✓</span>
    </button>
  )
}

export default function App() {
  const [items, setItems] = useState<OrderItem[]>([])
  const [checkingOut, setCheckingOut] = useState(false)
  const full = items.length >= order.max
  const add = (it: Omit<OrderItem, 'id'>) => setItems((xs) => (xs.length >= order.max ? xs : [...xs, { ...it, id: `o${++uid}` }]))
  const goOrder = () => document.getElementById('order')?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  return (
    <div className="min-h-dvh">
      {/* Header floats over the story as a cream pill, so it stays legible on every step colour */}
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between rounded-full bg-cream/85 py-2.5 pl-6 pr-2.5 text-cocoa shadow-[0_1px_0_rgba(255,255,255,.6)_inset,0_10px_30px_-12px_rgba(0,0,0,.35)] backdrop-blur sm:pl-7">
          <a href="#" className="leading-none" aria-label={`${brand.name} home`}>
            <span className="block font-serif text-2xl font-extrabold">{brand.name}</span>
            <span className="hidden text-[10px] uppercase tracking-[.3em] sm:block">{brand.sub}</span>
          </a>
          <nav aria-label="Main" className="hidden gap-7 text-sm font-semibold md:flex">
            {nav.map((n) => (
              <a key={n.label} href={n.href} className="underline-offset-4 hover:underline">{n.label}</a>
            ))}
          </nav>
          <a href="#order" className="flex min-h-11 items-center gap-2 rounded-full bg-cocoa pl-5 pr-2 text-sm font-bold text-cream transition-[scale] duration-150 ease-out active:scale-[.96]">
            Order
            <span className={`grid size-7 place-items-center rounded-full text-xs tabular-nums transition-[background-color,color] duration-200 ${items.length ? 'bg-caramel text-white' : 'bg-white/10 text-cream/70'}`} aria-label={`${items.length} in order`}>
              {items.length}
            </span>
          </a>
        </div>
      </header>

      <main>
        <StackStory
          onOrder={() => {
            add({ name: signature.items[0].name, layers: classic })
            goOrder()
          }}
        />

        <section id="menu" className="scroll-mt-20 bg-[#1c1310] px-5 py-24 text-cream sm:px-10" aria-labelledby="menu-title">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[.25em] text-crumb">{signature.eyebrow}</p>
            <h2 id="menu-title" className="mt-2 max-w-2xl text-balance font-serif text-5xl font-extrabold sm:text-6xl">{signature.title}</h2>
            <ul className="mt-12 grid gap-6 md:grid-cols-3">
              {signature.items.map((s) => (
                <li key={s.id} className="group flex flex-col rounded-[32px] bg-white/[.04] p-3 ring-1 ring-white/10 transition-[background-color] duration-300 ease-out hover:bg-white/[.07]">
                  <div className="flex aspect-square items-end justify-center overflow-hidden rounded-[24px] bg-[radial-gradient(circle_at_50%_65%,#4a2c1f,#1c1310_75%)]">
                    <Photo
                      src={assets.signature(s.id)}
                      alt={`${s.name}: ${s.blurb}`}
                      className="h-full w-full object-cover outline-1 -outline-offset-1 outline-white/10 transition-[scale] duration-700 ease-out group-hover:scale-105"
                      fallback={<Stack layers={s.layers} className="mb-10 w-[72%]" label={s.name} />}
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-serif text-3xl font-extrabold">{s.name}</h3>
                      <p className="shrink-0 font-serif text-xl tabular-nums">{usd(cost(s.layers))}</p>
                    </div>
                    <p className="mt-1.5 text-pretty text-sm text-cream/65">{s.blurb}</p>
                    <div className="mt-auto pt-5">
                      <AddButton disabled={full} onAdd={() => add({ name: s.name, layers: s.layers })} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="grill" className="relative isolate overflow-hidden bg-black text-cream" aria-labelledby="grill-title">
          <img src={assets.grill} alt="Smash patties searing under melting cheddar on the flat-top" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-80" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(14,9,6,.92)_0%,rgba(14,9,6,.7)_45%,rgba(14,9,6,.1)_100%)]" aria-hidden />
          <div className="mx-auto max-w-7xl px-5 py-28 sm:px-10 sm:py-36">
            <p className="text-xs font-bold uppercase tracking-[.25em] text-crumb">{grill.eyebrow}</p>
            <h2 id="grill-title" className="mt-2 max-w-xl text-balance font-serif text-5xl font-extrabold sm:text-6xl">{grill.title}</h2>
            <p className="mt-5 max-w-md text-pretty text-cream/75">{grill.body}</p>
            <dl className="mt-12 grid max-w-xl grid-cols-3 gap-6">
              {grill.stats.map((st) => (
                <div key={st.label}>
                  <dt className="text-xs text-cream/60">{st.label}</dt>
                  <dd className="order-first font-serif text-4xl font-extrabold tabular-nums">{st.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Builder items={items} onAdd={add} onRemove={(id) => setItems((xs) => xs.filter((x) => x.id !== id))} onClear={() => setItems([])} onCheckout={() => setCheckingOut(true)} />

        <section id="find-us" className="scroll-mt-20 bg-[#efe0c9] px-5 py-24 text-cocoa sm:px-10" aria-labelledby="find-title">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[.25em] text-caramel">{locations.eyebrow}</p>
            <h2 id="find-title" className="mt-2 font-serif text-5xl font-extrabold sm:text-6xl">{locations.title}</h2>
            <ul className="mt-10 grid gap-4 md:grid-cols-3">
              {locations.items.map((l) => (
                <li key={l.name} className="rounded-[24px] bg-white/60 p-6 shadow-[0_1px_2px_rgba(42,26,16,.06),0_10px_30px_-16px_rgba(42,26,16,.25)]">
                  <h3 className="font-serif text-2xl font-extrabold">{l.name}</h3>
                  <p className="mt-1 text-sm">{l.address}</p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[.18em] text-caramel">{l.hours}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <Checkout open={checkingOut} items={items} onClose={() => setCheckingOut(false)} onPlaced={() => setItems([])} />

      <footer className="bg-[#1c1310] px-5 py-10 text-cream/70 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs">
          <p className="font-serif text-3xl font-extrabold text-cream">{brand.name}</p>
          <ul className="flex flex-wrap gap-5">
            {footer.links.map((l) => (
              <li key={l}><a href="#" className="hover:text-cream">{l}</a></li>
            ))}
          </ul>
          <p className="w-full">{footer.line}</p>
        </div>
      </footer>
    </div>
  )
}
