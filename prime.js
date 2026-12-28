// Act VII, morning: the first church again, by day, and the belfry over it. The dead get up at each stroke of the bell; the light through the windows burns. North is -z.
Object.assign(ROOMS, { ladder: [-3, 3, -1015, -1006], belfry: [-13, 13, -1040, -1014] });
const SUN = { nave: { x: [-11, 11], z: [-35, 7], w: 3.2, sets: [[-.8, -13.8, -26.8], [-7.2, -20.2]] }, sanct: { x: [-11, 11], z: [-78, -48], w: 3.2, sets: [[-56.5, -70.5], [-63.5]] }, belfry: { x: [-13, 13], z: [-1040, -1014], w: 4, sets: [[-1019, -1035], [-1027]] } }; // bands of light: the middle of each, in two sets that take turns
const SUNT = { all: 3.5, warn: 1, tick: .4, dmg: 14 }, TOWER = { x: -10, z: -70 }, RINGER = { x: 0, z: -1037.5 }, HUNG = { x: 0, z: -1027 }, POSTS = [[-9, -1018], [9, -1018], [-9, -1036], [9, -1036]];

function buildPrime(W, { mW, mR, mL, mI, mO, glow, light, ob, box }) {
  seed = 211; const put = (g, m, cast) => { const o = g.mesh(m, cast); box.add(o); return o; }, own = W.own[7], wood = ['#8a6a4c', '#7a5c40', '#96785a'], stone = ['#c8beb0', '#b8aea0', '#d4cabc'];
  own.obst.push(...W.own[1].obst); own.lights.push(...W.own[1].lights); // the church is as it was; only the light has changed
  for (const [x, z] of POSTS) ob(x, z, .1, .1, .6); ob(RINGER.x, RINGER.z, .1, .1, .5);

  /* the way up, in the west wall of the sanctuary */
  let g = new Geo(2); g.box(.5, 3.4, .5, -11.2, 1.7, -71.4, '#b8aea0').box(.5, 3.4, .5, -11.2, 1.7, -68.6, stone[1]).box(.6, .5, 3.4, -11.2, 3.5, -70, stone[0]); for (let i = 0; i < 4; i++) g.box(.5, .22, 2.2, -11 - i * .12, .11 + i * .22, -70, stone[2]); put(g, mL);
  g = new Geo(); g.box(.05, 3.1, 2.3, -11.32, 1.7, -70, '#050406'); put(g, glow, false); const way = new Geo(); way.box(.04, 3, .16, -11.26, 1.7, -70.9, '#ffd890', 1.2).box(.04, 3, .16, -11.26, 1.7, -69.1, '#ffd890', 1.2); W.tower = put(way, glow, false); W.towerL = light(-9.6, 2.2, -70, 0, { col: '#ffd890', altar: true });

  /* the belfry: boards, four posts, open arches, and the weight above */
  g = new Geo(1.4); for (let i = 0; i < 44; i++) { const x = -13 + (i + .5) * 26 / 44; g.box(.57, .16, 26.2, x, -.08 + sr(-.012, .012), -1027, wood[i % 3]); } for (let i = 0; i < 10; i++) g.box(.58, .16, 9, -2.7 + i * .6, -.09, -1009.8, wood[(i + 1) % 3]); g.box(27.6, .2, 27.4, 0, -.3, -1027, '#2a2018').box(7.6, .2, 9.6, 0, -.31, -1009.6, '#2a2018'); for (const z of [-1019, -1027, -1035]) g.box(26, .3, .4, 0, -.3, z, wood[1]);
  for (const [x, z] of POSTS) { g.box(.72, 9, .72, x, 4.5, z, wood[1]); for (const s of [-1, 1]) g.bar([x, 6.6, z], [x + s * 2.2, 8.9, z], .3, .3, wood[0]).bar([x, 6.6, z], [x, 8.9, z + s * 2.2], .3, .3, wood[0]); } for (const x of [-9, 9]) g.box(.6, .6, 26, x, 9.2, -1027, wood[1]); for (const z of [-1018, -1036]) g.box(26, .6, .6, 0, 9.6, z, wood[0]); g.box(24, .8, .8, 0, 9.9, -1027, wood[2]); put(g, mO);
  g = new Geo(2.4); const wall = (x, z, along) => { const a = along === 'x'; g.box(a ? 2.2 : 1, 7.4, a ? 1 : 2.2, x, 3.7, z, stone[1]); };
  for (const s of [-1, 1]) { for (const q of [-12.6, -4.5, 4.5, 12.6]) { wall(s * 13.7, -1027 + q, 'z'); if (s < 0) wall(q, -1040.7, 'x'); else if (Math.abs(q) > 4) wall(q, -1013.3, 'x'); } g.box(1.1, 1, 27, s * 13.7, .5, -1027, stone[0]).box(1.1, 1.6, 28, s * 13.7, 8, -1027, stone[2]); for (const q of [-8.6, 0, 8.6]) { g.arch(s * 13.7, 4.6, -1027 + q, 2.9, 'z', 1, .5, stone[2], 9); if (s < 0) g.arch(q, 4.6, -1040.7, 2.9, 'x', 1, .5, stone[2], 9); else if (q) g.arch(q, 4.6, -1013.3, 2.9, 'x', 1, .5, stone[2], 9); } }
  g.box(27, 1, 1.1, 0, .5, -1040.7, stone[0]).box(27, 1.6, 1.1, 0, 8, -1040.7, stone[2]).box(27, 1.6, 1.1, 0, 8, -1013.3, stone[2]); for (const s of [-1, 1]) g.box(10, 1, 1.1, s * 8.4, .5, -1013.3, stone[0]).box(.8, 2.6, 8, s * 3.5, 1.3, -1009.8, stone[1]); g.box(7.8, 2.6, .8, 0, 1.3, -1005.6, stone[1]); put(g, mW);

  /* the rope, and who pulls it */
  g = new Geo(); g.add(Cy(.035, .035, 9, 7), { p: [0, 5.2, -1036.9] }, '#b8a078'); W.rope = put(g, mO, false); g = new Geo(); g.add(Sp(.1, 10), { p: [0, 1.62, -1036.9], s: [1, 1.5, 1] }, '#f0e0b8').add(Cy(.05, .05, .5, 7), { p: [0, 1.9, -1036.9] }, '#f0e0b8'); W.knot = put(g, mO, false);
  const mat = new CharSet('#ffe0b0', { cloth: '#8a8474', gold: '#6a6458' }), rig = makeRig('priest', mat, .94, { gear: 'handbell' }); rig.root.position.set(RINGER.x, 0, RINGER.z); rig.root.rotation.y = Math.PI; box.add(rig.root); W.ringer = { rig, mv: 0, atk: -1, id: 4, cast: true };

  /* morning, from above */
  const far = new T3.Mesh(new T3.PlaneGeometry(420, 420), addShader('varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', NOISE + 'uniform float uTime;varying vec3 w;void main(){float n=fb(w.xz*.035+uTime*.006),m=fb(w.xz*.11-uTime*.01);vec3 c=mix(vec3(.075,.085,.14),vec3(.56,.33,.17),smoothstep(.25,.8,n*.75+m*.35));c*=.75+.25*smoothstep(-120.,120.,w.x);float d=distance(w.xz,cameraPosition.xz);gl_FragColor=vec4(c,1.-smoothstep(110.,190.,d));}', {}, { blending: T3.NormalBlending })); far.rotation.x = -Math.PI / 2; far.position.set(0, -16, -1027); far.renderOrder = -2; box.add(far);

  /* the bands: gold on the floor, and the light that comes down to them */
  const bandF = NOISE + 'uniform float uTime,uW,uL;varying vec2 vU;void main(){float y=abs(vU.y-.5)*2.,e=smoothstep(.09,0.,abs(y-.93)),in_=step(y,.95),n=.7+.3*ns(vec2(vU.x*26.,vU.y*5.+uTime*.4));gl_FragColor=vec4(vec3(1.,.56,.16)*(e*(uW*.9+uL*.8)+in_*n*(uL*.30+uW*.05)),1.);}', shaftF = NOISE + 'uniform float uTime,uL;varying vec2 vU;void main(){float e=smoothstep(0.,.2,vU.x)*smoothstep(1.,.8,vU.x),n=.6+.4*ns(vec2(vU.x*9.,uTime*.2+vU.y*2.));gl_FragColor=vec4(vec3(1.,.60,.24)*e*n*(.25+.75*vU.y)*uL*.10,1.);}';
  W.bands = []; for (const k in SUN) { const q = SUN[k], [x0, x1] = q.x; q.sets.forEach((zs, i) => { const u = { uW: { value: 0 }, uL: { value: 0 } }, m = addShader(UVV, bandF, u), s = addShader(UVV, shaftF, { uL: u.uL }), all = []; for (const z of zs) { const p = new T3.Mesh(new T3.PlaneGeometry(x1 - x0, q.w), m); p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2, .06, z); p.renderOrder = 1; box.add(p); all.push(p);
    for (const dz of [-.32, 0, .32]) { const v = new T3.BufferGeometry(), x = x1 + .4, b = z + dz * q.w; v.setAttribute('position', new T3.Float32BufferAttribute([x, 7.6, b, x, 3, b, x1 - 9, .06, b, x0 + 1, .06, b], 3)); v.setAttribute('uv', new T3.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); v.setIndex([0, 1, 2, 0, 2, 3]); const o = new T3.Mesh(v, s); box.add(o); all.push(o); } } W.bands.push({ room: k, set: i, u, all }); }); }
}

