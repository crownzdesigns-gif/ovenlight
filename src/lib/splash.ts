import { assets } from '../content'
import type { Splash } from './ingredients'

/*
 * One splash = a photo splash (sauce or water) that blooms out of the landing line,
 * plus a spray of particles thrown sideways in an arc and pulled back down by "gravity".
 *
 * Everything is fire-and-forget Web Animations on throwaway nodes, so a splash never
 * re-renders React and finishes on its own even if the user keeps scrolling.
 * `anchor` is a zero-height box as wide as the stack, sitting on the layer's resting line.
 */

const OUT = 'cubic-bezier(0.16, 1, 0.3, 1)' // fast burst, soft settle
const UP = 'cubic-bezier(0.2, 0.6, 0.35, 1)' // decelerate to the top of the arc
const DOWN = 'cubic-bezier(0.55, 0, 0.9, 0.45)' // accelerate back down (gravity)

const rand = (a: number, b: number) => a + Math.random() * (b - a)

export function burst(anchor: HTMLElement, s: Splash, strength = 1) {
  const W = anchor.offsetWidth
  if (!W) return

  if (s.image) {
    const img = document.createElement('img')
    img.src = assets.splash[s.image]
    img.alt = ''
    img.className = 'splash-img'
    anchor.appendChild(img)
    const k = 0.75 + 0.35 * strength
    img
      .animate(
        [
          { opacity: 0, transform: 'translate(-50%, -50%) scale(0.3, 0.15)' },
          { opacity: 1, transform: `translate(-50%, -58%) scale(${0.85 * k}, ${0.8 * k})`, offset: 0.3 },
          { opacity: 0, transform: `translate(-50%, -64%) scale(${1.1 * k}, ${1.02 * k})` },
        ],
        { duration: 760, easing: OUT },
      )
      .finished.then(() => img.remove(), () => img.remove())
  }

  const n = Math.round(18 * strength)
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i')
    const side = i % 2 ? 1 : -1
    const size = s.shape === 'seed' ? rand(5, 8) : s.shape === 'crumb' ? rand(4, 9) : rand(5, 13) * (0.6 + 0.4 * strength)
    p.className = `splash-p splash-${s.shape}`
    p.style.width = `${size}px`
    p.style.height = `${s.shape === 'seed' ? size * 1.9 : size}px`
    p.style.background = s.colors[i % s.colors.length]
    anchor.appendChild(p)

    const x0 = side * W * rand(0.18, 0.44) // start along the visible edge
    const dx = side * W * rand(0.12, 0.42) * strength
    const peak = -W * rand(0.08, 0.26) * (0.6 + 0.4 * strength)
    const fall = W * rand(0.04, 0.16)
    const spin = rand(-260, 260)
    const dur = rand(620, 920)

    p.animate(
      [
        { transform: `translate(${x0}px, 0) rotate(0deg) scale(0.6)`, opacity: 1, easing: UP },
        { transform: `translate(${x0 + dx * 0.6}px, ${peak}px) rotate(${spin * 0.5}deg) scale(1)`, opacity: 1, offset: 0.42, easing: DOWN },
        { transform: `translate(${x0 + dx}px, ${fall}px) rotate(${spin}deg) scale(0.85)`, opacity: 0 },
      ],
      { duration: dur, delay: rand(0, 60), fill: 'backwards' },
    ).finished.then(() => p.remove(), () => p.remove())
  }
}
