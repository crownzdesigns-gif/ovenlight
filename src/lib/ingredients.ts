import type { Ingredient } from '../content'

/*
 * Each ingredient is a trimmed photo cutout (public/assets/<kind>.webp, 1000 px wide).
 * All units below are fractions of the stack's width, so a stack scales with its box.
 *
 *   aspect  image height ÷ image width (measured from the trimmed file)
 *   w       rendered width as a fraction of the stack width (lettuce overhangs, pickles sit in)
 *   base    where, from the image's bottom (0–1 of its height), it rests on the layer below
 *   top     where, from the image's bottom, the next layer rests on it (middle of its top face)
 *
 * The next layer's resting line = this resting line + height × (top − base), so layers
 * nest into each other's top faces instead of sitting on bounding boxes.
 */
export type Spec = { aspect: number; w: number; base: number; top: number; splash: Splash }

export type Splash = {
  /** Photo splash played behind the landing line, or none. */
  image: 'sauce' | 'water' | null
  /** Particle colours; each particle picks one. */
  colors: string[]
  shape: 'drop' | 'seed' | 'crumb'
}

const crumbs: Splash = { image: null, colors: ['#e2a659', '#c9843d', '#f3d29b'], shape: 'crumb' }
const juice: Splash = { image: 'sauce', colors: ['#7a2a14', '#b23a1c', '#5a1d0d'], shape: 'drop' }
const water: Splash = { image: 'water', colors: ['rgba(255,255,255,.85)', 'rgba(220,240,255,.7)'], shape: 'drop' }

export const SPEC: Record<Ingredient, Spec> = {
  'bun-bottom': { aspect: 332 / 1000, w: 1, base: 0, top: 0.78, splash: crumbs },
  patty: { aspect: 310 / 1000, w: 0.96, base: 0.1, top: 0.74, splash: juice },
  chicken: { aspect: 301 / 1000, w: 0.98, base: 0.1, top: 0.74, splash: { image: 'sauce', colors: ['#d9902f', '#f0b55a', '#a8531c'], shape: 'crumb' } },
  cheese: { aspect: 333 / 1000, w: 0.98, base: 0.5, top: 0.8, splash: { image: 'sauce', colors: ['#f0a12b', '#ffbf47', '#d9861a'], shape: 'drop' } },
  bacon: { aspect: 221 / 1000, w: 0.98, base: 0.15, top: 0.62, splash: juice },
  lettuce: { aspect: 236 / 1000, w: 1.06, base: 0.18, top: 0.62, splash: { ...water, colors: [...water.colors, '#7fb446'] } },
  tomato: { aspect: 286 / 1000, w: 0.92, base: 0.12, top: 0.66, splash: { ...water, colors: [...water.colors, '#d7392b'] } },
  onion: { aspect: 202 / 1000, w: 0.9, base: 0.15, top: 0.6, splash: { ...water, colors: [...water.colors, '#b14e86'] } },
  pickles: { aspect: 194 / 1000, w: 0.9, base: 0.15, top: 0.62, splash: { ...water, colors: [...water.colors, '#7d9a3a'] } },
  'bun-top': { aspect: 304 / 1000, w: 1, base: 0.08, top: 1, splash: { image: null, colors: ['#f5ead2', '#fff8e8', '#e8d4ad'], shape: 'seed' } },
}

export type Placed = { kind: Ingredient; left: number; width: number; bottom: number; height: number; rest: number }

/** Positions every layer of a stack. Returns layers plus the box height (fractions of width). */
export function stackLayout(layers: Ingredient[]) {
  let rest = 0
  let top = 0
  const placed: Placed[] = layers.map((kind) => {
    const s = SPEC[kind]
    const height = s.w * s.aspect
    const bottom = rest - height * s.base
    const p = { kind, left: (1 - s.w) / 2, width: s.w, bottom, height, rest }
    rest += height * (s.top - s.base)
    top = Math.max(top, bottom + height)
    return p
  })
  return { placed, height: Math.max(top, 0.01) }
}