/* ================= Act VII: the rules of the morning ================= */
const answered = ({ G }, i) => G.told.altars?.[i], kinder = A => [0, 1, 2].filter(i => answered(A, i) === 'left').length;
function sunny(A) { // the room whose windows are at work now: null, or { room, set, lit }
  const { G, W, P } = A; if (!P || P.z < -1000 ? !(G.boss?.ph3 > 1) : W.strokes < 4) return null; const room = Object.keys(SUN).find(k => { const { x, z } = SUN[k]; return P.x > x[0] && P.x < x[1] && P.z > z[0] && P.z < z[1]; }); if (!room) return null;
  return { room, set: Math.floor(W.sunT / SUNT.all) % SUN[room].sets.length, lit: W.sunT % SUNT.all > SUNT.warn };
}
const inBand = (s, q, pad = 0) => s && SUN[s.room].sets[s.set].find(z => Math.abs(q.z - z) < SUN[s.room].w / 2 + pad); // the band of the set at work that q stands in: its middle
function sunlight(A, dt) {
  const { G, W, P, hurt, emit } = A; W.sunT += dt; const s = sunny(A), beat = s && !s.lit ? `${s.room}${Math.floor(W.sunT / SUNT.all)}` : ''; if (beat && beat !== W.beat) { A.sfx('breath'); if (A.bright) for (const z of SUN[s.room].sets[s.set]) { const { x: [x0, x1], w } = SUN[s.room]; A.mark((x0 + x1) / 2, z, { k: 1, w: x1 - x0, l: w, dur: SUNT.warn, c: '#ffd890' }); } } if (beat) W.beat = beat; if (!s?.lit) { W.sunK = .12; return; }
  if (inBand(s, P) !== undefined && !(P.inv > 0)) { if ((W.sunK -= dt) <= 0) { W.sunK = SUNT.tick; hurt(P, SUNT.dmg * .75 ** kinder(A), null); emit(0, 14, P.x, .4, P.z, { c: '#ffd890', s: 1, y1: 5, g: 0, t: .7, z: .24 }); } } else W.sunK = .12;
  for (const e of G.ents) if (e.side && !e.dead && e.tolls && !(e.down > 0) && e.hp < e.max && inBand(s, e) !== undefined && Math.abs(e.x - P.x) < 26) { e.hp = Math.min(e.max, e.hp + e.max * .03 * dt); if (Math.random() < dt * 9) emit(0, 1, e.x, .3, e.z, { c: '#fff0c8', r: .5, s: .3, y1: 3, g: 0, t: .8, z: .2 }); }
}
function stroke(A, n, h, p) { // the great bell, nine times in all; whoever lies there waiting for it gets up
  const { G, W, say, sfx, toll } = A; if (W.strokes >= n) return; W.strokes = n; G.dirty = true; sfx('toll'); G.shake = Math.max(G.shake, .5); W.ringer.atk = 0; toll(); if (h) say(h, p, 4);
}
function dress(A) { // the church as this morning has it
  const { W } = A; for (const q of W.altars) { q.on = answered(A, q.id) !== 'out'; if (!answered(A, q.id)) q.lit = 1; } W.doorOpen = !!answered(A, 0); W.sealOpen = [0, 1, 2].every(i => answered(A, i)); if (!W.sealOpen) W.sealMat.uniforms.uK.value = 0;
}
function stand(A, q) {
  const { G, W, P, dialog, sfx, burst, emit, mark, after } = A; dialog(q.name, 'They have lit it again. The wick is new. It is the same light as last night, and it is only a candle.', MORNING[q.id].o.map(([a, d, f], k) => [a, d, () => {
    f(P); (G.told.altars ||= {})[q.id] = k ? 'left' : 'out'; G.took.push(`morning.${q.id}.${k}`); dress(A); const c = k ? '#ffd890' : '#ff3018'; G.cp = { x: q.x - Math.sign(q.x) * 3, z: q.z + (q.id ? 0 : 2.5) }; G.dirty = true; sfx(k ? 'holy' : 'bell'); burst(q.x, q.z, c, 180); emit(0, 90, q.x, 1.8, q.z, { c, s: 4, y1: 6, t: 1.2, z: .3 }); mark(q.x, q.z, { k: 2, r: 11, dur: 1, c });
    after(1.1, () => { if (G.act !== 7) return; if (!q.id) { sfx('boom'); stroke(A, 3, 'The doors stand open', 'Somebody has swept the nave.'); } else if (W.sealOpen) { sfx('boom'); stroke(A, 6, 'The seal gives way', 'There is nobody behind it this time.'); } else stroke(A, 5, 'One more', 'Across the transept. The bell does not wait.'); }); }]));
}
function climb(A) { const { G, W, P, camSnap, sfx } = A; for (const e of G.ents) if (e.side) e.awake = false; G.cp = { ...BOSS[7].cp }; P.x = G.cp.x; P.z = G.cp.z; P.dir = Math.PI; P.inv = 1.5; for (const e of G.ents) if (!e.side) { e.x = P.x; e.z = P.z + 1; } G.fade = 0; G.yaw = A.front(); W.ringer.atk = -1; sfx('breath'); camSnap(); stroke(A, 8, 'The eighth', 'You can feel it in the boards.'); }

