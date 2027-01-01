/* Two short films (menu): part 'exam' = the real written test, part 'app' = how the app works.
   The app film shows real screens of the app (film/*.webp, made by src/film-shots.py).
   Everything is drawn on one canvas as a function of the time t in seconds (exam: 0 to 68, app: 0 to 67; it plays RATE times as fast), so it can pause, jump and play again.
   openFilm() in index.html loads this file and calls BaoFilm({...}). It returns {close, seek, draw}. */
window.BaoFilm = o => {
  const { host, pics, sound, onSound, onEnd, onClose, calm, n } = o, exam = o.part != 'app', T0 = 0;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k;
  const lin = (t, a, b) => clamp((t - a) / (b - a)), io = k => k * k * (3 - 2 * k), S = (t, a, b) => io(lin(t, a, b));
  const pop = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const T = exam ? { sign: [6.9, 9.3], pts: 11.2, ptsEnd: 19.6, kind: [21, 37, 49.7], q: [25, 28.4, 31.8, 35.2], zoom: 38.6, vid: 39.8, stop: 43.8, pick: 46, out: 47.6, sit: 52.4, ring: 55.4, sum: 57.8, office: 63, end: 68 }
    : { way: [2.500, 3.100, 3.700], phone: 5.2, away: 57.8, home: 61, end: 66.5 };
  let fast = !!o.fast, RATE = 1.15 * (fast ? 1.5 : 1);   /* the 1.5x button in the bar */
  const COL = ['#46a302', '#1489cf', '#e07f00'], DOT = ['#7be02a', '#4cc4ff', '#ffb84d'], KIND = [[n.q, 'Signs, rules', 'and safety'], [n.haz, 'Hazard', 'real videos'], [n.sit, 'Situation', 'pictures']];
  /* the app film: from which second, which screen, how it comes in, where the finger taps and when, the part to look at (x, y, zoom),
     and the note on the screen: text, y of its middle, x it points at, 1 = points down */
  const SC = [[5.2, 'home', 'cut', 115, 234, 7.5, [195, 150, 1.12], ['Each circle is one lesson', 321, 115]], [7.7, 'lesson', 'right', 195, 438, 10.2, [195, 330, 1.12], ['A lesson has 3 steps', 668, 195]], [10.4, 'q1', 'up', 195, 393, 12.2, [195, 200, 1.1], ['Choose an answer', 482, 195]], [12.3, 'q1-sel', 'cut', 195, 717, 14, [195, 500, 1.06], ['Then tap Check', 628, 195, 1]],
    [14.1, 'q1-bad', 'cut', 195, 717, 16.4, [195, 600, 1.1], ['The right one is green', 482, 195]], [16.6, 'q-ok3', 'right', 195, 717, 17.6, [195, 380, 1], ['Do the other questions', 494, 195]], [17.8, 'star-q', 'right', 352, 92, 19.9, [280, 120, 1.14], ['Hard question? Tap its star', 150, 352]], [20.1, 'star-on', 'cut', 0, 0, 0, [280, 120, 1.14]], [21.2, 'q-ok6', 'right', 195, 717, 22.1, [195, 380, 1]], [22.3, 'q-fix', 'fade', 0, 0, 0, [195, 150, 1.12], ['The wrong one comes back', 540, 195]],
    [24.5, 'q-again', 'fade', 195, 321, 26.3, [195, 120, 1.12], ['Now get it right', 482, 195]], [26.4, 'q-again-sel', 'cut', 195, 717, 27.2, [195, 500, 1.06]], [27.3, 'q-fixed', 'cut', 195, 717, 28.6, [195, 640, 1.12]], [28.8, 'lesson-p1', 'left', 195, 512, 30.7, [195, 330, 1.12], ['Next: Part 2', 655, 195]],
    [30.9, 'lesson-p2', 'fade', 195, 586, 33, [195, 380, 1.12], [`Then the test: ${n.tn} of 20 to pass`, 682, 195]], [33.2, 'home2', 'left', 325, 30, 35.4, [195, 150, 1.12], ['Lesson 2 is open', 511, 275]], [35.6, 'mistakes', 'right', 0, 0, 0, [195, 150, 1.12], ['Your mistakes are saved here', 500, 195]], [37.8, 'home3', 'left', 227, 30, 39.4, [270, 20, 1.14], ['Your daily flame', 88, 227]],
    [39.6, 'streak', 'cut', 0, 0, 0, [195, 200, 1.1], ['Learn every day: it grows', 484, 195]], [42, 'practice', 'fade', 195, 311, 44.2, [195, 150, 1.12], [`Mock test: after ${n.mk} lessons`, 398, 195]], [44.4, 'mock', 'up', 250, 717, 46.6, [195, 150, 1.12], [`${n.all} questions, ${n.min} minutes`, 96, 352]], [46.8, 'mock-mid', 'right', 250, 717, 48.1, [195, 380, 1.04], ['Just like the real test', 92, 195]],
    [48.3, 'mock-end', 'fade', 0, 0, 0, [195, 330, 1.1], [`${n.need} right is a pass`, 590, 195]], [50.6, 'practice3', 'left', 0, 0, 0, [195, 200, 1.14], ['Pass it 3 times in a row', 442, 195]],
    [53, 'practice4', 'cut', 0, 0, 0, [285, 260, 1.1], ['Starred: the ones you saved', 566, 288]], [55.4, 'practice4', 'cut', 0, 0, 0, [105, 260, 1.1], ['Hardest: wrong 3 times', 566, 103]]];
  /* read out by a screen reader; the same words are in the picture */
  const CAP = exam ? [
    [0.8, 4.8, 'This is the written part of Taiwan’s motorcycle test.'],
    [5.4, 8, `It has <b>${n.all} questions</b>. Each one has 3 options, and one is right.`], [8.1, 10.8, `You have <b>${n.min} minutes</b>.`],
    [11.2, 13.8, 'Every right answer gives you <b>2 points</b>.'], [13.9, 17.2, `You need 85 points to pass. That is <b>${n.need} right answers</b>.`], [17.3, 19.6, `So you can get <b>${n.all - n.need} wrong</b> and still pass.`],
    [20, 24.8, `First, <b>${n.q} questions</b> about signs, rules and safety.`], [25, 28.2, 'Some ask what a <b>sign</b> means.'], [28.4, 31.6, 'Some ask about the <b>rules</b>.'], [31.8, 35, 'And some are about riding <b>safely</b>.'],
    [35.8, 39.2, `Next, <b>${n.haz} Hazard</b> questions.`], [39.4, 43.6, 'You watch a short, real video. <b>See the danger early.</b>'], [43.8, 47.4, 'Then choose the safe thing to do.'],
    [49, 52.6, `Last, <b>${n.sit} Situation</b> questions. These are pictures, not videos.`], [52.7, 55.3, 'Who wears the helmet the right way?'], [55.4, 57.6, '<b>C.</b> A motorcycle helmet, with the strap closed.'],
    [57.8, 60.9, `${n.q}, ${n.haz} and ${n.sit}. Together that makes <b>${n.all}</b>.`], [61.1, 64.6, 'You take the test at the <b>Motor Vehicles Office</b>.'], [64.7, 68.1, `<b>${n.need} right answers</b>, and you pass.`]]
  : [[0.4, 2.3, 'How the app works.'], [2.4, 5, `The app has 3 roads for the exam: Rules, Hazard and Situation.`], ...SC.map((s, i) => [s[0], SC[i + 1] ? SC[i + 1][0] : T.away, s[7] ? s[7][0] + '.' : '']).filter(x => x[2]), [T.home, T.end, 'You are ready for the real test.']];
  /* c: = one of the sound files of the app (snd/). The right answers go up, like in the app */
  const SFX = exam ? [[2.2, 'whoosh'], [6.4, 'c:pop'], [8.8, 'c:pop'], [T.pts, 'c:pop'], [12.4, 'c:ok'], [16.600, 'c:cheer'], ...T.kind.map(g => [g - .6, 'c:pop']), ...T.q.slice(0, 3).flatMap((g, i) => [[g, 'c:pop'], [g + 1.900, 'c:ok' + (i ? i + 1 : '')]]), [T.zoom + .2, 'whoosh'], [T.stop, 'alert'], [T.pick, 'c:ok4'], [T.out, 'whoosh'], [T.sit, 'c:pop'], [T.ring, 'c:ok5'], [T.sum, 'c:pop'], [T.office + .9, 'c:done']]
  : [...T.way.map(g => [g, 'c:pop']), ...SC.filter(s => s[5]).map(s => [s[5], 'c:pop']), [14.150, 'c:bad'], [16.800, 'c:ok'], [21.4, 'c:ok2'], [27.35, 'c:ok3'], [33.3, 'c:done'], [39.7, 'c:streak'], [48.4, 'c:done'], [T.home, 'c:win']];

  /* ---------- screen ---------- */
  host.classList.toggle('app', !exam);
  host.innerHTML = `<canvas></canvas><div class="fshade"></div><p class="fcap" aria-live="polite"></p>
   <button class="fx" data-f="close" aria-label="Close the film"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
   <div class="fbar"><button data-f="play" aria-label="Pause"></button><input type="range" min="${T0}" max="${T.end}" step="0.05" value="${T0}" aria-label="Position in the film"><button class="fsp" data-f="speed" aria-label="Play 1.5 times as fast">1.5×</button><button data-f="snd" aria-label="Sound"></button></div>
   <div class="fend">${exam ? '<button class="go" data-f="next">See how the app works</button>' : '<button class="go" data-f="start">Start learning</button>'}<button class="fagain" data-f="again">Watch again</button></div>`;
  const cv = host.querySelector('canvas'), c = cv.getContext('2d'), cap = host.querySelector('.fcap'), rng = host.querySelector('input'), bPlay = host.querySelector('[data-f=play]'), bSnd = host.querySelector('[data-f=snd]'), bSp = host.querySelector('[data-f=speed]');
  const I = { play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.6v14.800a1 1 0 0 0 1.500.900l12-7.400a1 1 0 0 0 0-1.800l-12-7.400A1 1 0 0 0 7 4.600z"/></svg>', pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.500" height="16" rx="1.500"/><rect x="13.500" y="4" width="4.500" height="16" rx="1.500"/></svg>',
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/></svg>', off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/></svg>' };
  let U = 1, vw = 390, vh = 760, cx = 195, gy = 500, bx = 150, sat = 0, F, B, dpr = 1, dead = false;
  function size() {
    const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = h * dpr; U = Math.min(w / 390, h / 760); vw = w / U; vh = h / U; cx = vw / 2; gy = vh * .735; bx = cx - 34;
    const fw = Math.min(vw - 24, vh * .54); F = { w: fw, h: fw * .75, x: cx - fw / 2, y: vh * .37 - fw * .375 };
    sat = Math.max(0, parseFloat(getComputedStyle(host.querySelector('.fx')).top) - 8 || 0) / U; B = {}; B.wx = exam ? -9e4 : D(4) + cx - bx; OW = D(exam ? T.office : T.home) + cx - bx + 6;   /* the signpost of the app film: where it stands */
  }
  /* ---------- how fast Bao rides (time, speed) and how far he is ---------- */
  const V = !exam ? [[0, 230], [1.600, 230], [2.700, 0], [4.900, 0], [6, 60], [T.away - .8, 60], [T.away + .4, 200], [T.away + 1.8, 230], [T.home, 0], [99, 0]]
    : [[0, 150], [4, 170], [5.4, 110], [10.4, 110], [11.6, 60], [19, 60], [19.8, 120], [24, 130], [25.2, 34], [34.8, 34], [35.6, 125], [38, 110], [39, 30], [40, 20], [47.6, 20], [48.8, 60], [49.3, 165], [51.8, 165], [53, 34], [57, 34], [57.8, 240], [60.6, 240], [61.6, 210], [T.office, 0], [99, 0]];
  function D(t) { let d = 0; for (let i = 1; i < V.length; i++) { const [a, va] = V[i - 1], [b, vb] = V[i]; if (t <= a) break; const k = Math.min(1, (t - a) / (b - a)), v = va + (vb - va) * k; d += (va + v) / 2 * k * (b - a); } return d; }
  const speed = t => { if (t <= T0) return V[0][1]; for (let i = 1; i < V.length; i++) if (t <= V[i][0]) return mix(V[i - 1][1], V[i][1], lin(t, V[i - 1][0], V[i][0])); return 0; };

  /* ---------- pictures ---------- */
  const P = {}, wait = [];
  const load = (k, src) => { if (!src) return; const im = new Image(); wait.push(new Promise(r => { im.onload = () => { P[k] = im; r(); }; im.onerror = r; })); im.src = src; };
  for (const k of ['side0', 'side1', 'side2', exam ? 'hi' : 'cup']) load(k, `baov-${k}.webp`);
  if (exam) { load('q', 'st/2001.webp'); o.qs.forEach((q, i) => q.pic && load('c' + i, q.pic)); load('poster', 'hv/4244.webp'); pics.forEach((s, i) => load('s' + i, s)); } else SC.forEach(s => load(s[1], `film/${s[1]}.webp`));
  const vid = document.createElement('video'); vid.muted = true; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.setAttribute('muted', ''); if (exam) { vid.preload = 'auto'; vid.src = 'hv/4244.mp4'; try { vid.load(); } catch (e) {} }

  /* ---------- drawing helpers ---------- */
  const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  const fill = (f, a) => { c.globalAlpha = a ?? 1; c.fillStyle = f; c.fill(); c.globalAlpha = 1; };
  const box = (x, y, w, h, r, f) => { rr(x, y, w, h, r); c.fillStyle = f; c.fill(); };
  const disc = (x, y, r, f) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fillStyle = f; c.fill(); };
  const txt = (s, x, y, px, col, al = 'center', w = 900) => { c.font = `${w} ${px}px Nunito,"PingFang TC","Noto Sans TC",sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
  const at = (x, y, k, f, r = 0) => { if (k <= 0) return; c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(k, k); f(); c.restore(); };
  const cover = (im, x, y, w, h) => { const iw = im.videoWidth || im.naturalWidth, ih = im.videoHeight || im.naturalHeight; if (!iw) return; const k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k; c.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h); };
  const tick = (x, y, r, col = '#58cc02') => { disc(x, y, r, col); c.beginPath(); c.moveTo(x - r * .42, y + r * .04); c.lineTo(x - r * .1, y + r * .36); c.lineTo(x + r * .46, y - r * .32); c.strokeStyle = '#fff'; c.lineWidth = r * .27; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const cross = (x, y, r) => { disc(x, y, r, '#ff4b4b'); const a = r * .36; c.beginPath(); c.moveTo(x - a, y - a); c.lineTo(x + a, y + a); c.moveTo(x + a, y - a); c.lineTo(x - a, y + a); c.strokeStyle = '#fff'; c.lineWidth = r * .27; c.lineCap = 'round'; c.stroke(); };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), blend = (a, b, k) => { a = hex(a); b = hex(b); return `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k)))})`; };
  function bao(k, x, y, h, rot = 0, flip = 1) { const im = P[k]; if (!im) return; const w = h * im.naturalWidth / im.naturalHeight; c.save(); c.translate(x, y); c.rotate(rot); c.scale(flip, 1); c.drawImage(im, -w / 2, -h, w, h); c.restore(); }
  function burst(t, t0, x, y, seed, N = 26, R = 130) { const k = (t - t0) / 1.5; if (k <= 0 || k >= 1) return; const col = ['#ffc800', '#58cc02', '#ff5a5a', '#1cb0f6', '#ff9ed2']; for (let i = 0; i < N; i++) { const a = rnd(seed + i) * 6.283, v = R * (.4 + .6 * rnd(seed + i * 3)), e = 1 - Math.pow(1 - k, 3); c.save(); c.globalAlpha = 1 - k * k; c.translate(x + Math.cos(a) * v * e, y + Math.sin(a) * v * e + 90 * k * k); c.rotate(a + k * 9); c.fillStyle = col[i % 5]; c.fillRect(-4, -2.5, 8, 5); c.restore(); } }

  /* ---------- the street, seen from the side. w = world x of something, X(w) = where it is on the screen ---------- */
  function street(t, dusk) {
    const d = D(t), X = w => bx + w - d, far = 900, L = -far, R = vw + far, night = dusk;
    const g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, blend('#5cc3f7', '#3b2f73', night)); g.addColorStop(.55, blend('#aee4fb', '#d9628a', night)); g.addColorStop(1, blend('#fff1cf', '#ffc27a', night));
    c.fillStyle = g; c.fillRect(L, -900, R - L, gy + 900);
    const sx = cx + vw * .26, sy = mix(gy - 330, gy - 130, night) + 70 * (1 - S(t, T0, T0 + 5)); c.globalAlpha = .22; disc(sx, sy, 92, '#fff3b8'); c.globalAlpha = .35; disc(sx, sy, 64, '#fff3b8'); c.globalAlpha = 1; disc(sx, sy, 40, blend('#fff2a8', '#ffe08a', night));
    /* clouds */ for (let i = 0; i < 7; i++) { const w = 300 * i + 80 * rnd(i), x = ((w - d * .06 - t * 5) % 2100 + 2100) % 2100 - 400, y = 90 + 170 * rnd(i + 9), s = .7 + .6 * rnd(i + 4); c.globalAlpha = mix(.85, .4, night); c.beginPath(); for (const [a, b, r] of [[0, 0, 22], [24, -9, 27], [52, 0, 22], [26, 7, 24]]) { c.moveTo(x + (a + r) * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, 7); } c.fillStyle = blend('#ffffff', '#e8a6c4', night); c.fill(); c.globalAlpha = 1; }
    /* mountains */ for (const [pf, h, a, b, wv] of [[.05, 150, '#9ccfe0', '#8a4d86', 260], [.1, 95, '#7dbfb0', '#5f3c78', 170]]) { c.beginPath(); c.moveTo(L, gy); for (let x = L; x <= R; x += 14) { const w = x + d * pf; c.lineTo(x, gy - 40 - h * (.55 + .28 * Math.sin(w / wv) + .17 * Math.sin(w / wv * 2.7 + 1))); } c.lineTo(R, gy); c.fillStyle = blend(a, b, night); c.fill(); }
    /* city */ { const pf = .28, st = 74; for (let i = Math.floor((L + d * pf) / st); i < (R + d * pf) / st; i++) { const x = i * st - d * pf, h = 70 + 125 * rnd(i), w = 50 + 20 * rnd(i + 5); c.fillStyle = blend(['#c9dfe8', '#b7d3df', '#d8e4e0'][((i % 3) + 3) % 3], '#4a3568', night); c.fillRect(x, gy - 34 - h, w, h); if (rnd(i + 8) > .75) c.fillRect(x + w / 2 - 3, gy - 34 - h - 22, 6, 22); c.fillStyle = night > .4 ? '#ffd98a' : '#ffffff'; c.globalAlpha = night > .4 ? .75 : .5; for (let r = 0; r < h / 20 - 1; r++) for (let q = 0; q < 3; q++) if (rnd(i * 31 + r * 7 + q) > .45) c.fillRect(x + 8 + q * w / 3.4, gy - 26 - h + r * 20, 7, 9); c.globalAlpha = 1; } }
    /* shops */ { const pf = .62, st = 128, nm = ['Breakfast', 'Tea', 'Books', 'Noodles', 'Fruit', 'Flowers', 'Bakery', 'Coffee'], cl = ['#ffb45c', '#58c7a0', '#f58b8b', '#7ab8f5', '#c79bf0', '#f3cf57']; for (let i = Math.floor((L + d * pf) / st); i < (R + d * pf) / st; i++) { if (rnd(i + 77) < .22) continue; const x = i * st - d * pf, h = 92 + 44 * rnd(i + 2), w = 112, m = ((i % 6) + 6) % 6, y = gy - 30 - h; box(x, y, w, h + 4, 5, blend('#fff6e6', '#6b4a78', night)); for (let q = 0; q < 3; q++) box(x + 12 + q * 33, y + 12, 22, 24, 3, night > .4 ? '#ffdf94' : '#a9d7ea'); box(x - 3, y + h - 62, w + 6, 21, 4, blend(cl[m], '#3a2850', night * .45)); txt(nm[((i % 8) + 8) % 8], x + w / 2, y + h - 51, 14, '#fff'); box(x + 9, y + h - 36, 58, 40, 3, night > .4 ? '#ffe9ae' : '#cdeaf2'); box(x + 76, y + h - 36, 26, 40, 3, blend('#b98352', '#4d3350', night)); } }
    /* pavement and road */ c.fillStyle = blend('#e9e2d2', '#8a6a85', night); c.fillRect(L, gy - 32, R - L, 22); c.fillStyle = blend('#c9c1b0', '#6d5170', night); c.fillRect(L, gy - 13, R - L, 5); c.fillStyle = blend('#5a6472', '#3c3350', night); c.fillRect(L, gy - 8, R - L, 96);
    c.fillStyle = '#fff'; c.globalAlpha = .9; c.fillRect(L, gy - 3, R - L, 2.5); c.globalAlpha = 1; c.fillStyle = '#ffd43b'; for (let i = Math.floor((d + L) / 74); X(i * 74) < R; i++) c.fillRect(X(i * 74), gy + 42, 40, 5);
    c.fillStyle = blend('#79cf52', '#3f4a5e', night); c.fillRect(L, gy + 88, R - L, 900); c.fillStyle = blend('#69bd44', '#364055', night); c.fillRect(L, gy + 88, R - L, 7);
    /* trees */ for (let i = Math.floor((d + L) / 236); X(i * 236) < R; i++) { const x = X(i * 236 + 90 * rnd(i)); if (Math.abs(i * 236 + 40 - B.wx) < 250 || Math.abs(i * 236 + 40 - OW) < 300) continue; c.fillStyle = blend('#a0672e', '#4e3340', night); c.fillRect(x - 4, gy - 74, 8, 52); for (const [a, b, r, q] of [[0, -98, 28, '#58b83a'], [-19, -82, 20, '#4aa52f'], [19, -83, 20, '#4aa52f'], [-7, -108, 13, '#86d95c']]) disc(x + a, gy + b, r, blend(q, '#36485a', night)); }
    return X;
  }
  const post = (x, y0) => { c.fillStyle = '#8d98a3'; c.fillRect(x - 3.5, y0, 7, gy - 20 - y0); c.fillStyle = '#6d7883'; c.fillRect(x + 1, y0, 2.5, gy - 20 - y0); };
  /* bushes that pass close to the camera */
  function front(t, dusk) { const d = D(t) * 1.65; for (let i = Math.floor((d - 200) / 330); i * 330 - d < vw + 200; i++) { const x = i * 330 - d + 120 * rnd(i + 3), y = gy + 132 + 26 * rnd(i); c.globalAlpha = .95; for (const [a, b, r] of [[0, 0, 34], [36, -10, 40], [76, 2, 32]]) disc(x + a, y + b, r, blend('#4aa52f', '#273248', dusk)); for (let q = 0; q < 4; q++) disc(x + 12 + q * 20, y - 14 + 12 * rnd(i + q), 4, ['#ffd43b', '#ff8fb4', '#fff', '#ffd43b'][q]); c.globalAlpha = 1; } }
  function rider(t, x = bx) { const v = speed(t), y = gy + 34 + (v > 5 ? Math.sin(t * 17) * .6 : 0), fr = Math.floor((D(t) + x) / 8.7) % 3; if (v > 90) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const k = (t * 2.4 + i * .27) % 1; c.globalAlpha = (1 - k) * .8; c.beginPath(); c.moveTo(x - 90 - k * 90, y - 24 - i * 21); c.lineTo(x - 90 - k * 90 - 26, y - 24 - i * 21); c.stroke(); } c.globalAlpha = 1; } if (v > 5) for (let i = 0; i < 3; i++) { const k = (t * 1.7 + i / 3) % 1; c.globalAlpha = .4 * (1 - k); disc(x - 74 - k * 44, y - 16 - k * 13, 4 + k * 10, '#fff'); } c.globalAlpha = 1; bao('side' + (fr + 3) % 3, x, y, 142); return { x: x - 2.5, y: y - 91 }; }

  /* ---------- 50 dots at the top, with the names of the three kinds: they fill as Bao meets each kind ---------- */
  function dots(t) {
    const a = S(t, 20, 20.6) * (1 - S(t, T.sum - .5, T.sum)); if (a <= 0) return; const g = 13, w = 24 * g, x0 = cx - w / 2, y0 = 76 + sat;
    const n1 = n.q * S(t, 20.8, 24), n2 = n.haz * S(t, 40, 43.4), n3 = n.sit * S(t, 52.8, 54.6), now = t < T.kind[1] - 1.4 ? 0 : t < T.out + 1 ? 1 : 2;
    c.save(); c.globalAlpha = a; box(x0 - 18, y0 - 17, w + 36, 70, 20, 'rgba(12,34,28,.78)');
    for (let i = 0; i < 50; i++) { const x = x0 + (i % 25) * g, y = y0 + (i / 25 | 0) * 14, k = i < n.q ? 0 : i < n.q + n.haz ? 1 : 2, on = k == 0 ? i < n1 : k == 1 ? i - n.q < n2 : i - n.q - n.haz < n3; disc(x, y, on ? 4.900 : 3.300, on ? DOT[k] : 'rgba(255,255,255,.32)'); }
    [[`${n.q} Signs, rules, safety`, x0 - 5, 'left'], [`${n.haz} Hazard`, x0 + w * .62, 'center'], [`${n.sit} Situation`, x0 + w + 5, 'right']].forEach(([s, x, al], i) => { c.globalAlpha = a * (i == now ? 1 : .7); txt(s, x, y0 + 38, 13.500, i <= now ? DOT[i] : '#fff', al, i == now ? 900 : 700); });
    c.restore();
  }
  /* how 85 points work: 50 questions of 2 points, 43 right = 86 */
  function points(t) {
    const k = pop(lin(t, T.pts, T.pts + .5)) * (1 - S(t, T.ptsEnd - .4, T.ptsEnd)); if (k <= 0) return; const w = 340, h = 316, right = t < 12.300 ? 0 : t < 13.900 ? 1 : Math.min(n.need, 1 + Math.floor((n.need - 1) * S(t, 13.900, 16.600) + .001)), pts = right * 2, pass = pts >= 85, wrong = lin(t, 17.300, 18.300) * (n.all - n.need);
    at(cx, vh * .35, k, () => {
      box(-w / 2, -h / 2 + 5, w, h, 26, 'rgba(0,0,0,.16)'); box(-w / 2, -h / 2, w, h, 26, '#fff'); c.save(); rr(-w / 2, -h / 2, w, h, 26); c.clip(); c.fillStyle = '#10352b'; c.fillRect(-w / 2, -h / 2, w, 50); c.restore(); txt(t < 13.900 ? '1 right answer = 2 points' : t < 17.200 ? `${n.need} right answers = pass` : `${n.all - n.need} wrong? You still pass`, 0, -h / 2 + 26, 23, '#fff'); c.translate(0, 24);
      const h0 = 268; txt(String(pts), -w / 2 + 24, -h0 / 2 + 46, 58, pass ? '#46a302' : '#14241f', 'left'); const pw = c.measureText(String(pts)).width; txt('points', -w / 2 + 34 + pw, -h0 / 2 + 56, 20, '#4f625c', 'left', 800);
      if (pass) at(w / 2 - 62, -h0 / 2 + 46, pop(lin(t, 16.600, 17)), () => { box(-44, -19, 88, 38, 19, '#58cc02'); txt('Pass', 0, 1, 22, '#fff'); });
      const bw = w - 48, bxx = -w / 2 + 24, by = -h0 / 2 + 92; box(bxx, by, bw, 14, 7, '#e6ecee'); if (pts) box(bxx, by, Math.max(14, bw * pts / 100), 14, 7, pass ? '#58cc02' : '#ffb020'); c.fillStyle = '#14241f'; c.fillRect(bxx + bw * .85 - 1.500, by - 6, 3, 26); txt('85', bxx + bw * .85, by + 31, 15, '#14241f'); txt('0', bxx, by + 31, 13, '#4f625c', 'left', 700); txt('100', bxx + bw, by + 31, 13, '#4f625c', 'right', 700);
      for (let i = 0; i < 50; i++) { const x = bxx + 10 + (i % 10) * (bw - 20) / 9, y = by + 62 + (i / 10 | 0) * 21.500; if (i < right) tick(x, y, 8.800); else if (i >= n.need && i - n.need < wrong) cross(x, y, 8.800); else disc(x, y, 7, '#dfe6e8'); }
      const f = lin(t, 12.300, 13.800); if (f > 0 && f < 1) { c.globalAlpha = 1 - f * f; txt('+2', bxx + 36, by + 56 - 26 * f, 27, '#46a302'); c.globalAlpha = 1; }
    });
  }
  const chip = (x, y, s, col) => { c.font = '900 15px Nunito'; const w = c.measureText(s).width + 24; box(x, y, w, 28, 14, '#fff'); box(x + 2, y + 2, w - 4, 24, 12, col); txt(s, x + w / 2, y + 14.500, 15, '#fff'); };
  const wrap = (s, w) => { const L = []; let l = ''; for (const a of s.split(' ')) { const m = l ? l + ' ' + a : a; if (c.measureText(m).width > w && l) { L.push(l); l = a; } else l = m; } L.push(l); return L; };
  /* three real questions of the first kind: a sign, a rule, safety. Each one slides in, gets its answer and leaves */
  function cards(t) {
    o.qs.forEach((q, i) => { const a = T.q[i], b = T.q[i + 1]; if (t < a || t > b + .2) return; const inn = 1 - pop(lin(t, a, a + .5)), out = Math.pow(lin(t, b - .3, b + .1), 2), w = Math.min(346, vw - 24), pick = t > a + 1.900, im = P['c' + i]; c.font = '800 19px Nunito'; const L = wrap(q.text, w - 44), ph = im ? 92 : 0, h = 52 + ph + L.length * 25 + 3 * 50 + 14, y = Math.max(146 + sat, vh * .46 - h / 2);
      c.save(); c.translate(cx + inn * vw - out * vw, 0); box(-w / 2, y + 5, w, h, 24, 'rgba(0,0,0,.18)'); box(-w / 2, y, w, h, 24, '#fff'); chip(-w / 2 + 16, y + 14, q.tag + ' question', COL[0]);
      if (im) { const r = im.naturalWidth / im.naturalHeight || 1, s = 90, sw = s * Math.min(1, r); c.drawImage(im, -sw / 2, y + 36, sw, s / Math.max(1, r)); }
      L.forEach((s, j) => txt(s, im ? 0 : -w / 2 + 22, y + 64 + ph + j * 25, 19, '#14241f', im ? 'center' : 'left', 800));
      q.o.forEach((s, j) => { const yy = y + 52 + ph + L.length * 25 + 8 + j * 50, ok = pick && j + 1 == q.a; c.globalAlpha = pick && !ok ? .45 : 1; box(-w / 2 + 14, yy, w - 28, 42, 13, ok ? '#58cc02' : '#eef3f2'); box(-w / 2 + 22, yy + 8, 26, 26, 8, ok ? '#46a302' : '#fff'); txt(j + 1, -w / 2 + 35, yy + 21.500, 14, ok ? '#fff' : '#4f625c'); txt(s, -w / 2 + 58, yy + 21.500, 16.500, ok ? '#fff' : '#14241f', 'left', 800); if (ok) tick(w / 2 - 34, yy + 21, 12, '#46a302'); c.globalAlpha = 1; });
      if (pick) burst(t, a + 1.900, 0, y + h - 80, 400 + i * 50, 22, 130); c.restore(); });
  }
  /* 35 + 10 + 5 = 50, with the names */
  function together(t) {
    if (t < T.sum || t > 61.500) return; at(cx, vh * .28, pop(lin(t, T.sum, T.sum + .5)) * (1 - S(t, 60.900, 61.400)), () => { box(-174, -88, 348, 181, 26, 'rgba(0,0,0,.15)'); box(-174, -93, 348, 181, 26, '#fff');
      KIND.forEach((q, i) => at(-114 + i * 114, -40, pop(lin(t, T.sum + .3 + i * .35, T.sum + .8 + i * .35)), () => { txt(q[0], 0, -10, 52, COL[i]); (i ? [q[1]] : [q[1], q[2]]).forEach((s, m) => txt(s, 0, 28 + m * 17, 15.500, '#14241f', 'center', 800)); }));
      for (const x of [-57, 57]) txt('+', x, -48, 28, '#8a9a95'); at(0, 58, pop(lin(t, T.sum + 1.500, T.sum + 2)), () => { box(-92, -21, 184, 42, 21, '#14241f'); txt(`${n.all} questions`, 0, 1, 23, '#fff'); }); });
  }
  /* the office where the real test is */
  let OW = 0;
  function office(x) { const y = gy - 30; if (x > vw + 400 || x < -400) return; box(x - 170, y - 214, 340, 216, 8, '#fff3df'); box(x - 182, y - 226, 364, 22, 7, '#0b7a45'); box(x - 112, y - 192, 224, 58, 9, '#0b7a45'); txt('Motor Vehicles', x, y - 173, 23, '#fff'); txt('Office', x, y - 150, 19, '#fff', 'center', 800); for (let i = 0; i < 6; i++) if (i != 2 && i != 3) box(x - 152 + i * 53, y - 116, 38, 44, 5, exam ? '#a9d7ea' : '#ffe08a'); box(x - 40, y - 100, 80, 102, 6, '#7a5a86'); box(x - 35, y - 95, 34, 97, 3, exam ? '#cdeaf2' : '#ffe9ae'); box(x + 1, y - 95, 34, 97, 3, exam ? '#cdeaf2' : '#ffe9ae'); }
  /* film titles */
  function title(t, a, b, lines, tag) { const k = S(t, a, a + .7) * (1 - S(t, b - .5, b)); if (k <= 0) return; c.save(); c.globalAlpha = k; const y = vh * .215 + 16 * (1 - S(t, a, a + .8)); c.lineJoin = 'round'; c.strokeStyle = '#1273ab'; c.lineWidth = 11; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 47px Nunito'; lines.forEach((s, i) => { c.strokeText(s, cx, y + i * 50); txt(s, cx, y + i * 50, 47, '#fff'); }); if (tag) { box(cx - 58, y + 84, 116, 34, 17, '#1273ab'); txt(tag, cx, y + 102, 19, '#fff', 'center', 800); } c.restore(); }
  /* one short line in the picture */
  function head(t, a, b, s, y, px = 29) { const k = pop(lin(t, a, a + .4)) * (1 - S(t, b - .3, b)); at(cx, y, k, () => { c.font = `900 ${px}px Nunito`; const w = c.measureText(s).width + 36; box(-w / 2, -px * .86, w, px * 1.720, px * .86, '#10352b'); txt(s, 0, 1, px, '#fff'); }); }
  function bigWords(t, a, s) { at(cx, vh * .235, pop(lin(t, a, a + .6)), () => { c.lineJoin = 'round'; c.font = '900 50px Nunito'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = exam ? '#1273ab' : 'rgba(40,20,70,.55)'; c.lineWidth = 12; c.strokeText(s, 0, 0); txt(s, 0, 0, 50, '#fff'); }); }
  /* the app film starts at a signpost with the three roads of the app */
  function intro(t) {
    const X = street(t, 0), x = X(B.wx); if (x < vw + 300) { post(x, gy - 356); [['Rules', `${n.les} lessons · signs and rules`, '#46a302'], ['Hazard', `${n.nh} lessons · real videos`, '#1489cf'], ['Situation', `${n.ns} lessons · pictures`, '#e07f00']].forEach(([a, b, col], i) => at(x, gy - 314 + i * 76, pop(lin(t, T.way[i], T.way[i] + .45)), () => { const d = i == 1 ? -1 : 1; c.beginPath(); c.moveTo(-122 * d, -32); c.lineTo(104 * d, -32); c.lineTo(136 * d, 0); c.lineTo(104 * d, 32); c.lineTo(-122 * d, 32); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = col; c.fill(); txt(a, 0, -8, 25, '#fff'); txt(b, 0, 16, 14.500, '#fff', 'center', 800); }, .02 * d2(i))); }
    rider(t, bx - (vw * .5 + 160) * (1 - S(t, T0, T0 + 2))); front(t, 0);
    title(t, .3, 2.4, ['How the', 'app works']); head(t, 2.500, 5.300, '3 roads to learn', gy - 398);
  }
  const d2 = i => i == 1 ? 1.500 : -1;

  /* ---------- the real test ---------- */
  /* the picture question: the same kind of card as the others, with its question and the answers A, B and C */
  function situation(t) {
    const a = T.sit, b = T.sum - .3; if (t < a || t > b + .2) return; const inn = 1 - pop(lin(t, a, a + .5)), out = Math.pow(lin(t, b - .3, b + .1), 2), w = Math.min(350, vw - 24), pw = w - 28, ph = pw * .72, h = 50 + ph + 40 + 90, y = Math.max(146 + sat, vh * .46 - h / 2), pick = t > T.ring;
    c.save(); c.translate(cx + inn * vw - out * vw, 0); box(-w / 2, y + 5, w, h, 24, 'rgba(0,0,0,.18)'); box(-w / 2, y, w, h, 24, '#fff'); chip(-w / 2 + 14, y + 12, 'Situation', COL[2]);
    const px = -pw / 2, py = y + 48; c.save(); rr(px, py, pw, ph, 14); c.clip(); if (P.q) { cover(P.q, px, py, pw, ph); const k = pw / 547; c.translate(px, py - 5 * k); c.scale(k, k);   /* now 1 unit = 1 pixel of the picture */
      /* the official picture has C on the left and B on the right: the two riders change places, so that it reads A, B, C */
      const O = [[139, 286, 107, 104], [406, 287, 112, 104]]; O.forEach((q, i) => { const s = O[1 - i], el = d => { c.beginPath(); c.ellipse(q[0], q[1], q[2] - d, q[3] - d, 0, 0, 7); }; el(-1); c.fillStyle = '#fff'; c.fill(); c.save(); el(7); c.clip(); c.drawImage(P.q, s[0] - s[2], s[1] - s[3], s[2] * 2, s[3] * 2, q[0] - q[2], q[1] - q[3], q[2] * 2, q[3] * 2); c.fillStyle = '#fff'; c.fillRect(i ? 488 : 210, 222, 40, i ? 68 : 58); c.restore(); el(3); c.strokeStyle = '#1ba0dc'; c.lineWidth = 3; c.lineCap = 'butt'; c.setLineDash([7, 6]); c.stroke(); c.setLineDash([]); });
      c.save(); c.translate(270, 72); c.rotate(-.05); box(-51, -16, 102, 32, 3, 'rgb(255,242,135)'); c.restore(); } c.restore();
    const k = lin(t, T.ring, T.ring + .45); if (k > 0) { c.beginPath(); c.arc(px + pw * .742, py + ph * .716, pw * .185, -1.6, -1.6 + 6.29 * io(k)); c.strokeStyle = '#58cc02'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); }
    [['A', 391, 59], ['B', 257, 257], ['C', 512, 248]].forEach(([s, x, y]) => { const k = pw / 547; disc(px + x * k, py + (y - 5) * k, 30 * k, '#2b2a86'); txt(s, px + x * k, py + (y - 4) * k, 27 * k, '#fff', 'center', 800); });
    txt('Which rider wears the helmet correctly?', 0, py + ph + 22, Math.min(16.500, pw / 19.800), '#14241f', 'center', 900);
    ['A', 'B', 'C'].forEach((s, i) => { const bw = (pw - 20) / 3, x = px + i * (bw + 10), yy = py + ph + 42, ok = pick && i == 2; c.globalAlpha = pick && !ok ? .45 : 1; box(x, yy, bw, 46, 14, ok ? '#58cc02' : '#eef3f2'); txt(s, x + bw / 2 - (ok ? 14 : 0), yy + 24, 22, ok ? '#fff' : '#14241f'); if (ok) tick(x + bw / 2 + 16, yy + 23, 12, '#46a302'); c.globalAlpha = 1; });
    txt(pick ? 'Motorcycle helmet, strap closed' : 'Look at the picture', 0, py + ph + 106, 16, pick ? '#2f7d00' : '#4f625c', 'center', 800);
    if (pick) burst(t, T.ring, pw * .33, y + h - 66, 610, 24, 130); c.restore();
  }
  function part1(t) {
    const X = street(t, 0), boards = ['questions', 'minutes'];
    T.sign.forEach((s, i) => { const x = X(D(s) + cx - bx), y = gy - 316; if (x < -300 || x > vw + 300) return; post(x - 70, y + 60); post(x + 70, y + 60); const k = 1 + .06 * Math.sin(Math.PI * lin(t, s - .8, s + .8)); at(x, y, k, () => { box(-107, -76, 214, 152, 14, '#0b7a45'); rr(-100, -69, 200, 138, 10); c.strokeStyle = '#fff'; c.lineWidth = 3.500; c.stroke(); txt(i ? n.min : n.all, 0, -10, 98, '#fff'); txt(boards[i], 0, 48, 24, '#fff', 'center', 800); if (!i) { box(-86, 86, 172, 36, 12, '#fff'); txt('3 options each', 0, 105, 19, '#0b7a45'); } }); });
    /* a big board opens each kind of question, in its own colour */
    T.kind.forEach((s, i) => { const x = X(D(s) + cx - bx), y = gy - 262; if (x < -320 || x > vw + 320) return; post(x - 100, y + 50); post(x + 100, y + 50); at(x, y, 1 + .05 * Math.sin(Math.PI * lin(t, s - .8, s + .8)), () => { box(-145, -64, 290, 128, 16, COL[i]); rr(-138, -57, 276, 114, 12); c.strokeStyle = '#fff'; c.lineWidth = 3.500; c.stroke(); txt(KIND[i][0], -82, 3, 74, '#fff'); txt(KIND[i][1], -28, -13, i ? 30 : 24, '#fff', 'left'); txt(KIND[i][2], -28, i ? 18 : 17, i ? 20 : 24, '#fff', 'left', i ? 800 : 900); }); });
    /* real signs spring up along the road */
    for (let i = 0; i < 8; i++) { const im = P['s' + i % pics.length]; if (!im) continue; const w = D(T.kind[0]) + cx - bx + 215 + i * 86, x = X(w); if (x < -120 || x > vw + 200) continue; const k = pop(clamp((vw * .5 + 185 - x) / 90)), hh = 150 + 42 * (i % 2); if (k <= 0) continue; at(x, gy - 20, k, () => { c.fillStyle = '#8d98a3'; c.fillRect(-3, -hh, 6, hh); const s = 76, a = im.naturalWidth / im.naturalHeight || 1, sw = a >= 1 ? s : s * a, sh = a >= 1 ? s / a : s; c.drawImage(im, -sw / 2, -hh - sh / 2, sw, sh); }, .05 * Math.sin(t * 3 + i)); }
    office(X(OW));
    if (t < T.office + .6) rider(t, bx - (vw * .5 + 160) * (1 - S(t, .6, 3.4))); else { const k = t - T.office - .6; bao('hi', cx, gy + 40 - Math.abs(Math.sin(k * 4.200)) * 24 * Math.max(.2, 1 - k / 4), 176, .05 * Math.sin(k * 6)); burst(t, T.office + .7, cx, gy - 120, 300, 44, 190); }
    front(t, 0);
  }
  /* the picture on the frame: the real video, or its first picture while it loads */
  const shot = (x, y, w, h) => { const im = vid.readyState >= 2 && vid.videoWidth ? vid : P.poster; c.fillStyle = '#10231e'; c.fillRect(x, y, w, h); if (im) try { cover(im, x, y, w, h); } catch (e) {} };
  const zoomK = t => S(t, T.zoom + .1, T.zoom + 1.7) * (1 - S(t, T.out + .1, T.out + 1.500));   /* 0 = on the street, 1 = through his shield */
  function video(t, eye) {
    /* through the face shield: a round glass grows until we look through it, then it becomes a frame with the whole video */
    const z = zoomK(t), f = S(t, T.zoom + 1.9, T.zoom + 2.7) * (1 - S(t, T.out - .3, T.out + .4)), r = calm ? z * vh : 11 * Math.pow(vh * .75 / 11, z), X0 = mix(eye.x, cx, z), Y0 = mix(eye.y, F.y + F.h / 2, z), gone = 1 - S(t, T.out - .5, T.out - .1);
    c.save(); if (f < 1) { c.beginPath(); c.arc(X0, Y0, r, 0, 7); c.clip(); }
    c.fillStyle = '#0c1f1a'; c.fillRect(0, 0, vw, vh); c.globalAlpha = .28; shot(-20, -20, vw + 40, vh + 40); c.globalAlpha = 1; c.fillStyle = `rgba(8,26,21,${.35 + .4 * f})`; c.fillRect(0, 0, vw, vh);
    const h0 = vh, w0 = h0 * 4 / 3, w = mix(w0, F.w, f), h = mix(h0, F.h, f), x = cx - w / 2, y = mix(F.y + F.h / 2 - h0 / 2, F.y, f), rad = 22 * f;
    c.save(); rr(x, y, w, h, rad); c.clip(); shot(x, y, w, h); c.restore(); if (f > .5) { rr(x, y, w, h, rad); c.strokeStyle = `rgba(255,255,255,${(f - .5) * 1.8})`; c.lineWidth = 4; c.stroke(); c.globalAlpha = (f - .5) * 2; chip(x + 10, y + 10, 'Hazard', COL[1]); c.globalAlpha = 1; }
    c.restore(); if (f < 1 && r < vh) { c.beginPath(); c.arc(X0, Y0, r + 2, 0, 7); c.strokeStyle = '#cfd8dd'; c.lineWidth = 3 + 9 * z; c.stroke(); }
    /* the danger, and three answers */
    const k = lin(t, T.stop, T.stop + .4) * gone; if (k > 0) { const px = F.x + F.w * .425, py = F.y + F.h * .54, p = 1 + .07 * Math.sin((t - T.stop) * 8); c.beginPath(); c.ellipse(px, py, F.w * .135 * p, F.w * .095 * p, 0, 0, 7); c.strokeStyle = '#ffd43b'; c.lineWidth = 5.500; c.globalAlpha = k; c.stroke(); c.globalAlpha = 1; at(px + F.w * .13, py - F.w * .1, pop(k), () => { disc(0, 0, 15, '#ffd43b'); txt('!', 0, 1, 22, '#14241f'); }); }
    const wo = S(t, T.vid + 1.600, T.vid + 2) * gone; if (wo > 0) { c.globalAlpha = wo; txt(t < T.stop ? 'What can go wrong here?' : 'What is the safe thing to do?', cx, F.y + F.h + 34, 23, '#fff'); c.globalAlpha = 1; }
    ['Keep the same speed', 'Slow down and let it go first', 'Use the horn'].forEach((s, i) => { const q = lin(t, T.stop + .3 + i * .14, T.stop + .8 + i * .14) * gone; if (q <= 0) return; const hh = 44, yy = F.y + F.h + 62 + i * 50, ok = i == 1 && t > T.pick, dim = i != 1 && t > T.pick, kk = ok ? 1 + .05 * Math.sin(Math.PI * lin(t, T.pick, T.pick + .4)) : 1; at(cx + (1 - pop(q)) * vw, yy + hh / 2, kk, () => { c.globalAlpha = dim ? .5 : 1; box(-F.w / 2, -hh / 2, F.w, hh, 14, ok ? '#58cc02' : '#fff'); box(-F.w / 2 + 10, -14, 28, 28, 8, ok ? '#46a302' : '#e8f1ee'); txt(i + 1, -F.w / 2 + 24, 1, 15, ok ? '#fff' : '#4f625c'); txt(s, -F.w / 2 + 50, 1, 16.500, ok ? '#fff' : '#14241f', 'left', 800); if (ok) tick(F.w / 2 - 26, 0, 13, '#46a302'); c.globalAlpha = 1; }); });
    if (t > T.pick && gone == 1) burst(t, T.pick, cx, F.y + F.h + 90, 40);
  }
  /* ---------- the phone with the real app: screens change when the finger taps ---------- */
  function phone(t) {
    const up = pop(lin(t, T.phone, T.phone + .7)) * (1 - S(t, T.away, T.away + .7)); if (up <= 0) return;
    c.fillStyle = `rgba(8,36,52,${.4 * Math.min(1, up)})`; c.fillRect(-900, -900, vw + 1800, vh + 1800);
    let i = SC.length - 1; while (i > 0 && SC[i][0] > t) i--; const s = SC[i], p = SC[Math.max(0, i - 1)], e = S(t, s[0], s[0] + .4), z0 = s[6], q0 = p[6], ze = S(t, s[0], s[0] + .8), fx = mix(q0[0], z0[0], ze), fy = mix(q0[1], z0[1], ze), z = calm ? 1 : 1 + (mix(q0[2], z0[2], ze) - 1) * .5;
    const top = 54 + sat, room = vh - 84 - top, k = Math.min(room / 784, (vw - 34) / 412), py = top + room / 2 + (1 - up) * vh;
    c.save(); c.translate(cx, py); c.scale(k, k); c.translate(fx - 195, fy - 380); c.scale(z, z); c.translate(-fx, -fy);   /* now 1 unit = 1 pixel of the app, 390 x 760 */
    rr(-11, -4, 412, 784, 54); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill(); rr(-11, -12, 412, 784, 54); c.fillStyle = '#10201c'; c.fill(); c.save(); rr(0, 0, 390, 760, 42); c.clip(); c.fillStyle = '#fff'; c.fillRect(0, 0, 390, 760);
    const put = (n, x = 0, y = 0, a = 1) => { const im = P[n]; if (im) { c.globalAlpha = a; c.drawImage(im, x, y, 390, 760); c.globalAlpha = 1; } }, w = s[2];
    if (i == 0 || w == 'cut' || e >= 1) put(s[1]); else if (w == 'fade') { put(p[1]); put(s[1], 0, 0, e); } else if (w == 'up') { put(p[1]); put(s[1], 0, 760 * (1 - e)); } else { const d = w == 'right' ? 1 : -1; put(p[1], -d * 390 * e * .35); put(s[1], d * 390 * (1 - e)); }
    /* the finger */ const tp = s[5]; if (tp && t > tp - .9 || !tp && p[5] && t < p[5] + .5) { const S0 = tp && t > tp - .9 ? s : p, on = S0[5], a = S(t, on - .9, on - .6) * (1 - S(t, on + .2, on + .5)), m = S(t, on - .9, on - .15), x = S0[3] + 70 * (1 - m), y = S0[4] + 90 * (1 - m), pr = 1 - .22 * Math.sin(Math.PI * lin(t, on - .1, on + .2)); c.globalAlpha = a; disc(x, y + 3, 25 * pr, 'rgba(0,0,0,.22)'); disc(x, y, 25 * pr, 'rgba(255,255,255,.95)'); disc(x, y, 18 * pr, '#1cb0f6'); c.globalAlpha = 1; }
    for (const q of [p, s]) { const r = lin(t, q[5], q[5] + .5); if (q[5] && r > 0 && r < 1) { c.beginPath(); c.arc(q[3], q[4], 20 + 48 * r, 0, 7); c.strokeStyle = `rgba(28,176,246,${1 - r})`; c.lineWidth = 7 * (1 - r) + 1; c.stroke(); } }
    c.restore();
    /* the note: next to what it is about, with a small arrow */
    const nt = s[7], nk = nt ? pop(lin(t, s[0] + .35, s[0] + .7)) * (1 - (s[5] ? S(t, s[5] - .05, s[5] + .15) : 0)) : 0; if (nk > 0) { c.font = '900 23px Nunito'; const w = Math.min(372, c.measureText(nt[0]).width + 40), xx = clamp(nt[2], w / 2 + 6, 384 - w / 2), dn = nt[3] ? 1 : -1, bob = calm ? 0 : 3 * Math.sin(t * 6); c.save(); c.translate(nt[2], nt[1] + dn * 24 + dn * bob); c.scale(nk, nk); c.translate(-nt[2], -nt[1] - dn * 24); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 16 * k * U * dpr; box(xx - w / 2, nt[1] - 25, w, 50, 25, '#10352b'); c.shadowColor = 'transparent'; c.beginPath(); c.moveTo(nt[2] - 13, nt[1] + dn * 23); c.lineTo(nt[2] + 13, nt[1] + dn * 23); c.lineTo(nt[2], nt[1] + dn * 41); c.closePath(); c.fillStyle = '#10352b'; c.fill(); txt(nt[0], xx, nt[1] + 1, 23, '#fff'); c.restore(); }
    c.restore();
  }

  /* ---------- the end of the app film ---------- */
  function part3(t) {
    const X = street(t, S(t, 46, 51) * .9);
    office(X(OW));
    if (t < T.home - .5) rider(t); else { const k = t - T.home + .5; bao('cup', cx, gy + 40 - Math.abs(Math.sin(k * 4.200)) * 26 * Math.max(.25, 1 - k / 4), 176); }
    front(t, .9 * S(t, 46, 51));
    /* fireworks */ [[.9, .24, .17], [1.500, .78, .13], [2, .5, .1], [2.800, .16, .13], [3.200, .84, .2], [4, .42, .16]].forEach(([a, x, y], q) => { const k = (t - T.home - a) / 1.500; if (k <= 0 || k >= 1) return; const e = 1 - Math.pow(1 - k, 3), col = ['#ffd43b', '#ff7eb6', '#7be0ff'][q % 3]; for (let i = 0; i < 30; i++) { const an = i / 30 * 6.283, rr2 = (i % 2 ? 92 : 58) * e; c.globalAlpha = 1 - k; disc(vw * x + Math.cos(an) * rr2, vh * y + Math.sin(an) * rr2 + 26 * k * k, 3.300 * (1 - k * .5), col); } c.globalAlpha = 1; });
bigWords(t, T.home + .5, 'You are ready');
  }
  /* ---------- one frame ---------- */
  function draw(t) {
    c.setTransform(U * dpr, 0, 0, U * dpr, 0, 0);
    if (exam) {
      const ex = bx - 21.500, ey = gy + 34 - 94, k = zoomK(t);
      if (k < .995) { c.save(); if (k > 0 && !calm) { const z = Math.pow(11, k); c.translate(mix(ex, cx, k), mix(ey, F.y + F.h / 2, k)); c.scale(z, z); c.translate(-ex, -ey); } part1(t); c.restore(); }
      if (k > 0) video(t, { x: ex, y: ey });
      title(t, 1.2, 5, ['The written', 'test']); points(t); cards(t); situation(t); head(t, 61.700, T.office + .8, 'You take the test here', gy - 300, 25); bigWords(t, T.office + .9, 'Good luck!'); dots(t); together(t);
    } else { if (t < T.phone + 1) intro(t); else part3(t); phone(t); }
    const fd = 1 - S(t, T0, T0 + .7); if (fd > 0) { c.fillStyle = `rgba(8,26,21,${fd})`; c.fillRect(0, 0, vw, vh); }
  }

  /* ---------- music and sounds, made here: no sound files ---------- */
  const A = o.audio; let out = null, eng = null, engG = null, noise = null, bg = null, dest = null, nb = 0, on = sound;
  if (A) try { out = A.createGain(); out.gain.value = on ? .5 : 0; const cp = A.createDynamicsCompressor(); out.connect(cp); cp.connect(A.destination); bg = A.createGain(); bg.gain.value = exam ? .3 : .45; bg.connect(out);   /* the background music: low, under the taps and the answers */ noise = A.createBuffer(1, A.sampleRate, A.sampleRate); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; eng = A.createOscillator(); eng.type = 'sawtooth'; eng.frequency.value = 50; const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 210; engG = A.createGain(); engG.gain.value = 0; eng.connect(lp); lp.connect(engG); engG.connect(bg); eng.start(); } catch (e) { out = null; }
  const note = (f, w, len, g, type = 'triangle') => { const x = A.createOscillator(), v = A.createGain(); x.type = type; x.frequency.value = f; v.gain.setValueAtTime(0, w); v.gain.linearRampToValueAtTime(g, w + .012); v.gain.exponentialRampToValueAtTime(.0008, w + len); x.connect(v); v.connect(dest || out); x.start(w); x.stop(w + len + .02); };
  const hiss = (w, len, g, f0, f1, q = 1) => { const x = A.createBufferSource(), v = A.createGain(), b = A.createBiquadFilter(); x.buffer = noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, w); b.frequency.exponentialRampToValueAtTime(f1, w + len); v.gain.setValueAtTime(.0008, w); v.gain.linearRampToValueAtTime(g, w + len * .3); v.gain.exponentialRampToValueAtTime(.0008, w + len); x.connect(b); b.connect(v); v.connect(dest || out); x.start(w, Math.random() * .3); x.stop(w + len); };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function sfx(k) { const w = A.currentTime + .01; if (k[1] == ':') { const b = clips[k.slice(2)]; if (b) { const x = A.createBufferSource(); x.buffer = b; x.connect(out); x.start(w); } return; } if (k == 'ok') { note(784, w, .25, .22); note(1175, w + .09, .45, .22); } else if (k == 'bad') { note(196, w, .3, .22, 'square'); note(147, w + .14, .4, .2, 'square'); } else if (k == 'pop') note(1046, w, .12, .2, 'sine'); else if (k == 'alert') { note(880, w, .16, .2); note(880, w + .2, .22, .2); } else if (k == 'whoosh') hiss(w, 1, .4, 300, 2600); else if (k == 'boom') { note(82, w, .5, .4, 'sine'); hiss(w + .04, .7, .22, 3500, 700, .5); } else if (k == 'win') [523, 659, 784, 1046, 1318].forEach((f, i) => note(f, w + i * .11, .7, .2)); }
  const BEAT = .3, CH = [[60, 64, 67, 71], [55, 59, 62, 67], [57, 60, 64, 67], [53, 57, 60, 65]];
  /* eighth notes: soft under the video, full on the road */
  /* the app film: only a few soft notes, slower and in another key, so that the clicks of the app can be heard */
  function calmMusic(t) { while (nb * .4 < t + .16) { const at0 = nb * .4, i = nb++; if (at0 < t - .05 || at0 > T.end - 2) continue; const w = A.currentTime + Math.max(0, at0 - t) / RATE + .01, ch = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 59, 62], [45, 52, 57, 61]][(i >> 3) % 4], q = i % 8; if (q == 0) ch.forEach(m => note(hz(m + 12), w, 3.200, .03, 'sine')); if (q == 0 || q == 3 || q == 5) note(hz(ch[[2, 0, 0, 3, 0, 1][q]] + 24), w, 1.100, .035, 'sine'); } }
  const clips = {}; if (out) for (const k of ['ok', 'ok2', 'ok3', 'ok4', 'ok5', 'bad', 'cheer', 'pop', 'win', 'done', 'streak']) fetch(`snd/${k}.mp3`).then(r => r.arrayBuffer()).then(b => { const p = A.decodeAudioData(b, x => { clips[k] = x; }, () => {}); p && p.catch && p.catch(() => {}); }).catch(() => {});
  function music(t) { if (!exam) return calmMusic(t); while (nb * BEAT < t + .16) { const at0 = nb * BEAT, i = nb++; if (at0 < t - .05 || at0 > T.end - 1) continue; const w = A.currentTime + Math.max(0, at0 - t) / RATE + .01, ch = CH[(i >> 3) % 4], q = i % 8, quiet = at0 > T.zoom && at0 < T.out + 1, full = at0 > 5.2 && !quiet && at0 < 66; if (q == 0) { note(hz(ch[0] - 12), w, 2.2, .2, 'sine'); if (quiet || !full) ch.forEach(m => note(hz(m), w, 2.500, .05, 'sine')); } if (!quiet || q % 4 == 0) note(hz(ch[[0, 2, 1, 3, 2, 1, 3, 2][q]] + 12), w, .42, quiet ? .05 : .095); if (full) { if (q % 4 == 0) note(58, w, .16, .5, 'sine'); if (q % 4 == 2) hiss(w, .1, .16, 1900, 1500, .7); if (q % 2) hiss(w, .04, .07, 7500, 7000, 1); if (q == 3 || q == 6) note(hz(ch[0] - 12), w, .3, .13, 'sine'); } } }

  /* ---------- play ---------- */
  let t = T0, run = false, last = 0, raf = 0, capI = -2, ended = false;
  function caption() { let i = CAP.findIndex(x => t >= x[0] && t < x[1]); if (i === capI) return; capI = i; cap.classList.toggle('on', i >= 0); if (i >= 0) cap.innerHTML = CAP[i][2]; }
  function film() { /* the real video follows the film */
    if (!exam) return; const want = 2.900 + (t - T.vid) * 1.12, live = t >= T.vid - 1 && t < T.stop;
    if (live && run) { if (vid.paused) { try { vid.currentTime = Math.max(0, want); vid.playbackRate = 1.12 * RATE; } catch (e) {} const r = vid.play(); r && r.catch(() => {}); } } else { if (!vid.paused) vid.pause(); if (t >= T.stop && t < T.out + 2 && Math.abs(vid.currentTime - 7.400) > .5 && vid.readyState > 0 && !vid.seeking) try { vid.currentTime = 7.400; } catch (e) {} }
  }
  const ui = () => { bPlay.innerHTML = run ? I.pause : I.play; bPlay.setAttribute('aria-label', run ? 'Pause' : 'Play'); bSnd.innerHTML = on ? I.on : I.off; bSnd.setAttribute('aria-pressed', on); bSp.setAttribute('aria-pressed', fast); host.classList.toggle('paused', !run && !ended); host.classList.toggle('ended', ended); };
  function show() { draw(t); caption(); rng.value = t; rng.style.setProperty('--p', (t - T0) / (T.end - T0) * 100 + '%'); }
  function loop(now) { if (dead) return; raf = requestAnimationFrame(loop); if (!run) return; const dt = Math.min(.08, (now - last) / 1000); last = now; const p = t; t = Math.min(T.end, t + dt * RATE);
    film(); show();
    if (out && A.state == 'running') { if (on) { dest = bg; music(t); dest = null; for (const [a, k] of SFX) if (a > p && a <= t) sfx(k); } const v = exam || t < T.phone || t > T.away ? speed(t) : 0; engG.gain.setTargetAtTime(v > 15 && !(exam && t > T.vid && t < T.out) ? .05 : exam && t > T.vid && t < T.stop ? .025 : 0, A.currentTime, .15); eng.frequency.setTargetAtTime(42 + v * .17, A.currentTime, .1); }
    if (t >= T.end) { ended = true; stop(); onEnd && onEnd(); } }
  function start() { if (dead) return; if (t >= T.end) { t = T0; } ended = false; run = true; last = performance.now(); nb = Math.ceil(t / (exam ? BEAT : .4)); if (A) try { const r = A.resume(); r && r.catch && r.catch(() => {}); } catch (e) {} ui(); }
  function stop() { run = false; film(); if (engG) engG.gain.setTargetAtTime(0, A.currentTime, .05); ui(); }
  function seek(x) { t = clamp(+x, T0, T.end); ended = false; nb = Math.ceil(t / (exam ? BEAT : .4)); if (!vid.paused) vid.pause(); film(); show(); ui(); }
  let held = false; rng.addEventListener('pointerdown', () => { held = run; stop(); }); rng.addEventListener('input', () => seek(rng.value)); rng.addEventListener('change', () => { if (held) start(); held = false; }); vid.addEventListener('seeked', () => { if (!run && !dead) draw(t); });
  host.addEventListener('click', e => { const b = e.target.closest('[data-f]'), f = b ? b.dataset.f : e.target === cv ? 'play' : ''; e.stopPropagation(); if (f == 'close' || f == 'start' || f == 'next') onClose(f); else if (f == 'again') { seek(T0); start(); } else if (f == 'play') run ? stop() : start(); else if (f == 'speed') { fast = !fast; RATE = 1.15 * (fast ? 1.5 : 1); try { vid.playbackRate = 1.12 * RATE; } catch (e) {} o.onFast && o.onFast(fast); ui(); } else if (f == 'snd') { on = !on; if (out) out.gain.setTargetAtTime(on ? .5 : 0, A.currentTime, .03); nb = Math.ceil(t / (exam ? BEAT : .4)); onSound && onSound(on); ui(); } });
  const key = e => { if (e.key == ' ' && e.target.tagName != 'BUTTON') { e.preventDefault(); run ? stop() : start(); } else if ((e.key == 'ArrowRight' || e.key == 'ArrowLeft') && e.target !== rng) { e.preventDefault(); seek(t + (e.key == 'ArrowRight' ? 5 : -5)); } };
  const hid = () => { if (document.visibilityState == 'hidden' && run) stop(); }, rs = () => { size(); draw(t); };
  document.addEventListener('keydown', key); document.addEventListener('visibilitychange', hid); addEventListener('resize', rs);
  size(); ui(); raf = requestAnimationFrame(loop);
  const ready = Promise.race([Promise.all([...wait, document.fonts ? document.fonts.load('900 40px Nunito') : 0]), new Promise(r => setTimeout(r, 4000))]).then(() => { if (dead) return; host.classList.add('ready'); show(); if (!o.hold) start(); });
  return { ready, seek, draw, stop, T, close() { dead = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', hid); removeEventListener('resize', rs); try { vid.pause(); vid.removeAttribute('src'); vid.load(); } catch (e) {} try { A && A.close(); } catch (e) {} host.innerHTML = ''; } };
};
