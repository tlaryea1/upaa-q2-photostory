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
| Section | Effect |
|---|---|
| Opener | Full-bleed Wagon Wheel photo with the title |
| I. A Fresh Start | **Pinned photo stage.** Five photos crossfade as the text scrolls past (`.scrolly`, `data-f` = photo index) |
| Saturdays in Kent | Eight-photo gallery that fades in |
| Video | Vimeo loads in a pop-up only when someone presses play |
| II. The Ones Who Came Home | Cribbs and Vance, each with a photo, quote and video |
| Full-bleed quote | Cribbs on Carney's morning greeting |
| III. H.A.B.I.T.S. | Six photo tiles, one per value |
| Tradition wall | Animated count with text |
| IV. The Wheel | **Second pinned photo stage**, four photos from Oct. 24 |
| Closer + credits | |

Every effect respects reduced-motion settings. The scroll-scrubbed frame player from Rami's guide (`.explainer` in `js/story.js`) is still in the code but unused. Add a `section.explainer` with frames in `assets/frames/wheel/` if a motor-drive burst turns up.

## Photos used
All exported from the originals at 2400 px (1600–1800 px for gallery, coach and tile slots), under 520 KB each, about 10 MB total.
Credits come from the files' metadata. **\*** = no name in the metadata. These match Bob Christy's second camera body (same model and dimensions as his tagged BC files). Confirm before submitting.

| File | Source | Credit |
|---|---|---|
| hero.jpg | 20261024_TJL_Kent_vs_Akron-39 | TJ Laryea |
| s1-carney-practice.jpg | 20260923_BC_football practice_214 | Bob Christy |
| s2-carney-wofford.jpg | 20260912_Football-1799 | Bob Christy\* |
| s3-huddle.jpg | 20260930_BC_Football practice_182 | Bob Christy |
| s4-umbrellas.jpg | 20260912_Football-297 | Bob Christy |
| s5-stairs.jpg | 20260923_BC_football practice_208 | Bob Christy |
| g1-band.jpg | 20261003_BC_Homecoming game_207 | Bob Christy\* |
| g2-poncho.jpg | 20260912_Football-283 | Bob Christy |
| g3-tunnel.jpg | 20261003_BC_Homecoming game_109 | Bob Christy\* |
| g4-locker.jpg | 20260912_Football-1940 | Bob Christy\* |
| g5-osu.jpg | 20260919_BC_football vs osu_923 | Bob Christy |
| g6-breath.jpg | 20261117_BC_football vs miami_1304-Edit | Bob Christy |
| g7-flag.jpg | 20261003_DG_Homecoming Football vs Ohio011 | Derek Galperin |
| g8-student.jpg | 20261024_BC_Football Vs Akron_1331 | Bob Christy\* |
| coach-cribbs.jpg | 20260930_DG_Josh Cribbs Interview004 | Derek Galperin |
| coach-vance.jpg | 20261003_DG_Homecoming Football vs Ohio080 | Derek Galperin |
| quote-team.jpg | 20260912_Football-1868 | Bob Christy\* |
| habit-h.jpg | 20260912_DG_Football vs Wofford019 | Derek Galperin |
| habit-a.jpg | 20260923_BC_football practice_033 | Bob Christy\* |
| habit-b.jpg | 20260919_BC_football vs osu_1362 | Bob Christy\* |
| habit-i.jpg | 20260923_BC_football practice_124 | Bob Christy\* |
| habit-t.jpg | 20261024_BC_Football Vs Akron_326-Edit | Bob Christy |
| habit-s.jpg | 20261024_BC_Football Vs Akron_2709 | Bob Christy\* |
| w1-carry.jpg | 20261024_DG_Football vs Akron-49 | Derek Galperin |
| w2-raised.jpg | 20261024_TJL_Kent_vs_Akron-38 | TJ Laryea |
| w3-tunnel.jpg | 20261024_DG_Football vs Akron-59 | Derek Galperin |
| w4-fan.jpg | 20261024_BC_Football Vs Akron_2199 | Bob Christy\* |
| close.jpg | 20261024_BC_Football Vs Akron_2533 | Bob Christy\* |
| v-fresh-start.jpg (poster) | 20260912_Football-1576 | Bob Christy\* |
| v-wheel.jpg (poster) | 20261024_BC_Football Vs Akron_986 | Bob Christy |

Not used: the AM and MR Homecoming frames, which have no photographer named anywhere.

## The Full Roll (gallery at the end)
`assets/gallery/thumb/` (900 px, for the grid) and `assets/gallery/full/` (2000 px, for the viewer) hold all 79 credited photos from the shoot folder, in shooting order. Filters are by game. Click or tap opens the viewer (arrow keys, swipe, Esc).
The 4 AM/MR Homecoming frames are left out until their photographers are confirmed. The alt text in the gallery is generic (game, date, photographer). Write real descriptions for the frames you care about most.
To add a photo: export a 900 px and a 2000 px version with the next number (080.jpg), then copy one `<li>` in the `.fg-grid` list and change the numbers, size, caption and `data-g` filter.

## Before submitting
- [ ] Captions checked for names and dates (especially which coach is in which frame)
- [ ] Credits confirmed with Derek and Bob, especially the \* files
- [ ] Vimeo embeds play from the github.io domain (they may be restricted to kent.edu)
- [ ] Tested on a real iPhone in Safari, at 1440×900 and 1280×720, and with reduced motion on
- [ ] Final check of the live site in a private window

`tools/make_placeholders.py` regenerates the placeholder images if you need them again.