function mercy(A, e, dt, sl) { // Old Mercy. She hangs in the middle until the yoke goes; then she rolls
  const { G, W, P, say, spawn, hurt, after, emit, mark, burst, sfx, pillar, dist, ang, wrap, toll, rnd } = A; if (G.intro) { e.off = 0; return; }
  const d = dist(e, P), a = ang(e, P), ph = e.hp > e.max * .66 ? 1 : e.hp > e.max * .33 ? 2 : 3, mine = () => [P, ...G.ents.filter(q => !q.side && !q.dead && !(q.neutral && !q.done))], live = () => G.boss === e && !e.dead && G.mode === 'play', risen = () => G.ents.filter(q => q.tolls && !q.dead && q.z < -1000).length;
  if (ph > e.ph3) { e.ph3 = ph; e.atk = -1; e.cd = 1.6; e.mvk = ''; G.shake = .8; mark(e.x, e.z, { k: 2, r: 10, dur: .8, c: '#ffe0a0' }); if (ph === 2) { W.sunT = 0; sfx('bell'); say('It is lighter now', 'She does not look round. She is counting.', 4); } else { sfx('boom'); e.hand = 9; W.strokes = 8; stroke(A, 9, 'The ninth', 'The yoke goes. She looks at the rope in her hands, and picks up a smaller bell.'); emit(1, 60, e.x, 3, e.z, { c: '#6a5038', s: 6, y1: 5, z: .26, g: -10 }); } }
  if (ph > 2 && (e.hand -= dt) <= 0) { e.hand = 9; W.ringer.atk = 0; sfx('hand'); toll(); }
  if (ph < 3 && !(e.mvk === 'swing' && e.atk >= 0)) { e.x += (HUNG.x - e.x) * Math.min(1, dt * 4); e.z += (HUNG.z - e.z) * Math.min(1, dt * 4); }
  const roll = (x, z) => { e.x = clamp(x, -11.4, 11.4); e.z = clamp(z, -1038.4, -1015.6); };
  if (e.atk >= 0) {
    const was = e.atk; e.atk += dt * sl / e.dur; const t = e.atk * e.dur; // seconds since it began
    if (e.mvk === 'swing') { const k = (t - 1) / 1.6; if (k > 0 && k <= 1) { if (!e.done) { e.done = true; sfx('toll'); W.ringer.atk = 0; } e.off = Math.sin(k * 6.2832) * 11.2; e.x = HUNG.x + Math.sin(e.dir) * e.off; e.z = HUNG.z + Math.cos(e.dir) * e.off; const half = k < .5 ? 0 : 1; if (half !== e.half) { e.half = half; e.hits = new Set(); } for (const q of mine()) if (!e.hits.has(q) && dist(e, q) < 2 + q.r && Math.abs(e.off) > .8) { e.hits.add(q); hurt(q, e.dmg, e, { kb: 9 }); } } else e.off = 0; }
    if (e.mvk === 'toll' && !e.done && t > .9) { e.done = true; W.ringer.atk = 0; sfx('toll'); sfx('boom'); G.shake = .6; mark(e.x, e.z, { k: 2, r: 14, dur: 1.7, c: '#ffcf70', warn: true }); G.zones.push({ kind: 'ring', x: e.x, z: e.z, t: 1.7, T: 1.7, R: 14, dmg: 48 }); toll(); }
    if (e.mvk === 'call' && !e.done && t > .9) { e.done = true; W.ringer.atk = 0; sfx('toll'); burst(e.x, e.z, '#fff0c8', 120); for (const [i, type] of ['risen_zealot', 'risen_zealot', ...(ph > 2 ? ['risen_templar'] : [])].entries()) { const b = a + 2.1 + i * 1.05, x = clamp(e.x + Math.sin(b) * 6, -11, 11), z = clamp(e.z + Math.cos(b) * 6, -1036, -1016); spawn(type, x, z, 1, { awake: true, grave: true }); } }
    if (e.mvk === 'roll') { const n = Math.min(2, Math.floor(t / 1.13)), k = t - n * 1.13; if (n !== e.lane) { e.lane = n; e.hits = new Set(); e.dir = ang(e, P); lane(3.6, 13, .7, '#ff9440'); } if (k > .7) { if (was * e.dur - n * 1.13 <= .7) sfx('boom'); roll(e.x + Math.sin(e.dir) * 30 * dt * sl, e.z + Math.cos(e.dir) * 30 * dt * sl); emit(1, 3, e.x, .1, e.z, { c: '#8a6a4c', s: 3, y1: 4, z: .2, g: -10 }); for (const q of mine()) if (!e.hits.has(q) && dist(e, q) < 1.8 + q.r) { e.hits.add(q); hurt(q, e.dmg, e, { kb: 9 }); } } }
    if (e.atk >= 1) { e.atk = -1; e.off = 0; e.cd = rnd(.6, 1.1); } return;
  }
  function lane(w, l, dur, c, whole) { mark(e.x + (whole ? 0 : Math.sin(e.dir) * l / 2), e.z + (whole ? 0 : Math.cos(e.dir) * l / 2), { k: 1, w, l, a: e.dir + Math.PI, dur, c }); }
  e.off = 0; e.cd -= dt * sl; if (ph > 2 && d > 3.4) { e.dir += wrap(a - e.dir) * Math.min(1, dt * 4); roll(e.x + Math.sin(a) * e.spd * sl * dt, e.z + Math.cos(a) * e.spd * sl * dt); } if (e.cd > 0 || P.dead) return;
  const o = ph < 3 ? ['swing', 'swing', 'toll', 'shafts'] : ['roll', 'roll', 'toll', 'shafts']; if (ph > 1 && risen() < 4) o.push('call'); let k = pickOf(o); if (k === e.mvk) k = pickOf(o); Object.assign(e, { mvk: k, atk: 0, done: false, half: -1, lane: -1, hits: new Set(), dur: { swing: 2.7, roll: 3.4 }[k] || 1.6 });
  if (k === 'swing') { e.dir = a; e.x = HUNG.x; e.z = HUNG.z; e.dir = ang(e, P); lane(4.4, 24, 1, '#ffb648', true); } if (k === 'toll') mark(e.x, e.z, { r: 3, dur: .9, c: '#ffcf6a' }); if (k === 'call') mark(e.x, e.z, { r: 9, dur: .9, c: '#fff0c8' });
  if (k === 'shafts') { sfx('holy'); for (let i = 0; i < 5; i++) after(i * .16, () => { if (live()) pillar(clamp(P.x + (i ? rnd(-4, 4) : 0), -12, 12), clamp(P.z + (i ? rnd(-4, 4) : 0), -1039, -1015), 1.05, 1.8, 46); }); }
}

