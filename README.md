# Ovenlight — smash burgers, built layer by layer

A concept burger-restaurant site whose homepage builds the Ovenlight Classic as you scroll. Real photo cutouts of each ingredient drop onto a plate, splash sauce, water or crumbs as they land (and again as they lift off when you scroll back), and the background shifts colour with every layer.

Below the story: the menu, the grill, a burger builder with a 4-burger order, a demo checkout (pickup or delivery, no payment taken), and locations.

## Stack

Vite 6 · React 19 · TypeScript (strict) · Tailwind CSS v4. Scroll motion is hand-written `requestAnimationFrame`; splashes use the Web Animations API. All copy and prices live in `src/content.ts`; stacking geometry per ingredient lives in `src/lib/ingredients.ts`. Ingredient and food images in `public/assets/` were generated with Higgsfield (GPT Image 2.6).

## Run

```bash
npm install
npm run dev        # local dev server
npm run lint       # tsc --noEmit
npm run build      # production build to dist/
```

## Deploy (Cloudflare Workers static assets)

```bash
npm run build && npx wrangler deploy
```

Ovenlight is a fictional restaurant made for a design study; no real orders are sent.
