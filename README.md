# Culture, Community and a Wagon Wheel: photo essay site

UPAA entry, Online Photo Essay category. Adapted from the Kent State Magazine story (Dec. 2026).
Plain HTML/CSS/JS, no build step, hosted on GitHub Pages. Built from Rami Daud's scrollytelling guide.

## Preview locally
```
python3 -m http.server 8000
# open http://localhost:8000
```
Don't double-click index.html. The Wheel frames load with JavaScript and need the local server.

## Publish
1. Create a public repo (for example `flashes-photo-essay`) and push this folder to `main`.
2. Settings → Pages → Deploy from a branch → `main` / `(root)`.
3. The site goes live at `https://<user>.github.io/flashes-photo-essay/` within about 10 minutes. Check it in a private window.

## How the page is built
| Section | Effect | Where |
|---|---|---|
| Opener | Full-bleed photo with the title | `header.hero` |
| I. A Fresh Start | **Pinned photo stage.** Five photos crossfade as the text scrolls past. Each `.step` has `data-f`, the index of the photo it shows. | `section.scrolly` |
| Video | Vimeo loads only when someone presses play (pop-up player) | `.video`, `.vlink` |
| II. The Ones Who Came Home | Cribbs and Vance portraits with quotes | `section.coaches` |
| Full-bleed quote | Cribbs on Carney | `section.bleed` |
| III. H.A.B.I.T.S. | Six photo tiles, one per value | `section.habits` |
| Tradition wall | Photo plus an animated count | `section.wall` |
| IV. The Wheel | **Burst sequence scrubbed by the scroll** (Rami's pattern B), with three beats of text | `section.explainer` |
| Closer + credits | | `section.closer`, `footer` |

Every effect respects reduced-motion settings: photos and frames jump to the nearest beat instead of animating.

## Photo slots: replace the placeholders with PhotoShelter exports
Export as sRGB JPEG, 2400 px on the long edge (1600 px for portrait slots), about 300–500 KB each. Keep the filenames.

| File | Slot | Suggested source |
|---|---|---|
| `assets/img/hero.jpg` | Opener, 3:2 | Wagon Wheel raised, Oct. 24 vs Akron |
| `s1-carney-practice.jpg` | Beat 1 | BC `20260923_BC_football practice_214` |
| `s2-carney-wofford.jpg` | Beat 2 | Carney raising his cap, Sept. 12 vs Wofford |
| `s3-morning-greeting.jpg` | Beat 3 | Players greeting or hugging at practice |
| `s4-family-stands.jpg` | Beat 4 | Families in the stands |
| `s5-back-to-work.jpg` | Beat 5 | Practice grind |
| `coach-cribbs.jpg` | 4:5 portrait | `20260912_Football-1836` (Cribbs with a player) |
| `coach-vance.jpg` | 4:5 portrait | `20261003_DG_Homecoming…080` |
| `quote-team.jpg` | Full bleed | `20260912_Football-1868` (Carney celebrating) |
| `habit-h/a/b/i/t/s.jpg` | 4:5, ×6 | One photo per value |
| `wall.jpg` | 3:2 | Alum signing the tradition wall |
| `close.jpg` | Full bleed | Fight song / locker room / final moment |
| `v-fresh-start.jpg`, `v-wheel.jpg` | 16:9 posters | Frame grabs from Ethan's videos |

Then update the alt text and `[Caption …] Photo: [credit]` placeholders in `index.html`.

## The Wheel burst (pattern B)
Use a continuous motor-drive burst (for example the Wheel being raised and carried off) of about 30–60 frames.
1. Export the burst from Lightroom as JPEGs in order.
2. Make the two frame sets with ffmpeg (from the folder of exports):
```
ffmpeg -framerate 8 -pattern_type glob -i '*.jpg' -vf "scale=1600:900:force_original_aspect_ratio=increase,crop=1600:900" -c:v libwebp -quality 70 -start_number 0 assets/frames/wheel/desktop/%03d.webp
ffmpeg -framerate 8 -pattern_type glob -i '*.jpg' -vf "scale=960:1200:force_original_aspect_ratio=increase,crop=960:1200" -c:v libwebp -quality 70 -start_number 0 assets/frames/wheel/phone/%03d.webp
```
3. Set `data-count` on `section.explainer` to the number of frames. The beat timings (`data-t0`/`data-t1`) are in seconds at `data-fps`.
   With 48 frames at 8 fps that is 0–6 s, split into three 2-second beats.
4. Fill in the `sr-only` description under the section so screen readers get what the burst shows.

If there's no usable burst, swap the section for a second `.scrolly` with 3–4 stills.

## Before submitting
- [ ] Every placeholder replaced; no `[Caption]` or `[Alt text]` left (`grep -n "\[" index.html`)
- [ ] Credits confirmed with Derek and Bob
- [ ] Vimeo embeds play from the github.io domain (they may be restricted to kent.edu)
- [ ] Tested on a real iPhone in Safari, at 1440×900 and 1280×720, and with reduced motion on
- [ ] Final check of the live site in a private window

`tools/make_placeholders.py` regenerates the placeholder images if you need them again.
