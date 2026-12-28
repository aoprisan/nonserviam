// Act IV, the unanswered: a winding archive of prayers that nobody opened, and the angel who files them. Paper shuts the way, and paper burns.
const HALLS = { chute: [-5, 5, -464, -450], rowA: [-5, 26, -474, -463], turnA: [18, 26, -488, -473], rowB: [-26, 26, -498, -487], carrel: [-38, -25, -497, -488], turnB: [-26, -18, -512, -497], rowC: [-26, 8, -522, -511], wicket: [-3, 3, -533, -521], registry: [-15, 15, -564, -532] };
Object.assign(ROOMS, HALLS);
const FALLS = [{ id: 0, room: 'turnA', x: 22, z: -473 }, { id: 1, room: 'turnB', x: -22, z: -497.5 }, { id: 2, room: 'wicket', x: 0, z: -521.5 }]; // paper that blocks the way north; the room behind is shut until it burns
const DRIFTS = [[9, -471], [16, -466], [23, -493], [8, -489], [-4, -496], [-16, -488.5], [-22, -506], [-14, -520], [2, -517], [-9, -541], [9, -541], [-9, -556], [9, -556]]; // piles that can be set on fire once; those of the registry come back with each fight
const LAMPS = [[-13, -535], [13, -535], [-13, -561], [13, -561]], CARREL = { x: -36, z: -493 }; // in the registry, a lantern each, once in a fight; the reader's desk
const STUFF = [[-36, -493, .9, .6], [0, -468, .6, .6], [14, -493, 1.6, .5], [-6, -490.5, 1.6, .5], [-18, -517, .5, 1.6], [0, -561.5, 4, 1], [-6, -548, .1, .1, .7], [6, -548, .1, .1, .7]]; // what stands in the way: x, z, half its width and depth, and how round
function shelfTex() { // 3 m of pigeonholes, six by six
  const t = new T3.CanvasTexture(canvas(512, 512, (g, w) => { const n = 6, c = w / n; g.fillStyle = '#3a2415'; g.fillRect(0, 0, w, w); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const X = x * c, Y = y * c; g.fillStyle = '#0a0604'; g.fillRect(X + 6, Y + 6, c - 12, c - 12); let b = Y + c - 8; const full = sr(.25, 1);
    if (sr() < .55) for (let q = X + 8; q < X + c - 14;) { const k = sr(3, 9), h = (c - 18) * full * sr(.8, 1); g.fillStyle = `hsl(${sr(34, 44)},${sr(22, 40)}%,${sr(48, 76)}%)`; g.fillRect(q, b - h, k - 1, h); q += k; }
    else while (b > Y + c - (c - 16) * full) { const k = sr(3, 7), i = sr(0, 10); g.fillStyle = `hsl(${sr(34, 44)},${sr(22, 40)}%,${sr(48, 76)}%)`; g.fillRect(X + 8 + i, b - k, c - 18 - i - sr(0, 8), k - 1); b -= k; }
    if (sr() < .16) { g.fillStyle = '#7a1414'; g.beginPath(); g.arc(X + sr(24, c - 24), Y + c - 22, 6, 0, 7); g.fill(); }
    const s = g.createLinearGradient(0, Y + 6, 0, Y + 34); s.addColorStop(0, 'rgba(0,0,0,.85)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(X + 6, Y + 6, c - 12, 30); g.fillStyle = '#a8843c'; g.fillRect(X + c / 2 - 13, Y + c - 5, 26, 7);
  } })); t.wrapS = t.wrapT = T3.RepeatWrapping; t.anisotropy = 8; t.colorSpace = T3.SRGBColorSpace; return t;
}
const lanternGeo = () => { const g = new Geo(); g.box(.26, .04, .26, 0, .02, 0, '#8a6a30').box(.18, .26, .18, 0, .18, 0, '#ffb050', 1.5).box(.26, .04, .26, 0, .33, 0, '#8a6a30').add(Cy(.03, .13, .1, 4), { p: [0, .4, 0], r: [0, .785, 0] }, '#8a6a30').add(new T3.TorusGeometry(.08, .012, 5, 14), { p: [0, .5, 0] }, '#8a6a30'); for (const x of [-.11, .11]) for (const z of [-.11, .11]) g.box(.025, .3, .025, x, .18, z, '#8a6a30'); return g; };
function buildArchive(W, { mF, mI, mO, glow, candle, light, ob, box }) {
  seed = 91; const put = (g, m, cast) => { const o = g.mesh(m, cast); box.add(o); return o; }, dark = '#5a3c26', wood = '#8a6242', brass = '#c09a50', amber = { col: '#ffc878' }, ivory = () => ['#d8ccae', '#c8b894', '#e6dcc4', '#b8a884'][sr(0, 4) | 0];
  const mS = cutaway(new T3.MeshStandardMaterial({ map: shelfTex(), vertexColors: true, roughness: .85, envMapIntensity: .3 })), rooms = Object.values(HALLS), open = (x, z) => rooms.some(r => x > r[0] && x < r[1] && z > r[2] && z < r[3]);

  let g = new Geo(3.4); g.add(new T3.PlaneGeometry(90, 150), { p: [-5, 0, -500], r: [-Math.PI / 2, 0, 0] }, '#a08868'); /* one floor, also under the shelves: the camera sees through those behind the player */ put(g, mF, false);
  /* shelves along every edge that does not open into the next room */
  g = new Geo(3); const rail = new Geo(1.2), plinth = new Geo(1.4);
  for (const [x0, x1, z0, z1] of rooms) for (const [n, at, a, b, s] of [['z', z0, x0, x1, -1], ['z', z1, x0, x1, 1], ['x', x0, z0, z1, -1], ['x', x1, z0, z1, 1]]) {
    const wall = k => !(n === 'z' ? open(k, at + s * .3) : open(at + s * .3, k)); let from = null;
    for (let k = a; k <= b; k += .5) { const w = k < b && wall(k + .25); if (w && from === null) from = k; if (w || from === null) continue;
      const p = from + (from === a ? -1.5 : .6), q = k - (k >= b ? -1.5 : .6), L = q - p, m = (p + q) / 2, c = at + s * 1.05, B = (geo, h, y, t, o, col) => n === 'z' ? geo.box(L, h, t, m, y, c - s * o, col) : geo.box(t, h, L, c - s * o, y, m, col); from = null; if (L < .3) continue;
      B(g, 9, 4.5, .9, 0, '#ffffff'); B(plinth, .34, .17, 1.06, 0, dark); B(plinth, .3, 9.1, 1.2, 0, dark); for (const y of [3, 6]) B(plinth, .16, y, 1.0, 0, wood); B(rail, .05, 2.4, .05, .56, brass); } }
  put(g, mS); put(plinth, mO); put(rail, mI, false);
  g = new Geo(1.4); for (const [x, z] of [[3, -474.4], [-12, -498.4], [16, -498.4], [-20, -522.4], [-10, -564.3], [11, -564.3]]) { for (const s of [-.28, .28]) g.bar([x + s, 0, z + 1], [x + s, 6, z], .07, .09, wood); for (let y = .4; y < 5.9; y += .42) g.box(.56, .05, .05, x, y, z + 1 - y / 6, wood); }

  /* what stands about: a card index, two barrows, a table, the reader's desk, the great desk, two columns */
  STUFF.forEach(([x, z, hx, hz, r]) => ob(x, z, hx, hz, r)); const paper = new Geo(), pile = (x, y, z, n, w = .3) => { for (let i = 0; i < n; i++) paper.box(w * sr(.8, 1.1), .035, w * 1.35 * sr(.8, 1.1), x + sr(-.03, .03), y + .02 + i * .036, z + sr(-.03, .03), ivory(), 0, [0, sr(-.3, .3), 0]); };
  const im = new Geo(1); g.box(1.2, 1.3, 1.2, 0, .65, -468, dark).box(1.3, .08, 1.3, 0, 1.34, -468, wood); for (let y = 0; y < 4; y++) for (const x of [-.3, .3]) { g.box(.52, .25, .04, x, .2 + y * .3, -467.38, wood); im.box(.12, .05, .04, x, .2 + y * .3, -467.34, brass); } pile(.2, 1.38, -468, 6); pile(-.3, 1.38, -467.8, 3);
  for (const [x, z, w, d] of [[14, -493, 3.2, 1], [-6, -490.5, 3.2, 1], [-18, -517, 1, 3.2]]) { g.box(w, .1, d, x, .55, z, wood); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { g.box(.08, 1, .08, x + sx * (w / 2 - .06), .55, z + sz * (d / 2 - .06), dark); im.add(new T3.TorusGeometry(.17, .03, 5, 14), { p: [x + sx * (w / 2 - .3), .19, z + sz * (d / 2 - .1)], r: [0, w > d ? 0 : 1.57, 0] }, '#6a5a3a'); } for (let i = 0; i < 9; i++) pile(x + sr(-1, 1) * (w / 2 - .3), .6, z + sr(-1, 1) * (d / 2 - .3), 3 + sr(0, 9) | 0); }
  g.box(1.8, .08, 1.2, -36, .95, -493, wood).box(1.7, .9, .1, -36, .48, -493.5, dark); for (const s of [-1, 1]) g.box(.1, .92, 1.1, -36 + s * .82, .46, -493, dark); paper.box(.42, .02, .26, -35.7, 1.0, -492.8, '#f0e6cc', .12, [0, .2, 0]).add(Cy(.045, .045, .02, 10), { p: [-35.7, 1.02, -492.8] }, '#8a1616', .2); pile(-36.5, 1, -492.8, 5); g.box(.6, .1, .6, -36, .5, -491.7, wood); for (const s of [-1, 1]) for (const q of [-1, 1]) g.box(.06, .5, .06, -36 + s * .25, .25, -491.7 + q * .25, dark);
  g.box(8, 1.2, 2, 0, .6, -561.5, dark).box(8.3, .1, 2.3, 0, 1.25, -561.5, wood); im.box(8.1, .06, .06, 0, 1.45, -560.45, brass); for (let i = -4; i <= 4; i++) im.box(.05, .2, .05, i, 1.36, -560.45, brass); for (let i = 0; i < 16; i++) pile(sr(-3.7, 3.7), 1.3, sr(-562.4, -561), 4 + sr(0, 22) | 0); for (let i = -3; i <= 3; i++) g.box(.9, .8, .06, i * 1.12, .6, -560.48, wood);
  const col = (x, z) => { g.add(Cy(.55, .6, 8.6, 16), { cyl: .6, p: [x, 4.3, z] }, dark).box(1.4, .4, 1.4, x, .2, z, dark).box(1.5, .4, 1.5, x, 8.6, z, dark); for (const y of [1, 3.4, 6]) im.add(new T3.TorusGeometry(.58, .04, 6, 24), { p: [x, y, z], r: [Math.PI / 2, 0, 0] }, brass); }; col(-6, -548); col(6, -548);
  g.box(7, 2.2, .3, 0, 2, -448.6, dark); im.box(3.4, .12, .16, 0, 2.7, -448.9, brass).box(3.4, .12, .16, 0, 1.3, -448.9, brass).box(.12, 1.5, .16, -1.7, 2, -448.9, brass).box(.12, 1.5, .16, 1.7, 2, -448.9, brass); put(g, mO); put(im, mI);

  /* loose sheets underfoot */
  for (const [x0, x1, z0, z1] of rooms) for (let i = 0; i < (x1 - x0) * (z1 - z0) / 7; i++) paper.box(.2, .008, .28, sr(x0, x1), .012 + sr(0, .01), sr(z0, z1), ivory(), 0, [sr(-.04, .04), sr(0, 6.28), sr(-.04, .04)]); put(paper, glow, false);

  /* lamps on chains */
  g = new Geo(); const lamp = (x, z, y = 3.6) => { g.add(Cy(.09, .3, .18, 14), { p: [x, y + .2, z] }, '#6a5020').add(Sp(.14, 10), { p: [x, y, z] }, '#ffc878', 1.4).box(.02, 6, .02, x, y + 3.2, z, '#2a1c10'); light(x, y - .3, z, 38, amber); };
  for (const [x, z] of [[0, -455], [0, -463], [8, -468.5], [16, -468.5], [23, -468.5], [22, -480.5], [22, -492.5], [10, -492.5], [2, -492.5], [-6, -492.5], [-14, -492.5], [-22, -492.5], [-31, -492.5], [-22, -504.5], [-22, -515.5], [-14, -516.5], [-6, -516.5], [2, -516.5], [0, -527], [-8, -537], [8, -537], [-10, -549], [10, -549]]) lamp(x, z); lamp(0, -542, 7); lamp(0, -556, 7); for (const z of [-542, -553]) light(0, 3.4, z, 46, amber);
  candle(g, -36.7, .99, -493.2, .2); light(-35.8, 1.7, -492.4, 22, amber); for (const x of [-3.4, 3.4]) candle(g, x, 1.3, -561.2, .3); light(0, 2.4, -559.6, 34, amber); put(g, glow, false);

  /* what burns: each its own mesh, so that it can go */
  const heap = (n, w, d, h) => { const p = new Geo(); for (let i = 0; i < n; i++) { const a = sr(0, 6.283), r = Math.sqrt(sr()), y = (1 - r) * h * sr(.75, 1); p.box(sr(.24, .5), .02, sr(.3, .6), Math.cos(a) * r * w, .04 + y, Math.sin(a) * r * d, ivory(), 0, [sr(-.5, .5), sr(0, 6.28), sr(-.5, .5)]); } return p; };
  W.driftM = W.drifts.map(d => { const m = put(heap(60, 1, 1, .55), glow, false); m.position.set(d.x, 0, d.z); return m; });
  W.fallM = W.falls.map(f => { const r = HALLS[f.room], m = put(heap(160, (r[1] - r[0]) / 2 + .5, 1.5, 3).add(new T3.ConeGeometry(1, 1, 18, 1), { p: [0, 1.15, 0], s: [(r[1] - r[0]) / 2 + .3, 2.4, 1.3] }, '#a89a78'), glow); m.position.set(f.x, 0, f.z - 1.2); return m; });
  const lg = lanternGeo(); W.lanterns = Array.from({ length: 6 }, (_, i) => { const m = put(lg, glow, false); m.visible = false; return { m, L: i < 5 ? light(0, 1, 0, 0, { col: '#ffa850', altar: true }) : null }; }); // five that can lie about, one in the hand
  W.hooks = LAMPS.map(([x, z]) => { const s = new Geo(1); s.add(Cy(.03, .05, 1.9, 8), { p: [x, .95, z] }, brass).add(Cy(.12, .3, .08, 10), { p: [x, .04, z] }, brass).box(.34, .03, .03, x + .15, 1.88, z, brass); put(s, mI); const m = put(lg, glow, false); m.position.set(x + .28, 1.3, z); return { m, L: light(x, 1.7, z, 26, { col: '#ffa850', altar: true }) }; });
}