ACT[7] = {
  group: ['belfry', 'church', 'sky'], build: buildPrime,
  init(W) { W.strokes = 0; W.sunT = 0; W.sunK = 0; }, // strokes: how often the great bell has rung this morning, 0 to 9
  look: { moon: ['#ffd8a0', '#ffd8a0', 0], moonI: (A, f) => f.z > 9 ? 6 : f.z < -1000 ? 4.5 : 3, moonAt: [26, 16, 4], hemi: ['#9a8a78', '#9a8a78', 0], hemiI: (A, f) => f.z > 9 ? 2.9 : f.z < -1000 ? 2.2 : 1.3, fog: ['#4a3626', '#4a3626', 0], fogD: .013, lightK: .6, sin: () => .06 },
  chords: [[73.42, 146.83, 220, 293.66, 369.99], [49, 146.83, 246.94, 293.66, 392], [55, 164.81, 220, 277.18, 329.63], [73.42, 220, 293.66, 369.99, 440], [61.74, 146.83, 185, 246.94, 369.99], [49, 146.83, 196, 246.94, 329.63], [55, 146.83, 220, 293.66, 329.63], [73.42, 146.83, 220, 293.66, 369.99]], // Act I's bars, turned to major
  hush: ({ G, W }) => W.strokes > 8 && (!!G.boss || G.mode === 'won'), // after the ninth stroke only the bell and the drum are left
  locked: (A, k) => k === 'porch' && !answered(A, 0) || k === 'sanct' && ![0, 1, 2].every(i => answered(A, i)),
  enter(A, s) { const { G, W, after, stain } = A; dress(A); seed = 5; for (let i = 0; i < 14; i++) { const [, x, z] = [...PACKS[0].u, ...PACKS[1].u, ...PACKS[2].u, ...PACKS[3].u][i]; stain(x + sr(-1, 1), z + sr(-1, 1), sr(1.4, 2.6), '#2c0305'); } // last night is still on the floor
    if (G.chair) return after(1.2, () => ACT[7].end(A)); if (!s) { W.strokes = 0; after(5.4, () => { if (G.act === 7) stroke(A, 1, 'Somebody is ringing', 'The ones you left here heard it too.'); }); } },
  signs: A => [...A.W.altars.map(q => ({ x: q.x, z: q.z, on: !answered(A, q.id), name: q.name || 'Altar' })), ...(A.W.sealOpen && !A.guard(13) ? [{ ...TOWER, on: true, name: 'The tower stair' }] : [])],
  objective(A) { const { G, W, P, dist } = A; if (G.chair) return ['She is waiting for an answer', null]; if (G.boss) return ['Stop the bell', G.boss]; if (P.z < -1000) return ['Go up to the bell', { x: 0, z: -1022 }];
    if (!answered(A, 0)) return ['Go to the pilgrims’ altar', W.altars[0]]; const l = W.altars.filter(q => !answered(A, q.id)).sort((a, b) => dist(P, a) - dist(P, b)); if (l.length) return [`Stand at the altars in the transept, ${2 - l.length} of 2`, P.z > 4 ? { x: 0, z: 0 } : P.z > -34 ? { x: 0, z: -40 } : l[0]]; return ['Find the stair to the tower', P.z > -48 ? { x: 0, z: -52 } : TOWER]; },
  usable(A) { const { G, W, P, guard } = A; if (G.chair || G.boss) return null; for (const q of W.altars) if (!answered(A, q.id) && Math.hypot(P.x - q.x, P.z - q.z) < 3) return guard(q.id + 10) ? { t: 'Silence the guardians first', no: 1 } : { t: 'Stand at the altar', f: () => stand(A, q) };
    return W.sealOpen && Math.hypot(P.x - TOWER.x, P.z - TOWER.z) < 2.6 ? guard(13) ? { t: 'Not while they are here', no: 1 } : { t: 'Climb', f: () => climb(A) } : null; },
  update(A, dt) { const { W, P } = A; if (P.z > 0 && P.z < 24) stroke(A, 2); if (W.doorOpen && P.z < -12) stroke(A, 4, 'Morning', 'It comes in by the windows. Cross while they are dark.'); if (W.sealOpen && P.z < -52) stroke(A, 7, 'Not only the ones you left here', 'Some of them have come a long way.'); sunlight(A, dt); },
  visuals(A, dt, tt) { const { G, W } = A; ACT[1].visuals(A, dt, tt); W.sky.material.uniforms.uDay.value = 1; W.glass.forEach(m => m.color.setRGB(2.1, 1.7, 1.25));
    const s = G.mode === 'title' ? null : sunny(A); for (const b of W.bands) { const on = s && s.room === b.room && s.set === b.set, k = Math.min(1, dt * 9), W1 = on && !s.lit ? 1 : 0, L1 = on && s.lit ? 1 : 0; b.u.uW.value += (W1 - b.u.uW.value) * k; b.u.uL.value += (L1 - b.u.uL.value) * k; const seen = b.u.uW.value + b.u.uL.value > .01; for (const o of b.all) o.visible = seen; }
    const up = W.sealOpen && !A.guard(13); W.tower.visible = up; W.towerL.i = up ? 40 : 0; const third = G.boss?.ph3 > 2 || G.chair; W.rope.visible = !third; W.knot.visible = !third && G.mercy === 'spare'; const r = W.ringer; if (r.atk >= 0 && (r.atk += dt / 1.5) >= 1) r.atk = -1; r.rig.weap.visible = !!third; const near = A.P && A.P.z < -1000; r.rig.root.visible = !!near; if (near) { const to = G.chair ? 0 : Math.PI; r.rig.root.rotation.y += (to - r.rig.root.rotation.y) * Math.min(1, dt * 1.5); animate(r.rig, r, tt, dt); W.rope.position.y = W.knot.position.y = r.atk >= 0 ? -Math.sin(r.atk * Math.PI) * .5 : 0; } },
  boss: { mercy },
  died({ W }) { if (W.strokes > 8) W.strokes = 8; },
  won(A) { const { G, say, after } = A; G.chair = 1; G.cp = { x: 0, z: -1033 }; after(1.2, () => say('It cracks', 'It is a long time before the sound stops.', 3)); }, // closing the game now comes back to her
  end(A) { const { G, dialog, finish } = A;
    if (G.told.letter === 'keep') return dialog('The ringer', 'You find that you are holding out the letter. She breaks the seal with her thumb. She reads it all the way to the end, moving her lips. Then she folds it and nods, as if it were a reasonable thing to have asked.', [['Give it to her', 'It is hers now', () => { G.told.letter = 'read'; G.dirty = true; ACT[7].end(A); }]]);
    dialog('The ringer', 'She sees you at last. She is very old. She points at her ear, and shakes her head. Then she points at the window, where it is getting light, and holds out the end of the rope.', [['Take the rope', 'Somebody has to', () => finish('ring')], ['Cut the rope', 'Let it be night a little longer', () => finish('back')], ['Let her ring', 'Go down, and out', () => finish('leave')]]); },
  save: ({ W }) => ({ strokes: W.strokes }), restore({ W }, s) { W.strokes = clamp(s.strokes | 0, 0, 8); W.sunT = 0; },
  reset({ W }) { W.strokes = 0; W.sunT = 0; }
};
