/* Small physics for the home page. Everything also works without it. */
(function () {
  const $ = (id) => document.getElementById(id), root = document.documentElement;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), calm = matchMedia('(prefers-reduced-motion: reduce)');
  /** Runs f only while it says so. */
  const loop = (f) => { let on = false, l = 0; const t = (n) => { const d = Math.min(0.033, (n - l) / 1000 || 0.016); l = n; if (f(d, n / 1000)) requestAnimationFrame(t); else on = false; }; return () => { if (!on) { on = true; l = performance.now(); requestAnimationFrame(t); } }; };
  const spot = (svg, e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };

  /* Colours of the page */
  const bar = () => (document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor);
  const night = (on) => { root.toggleAttribute('data-night', on); $('cordbtn') && ($('cordbtn').textContent = on ? 'Pull the cord for day' : 'Pull the cord for night'); bar(); };
  const inks = ['Black', 'Green', 'Amber', 'Blue', 'Grey'], ink = (n) => { root.dataset.theme = n.toLowerCase(); $('inks').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === n)); bar(); dispatchEvent(new Event('ink')); };
  $('inks').append(...inks.map((n) => Object.assign(document.createElement('button'), { type: 'button', textContent: n, onclick: () => ink(n) })));
  ink('Black'); if (!document.body.classList.contains('book')) night(matchMedia('(prefers-color-scheme: dark)').matches);
  if (!$('toy')) return;

  /* What stays the same: the word flips through the apps, five at most */
  {
    const w = $('same'), words = ['people.', 'notes.', 'calendar.', 'wallet.']; let i = 0;
    const turn = (a, b, easing) => w.animate([{ transform: `perspective(5em) rotateX(${a}deg)` }, { transform: `perspective(5em) rotateX(${b}deg)` }], { duration: 220, easing, fill: 'forwards' }).finished;
    const flip = async () => { if (!calm.matches || i) { i = calm.matches ? 0 : (i + 1) % words.length; await turn(0, 90, 'ease-in'); w.textContent = words[i]; await turn(-90, 0, 'ease-out'); } setTimeout(flip, 2200); };
    setTimeout(flip, 2200);
  }

  /* The dot in the logo: hits a corner, and the corner turns round or straight */
  {
    const svg = $('toy'), dot = $('dot'), hit = $('hit'), body = $('body'), g = body.parentNode, HOME = [1, 0, 0, 1];
    const r = [40, 5, 5, 40], rv = [0, 0, 0, 0]; let R = HOME.slice(), x = 43, y = 36, vx = 0, vy = 0, bx = 0, by = 0, bvx = 0, bvy = 0, held = null, idle = 0, thrown = false, last = 0, hits = 0;
    const say = (t) => { if ($('toysay').textContent !== t) $('toysay').textContent = t; };
    const inside = () => {
      const j = y < 40 ? (x < 40 ? 0 : 1) : x < 40 ? 3 : 2, q = r[j]; let a = Math.max(x < 40 ? x : 80 - x, 11.5), b = Math.max(y < 40 ? y : 80 - y, 11.5), n = null;
      if (q > 11.5 && a < q && b < q) { const m = Math.hypot(q - a, q - b), z = q - 11.5; if (m > z) { a = q - ((q - a) * z) / m; b = q - ((q - b) * z) / m; } }
      const nx = x < 40 ? a : 80 - a, ny = y < 40 ? b : 80 - b;
      if (Math.abs(nx - x) + Math.abs(ny - y) > 0.01) { const l = Math.hypot(nx - x, ny - y); n = [(nx - x) / l, (ny - y) / l]; }
      x = nx; y = ny; return [j, n, q > 11.5 || (a < 28 && b < 28)];
    };
    const bump = (j, n, t) => { bvx -= n[0] * 70; bvy -= n[1] * 70; if (t - last > 0.12) { last = t; R[j] = R[j] ? 0 : 1; hits++; rv[j] += R[j] ? 200 : -120; if (navigator.vibrate) navigator.vibrate(6); } };
    const go = loop((dt, t) => {
      const h = dt / 3;
      for (let s = 0; s < 3; s++) {
        if (!held) { const f = idle > 1.1 ? 1 : 0; vx += (f * (43 - x) * 60 - vx * (f ? 9 : 0.9)) * h; vy += (f * (36 - y) * 60 - vy * (f ? 9 : 0.9)) * h; x += vx * h; y += vy * h; }
        const [j, n, corner] = inside(), sp = n ? -(vx * n[0] + vy * n[1]) : 0;
        if (n && !held && sp > 0) { vx += 1.75 * sp * n[0]; vy += 1.75 * sp * n[1]; if (corner && sp > 30) bump(j, n, t); }
        for (let k = 0; k < 4; k++) { rv[k] += ((R[k] ? 40 : 5) - r[k]) * 320 * h - rv[k] * 15 * h; r[k] = cl(r[k] + rv[k] * h, 2, 40); }
        bvx += -bx * 420 * h - bvx * 14 * h; bvy += -by * 420 * h - bvy * 14 * h; bx += bvx * h; by += bvy * h;
      }
      const v = Math.hypot(vx, vy); if (!held && v < 34) idle += dt; if (idle > 1.1) R = HOME.slice();
      const st = held ? 0 : Math.min(0.45, v / 700);
      dot.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.atan2(vy, vx) * 57.3}) scale(${1 + st} ${1 - st * 0.5})`); hit.setAttribute('cx', x); hit.setAttribute('cy', y);
      body.setAttribute('d', `M0 ${r[0]}A${r[0]} ${r[0]} 0 0 1 ${r[0]} 0H${80 - r[1]}A${r[1]} ${r[1]} 0 0 1 80 ${r[1]}V${80 - r[2]}A${r[2]} ${r[2]} 0 0 1 ${80 - r[2]} 80H${r[3]}A${r[3]} ${r[3]} 0 0 1 0 ${80 - r[3]}Z`);
      g.setAttribute('transform', `translate(${bx} ${by})`);
      const home = !held && idle > 1.1 && Math.hypot(x - 43, y - 36) < 0.1 && v < 0.5 && Math.abs(r[0] - 40) + Math.abs(r[1] - 5) + Math.abs(r[2] - 5) + Math.abs(r[3] - 40) < 0.2;
      if (home) say(thrown && hits ? 'Whatever happens, you come back as you.' : 'This dot is you. Throw it.');
      return !home;
    });
    const toss = (a, b) => { thrown = true; hits = 0; idle = calm.matches ? 2 : 0; vx = a; vy = b; if (!calm.matches) say('Wherever you end up …'); go(); };
    hit.onpointerdown = (e) => { held = { p: spot(svg, e), t: e.timeStamp }; idle = 0; vx = vy = 0; hit.setPointerCapture(e.pointerId); go(); };
    hit.onpointermove = (e) => { if (!held) return; const p = spot(svg, e), dt = Math.max(4, e.timeStamp - held.t) / 1000; vx = vx * 0.4 + ((p[0] - held.p[0]) / dt) * 0.6; vy = vy * 0.4 + ((p[1] - held.p[1]) / dt) * 0.6; x = p[0]; y = p[1]; held = { p, t: e.timeStamp }; };
    hit.onpointerup = hit.onpointercancel = (e) => { if (!held) return; const still = e.timeStamp - held.t > 90; held = null; const m = Math.hypot(vx, vy), k = Math.min(1, 420 / (m || 1)); if (still || m < 40) { const a = Math.random() * 6.3; toss(Math.cos(a) * 260, Math.sin(a) * 260); } else toss(vx * k, vy * k); };
    $('toss').onclick = () => toss(-230, 210);
  }

  /* The eye looks at the pointer until somebody has enough of it */
  {
    const b = $('eye'), p = $('pupil'), s = b.firstElementChild; let tx = 0, ty = 0, x = 0, y = 0;
    const go = loop((d) => { x += (tx - x) * Math.min(1, d * 14); y += (ty - y) * Math.min(1, d * 14); p.setAttribute('cx', 150 + x); p.setAttribute('cy', 75 + y); return Math.abs(tx - x) + Math.abs(ty - y) > 0.1; });
    const look = (e) => { if (b.classList.contains('off') || calm.matches) return; const r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const a = e.clientX - r.left - r.width / 2, c = e.clientY - r.top - r.height / 2, m = Math.hypot(a, c) || 1, f = Math.min(1, m / 260); tx = (a / m) * 62 * f; ty = (c / m) * 13 * f; go(); };
    addEventListener('pointermove', look, { passive: true });
    b.onclick = () => { const o = b.classList.toggle('off'); b.setAttribute('aria-pressed', o); tx = ty = 0; go(); };
  }

  Anywhence.twoSides($('two'));
  {
    const b = $('post'), text = new TextEncoder().encode('Walked to the lake before work. Recommended.'), alg = { name: 'ECDSA', hash: 'SHA-256' }; let on = false;
    const l = Anywhence.throughLine($('line'), { name: 'You, now', onPost() { on = true; b.textContent = 'Once more'; } });
    b.onclick = () => { if (on) { on = false; l.reset(); b.textContent = 'Post it'; } else l.post(); };
    (async () => { const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']); l.dots(new Uint8Array(await crypto.subtle.sign(alg, k.privateKey, text)).slice(8)); })().catch(() => undefined);
  }

  /* The phone goes under as the page moves on */
  {
    const s = $('sea'), phone = $('phone'), wave = $('wave'); let to = 0, f = 0, ph = 0;
    const draw = () => { let d = 'M-60 460V'; for (let x = -60; x <= 1260; x += 20) d += `${x === -60 ? '' : 'L' + x + ' '}${(236 + Math.sin(x * 0.026 + ph) * 13).toFixed(1)}`; wave.setAttribute('d', d + 'V460Z'); const k = f * f * (3 - 2 * f); phone.setAttribute('transform', `translate(${700 + k * 40} ${168 + k * 240 + Math.sin(ph) * 4}) rotate(${-9 + k * 38})`); };
    const go = loop((d) => { const m = to - f; f += m * Math.min(1, d * 8); ph += Math.min(0.12, Math.abs(m) * 0.9); draw(); return Math.abs(m) > 0.001; });
    const look = () => { const r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; to = calm.matches ? 0.35 : cl((innerHeight * 0.72 - r.top) / (innerHeight * 0.62), 0, 1); go(); };
    addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); draw(); look();
  }

  /* The cord: day and night */
  {
    const s = $('cord'), [line, knob] = s.children, X = 88, L = 170; let x = X, y = L, vx = 0, vy = 0, held = false, done = false;
    const go = loop((d) => { if (!held) for (let i = 0; i < 4; i++) { const h = d / 4; vx += ((X - x) * 60 - vx * 2.4) * h; vy += ((L - y) * 420 - vy * 13) * h; x += vx * h; y += vy * h; } draw(); return held || Math.abs(x - X) + Math.abs(y - L) > 0.2 || Math.abs(vx) + Math.abs(vy) > 1; });
    const draw = () => { line.setAttribute('d', `M${X} -4Q${X + (x - X) * 0.25} ${y * 0.55} ${x} ${y}`); knob.setAttribute('cx', x); knob.setAttribute('cy', y); };
    const flip = () => night(!root.hasAttribute('data-night'));
    knob.onpointerdown = (e) => { held = true; done = false; knob.setPointerCapture(e.pointerId); go(); };
    knob.onpointermove = (e) => { if (!held) return; const p = spot(s, e), a = p[1] - L; x = X + (p[0] - X) * 0.7; y = L + (a > 0 ? 90 * (1 - Math.exp(-a / 90)) : a * 0.4); if (y > L + 42 && !done) { done = true; flip(); if (navigator.vibrate) navigator.vibrate(10); } };
    knob.onpointerup = knob.onpointercancel = () => { held = false; go(); };
    $('cordbtn').onclick = () => { flip(); if (!calm.matches) { y = L + 60; vx = 60; go(); } }; draw();
  }
})();
