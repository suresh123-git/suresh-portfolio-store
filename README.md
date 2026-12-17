# Suresh's Server Floor

A 3D walk-through portfolio. Instead of scrolling a page, you push a cart down the aisles of a
"server floor": each aisle is a chapter of my career, every price tag on the shelves opens a
detail card, and the walk ends at a checkout counter with my contact details.

Companion to the classic portfolio at https://sureshlingala.onrender.com.

| Stop | What's there |
|---|---|
| Opening | Sliding doors open and the cart rolls in |
| 00 Entrance | Welcome arch with an LED ticker, reception desk with chai, portrait |
| 01 Coforge | PDF factory printer, AWS crates, the DynamoDB trade-off |
| 02 Akrivia | Kafka racks and conveyor, price tags for each win (−40% deploys, 100K+/day…) |
| 03 AI Lab | Robot agent, runner-up trophy, Demo Day photos |
| 04 Moonlight | Floating moon and the open-source plugin |
| 05 Stack | Skills as shelf labels ("4 in stock"), a podium of labelled jars |
| 06 Reviews | A wall of four colleague recommendations, a spinning 5-star podium |
| 07 Checkout | POS receipt, "pay with" email / LinkedIn / resume / GitHub. The end wall has clickable Email / LinkedIn / Resume signs, a "Store hours" plaque and a Walk again door back to the entrance |

## Controls

Every aisle has price tags on both shelves.

- **Walk:** drag up or down with a finger or the mouse. The camera follows the finger, then glides on into the nearest aisle when it lifts; a quick flick moves one aisle. Scroll, ↑ ↓ / W S / space, or the aisle bar at the bottom also walk one aisle per gesture.
- **Auto walk:** the play button at the start of the aisle bar tours every aisle, stopping 2 s at each and glancing at the right then the left shelf, and ends at checkout. Any manual move stops it; an open card pauses it.
- **Look:** drag sideways, tap the ‹ › buttons at the screen edges, or press ← → / A D to turn toward the left or right shelf.

Click a price tag or photo in 3D, or use the side panel (keyboard and screen-reader friendly).
The moon / sun button in the top bar switches to a night-shift dark mode; the choice is remembered.

## Run

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # static files in dist/
npm run lint
```

## Edit

All content is in `src/data.js`. The 3D world is in `src/scene/`
(`Store.jsx` lays out the aisles, `Props.jsx` holds the displays, `Rig.jsx` the camera and cart),
and the HTML overlay is in `src/ui/Overlay.jsx`.

## Built with

React 19, Vite, three.js via React Three Fiber and drei. No 3D model files: everything is built
from simple shapes, so it loads fast. Light mode only; respects `prefers-reduced-motion`, and
falls back to a link to the classic site when WebGL isn't available.

## Deploy (Render)

`render.yaml` is a Render Blueprint for a free static site: Render dashboard → **New → Blueprint**
→ pick this repo. It builds with `npm ci && npm run build` on Node 22 and serves `dist/`.
