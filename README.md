# SUSHI VERSE

**The Art of Japanese Cuisine.** Every bite, a different world. A fictional restaurant told through six dishes on a turning conveyor.

Next.js, React, TypeScript, Tailwind CSS, GSAP (ScrollTrigger, Draggable, Inertia, Flip, MotionPath), Lenis, and one small WebGL shader for the soy sauce.

## Run it

    npm install
    npm run build
    npm start          # http://localhost:5240   (npm run dev while editing)

Record from the production build. Development mode is noticeably less smooth.

## Where things are

- `lib/dishes.ts`: names, palettes, copy, ingredient positions and depth
- `lib/store.tsx`: the selected dish, shared by the hero, menu and footer
- `components/Hero.tsx`: conveyor and signature transition. Drag, arrows, keys, numerals and plates all use one path
- `components/Waterfall.tsx`: the liquid shader
- `public/assets`: dishes, ingredients, sauces, chopsticks, backgrounds. `videos` and `particles` are empty: motion and grains are drawn in code

## Artwork

Generated with Canva's image tools because Higgsfield was not connected. To swap in new art, keep the file names, or replace `art/sheet.png` (4 x 4 grid) and run:

    python scripts/slice_assets.py . contact.png
    python scripts/draw_stick.py .
    python scripts/cut_scenes.py .

## Recording order

| Time | Do this |
| --- | --- |
| 0-7s | Reload the page: loader, sauce wipe, conveyor arrives |
| 7-15s | Right arrow through the dishes, about 1.6s each |
| 15-23s | Scroll to the chopstick lift, then slowly through the assembly |
| 23-32s | Build a roll (nori, rice, two fillings, sesame, Roll it), then scroll the pour |
| 32-36s | Finale and footer |

Ordering and reservations are decorative. Nothing is sent or stored.
