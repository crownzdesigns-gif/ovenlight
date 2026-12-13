import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { checkout as c, cost, locations, names, usd } from '../content'
import type { OrderItem } from './Builder'
import { Stack } from './Stack'

type Method = 'pickup' | 'delivery'
type Errors = Partial<Record<'name' | 'phone' | 'address', string>>
type Placed = { number: string; method: Method; store: string; total: number }

const EXIT_MS = 200

/*
 * Checkout runs in a native <dialog> (showModal): focus is trapped, Escape closes, and the page
 * behind is inert for free. Closing plays a short exit (see .checkout.closing in index.css)
 * before the dialog actually closes. No payment is taken: pay on pickup or delivery.
 */
export function Checkout({ open, items, onClose, onPlaced }: { open: boolean; items: OrderItem[]; onClose: () => void; onPlaced: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [closing, setClosing] = useState(false)
  const [method, setMethod] = useState<Method>('pickup')
  const [store, setStore] = useState(locations.items[0].name)
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const [placed, setPlaced] = useState<Placed | null>(null)

  const subtotal = items.reduce((s, it) => s + cost(it.layers), 0)
  const fee = method === 'delivery' ? c.deliveryFee : 0
  const total = subtotal + fee

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      setClosing(false)
      setPlaced(null)
      setErrors({})
      d.showModal()
    }
  }, [open])

  const close = () => {
    if (closing) return
    setClosing(true)
    window.setTimeout(() => {
      ref.current?.close()
      setClosing(false)
      if (placed) onPlaced()
      onClose()
    }, EXIT_MS)
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const val = (k: string) => String(f.get(k) ?? '').trim()
    const next: Errors = {}
    if (!val('name')) next.name = c.errors.name
    if (val('phone').replace(/\D/g, '').length < 7) next.phone = c.errors.phone
    if (method === 'delivery' && !val('address')) next.address = c.errors.address
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) return void e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()

    setSending(true)
    window.setTimeout(() => {
      setSending(false)
      setPlaced({ number: `OV-${Math.floor(1000 + Math.random() * 9000)}`, method, store, total })
    }, 900)
  }

  return (
    <dialog
      ref={ref}
      className={`checkout m-auto max-h-[92dvh] w-[min(100%-1.5rem,34rem)] overflow-hidden rounded-[28px] bg-cream p-0 text-cocoa shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)] backdrop:bg-transparent ${closing ? 'closing' : ''}`}
      aria-labelledby="checkout-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="flex max-h-[92dvh] flex-col">
        <header className="flex items-center justify-between px-6 pb-3 pt-5 sm:px-7">
          <h2 id="checkout-title" className="font-serif text-3xl font-extrabold">{placed ? c.done.title : c.title}</h2>
          <button onClick={close} aria-label={c.close} className="grid size-11 place-items-center rounded-full text-2xl leading-none transition-[background-color,scale] duration-150 ease-out hover:bg-cocoa/5 active:scale-[.96]">
            ×
          </button>
        </header>

        {placed ? <Done placed={placed} onDone={close} /> : (
          <form
            onSubmit={submit}
            onInput={(e) => {
              const n = (e.target as HTMLInputElement).name as keyof Errors
              if (errors[n]) setErrors(({ [n]: _, ...rest }) => rest)
            }}
            noValidate
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 pb-6 sm:px-7">
              <Summary items={items} />

              <fieldset>
                <legend className="mb-2.5 text-xs font-bold uppercase tracking-[.22em] opacity-70">{c.method}</legend>
                <div className="grid grid-cols-2 gap-2">
                  {[c.pickup, c.delivery].map((m) => (
                    <label key={m.id} className={`flex cursor-pointer flex-col rounded-2xl px-4 py-3 transition-[background-color,box-shadow,color] duration-150 ease-out has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-caramel ${method === m.id ? 'bg-cocoa text-cream' : 'bg-white/70 shadow-[inset_0_0_0_1px_rgba(42,26,16,.16)] hover:shadow-[inset_0_0_0_1px_rgba(42,26,16,.5)]'}`}>
                      <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id as Method)} className="sr-only" />
                      <span className="text-sm font-bold">{m.label}</span>
                      <span className="mt-0.5 text-xs opacity-70">{m.hint}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {method === 'pickup' ? (
                <Field label={c.store}>
                  {(id) => (
                    <select id={id} value={store} onChange={(e) => setStore(e.target.value)} className={`${inputCls} select-chevron cursor-pointer appearance-none pr-11`}>
                      {locations.items.map((l) => (
                        <option key={l.name} value={l.name}>{`${l.name} — ${l.address}`}</option>
                      ))}
                    </select>
                  )}
                </Field>
              ) : (
                <Field label={c.address} error={errors.address}>
                  {(id, err) => <input id={id} name="address" autoComplete="street-address" placeholder={c.addressPlaceholder} aria-invalid={!!errors.address} aria-describedby={err} className={inputCls} />}
                </Field>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={c.name} error={errors.name}>
                  {(id, err) => <input id={id} name="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={err} className={inputCls} />}
                </Field>
                <Field label={c.phone} error={errors.phone}>
                  {(id, err) => <input id={id} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={c.phonePlaceholder} aria-invalid={!!errors.phone} aria-describedby={err} className={inputCls} />}
                </Field>
              </div>

              <Field label={c.notes} hint={c.optional}>
                {(id) => <textarea id={id} name="notes" rows={2} placeholder={c.notesPlaceholder} className={`${inputCls} resize-none`} />}
              </Field>
            </div>

            <footer className="border-t border-cocoa/10 bg-[#ead9bf]/50 px-6 pb-6 pt-4 sm:px-7">
              <dl className="space-y-1 text-sm tabular-nums">
                <Row label={c.subtotal} value={usd(subtotal)} />
                {method === 'delivery' && <Row label={c.fee} value={usd(fee)} />}
                <Row label={c.total} value={usd(total)} strong />
              </dl>
              <p className="mt-2 text-xs opacity-60">{c.pay}</p>
              <button
                type="submit"
                disabled={sending || !items.length}
                className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-cocoa px-6 text-sm font-bold text-cream shadow-[0_10px_30px_-10px_rgba(42,26,16,.6)] transition-[background-color,scale,opacity] duration-150 ease-out hover:bg-caramel active:scale-[.96] disabled:cursor-wait disabled:opacity-70 disabled:active:scale-100"
              >
                {sending && <span className="size-4 animate-spin rounded-full border-2 border-cream/30 border-t-cream" aria-hidden />}
                {sending ? c.placing : `${c.place} · ${usd(total)}`}
              </button>
            </footer>
          </form>
        )}
      </div>
    </dialog>
  )
}

const inputCls =
  'block min-h-11 w-full rounded-xl bg-white/80 px-3.5 py-2.5 text-sm shadow-[inset_0_0_0_1px_rgba(42,26,16,.18)] outline-none transition-[box-shadow] duration-150 placeholder:text-cocoa/40 focus:shadow-[inset_0_0_0_2px_var(--color-caramel)] aria-[invalid=true]:shadow-[inset_0_0_0_2px_#b3302a]'

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: (id: string, errId?: string) => ReactNode }) {
  const id = useId()
  const errId = error ? `${id}-err` : undefined
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 text-sm font-semibold">
        {label}
        {hint && <span className="text-xs font-normal opacity-50">{hint}</span>}
      </label>
      {children(id, errId)}
      {error && <p id={errId} className="mt-1.5 text-xs font-semibold text-[#b3302a]">{error}</p>}
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? 'pt-1 text-base font-extrabold' : 'opacity-75'}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function Summary({ items }: { items: OrderItem[] }) {
  return (
    <section aria-label={c.summary}>
      <ul className="divide-y divide-cocoa/10 rounded-2xl bg-white/60 px-4 shadow-[inset_0_0_0_1px_rgba(42,26,16,.08)]">
        {items.map((it) => (
          <li key={it.id} className="flex items-center gap-4 py-3">
            <div className="flex h-12 w-14 shrink-0 items-end justify-center [container-type:size]">
              <Stack layers={it.layers} fit label="" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">{it.name}</p>
              <p className="truncate text-xs opacity-60">{it.layers.filter((k) => k !== 'bun-bottom' && k !== 'bun-top').map((k) => names[k]).join(', ')}</p>
            </div>
            <p className="text-sm font-semibold tabular-nums">{usd(cost(it.layers))}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Done({ placed, onDone }: { placed: Placed; onDone: () => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => btn.current?.focus(), [])
  return (
    <div className="px-6 pb-7 pt-2 text-center sm:px-7" role="status">
      <div className="done-check mx-auto grid size-20 place-items-center rounded-full bg-[#4f6d33] text-4xl text-white shadow-[0_12px_30px_-12px_rgba(79,109,51,.8)]" aria-hidden>
        ✓
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-[.25em] opacity-60">{c.done.number}</p>
      <p className="font-serif text-5xl font-extrabold tabular-nums">{placed.number}</p>
      <p className="mx-auto mt-4 max-w-xs text-pretty">{placed.method === 'pickup' ? c.done.pickup(placed.store) : c.done.delivery}</p>
      <p className="mt-2 text-sm font-semibold tabular-nums">{`${c.total} ${usd(placed.total)}`}</p>
      <p className="mx-auto mt-6 max-w-xs text-pretty text-xs opacity-55">{c.done.demo}</p>
      <button ref={btn} onClick={onDone} className="mt-6 min-h-12 w-full rounded-full bg-cocoa px-6 text-sm font-bold text-cream transition-[background-color,scale] duration-150 ease-out hover:bg-caramel active:scale-[.96]">
        {c.done.again}
      </button>
    </div>
  )
}
