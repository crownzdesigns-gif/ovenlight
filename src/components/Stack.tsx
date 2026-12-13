import type { CSSProperties, Ref } from 'react'
import { assets, type Ingredient } from '../content'
import { stackLayout } from '../lib/ingredients'

type Props = {
  layers: Ingredient[]
  className?: string
  /** Story: transforms are written straight to these nodes in rAF. */
  layerRefs?: Ref<HTMLDivElement>[]
  /** One zero-height anchor per layer on its resting line, for splashes. */
  anchorRefs?: Ref<HTMLDivElement>[]
  /** Builder: each layer drops in with a stagger when the stack is re-keyed. */
  drop?: boolean
  plate?: boolean
  label: string
  eager?: boolean
  /** Shrink to fit the height of the nearest `container-type: size` parent (uses cqh). */
  fit?: boolean
}

/** A burger built from photo cutouts. All positions are % of the box, so it scales with its width. */
export function Stack({ layers, className = '', layerRefs, anchorRefs, drop, plate, label, eager, fit }: Props) {
  const { placed, height } = stackLayout(layers)
  const pct = (v: number) => `${(v / height) * 100}%`

  return (
    <div className={`relative ${className}`} style={{ aspectRatio: `1 / ${height}`, width: fit ? `min(100%, calc(100cqh / ${height.toFixed(3)}))` : undefined }} role="img" aria-label={label}>
      {plate ? (
        // Ceramic plate drawn in CSS: rim highlight, inner well, contact shadow
        <div
          className="absolute rounded-[50%] shadow-[0_28px_40px_-18px_rgba(0,0,0,.55)]"
          style={{
            left: '-10%',
            width: '120%',
            aspectRatio: '5 / 1',
            bottom: pct(-0.085),
            background: 'radial-gradient(ellipse 50% 50% at 50% 46%, #f3ede4 0 58%, #ddd3c4 66%, #fbf8f3 72%, #e6ddd0 88%, #bfb2a0 100%)',
          }}
          aria-hidden
        />
      ) : (
        <div className="absolute -bottom-[3%] left-[6%] right-[6%] h-[10%] rounded-[50%] bg-black/30 blur-md" aria-hidden />
      )}

      {placed.map((p, i) => (
        <div
          key={`${p.kind}-${i}`}
          ref={layerRefs?.[i]}
          className={`absolute ${drop ? 'drop' : ''} ${layerRefs ? 'will-change-transform' : ''}`}
          style={{ left: `${p.left * 100}%`, width: `${p.width * 100}%`, bottom: pct(p.bottom), zIndex: i + 1, '--i': i } as CSSProperties}
        >
          <img
            src={assets.ingredient(p.kind)}
            alt=""
            draggable={false}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            className="block w-full select-none drop-shadow-[0_6px_8px_rgba(0,0,0,.22)]"
            style={{ aspectRatio: `1 / ${p.height / p.width}` }}
          />
        </div>
      ))}

      {anchorRefs &&
        placed.map((p, i) => (
          <div key={`a${i}`} ref={anchorRefs[i]} className="pointer-events-none absolute inset-x-0 z-50 h-0" style={{ bottom: pct(p.rest) }} aria-hidden />
        ))}
    </div>
  )
}
