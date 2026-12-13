/* Kent State football photo essay
   Pattern A: pinned photo stage that crossfades with the scroll
   Pattern B: Wagon Wheel burst scrubbed by the scroll (frames on a canvas)
   Pattern C: reveal on arrival
   Plus: click-to-load Vimeo, reading progress bar. No libraries. */
(() => {
  document.documentElement.classList.remove('no-js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Reading progress ---------- */
  const prog = document.querySelector('.progress i');

  /* ---------- A. Pinned photo stage ---------- */
  const scrollies = [...document.querySelectorAll('.scrolly')].map(root => {
    const photos = [...root.querySelectorAll('.stage img')];
    const steps = [...root.querySelectorAll('.step')];
    const keys = steps.map(s => +s.dataset.f);
    const num = root.querySelector('[data-n]');
    let last = -1;

    // Start loading the next photos once the section is close.
    new IntersectionObserver((es, io) => {
      if (es[0].isIntersecting) { photos.forEach(p => p.loading = 'eager'); io.disconnect(); }
    }, { rootMargin: '100% 0px' }).observe(root);

    function pos() {
      const line = innerHeight * (innerWidth <= 900 ? 0.62 : 0.5);   // reading line
      const mid = s => { const r = s.getBoundingClientRect();
                         return r.top + Math.min(r.height / 2, innerHeight * 0.3); };
      if (mid(steps[0]) > line) return keys[0];
      for (let k = 1; k < steps.length; k++) {
        const c = mid(steps[k]);
        if (c > line) {
          const p = mid(steps[k - 1]);
          const u = clamp((line - p) / (c - p), 0, 1);
          // Hold each photo for most of the gap, crossfade in the last 35%.
          const e = clamp((u - 0.65) / 0.35, 0, 1);
          return reduce ? keys[u < 0.5 ? k - 1 : k] : keys[k - 1] + (keys[k] - keys[k - 1]) * e;
        }
      }
      return keys[keys.length - 1];
    }

    return function update() {
      const r = root.getBoundingClientRect();
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) return;
      const f = pos();
      if (Math.abs(f - last) < 0.002) return;
      last = f;
      photos.forEach((im, i) => {
        const d = f - i;                          // <0 upcoming, 0 shown, >0 past
        im.style.opacity = i === 0 ? (d < 1 ? 1 : 0) : clamp(1 + d, 0, 1);
        // slow push-in while a photo is on screen
        if (!reduce) im.style.transform = `scale(${1.08 - 0.06 * clamp(d + 1, 0, 1.33)})`;
      });
      if (num) num.textContent = String(Math.round(f) + 1).padStart(2, '0');
    };
  });

  /* ---------- B. Scroll-scrubbed burst ---------- */
  const scrubs = [...document.querySelectorAll('.explainer')].map(sec => {
    const cv = sec.querySelector('canvas'), x = cv.getContext('2d');
    const pin = sec.querySelector('.exp-pin');
    const bar = sec.querySelector('.exp-bar');
    const beats = [...sec.querySelectorAll('.exp-beat')];
    const COUNT = +sec.dataset.count, FPS = +sec.dataset.fps;
    const tall = matchMedia('(max-aspect-ratio: 1/1)').matches;   // phone-shaped screen
    const W = tall ? 960 : 1600, H = tall ? 1200 : 900;
    const base = `assets/frames/wheel/${tall ? 'phone' : 'desktop'}/`;
    const name = k => base + String(k).padStart(3, '0') + '.webp';
    cv.width = W; cv.height = H;
    pin.style.backgroundImage = `url(${name(0)})`;                 // no blank canvas

    const imgs = new Array(COUNT);
    let pos = 0, goal = 0, raf = 0, last = 0;
    const ok = k => imgs[k] && imgs[k].complete && imgs[k].naturalWidth;
    const nearest = i => { for (let d = 0; d < COUNT; d++) { if (ok(i - d)) return i - d; if (ok(i + d)) return i + d; } return -1; };

    function loadAll() {                  // coarse first, six at a time
      const order = [];
      for (let st = 16; st >= 1; st >>= 1)
        for (let i = 0; i < COUNT; i += st) if (!order.includes(i)) order.push(i);
      let q = 0, live = 0;
      (function next() {
        while (live < 6 && q < order.length) {
          const k = order[q++], im = new Image();
          live++; im.decoding = 'async';
          im.onload = im.onerror = () => { live--; paint(); next(); };
          im.src = name(k); imgs[k] = im;
        }
      })();
    }
    function paint() {
      const i = Math.floor(pos), f = pos - i, a = nearest(i);
      if (a < 0) return;
      const b = ok(i + 1) ? i + 1 : a;
      x.globalAlpha = 1; x.drawImage(imgs[a], 0, 0, W, H);
      if (b !== a && f > 0) { x.globalAlpha = f; x.drawImage(imgs[b], 0, 0, W, H); x.globalAlpha = 1; }
      const t = pos / FPS;
      beats.forEach(el => el.classList.toggle('on', t >= +el.dataset.t0 && t < +el.dataset.t1));
      bar.style.transform = `scaleX(${pos / (COUNT - 1)})`;
    }
    function tick(now) {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      pos = reduce ? goal : pos + (goal - pos) * (1 - Math.exp(-dt / 0.22));
      if (Math.abs(goal - pos) < 0.01) pos = goal;
      paint();
      raf = pos === goal ? 0 : requestAnimationFrame(tick);
    }
    new IntersectionObserver((es, io) => {
      if (es[0].isIntersecting) { loadAll(); io.disconnect(); }
    }, { rootMargin: '150% 0px' }).observe(sec);

    return function aim() {
      const r = sec.getBoundingClientRect();
      const span = Math.max(1, r.height - innerHeight);
      let g = clamp(-r.top / span, 0, 1) * (COUNT - 1);
      if (reduce) {                                    // jump to the nearest beat
        const marks = beats.map(b => Math.min(COUNT - 1, +b.dataset.t0 * FPS)).concat(COUNT - 1);
        g = marks.reduce((m, k) => Math.abs(k - g) < Math.abs(m - g) ? k : m, marks[0]);
      }
      goal = g;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
  });

  /* ---------- III. H.A.B.I.T.S.: six tiles enter one after another,
     then a gold light sweeps across all six frames ---------- */
  const hs = document.querySelector('.hs');
  const hsTiles = hs ? [...hs.querySelectorAll('.hs-tiles li')] : [];
  const hsBar = hs && hs.querySelector('.hs-bar');
  const ease = t => 1 - Math.pow(1 - t, 3);
  function habits() {
    if (!hs || reduce) return;
    const r = hs.getBoundingClientRect();
    if (r.top > innerHeight * 1.5 || r.bottom < -innerHeight) return;
    const lead = innerHeight * 0.55;                        // start entering a little before the pin
    const p = clamp((lead - r.top) / (r.height - innerHeight + lead), 0, 1);
    const cols = innerWidth <= 760 ? 3 : 6;
    const sweep = clamp((p - 0.66) / 0.26, 0, 1);
    const G = -1.6 + sweep * (cols + 2.2);
    hsTiles.forEach((li, k) => {
      const e = ease(clamp((p - k * 0.075) / 0.26, 0, 1));
      const l = ease(clamp((p - k * 0.075 - 0.13) / 0.2, 0, 1));
      const g = G - (k % cols) * 1.07;
      li.style.setProperty('--e', e.toFixed(4));
      li.style.setProperty('--l', l.toFixed(4));
      li.style.setProperty('--g', g.toFixed(3));
      li.style.setProperty('--pan', ((p - 0.5) * (k % 2 ? 9 : -9)).toFixed(2));
      li.classList.toggle('lit', g > 0.55);
    });
    if (hsBar) hsBar.style.setProperty('--b', sweep.toFixed(4));
  }

  /* ---------- One scroll loop for everything ---------- */
  let ticking = false;
  function update() {
    ticking = false;
    scrollies.forEach(f => f());
    scrubs.forEach(f => f());
    habits();
    const max = document.documentElement.scrollHeight - innerHeight;
    if (prog) prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();

  /* ---------- C. Assemble on arrival + counters ---------- */
  document.documentElement.classList.add('js');

  // Split .split text into word spans so headlines and quotes build word by word.
  if (!reduce) document.querySelectorAll('.split').forEach(el => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span');
          w.className = 'w'; w.style.setProperty('--i', i++); w.textContent = part;
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
  });

  const countUp = el => {
    const to = +el.dataset.to;
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1400;
    (function step(now) {
      const p = clamp((now - t0) / dur, 0, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  };
  const arrive = el => { el.classList.add('in'); el.querySelectorAll('.count').forEach(countUp); };
  const blocks = [...document.querySelectorAll('.assemble')];
  if (reduce || !('IntersectionObserver' in window)) {
    blocks.forEach(arrive);
  } else {
    requestAnimationFrame(() => requestAnimationFrame(() =>
      document.querySelectorAll('.in-now').forEach(arrive)));
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      arrive(e.target); io.unobserve(e.target);
    }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    blocks.filter(b => !b.classList.contains('in-now')).forEach(b => io.observe(b));
  }

  /* ---------- Tickers: repeat the phrase set until it fills any screen ---------- */
  const tickers = [...document.querySelectorAll('.ticker > div')];
  tickers.forEach(d => { const k = [...d.children]; d._unit = k.slice(0, k.length / 2).map(x => x.outerHTML).join(''); });
  function fillTickers() {
    tickers.forEach(d => {
      d.innerHTML = d._unit;
      const uw = d.getBoundingClientRect().width || 400;
      const n = Math.max(1, Math.ceil((innerWidth * 1.15) / uw));
      const half = d._unit.repeat(n);
      d.innerHTML = half + half;                       // two identical halves: -50% loops seamlessly
      d.style.animationDuration = Math.round((uw * n) / 55) + 's';   // ~55 px per second on any width
    });
  }
  fillTickers();
  if (document.fonts) document.fonts.ready.then(fillTickers);
  let tickerT; let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(tickerT); tickerT = setTimeout(fillTickers, 200); });

  /* ---------- Full roll: filters, rise-in, viewer ---------- */
  const fg = document.querySelector('.full-gallery');
  if (fg) {
    const lis = [...fg.querySelectorAll('.fg-grid li')];
    const chips = [...fg.querySelectorAll('.fg-filters button')];
    const rise = 'IntersectionObserver' in window && !reduce
      ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { rootMargin: '0px 0px -5% 0px' })
      : null;
    lis.forEach(li => rise ? rise.observe(li) : li.classList.add('in'));
    chips.forEach(c => c.addEventListener('click', () => {
      const f = c.dataset.f;
      chips.forEach(x => x.setAttribute('aria-pressed', String(x === c)));
      lis.forEach(li => { li.hidden = !(f === 'all' || li.dataset.g === f); if (!li.hidden && rise) { li.classList.remove('in'); rise.observe(li); } });
    }));

    const lb = document.querySelector('.lb'), lbImg = lb.querySelector('img');
    const lbCap = lb.querySelector('.lb-cap'), lbWho = lb.querySelector('.lb-who'), lbN = lb.querySelector('.lb-n');
    let list = [], at = 0, from = null;
    const show = i => {
      at = (i + list.length) % list.length;
      const b = list[at];
      lbImg.classList.add('loading');
      lbImg.onload = () => lbImg.classList.remove('loading');
      lbImg.src = b.dataset.full; lbImg.alt = b.querySelector('img').alt;
      lbCap.textContent = b.dataset.cap; lbWho.textContent = 'Photo: ' + b.dataset.who;
      lbN.textContent = `${at + 1} / ${list.length}`;
      [1, -1].forEach(d => { const n = list[(at + d + list.length) % list.length]; if (n) new Image().src = n.dataset.full; });
    };
    fg.addEventListener('click', e => {
      const b = e.target.closest('.fg-item'); if (!b) return;
      list = lis.filter(li => !li.hidden).map(li => li.querySelector('.fg-item'));
      from = b; show(list.indexOf(b)); lb.showModal();
    });
    lb.querySelector('.lb-prev').addEventListener('click', () => show(at - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(at + 1));
    lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
    lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
    lb.addEventListener('close', () => { lbImg.removeAttribute('src'); from && from.focus(); });
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 45) show(at + (dx < 0 ? 1 : -1)); sx = null; });
  }

  /* ---------- Vimeo: nothing loads until someone presses play ---------- */
  const dlg = document.querySelector('.vmodal');
  const frame = dlg.querySelector('.vframe');
  let opener = null;
  function openVideo(src, title, from) {
    opener = from;
    const url = `https://player.vimeo.com/video/${src.vimeo}?h=${src.h}&autoplay=1&dnt=1&title=0&byline=0&portrait=0`;
    frame.innerHTML = `<iframe src="${url}" title="${title}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    dlg.showModal();
  }
  function closeVideo() { frame.innerHTML = ''; if (dlg.open) dlg.close(); }
  dlg.querySelector('.vclose').addEventListener('click', closeVideo);
  dlg.addEventListener('click', e => { if (e.target === dlg) closeVideo(); });
  dlg.addEventListener('close', () => { frame.innerHTML = ''; opener && opener.focus(); });
  document.querySelectorAll('.video').forEach(v =>
    v.querySelector('button').addEventListener('click', e => openVideo(v.dataset, v.dataset.title, e.currentTarget)));
  document.querySelectorAll('.vlink').forEach(b =>
    b.addEventListener('click', () => openVideo(b.dataset, b.dataset.title, b)));
})();