/* ================= Act IV: the rules of the archive ================= */
const NEAR_FALL = 14, LIES = 20; // rule 7 in docs/levels/04-unanswered.md; how long a dropped lantern lasts
const shut = W => W.falls.find(f => !f.burnt), inHall = d => d.z < -532; // the fall that is in the way now
const bearers = ({ G }, f) => G.ents.filter(e => e.lantern && !e.dead && e.z > f.z); // proctors on this side of it
function alight(A, f) { const { G, sfx, emit, burst } = A; f.fire = 2.5; G.dirty = true; sfx('fire'); sfx('paper'); burst(f.x, f.z, '#ff8a30', 160); emit(0, 70, f.x, 1, f.z, { c: '#ff8a30', r: 3, s: 2, y0: 1, y1: 7, t: 1.2, z: .4, g: 0 }); }
function torch(A, d) { const { sfx, burst, blaze } = A; d.burnt = true; d.hit = false; d.fire = 6; sfx('fire'); sfx('paper'); burst(d.x, d.z, '#ff8a30', 120); blaze(d.x, d.z, 3, 6); A.G.dirty = true; }
function rekindle({ G, W }) { G.lantern = 0; G.lamps = []; W.lamps.forEach(l => l.used = false); for (const d of W.drifts) if (inHall(d)) d.burnt = false, d.fire = 0; } // a new attempt finds the registry as it was
function letter(A) { const { G, P, say, dialog, sfx } = A; dialog(LETTER.h, LETTER[P.cls], Object.entries(LETTER.o).map(([k, [a, d, f, h, p]]) => [a, d, () => { f(P); G.told.letter = k; G.cp = { x: -33, z: -493 }; G.dirty = true; sfx(k === 'burn' ? 'fire' : k === 'open' ? 'paper' : 'bell'); say(h, p, 4); }])); }
function recorder(A, e, dt, sl) {
  const { G, P, say, spawn, hurt, after, emit, mark, slash, sfx, pillar, shoot, dist, ang, wrap, move, inRoom } = A;
  if (G.intro) { e.mv = 0; return; } const d = dist(e, P), a = ang(e, P), ph = e.hp > e.max * .66 ? 1 : e.hp > e.max * .33 ? 2 : 3, live = () => G.boss === e && !e.dead && G.mode === 'play';
  if (ph !== e.ph3) { e.ph3 = ph; e.atk = -1; e.cd = 1.4; sfx('bell'); sfx('paper'); G.shake = .6; mark(e.x, e.z, { k: 2, r: 10, dur: .7, c: '#fff0c8' }); say(...ph === 2 ? ['He turns the page', '“You are not in order. I will put you in order.”'] : ['He begins to strike things out', '“It was never my work to read them.”'], 4); return; }
  if (e.held > 0) { e.held -= dt; e.mv = 0; return; } // on fire
  if (e.atk >= 0) {
    e.mv = 0; e.atk += dt / 1.5 * sl; if (e.mvk === 'sweep' && e.atk < .3) e.dir += wrap(a - e.dir) * dt * 4;
    if (!e.done && e.atk > .5) { e.done = true;
      if (e.mvk === 'sweep') { sfx('swing'); sfx('boom'); G.shake = .4; slash(e.x, e.z, e.dir, 5.4, '#fff0c8', e.combo === 1, 1.4); for (const q of [P, ...G.ents.filter(q => !q.side)]) if (!q.dead && dist(e, q) < 5.2 && Math.abs(wrap(ang(e, q) - e.dir)) < 1.3) hurt(q, e.dmg, e, { kb: 7 }); }
      if (e.mvk === 'volley') for (const k of [0, .35]) after(k, () => { if (!live()) return; sfx('paper'); sfx('holy'); const b0 = ang(e, P); for (let i = -4; i <= 4; i++) { const b = b0 + (i + (k ? .5 : 0)) * .2; shoot({ x: e.x + Math.sin(b), z: e.z + Math.cos(b), vx: Math.sin(b) * 9.5, vz: Math.cos(b) * 9.5, side: 1, dmg: 30, c: '#ffe6a8', life: 2.6, sz: 1.4 }); } });
      if (e.mvk === 'recall') { sfx('paper'); for (let i = 0; i < 3; i++) { const b = rnd(6.283), x = clamp(e.x + Math.sin(b) * 5, -13, 13), z = clamp(e.z + Math.cos(b) * 5, -559, -534); if (inRoom(x, z)) { spawn('folio', x, z, 1, { awake: true, rise: 0, xp: 8, cd: .8 }); emit(0, 14, x, 1, z, { c: '#fff4dc', s: 2, y1: 4, t: .7, z: .24 }); } } } }
    if (e.atk >= 1) { e.atk = -1; e.cd = rnd(.6, 1.2) / (ph === 3 ? 1.2 : 1); } return;
  }
  e.cd -= dt * sl; e.dir += wrap(a - e.dir) * Math.min(1, dt * 4); e.mv = d > 4.5 ? 1 : 0; if (e.mv) move(e, Math.sin(a) * e.spd * sl * dt, Math.cos(a) * e.spd * sl * dt);
  if (e.cd > 0) return; const last = ph > 1 && G.ents.filter(q => q.type === 'folio' && !q.dead).length < 4 ? 'recall' : 'volley', o = d < 6 ? ['sweep', 'sweep', 'stamp', 'file', last] : ['volley', 'file', 'stamp', 'file', last]; let k = pickOf(o); if (k === e.mvk) k = pickOf(o);
  Object.assign(e, { mvk: k, atk: 0, done: false, cast: k !== 'sweep', combo: Math.random() * 2 | 0, dir: a });
  if (k === 'sweep') mark(e.x + Math.sin(a) * 2.6, e.z + Math.cos(a) * 2.6, { r: 3.2, dur: .75, c: '#ffb648' });
  if (k === 'stamp') for (let i = 0; i < 3; i++) after(i * .45, () => { if (live()) pillar(P.x, P.z, .9, 2.1, 44); });
  if (k === 'recall') mark(e.x, e.z, { k: 2, r: 10, dur: .9, c: '#fff4dc' });
  if (k === 'file') { const x = P.x; file(A, e, x, 1); if (ph === 3) after(1, () => { if (live()) file(A, e, x + 3, .8); }); }
}
function file(A, e, x, dl) { // three ruled lines down the whole registry
  const { G, P, hurt, after, emit, mark, sfx } = A, xs = [x - 6, x, x + 6].filter(q => Math.abs(q) < 16); for (const q of xs) mark(q, -548, { k: 1, w: 2.6, l: 32, a: 0, dur: dl, c: '#ffb648' });
  after(dl, () => { if (G.mode !== 'play' || G.boss !== e || e.dead) return; sfx('boom'); sfx('paper'); G.shake = Math.max(G.shake, .3); for (const q of xs) for (let z = -563; z < -532; z += 2.4) emit(0, 4, q, .2, z, { c: '#ffe6a8', s: .8, r: 1, y0: 4, y1: 10, g: 0, t: .5, z: .32, b: 1.4 }); for (const u of [P, ...G.ents.filter(u => !u.side)]) if (!u.dead && u.z < -531.5 && xs.some(q => Math.abs(u.x - q) < 1.3 + u.r * .4)) hurt(u, 50, null); });
}
ACT[4] = {
  group: ['archive'], build: buildArchive,
  init(W) { W.falls = FALLS.map(f => ({ ...f, burnt: false, fire: 0 })); W.drifts = DRIFTS.map(([x, z], id) => ({ id, x, z, burnt: false, fire: 0 })); W.lamps = LAMPS.map(([x, z]) => ({ x, z, used: false })); },
  look: { moon: ['#ffd9a0', '#ffb080', 1], moonI: 1.2, moonAt: [6, 30, 9], hemi: ['#6a5a48', '#6a4a3c', 1], hemiI: 1.1, fog: ['#0c0906', '#0e0604', 1], fogD: .03, lightK: .8, paper: true, sin: ({ W }) => .05 + W.falls.filter(f => f.burnt).length * .1 },
  chords: [[55, 164.81, 220, 261.63, 329.63], [43.65, 130.81, 220, 261.63, 349.23], [73.42, 146.83, 220, 293.66, 349.23], [82.41, 123.47, 207.65, 293.66, 329.63], [55, 164.81, 261.63, 329.63, 392], [58.27, 174.61, 233.08, 293.66, 349.23], [73.42, 110, 174.61, 293.66, 440], [82.41, 123.47, 164.81, 207.65, 246.94]], // A minor
  sounds(A, s, d) { for (let t = 0; t < d - .1; t += 1.35) A.tone(1900, s + t, .03, .02, 'square'); }, // a clock, until its keeper dies
  locked: ({ W }, k) => W.falls.some(f => f.room === k && !f.burnt),
  enter(A, s) { const { G, say, after } = A; rekindle(A); G.idle = 0; after(1.8, () => { if (G.act === 4) A.vow(0); }); if (!s) after(5.6, () => say('Everything is here', 'Every prayer there ever was. Nobody has opened one.', 4.5)); },
  signs: ({ G, W }) => [...W.falls.filter(f => !f.burnt).map(f => ({ x: f.x, z: f.z, on: true, name: 'Fallen paper' })), ...(G.lamps || []).map(l => ({ x: l.x, z: l.z, on: true, name: 'A lantern' }))],
  objective(A) { const { G, W, P, dist } = A, near = l => l.sort((a, b) => dist(P, a) - dist(P, b))[0];
    if (G.boss) return ['Kill the Recorder', G.boss]; const f = shut(W), z = f ? f.id === 0 || P.z > -463 ? 0 : f.id : 3;
    if (f && !G.lantern && !f.fire && P.cls !== 'fallen') { const l = near([...G.lamps]) || near(bearers(A, f)); if (l && dist(P, l) < 24) return [G.lamps.length ? 'Take the lantern' : 'Get a lantern. The proctors carry them', l]; }
    const to = P.z > -463 ? { x: 0, z: -467 } : z < 1 ? FALLS[0] : P.z > -474 ? { x: 22, z: -476 } : P.z > -487 ? { x: 22, z: -491 } : z < 2 ? FALLS[1] : P.z > -498 ? { x: -22, z: -500 } : P.z > -511 ? { x: -22, z: -515 } : z < 3 ? FALLS[2] : { x: 0, z: P.z > -522 ? -526 : -545 }; // the way winds, so the arrow goes from turn to turn
    return [f ? f.fire ? 'Wait for the fire' : G.lantern || P.cls === 'fallen' ? 'Burn the paper out of the way' : 'Paper shuts the way. Find a lantern' : 'Go in to whoever is writing', to]; },
  usable(A) { const { G, W, P, say, sfx } = A, at = (o, r) => Math.hypot(P.x - o.x, P.z - o.z) < r;
    const take = f => ({ t: 'Take the lantern', f: () => { f(); G.lantern = 1; sfx('holy'); if (!G.told.lamp) { G.told.lamp = 'yes'; G.dirty = true; say('Paper burns', 'Carry it to the fall. Or to something you do not like.', 4.5); } } });
    if (!G.lantern) { const l = G.lamps.find(l => at(l, 2.6)); if (l) return take(() => G.lamps.splice(G.lamps.indexOf(l), 1)); const h = W.lamps.find(l => !l.used && at(l, 2.6)); if (h) return take(() => h.used = true); }
    else { const light = (o, f) => ({ t: 'Set fire to it', f: () => { G.lantern = 0; f(A, o); } }), f = shut(W), d = W.drifts.find(d => !d.burnt && at(d, 2.6)); if (f && !f.fire && at(f, 3.2)) return light(f, alight); if (d) return { ...light(d, torch), waste: true }; } /* waste: not on the way north */
    return !G.told.letter && at(CARREL, 2.6) ? { t: 'Read the label', f: () => letter(A) } : null; },
  scorch(A, x, z, r) { const { W } = A, f = shut(W); if (f && !f.fire && Math.hypot(clamp(x, f.x - 3, f.x + 3) - x, f.z - z) < r + .6) alight(A, f); for (const d of W.drifts) if (!d.burnt && Math.hypot(d.x - x, d.z - z) < r + 1) torch(A, d); }, // the Fallen's own fire needs no lantern
  killed(A, e) { if (e.lantern) { A.G.lamps.push({ x: e.x, z: e.z, t: LIES }); A.mark(e.x, e.z, { k: 2, r: 2.6, dur: .9, c: '#ffb050' }); } },
  update(A, dt) { const { G, W, P, spawn, emit, dist, inRoom, say, sfx } = A;
    G.lamps = G.lamps.filter(l => (l.t -= dt) > 0); const b = G.boss;
    for (const f of W.falls) if (f.fire > 0) { if (Math.random() < dt * 50) emit(0, 3, f.x, .4, f.z - 1, { c: '#ff8a30', r: 2.6, s: .6, y0: 2, y1: 6, g: 0, t: 1, z: .42 }); if ((f.fire -= dt) <= 0) { f.burnt = true; f.fire = 0; G.cp = { x: f.x, z: f.z + 3 }; G.dirty = true; sfx('boom'); say('The way is open', ['', 'So much of it. Nobody comes to see what is burning.', 'Behind it a pen is scratching, and does not stop.'][f.id], 3.5); } }
    for (const d of W.drifts) if (d.fire > 0) { d.fire -= dt; if (b && !b.dead && !d.hit && !G.intro && dist(b, d) < 3 + b.r) { d.hit = true; b.atk = -1; b.cd = .5; b.held = 2; b.mat.u.uFlash.value = 1; sfx('hurt'); } }
    const f = shut(W); if (f && !f.fire && !G.lantern && !G.lamps.length && Math.hypot(P.x - f.x, P.z - f.z) < NEAR_FALL && !bearers(A, f).length) { if ((G.idle += dt) > 8) { G.idle = 0; // nobody is left without a way on
      for (let i = 0; i < 24; i++) { const a = i * 2.4, x = f.x + Math.sin(a) * 6, z = f.z + Math.abs(Math.cos(a)) * 6; if (!inRoom(x, z) || dist(P, { x, z }) < 2 || W.obst.some(o => Math.abs(x - o.x) < o.hx + .9 && Math.abs(z - o.z) < o.hz + .9)) continue; spawn('proctor', x, z, 1, { awake: true, rise: 0, cd: 1.4, xp: 12 }); emit(0, 24, x, 1, z, { c: '#ffc878', s: 1.5, y1: 4, t: .8, z: .22 }); say('Somebody comes to see', 'He has brought a light.', 3); break; } } } else G.idle = 0; },
  visuals(A, dt, tt) { const { G, W, P } = A;
    W.falls.forEach((f, i) => { const m = W.fallM[i], k = f.burnt ? 0 : f.fire > 0 ? f.fire / 2.5 : 1; m.visible = k > .02; m.scale.set(.6 + .4 * k, Math.max(.02, k), .6 + .4 * k); });
    W.drifts.forEach((d, i) => { const m = W.driftM[i], k = !d.burnt ? 1 : clamp((d.fire - 3) / 3); m.visible = k > .02; m.scale.y = Math.max(.02, k); });
    W.lamps.forEach((l, i) => { const h = W.hooks[i]; h.m.visible = !l.used; h.L.i = l.used ? 0 : 26; });
    W.lanterns.forEach(({ m, L }, i) => { const l = i < 5 && G.lamps ? G.lamps[i] : null; if (L) { m.visible = !!l && (l.t > 4 || Math.sin(tt * 14) > -.3); L.i = l ? 30 : 0; if (l) { m.position.set(l.x, .02, l.z); L.x = l.x; L.z = l.z; } } else { m.visible = !!G.lantern && !!P && !P.dead; if (P) m.position.set(P.x + Math.cos(P.dir) * .55, .72 + Math.sin(tt * 5) * .03, P.z - Math.sin(P.dir) * .55); } }); },
  boss: { recorder }, carry: ({ G }) => !!G.lantern, // the icon beside the objective
  woke: A => rekindle(A), died: A => rekindle(A),
  save: ({ W }) => ({ falls: W.falls.filter(f => f.burnt).map(f => f.id), drifts: W.drifts.filter(d => d.burnt && !inHall(d)).map(d => d.id) }),
  restore({ W }, s) { for (const k of ['falls', 'drifts']) for (const q of W[k]) q.burnt = Array.isArray(s[k]) && s[k].includes(q.id); },
  reset({ G, W }) { G.lantern = G.idle = 0; G.lamps = []; for (const q of [...W.falls, ...W.drifts]) { q.burnt = false; q.fire = 0; } for (const l of W.lamps) l.used = false; }
};
