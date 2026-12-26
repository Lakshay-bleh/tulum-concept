# Turn up the roast.

**Unofficial concept by Lakshay Jain.** Not affiliated with or endorsed by Tulum Coffee. Design proposal only: no checkout, no login, no tracking. Official shop: https://www.tulum.coffee/

One bean in a white enamel dish with the roast scale printed round it. Drag the coffee cherry round and the bean goes from green to dark: it yellows, cracks, throws off its chaff, swells, turns oily and smokes. Where you stop decides which of Tulum's six coffees you see, with its notes, its brewing advice and a link to its page. Or say how you brew, and the dish turns itself to a coffee whose page suggests that.

Coffee names, roast levels, notes, places and brewing advice are as listed on the shop's product pages on 27 December 2026 (`src/data.js`). The bean and its colours are my own drawing.

Three.js with my own geometry, shaders and sounds. No photos: every picture in `src/pics` is my own render of this 3D scene, made by `tools/pics.py`. Type: Anybody and Schibsted Grotesk (SIL Open Font License 1.1).

- `src/` is the source. `npm install && npm run build` writes `index.html` and `assets/` to the repo root, which GitHub Pages serves.
- `tools/play.py` uses the whole page with a mouse, finger and keyboard; `tools/check.py` checks load size, frame times and the plain version; `tools/shopcheck.py` compares the coffee details with text saved from the shop's pages.
- Add `?still` for the plain version shown for reduced motion or no graphics card, `?3d` to force the 3D.

Contact: jlakshay05@gmail.com
