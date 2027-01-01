// The homepage story. One smoothed scroll position drives every scene.
// Positions are measured once per resize; while scrolling, only transforms, opacity,
// the window opening (clip-path) and the brush strokes change.
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const root = document.documentElement;
  const motion = root.classList.contains('motion');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (v, a, b) => clamp((v - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  const topOf = (el) => el.getBoundingClientRect().top + scrollY;
  const show = (el, o) => { el.style.opacity = o.toFixed(3); el.style.visibility = o < 0.004 ? 'hidden' : 'visible'; };

  let vw = 0, vh = 0;
  const layouts = [], draws = [];

  /* ---------- The clock ---------- */

  const clock = $('.clock');
  const hands = { hour: $('.hour', clock), minute: $('.minute', clock), text: $('.now', clock) };
  let times = [], told = '';
  layouts.push(() => {
    const at = (s, extra = 0) => topOf($(s)) + extra;
    // [scroll position, minutes counted from midnight of the first day]
    times = [
      [0, 19 * 60],
      [motion ? at('#bar', -vh * 0.1) : at('.night .told', -vh * 0.5), 23 * 60],
      [at('.film.bar'), 26 * 60],
      [at('#kanji'), 29 * 60],
      [at('.film.kanji'), 30 * 60],
      [at('#reviewers'), 32 * 60],
    ];
  });
  draws.push((y) => {
    let i = 0;
    while (i < times.length - 2 && y > times[i + 1][0]) i++;
    const [a, b] = [times[i], times[i + 1]];
    const m = Math.round(mix(a[1], b[1], span(y, a[0], b[0])) / 5) * 5;
    const h = Math.floor(m / 60) % 24;
    const text = `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    if (text === told) return;
    told = text;
    hands.text.textContent = text;
    hands.hour.style.transform = `rotate(${m / 2}deg)`;
    hands.minute.style.transform = `rotate(${m * 6}deg)`;
  });
  clock.addEventListener('click', (e) => { if (e.target.closest('a')) clock.open = false; });
  document.addEventListener('click', (e) => { if (!clock.contains(e.target)) clock.open = false; });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !clock.open) return;
    clock.open = false;
    $('summary', clock).focus();
  });

  if (motion) {
    /* ---------- 7 PM to 11 PM: into the bar window, then the pour ---------- */

    const ART = { w: 2400, h: 1350, win: [1400, 1030, 232, 126] }; // the bar window inside the street drawing
    const night = $('.night'), street = $('.street', night), hero = $('.hero', night), canvas = $('.pour');
    const layers = { far: $('.far', street), mid: $('.mid', street), near: $('.near', street), front: $('.front', street) };
    const depth = { far: 0.12, mid: 0.4, near: 1, front: 1.5 };
    const captions = $$('.told > div', night).map((el) => ({ el, from: +el.dataset.in, to: +el.dataset.out }));
    const toldBox = $('.told', night);
    let k = 1, ax = 0, ay = 0, zoomEnd = 1, pourEnd = 1, frames = null, drawn = -1, tall = false;

    function loadFrames() {
      const isTall = vw / vh < 0.8;
      if (frames && isTall === tall) return;
      tall = isTall;
      const [dir, count, w, h] = tall ? ['tall', 60, 645, 1350] : ['wide', 96, 1280, 800];
      canvas.width = w;
      canvas.height = h;
      drawn = -1;
      frames = Array.from({ length: count }, (_, i) => ({ src: `images/pour/${dir}/${String(i).padStart(2, '0')}.webp`, img: null }));
    }
    const fetchFrame = (f) => {
      if (!f || f.img) return;
      f.img = new Image();
      f.img.decoding = 'async';
      f.img.onload = () => { f.ready = true; wake(); };
      f.img.src = f.src;
    };
    // Every eighth picture first, so a fast scroll already has something to show, then the rest.
    function fetchAll() {
      for (const step of [8, 2, 1]) for (let i = 0; i < frames.length; i += step) fetchFrame(frames[i]);
    }
    function paint(p) {
      const want = Math.round(p * (frames.length - 1));
      let i = want;
      for (let d = 0; d < frames.length && !frames[i]?.ready; d++) i = want + (d % 2 ? -1 : 1) * Math.ceil((d + 1) / 2);
      if (!frames[i]?.ready || i === drawn) return;
      drawn = i;
      canvas.getContext('2d').drawImage(frames[i].img, 0, 0, canvas.width, canvas.height);
      // Get the next pictures ready before they are needed.
      for (const n of [1, 2, 3]) frames[want + n]?.img?.decode?.().catch(() => {});
    }

    layouts.push(() => {
      const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight;
      // On phones and tablets the street sits higher, so the three links have the road to themselves,
      // and it is measured without the part the address bar covers.
      const small = w <= 1000, seen = small ? hero.clientHeight : h;
      k = Math.max(w / ART.w, seen / ART.h);
      const winX = (ART.win[0] + ART.win[2] / 2) * k;
      ax = w < h ? clamp(w / 2 - winX, w - ART.w * k, 0) : (w - ART.w * k) / 2;
      ay = seen - ART.h * k - (small ? 84 : 0);
      for (const el of Object.values(layers)) el.style.width = ART.w * k + 'px';
      layers.mid.style.height = ART.h * k + 'px';
      zoomEnd = h * 1.25;
      pourEnd = night.offsetHeight - h;
      loadFrames();
    });

    draws.push((y) => {
      if (y > pourEnd + vh * 1.2) return;
      const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight;
      const z = ease(clamp(y / zoomEnd));
      const p = span(y, zoomEnd * 0.86, pourEnd - h * 0.1);
      if (y > 4) fetchAll();

      const [, , ww, wh] = ART.win;
      const cx = ax + (ART.win[0] + ww / 2) * k, cy = ay + (ART.win[1] + wh / 2) * k; // window centre on screen
      const most = Math.max(w / (ww * k), h / (wh * k)) * 1.04;
      const s = Math.exp(Math.log(most) * z);
      const g = (1 - 1 / s) / (1 - 1 / most); // how far the camera has turned towards the window
      const open = z >= 0.999;
      street.style.visibility = open ? 'hidden' : 'visible';
      if (!open) {
        for (const [name, el] of Object.entries(layers)) {
          const d = depth[name], sd = Math.pow(s, d), px = cx + (w / 2 - cx) * g * Math.min(1, d), py = cy + (h / 2 - cy) * g * Math.min(1, d);
          const drift = (1 - d) * y * 0.05;
          el.style.transform = `translate3d(${(px - (cx - ax) * sd).toFixed(2)}px, ${(py - (cy - ay) * sd + drift).toFixed(2)}px, 0) scale(${sd.toFixed(4)})`;
        }
        show(layers.front, 1 - span(z, 0.25, 0.55));
      }
      const mx = cx + (w / 2 - cx) * g, my = cy + (h / 2 - cy) * g, hw = (ww * k * s) / 2, hh = (wh * k * s) / 2;
      canvas.style.clipPath = open ? 'none' : `inset(${Math.max(0, my - hh).toFixed(1)}px ${Math.max(0, w - mx - hw).toFixed(1)}px ${Math.max(0, h - my - hh).toFixed(1)}px ${Math.max(0, mx - hw).toFixed(1)}px)`;
      show(canvas, ease(span(z, 0.42, 0.8)));
      show(hero, 1 - span(z, 0.03, 0.24));
      hero.style.transform = `translate3d(0, ${(-z * 160).toFixed(1)}px, 0)`;
      paint(p);

      let strongest = 0;
      for (const { el, from, to } of captions) {
        const into = from === 0 ? span(y, zoomEnd * 0.88, zoomEnd * 1.04) : ease(span(p, from, from + 0.035));
        const out = to === 1 ? 0 : ease(span(p, to - 0.035, to));
        const o = into * (1 - out);
        strongest = Math.max(strongest, o);
        show(el, o);
        el.style.transform = `translate3d(0, ${((1 - into) * 36 - out * 36).toFixed(1)}px, 0)`;
      }
      toldBox.style.setProperty('--told', ease(span(z, 0.8, 1)).toFixed(3));
    });

    /* ---------- The sky ---------- */

    const tones = $$('.tone'), stars = $('.stars'), sun = $('.sun');
    const hills = [['.hill.far', 0.5], ['.hill.mid', 0.9], ['.hill.near', 1.5]].map(([s, d]) => [$(s), d]);
    let sky = [], rise = [0, 1], rest = [], set = [0, 1];
    layouts.push(() => {
      const kanji = topOf($('#kanji')), lesson = topOf($('#reviewers')), about = topOf($('#about'));
      sky = [
        [topOf($('.dawn')) - vh * 0.5, 0],
        [kanji - vh * 0.55, 1.15],
        [kanji + vh * 0.05, 2],
        [lesson - vh * 1.15, 2],
        [lesson + vh * 0.1, 3],
        [about - vh * 0.9, 3],
        [about - vh * 0.1, 4],
      ];
      const film = topOf($('.film.kanji'));
      rest = [film - vh * 0.75, film - vh * 0.1, lesson - vh * 0.7, lesson]; // the hills step back while there is text to read
      rise = [lesson - vh * 0.7, lesson + vh * 1.3];
      const shown = topOf($('.film.mjr'));
      set = [shown - vh * 0.75, shown - vh * 0.1]; // the sun melts into daylight before the next words arrive
    });
    draws.push((y) => {
      if (y < sky[0][0] - vh) return;
      let i = 0;
      while (i < sky.length - 2 && y > sky[i + 1][0]) i++;
      const u = mix(sky[i][1], sky[i + 1][1], span(y, sky[i][0], sky[i + 1][0]));
      tones.forEach((el, n) => { if (n) show(el, clamp(u - n + 1)); });
      show(stars, 1 - span(u, 0, 0.95));
      const up = span(u, 0.45, 1.9), down = span(u, 3.1, 3.9);
      const back = span(y, rest[0], rest[1]) - span(y, rest[2], rest[3]) + span(y, set[1], set[1] + vh * 0.5);
      for (const [el, d] of hills) {
        show(el, up * (1 - down) * (1 - back * 0.85));
        el.style.transform = `translate3d(0, ${((1 - ease(up)) * 16 * d + down * 14 * d + back * 9 * d + span(u, 2, 3) * 4 * d).toFixed(2)}vh, 0)`;
      }
      const r = span(y, rise[0], rise[1]);
      show(sun, span(r, 0.02, 0.2) * (1 - span(y, set[0], set[1])));
      sun.style.transform = `translate3d(0, ${((1 - ease(r)) * 48 - span(y, set[0], set[1]) * 14).toFixed(2)}vh, 0)`;
    });

    /* ---------- 5 AM: the kanji writes itself ---------- */

    const ink = $('.ink'), count = $('.count');
    const strokes = $$('.asa g path').map((el) => {
      const length = el.getTotalLength() + 160;
      el.style.strokeDasharray = `${length} ${length + 200}`;
      return { el, length };
    });
    let inkTop = 0, inkRun = 1, shown = -1;
    layouts.push(() => { inkTop = topOf(ink); inkRun = ink.offsetHeight - vh; });
    draws.push((y) => {
      if (Math.abs(y - inkTop - inkRun / 2) > inkRun / 2 + vh) return;
      const q = span(y, inkTop - vh * 0.12, inkTop + inkRun * 0.86) * strokes.length;
      strokes.forEach(({ el, length }, i) => {
        const t = ease(clamp(q - i));
        el.style.strokeDashoffset = (length * (1 - t)).toFixed(1);
        el.style.visibility = t < 0.001 ? 'hidden' : 'visible';
      });
      const n = clamp(Math.ceil(q), 1, strokes.length);
      if (n !== shown) {
        shown = n;
        count.textContent = `Stroke ${n} of ${strokes.length}.`;
      }
    });

    /* ---------- 8 AM: the sentence comes apart ---------- */

    const lesson = $('.lesson'), meaning = $('.meaning');
    const words = $$('.sentence div').map((el) => ({ el, tag: $('span', el), word: $('b', el), dx: 0 }));
    let lessonTop = 0, lessonRun = 1;
    layouts.push(() => {
      lessonTop = topOf(lesson);
      lessonRun = lesson.offsetHeight - vh;
      // Work out how far each word must move to sit tight against its neighbours.
      const rows = new Map();
      for (const w of words) {
        w.width = w.word.getBoundingClientRect().width;
        const range = document.createRange();
        range.selectNodeContents(w.word);
        w.ink = range.getBoundingClientRect().width;
        w.mid = w.el.offsetLeft + w.el.offsetWidth / 2;
        const row = Math.round(w.el.offsetTop / 20);
        rows.set(row, [...(rows.get(row) || []), w]);
      }
      for (const row of rows.values()) {
        const total = row.reduce((n, w) => n + w.ink, 0);
        const centre = (row[0].mid + row.at(-1).mid) / 2;
        let x = centre - total / 2;
        for (const w of row) { w.dx = x + w.ink / 2 - w.mid; x += w.ink; }
      }
    });
    draws.push((y) => {
      if (Math.abs(y - lessonTop - lessonRun / 2) > lessonRun / 2 + vh) return;
      const p = span(y, lessonTop, lessonTop + lessonRun);
      const apart = ease(span(p, 0.22, 0.5));
      words.forEach((w, i) => {
        w.word.style.transform = `translate3d(${(w.dx * (1 - apart)).toFixed(1)}px, 0, 0)`;
        const t = ease(span(p, 0.4 + i * 0.05, 0.52 + i * 0.05));
        show(w.tag, t);
        w.tag.style.transform = `translate3d(0, ${((1 - t) * 14).toFixed(1)}px, 0)`;
      });
      show(meaning, ease(span(p, 0.68, 0.8)));
    });

    /* ---------- Recordings grow as they arrive, the morning street drifts ---------- */

    const grow = $$('.film .clip').map((el) => ({ el, phone: el.matches('.pair .tall'), top: 0 }));
    const back = $('.morning .back'), fore = $('.morning .fore'), morning = $('.morning');
    let end = 0;
    layouts.push(() => {
      for (const c of grow) { c.el.style.transform = ''; c.top = topOf(c.el); }
      end = topOf(morning);
    });
    draws.push((y) => {
      for (const c of grow) {
        const t = span(y, c.top - vh, c.top - vh * 0.25);
        if (t === c.t) continue;
        c.t = t;
        c.el.style.transform = c.phone && vw > 760 ? `translate3d(0, ${((1 - ease(t)) * 34).toFixed(2)}%, 0)` : `scale(${mix(0.86, 1, ease(t)).toFixed(4)})`;
      }
      const t = span(y, end - vh, end);
      back.style.transform = `translate(-50%, ${((1 - t) * 9).toFixed(2)}%)`;
      fore.style.transform = `translate(-50%, ${((1 - t) * 2).toFixed(2)}%)`;
    });
  }

  /* ---------- The engine ---------- */

  let y = scrollY, last = 0, raf = 0;
  function tick(now) {
    const dt = Math.min(50, now - last);
    last = now;
    const gap = scrollY - y;
    // Follow softly, but go straight there after a jump from the menu.
    y = !motion || Math.abs(gap) < 0.4 || Math.abs(gap) > vh * 1.5 ? scrollY : y + gap * (1 - Math.exp(-dt / 85));
    for (const draw of draws) draw(y);
    raf = y === scrollY ? 0 : requestAnimationFrame(tick);
  }
  function wake() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  let width = 0;
  function measure() {
    // Phones change the window height when the address bar hides. Scenes keep their size, so only a real change counts.
    vw = root.clientWidth;
    vh = $('.stage').clientHeight && motion ? $('.stage').clientHeight : innerHeight;
    width = vw;
    for (const layout of layouts) layout();
    wake();
  }
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { if (root.clientWidth !== width || matchMedia('(pointer: fine)').matches) measure(); else wake(); });
  addEventListener('load', measure);
  void document.fonts?.ready.then(measure);
  measure();
  // Arriving on a link such as #kanji: the scenes have their full height only now.
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
