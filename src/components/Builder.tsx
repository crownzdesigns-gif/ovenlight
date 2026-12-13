import { createRef, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { builder, cost, names, usd, order, price, type Ingredient } from '../content'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { SPEC } from '../lib/ingredients'
import { burst } from '../lib/splash'
import { Stack } from './Stack'

export type OrderItem = { id: string; name: string; layers: Ingredient[] }

const chip = (on: boolean) =>
  `flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-[background-color,color,box-shadow,scale] duration-150 ease-out active:scale-[.96] ${
    on ? 'bg-cocoa text-cream shadow-[0_6px_16px_-8px_rgba(42,26,16,.7)]' : 'bg-white/70 shadow-[inset_0_0_0_1px_rgba(42,26,16,.16)] hover:shadow-[inset_0_0_0_1px_rgba(42,26,16,.5)]'
  }`

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-xs font-bold uppercase tracking-[.22em] opacity-70">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}

function Thumb({ kind }: { kind: Ingredient }) {
  return <img src={`/assets/${kind}.webp`} alt="" className="h-5 w-8 object-contain" aria-hidden />
}

/** Burger layers in the order a kitchen builds them. */
function compose(pattyId: string, cheese: boolean, extras: Ingredient[]): Ingredient[] {
  const patty = builder.pattyOptions.find((p) => p.id === pattyId)!.layers
  const has = (k: Ingredient) => extras.includes(k)
  const proteins = patty.flatMap((k) => (cheese && k === 'patty' ? [k, 'cheese' as Ingredient] : [k]))
  if (cheese && pattyId === 'chicken') proteins.push('cheese')
  return [
    'bun-bottom',
    ...(has('lettuce') ? (['lettuce'] as Ingredient[]) : []),
    ...(has('tomato') ? (['tomato'] as Ingredient[]) : []),
    ...proteins,
    ...(has('bacon') ? (['bacon'] as Ingredient[]) : []),
    ...(has('onion') ? (['onion'] as Ingredient[]) : []),
    ...(has('pickles') ? (['pickles'] as Ingredient[]) : []),
    'bun-top',
  ]
}

export function Builder({ items, onAdd, onRemove, onClear, onCheckout }: { items: OrderItem[]; onAdd: (i: Omit<OrderItem, 'id'>) => void; onRemove: (id: string) => void; onClear: () => void; onCheckout: () => void }) {
  const reduced = useReducedMotion()
  const [patty, setPatty] = useState('single')
  const [cheese, setCheese] = useState(true)
  const [extras, setExtras] = useState<Ingredient[]>(['lettuce', 'tomato'])
  const layers = compose(patty, cheese, extras)
  const key = layers.join()
  const full = items.length >= order.max

  // After the re-keyed stack has dropped in, splash the top layer once. Skipped on first render.
  const anchors = useMemo(() => layers.map(() => createRef<HTMLDivElement>()), [key])
  const first = useRef(true)
  useEffect(() => {
    if (first.current) return void (first.current = false)
    if (reduced) return
    const i = layers.length - 1
    const id = window.setTimeout(() => {
      const a = anchors[i].current
      if (a) burst(a, SPEC[layers[i]].splash, 0.7)
    }, 60 * i + 380)
    return () => window.clearTimeout(id)
  }, [key])

  const toggle = (k: Ingredient) => setExtras((e) => (e.includes(k) ? e.filter((x) => x !== k) : [...e, k]))

  return (
    <section id="builder" className="scroll-mt-24 bg-cream px-5 py-24 text-cocoa sm:px-10" aria-labelledby="builder-title">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold uppercase tracking-[.25em] text-caramel">{builder.eyebrow}</p>
        <h2 id="builder-title" className="mt-2 text-balance font-serif text-5xl font-extrabold sm:text-7xl">{builder.title}</h2>
        <p className="mt-3 max-w-md text-pretty">{builder.sub}</p>

        <div className="mt-12 grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
          {/* Live preview — re-keyed on every change so the new burger drops in layer by layer */}
          <div className="relative mx-auto w-full max-w-md rounded-[40px] bg-[radial-gradient(circle_at_50%_62%,#f6e7d0,#e6d0b0_80%)] px-12 pb-10 pt-14 shadow-[inset_0_1px_0_rgba(255,255,255,.6),0_20px_50px_-30px_rgba(42,26,16,.45)]">
            <div className="flex h-[300px] items-end justify-center [container-type:size] sm:h-[400px]">
              <Stack key={key} layers={layers} anchorRefs={anchors} drop plate fit className="mx-auto" label={`Your burger: ${layers.map((k) => names[k]).join(', ')}`} />
            </div>
            <p className="mt-10 text-center font-serif text-4xl font-extrabold tabular-nums" aria-live="polite">{usd(cost(layers))}</p>
          </div>

          <div className="space-y-7">
            <Group label={builder.patty}>
              {builder.pattyOptions.map((o) => (
                <button key={o.id} aria-pressed={patty === o.id} onClick={() => setPatty(o.id)} className={chip(patty === o.id)}>
                  <Thumb kind={o.layers[0]} />
                  {o.label}
                </button>
              ))}
            </Group>
            <Group label={builder.cheese}>
              {builder.cheeseOptions.map((o) => {
                const on = (o.id === 'cheddar') === cheese
                return (
                  <button key={o.id} aria-pressed={on} onClick={() => setCheese(o.id === 'cheddar')} className={chip(on)}>
                    {o.id === 'cheddar' && <Thumb kind="cheese" />}
                    {o.label}
                  </button>
                )
              })}
            </Group>
            <Group label={builder.extras}>
              {builder.extraOptions.map((k) => (
                <button key={k} aria-pressed={extras.includes(k)} onClick={() => toggle(k)} className={chip(extras.includes(k))}>
                  <Thumb kind={k} />
                  {names[k]}
                  <span className="text-xs font-medium opacity-60 tabular-nums">+{usd(price[k])}</span>
                </button>
              ))}
            </Group>
            <button
              disabled={full}
              onClick={() => onAdd({ name: builder.custom, layers })}
              className="rounded-full bg-cocoa px-7 py-3.5 text-sm font-bold text-cream shadow-[0_10px_30px_-10px_rgba(42,26,16,.6)] transition-[background-color,scale] duration-150 ease-out hover:bg-caramel active:scale-[.96] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-cocoa disabled:active:scale-100"
            >
              {full ? order.full : `${builder.add} · ${items.length}/${order.max}`}
            </button>
          </div>
        </div>

        <OrderPanel items={items} onRemove={onRemove} onClear={onClear} onCheckout={onCheckout} />
      </div>
    </section>
  )
}

function OrderPanel({ items, onRemove, onClear, onCheckout }: { items: OrderItem[]; onRemove: (id: string) => void; onClear: () => void; onCheckout: () => void }) {
  return (
    <div id="order" className="mt-16 scroll-mt-24 rounded-[32px] bg-white/45 p-5 shadow-[inset_0_0_0_2px_rgba(42,26,16,.12)] sm:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-3xl font-extrabold">{order.title}</h3>
        <div className="flex items-center gap-4">
          {items.length > 0 && (
            <button onClick={onClear} className="min-h-11 px-1 text-sm underline underline-offset-4 transition-[scale] duration-150 ease-out active:scale-[.96]">
              {order.clear}
            </button>
          )}
          <button disabled={!items.length} onClick={onCheckout} aria-haspopup="dialog" className="rounded-full bg-caramel px-5 py-2.5 text-sm font-bold text-white tabular-nums transition-[scale] duration-150 ease-out active:scale-[.96] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100">
            {order.checkout} · {usd(items.reduce((s, it) => s + cost(it.layers), 0))}
          </button>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {Array.from({ length: order.max }, (_, i) => items[i]).map((it, i) => (
          <li key={it?.id ?? `empty-${i}`} className="group relative flex aspect-[4/5] flex-col items-center justify-end rounded-[20px] bg-white/80 p-4 shadow-[0_1px_2px_rgba(42,26,16,.06),0_8px_24px_-12px_rgba(42,26,16,.18)]">
            {it ? (
              <>
                <button
                  onClick={() => onRemove(it.id)}
                  aria-label={`${order.remove} ${it.name}`}
                  className="absolute right-2 top-2 grid size-9 place-items-center rounded-full text-lg leading-none opacity-50 transition-[opacity,background-color] duration-150 hover:bg-cocoa/5 hover:opacity-100"
                >
                  ×
                </button>
                <div className="flex h-[62%] w-[78%] items-end justify-center [container-type:size]">
                  <Stack layers={it.layers} fit className="rise" label={it.layers.map((k) => names[k]).join(', ')} />
                </div>
                <p className="mt-4 text-center text-sm font-bold leading-tight">{it.name}</p>
                <p className="mt-0.5 text-xs tabular-nums opacity-60">{usd(cost(it.layers))}</p>
              </>
            ) : (
              <p className="m-auto text-xs uppercase tracking-[.2em] opacity-40">{order.empty}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
