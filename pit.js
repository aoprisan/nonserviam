// Act V, the furnace: one straight road over a river of burning letters. The floor breathes fire, in time, and does not care who stands on it. North is -z.
const PIT = { vent: [-7, 7, -632, -620], terrace: [-14, 14, -662, -631], jetty: [-3, 3, -674, -661], barge: [-6, 6, -692, -673], shore: [-4, 4, -704, -691], queue: [-18, 18, -734, -703], throat: [-3, 3, -746, -733], mouth: [-16, 16, -782, -745] };
Object.assign(ROOMS, PIT);
const BREATH = { // floor that burns, [x0, x1, z0, z1]; the sets take turns
  terrace: [[[-14, 14, -640, -636.5], [-14, 14, -653, -649.5]], [[-14, 14, -646.5, -643], [-14, 14, -659.5, -656]]],
  barge: [[[-6, -2, -692, -674]], [[-2, 2, -692, -674]], [[2, 6, -692, -674]]],
  mouth: [[[-16, -9.6, -782, -746], [-3.2, 3.2, -782, -746], [9.6, 16, -782, -746]], [[-9.6, -3.2, -782, -746], [3.2, 9.6, -782, -746]]] };
const BEAT = { terrace: { turn: 3.2, warn: 1.4 }, barge: { turn: 2.6, warn: .9 }, mouth: { warn: 1.4 } }, BURN = .6; // seconds from one set to the next, of warning, of fire
const RIDE = { x: 0, z: -691, len: 70, v: 6, u: [ // the post to cut, seconds, metres a second, and who climbs aboard when
  { t: 4, u: [['cinder', -4.5, -690], ['cinder', 4.5, -690]] }, { t: 20, u: [['jailer', 0, -689.5], ['cinder', -4.5, -676]] },
  { t: 38, u: [['penitent', -4, -689, { link: 'd' }], ['penitent', 4, -689, { link: 'd' }], ['cinder', 0, -676]] }, { t: 54, u: [['jailer', 0, -677], ['cinder', -4.5, -690], ['cinder', 4.5, -690]] }] };
const QUEUE = { x: 0, z: -711 }, WICKET = { x: -9.4, z: -734.2 }, LINE = [7.3, -719.8, 1.2, 11.6]; // where the player looks at the line; the gate that was never locked; where the line stands, on either side: x, z, half its width and depth
const IRON = [[-10, -634, .1, .1, .8], [10, -634, .1, .1, .8], [-10, -661, .1, .1, .8], [10, -661, .1, .1, .8], [0, -691, .3, .3, 0], [0, -780.5, 5, 1.2, 0], [-13, -778, 1, 1, 0], [13, -778, 1, 1, 0]]; // what stands in the way: x, z, half its width and depth, and how round
function buildPit(W, { mR, mI, glow, light, ob, box }) {
  seed = 151; const S = W.pitS = new T3.Group(), N = W.pitN = new T3.Group(), B = W.pitB = new T3.Group(); box.add(S, N, B); // what the barge leaves, where it lands, and the banks between
  const put = (to, g, m, cast) => { const o = g.mesh(m, cast); to.add(o); return o; }, stone = ['#8a7a74', '#75675f', '#978680', '#665a55'], pick = a => a[sr(0, a.length) | 0], rust = '#5a4a44', dark = '#2c2422', hot = { col: '#ff7a30' };
  const inside = (x, z, m = .3) => Object.values(PIT).some(r => x > r[0] - m && x < r[1] + m && z > r[2] - m && z < r[3] + m), hex = (g, x, z, r, y0, y1, col) => g.add(Cy(r, r * 1.04, y1 - y0, 6), { cyl: r, p: [x, (y0 + y1) / 2, z], r: [0, sr(0, 1), 0] }, col || pick(stone));
  IRON.forEach(([x, z, hx, hz, r]) => ob(x, z, hx, hz, r)); for (const s of [-1, 1]) ob(s * LINE[0], LINE[1], LINE[2], LINE[3]); W.lineOb = W.obst.slice(-2);

  /* the road: slabs of basalt with a rim of broken columns, and iron plates */
  for (const k in PIT) { if (k === 'barge') continue; const [x0, x1, z0, z1] = PIT[k], to = z1 > -675 ? S : N, bridge = k === 'jetty' || k === 'throat', g = new Geo(3), p = new Geo(1.4), w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    g.box(w + 1, 2.4, d + (bridge ? 0 : .6), cx, -1.21, cz, '#9a8c84'); for (let i = 0; i < w * d / 26; i++) { const a = sr(1.2, 2.4), b = sr(1.2, 2.4); p.box(a, .03, b, sr(x0 + 1.3, x1 - 1.3), .008, sr(z0 + 1.3, z1 - 1.3), pick(['#6a5a52', '#574a45']), 0, [0, (sr(0, 4) | 0) * 1.571, 0]); }
    if (bridge) for (const s of [-1, 1]) { p.box(.16, .16, d, s * (w / 2 + .25), .9, cz, rust); for (let z = z0 + 1; z < z1; z += 2.4) p.box(.14, 1, .14, s * (w / 2 + .25), .45, z, rust); }
    else for (const [n, at, a, b, s] of [['x', x0, z0, z1, -1], ['x', x1, z0, z1, 1], ['z', z0, x0, x1, -1], ['z', z1, x0, x1, 1]]) for (let q = a - .6; q < b + .6; q += sr(.7, 1.1)) for (const o of [.7, 1.7]) { const x = n === 'x' ? at + s * (o + sr(-.1, .4)) : q, z = n === 'x' ? q : at + s * (o + sr(-.1, .4)); if (inside(x, z, .45) || Math.abs(x - WICKET.x) < 2.8 && Math.abs(z - WICKET.z) < 3) continue; hex(g, x, z, sr(.5, .75), -3, n === 'z' && s > 0 ? sr(-.5, .1) : sr(.1, .7) * o * (n === 'z' ? 1.5 : 1)); }
    put(to, g, mR); put(to, p, mI, false); }
  /* the grates the fire comes through, and the glow under them */
  W.lanes = {}; for (const k in BREATH) { const to = { terrace: S, barge: box, mouth: N }[k], g = new Geo(1); W.lanes[k] = BREATH[k].map(set => { const u = { uK: { value: 0 }, uF: { value: 0 } }, m = addShader('varying vec3 w;varying vec2 vU;void main(){vU=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', NOISE + 'uniform float uTime,uK,uF;varying vec3 w;varying vec2 vU;void main(){float n=fb(w.xz*1.1+vec2(uTime*.5,-uTime*.8)),e=min(min(vU.x,1.-vU.x)*20.,min(vU.y,1.-vU.y)*8.);vec3 c=mix(vec3(.5,.05,.01),vec3(1.,.24,.03),uK);gl_FragColor=vec4((c*(.05+uK*uK*.8)*(.4+n)+vec3(1.,.4,.08)*uF*(.1+n*1.3))*clamp(e,0.,1.),1.);}', u);
      for (const [x0, x1, z0, z1] of set) { const w = x1 - x0, d = z1 - z0, o = new T3.Mesh(new T3.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, .05, (z0 + z1) / 2), m); o.renderOrder = 1; to.add(o);
        const long = w > d, L = long ? w : d, T = long ? d : w; for (let i = 0; i <= T / .58; i++) { const q = -T / 2 + i * .58; long ? g.box(L, .05, .1, (x0 + x1) / 2, .02, z0 + T / 2 + q, dark) : g.box(.1, .05, L, x0 + T / 2 + q, .02, (z0 + z1) / 2, dark); } for (let i = 0; i <= L / 2.8; i++) { const q = i * 2.8; long ? g.box(.16, .055, T, x0 + q, .025, (z0 + z1) / 2, rust) : g.box(T, .055, .16, (x0 + x1) / 2, .025, z0 + q, rust); } }
      return u; }); put(to, g, mI, false); }

  /* the river under everything */
  W.river = { value: 0 }; const rv = new T3.Mesh(new T3.PlaneGeometry(200, 260), addShader('varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', NOISE + 'uniform float uTime,uOff;varying vec3 w;void main(){vec2 p=vec2(w.x,w.z-uOff);float a=fb(p*.13+vec2(uTime*.05,-uTime*.12)),b=fb(p*.42+vec2(-uTime*.08,-uTime*.3)+a*2.);float crust=smoothstep(.38,.62,a*.55+b*.45);vec3 c=mix(vec3(1.5,.42,.06),vec3(.05,.014,.01),crust);float s=ns(vec2(p.x*2.6,p.y*1.5-uTime*.6));c+=vec3(.9,.55,.25)*step(.93,s)*(1.-crust*.6);float d=distance(w,cameraPosition);gl_FragColor=vec4(mix(vec3(.007,.0014,.0009),c,exp(-d*d*.0009)),1.);}', { uOff: W.river }, { transparent: false, depthWrite: true, blending: T3.NoBlending, side: T3.FrontSide })); rv.rotation.x = -Math.PI / 2; rv.position.set(0, -2.2, -700); box.add(rv);
  /* the banks: columns of basalt, the same every sixty metres, so that they can go by for ever */
  let g = new Geo(3); for (let i = 0; i < 88; i++) { const s = i % 2 ? 1 : -1, x = s * sr(24, 46), z = Math.floor(i / 6) * 4.2 % 60 + sr(-2, 2); hex(g, x, z, sr(1, 2.4), -4, (Math.abs(x) - 20) * sr(.2, .75)); } const bank = put(B, g, mR, false); for (const z of [-820, -760, -640]) { const o = bank.clone(); o.position.z = z; B.add(o); } bank.position.z = -700;

  /* chains as thick as a man */
  const chain = (g, a, b, n, r, sag) => { const A = V3(...a), D = V3(...b).sub(A), q = new T3.Quaternion().setFromUnitVectors(V3(0, 1, 0), D.clone().normalize()), tw = new T3.Quaternion().setFromAxisAngle(V3(0, 1, 0), 1.571); for (let i = 0; i <= n; i++) { const p = A.clone().addScaledVector(D, i / n); p.y -= Math.sin(i / n * Math.PI) * sag; g.add(new T3.TorusGeometry(r, r * .27, 6, 10), { p: p.toArray(), q: i % 2 ? q.clone().multiply(tw) : q, s: [.75, 1.25, 1] }, rust); } };
  g = new Geo(1); const pillars = new Geo(2.6); for (const s of [-1, 1]) { chain(g, [s * 10, 5.6, -634.5], [s * 10, 5.6, -660.5], 13, .85, 2.6); for (const z of [-634, -661]) { pillars.add(Cy(.7, .85, 7, 6), { cyl: .8, p: [s * 10, 3.5, z] }, stone[2]); g.add(Cy(.88, .88, .3, 12), { p: [s * 10, 5.4, z] }, rust).add(Cy(.92, .92, .2, 12), { p: [s * 10, 1, z] }, rust); } } put(S, pillars, mR);
  chain(g, [-3.4, .4, -672.6], [-6, .5, -674], 3, .3, .2); chain(g, [3.4, .4, -672.6], [6, .5, -674], 3, .3, .2); put(S, g, mI);

  /* the barge */
  g = new Geo(1.6); const [, , bz0, bz1] = PIT.barge, bz = (bz0 + bz1) / 2; g.box(12.8, 1.9, 19.4, 0, -.97, bz, '#4c403b').box(13.3, .3, 19.9, 0, -.4, bz, dark); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) g.add(Sp(.09, 6), { p: [s * 6.66, -.4, bz0 + 1.2 + i * 2.1] }, rust);
  const rail = (x0, z0, x1, z1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.9)); for (const y of [.5, .92]) g.bar([x0, y, z0], [x1, y, z1], .09, .09, rust); for (let i = 0; i <= n; i++) g.box(.13, 1, .13, x0 + (x1 - x0) * i / n, .46, z0 + (z1 - z0) * i / n, dark); };
  for (const s of [-1, 1]) { rail(s * 6.25, bz0 - .1, s * 6.25, bz1 + .1); rail(s * 6.25, bz0 - .1, s * 4.2, bz0 - .1); rail(s * 6.25, bz1 + .1, s * 3.2, bz1 + .1); } g.add(Cy(.24, .3, 1.5, 10), { p: [0, .75, -691] }, rust).add(Cy(.34, .34, .14, 10), { p: [0, 1.5, -691] }, dark).add(Cy(.36, .36, .12, 10), { p: [0, .5, -691] }, dark); put(box, g, mI);
  g = new Geo(1); chain(g, [0, 1.1, -691.4], [0, -2, -703], 9, .42, .5); W.tether = put(box, g, mI); for (const [x, z] of [[-6, -674], [6, -674], [-6, -691.8], [6, -691.8]]) light(x, 1.7, z, 22, hot); g = new Geo(); for (const [x, z] of [[-6.25, -673.1], [6.25, -673.1], [-6.25, -691.9], [6.25, -691.9]]) g.add(new T3.IcosahedronGeometry(.17, 1), { p: [x, 1.2, z] }, '#ff8a30', 1.7); put(box, g, glow, false);

  /* the gate that was never locked, and a cooler light behind it */
  g = new Geo(1); g.box(4.6, 1.2, 3, WICKET.x, -.62, WICKET.z - 1.4, dark).arch(WICKET.x, 2.4, WICKET.z - .7, 1.7, 'x', .4, .5, rust, 7, 1.3); for (const s of [-1, 1]) g.box(.4, 2.5, .5, WICKET.x + s * 1.7, 1.2, WICKET.z - .7, rust); for (let i = 0; i < 6; i++) g.bar([WICKET.x - 1.6, .1, WICKET.z - .3 + i * .26], [WICKET.x - 1.6, 3.1, WICKET.z - .3 + i * .26], .06, .06, dark); for (const y of [.5, 2.7]) g.box(.09, .09, 1.6, WICKET.x - 1.6, y, WICKET.z + .35, dark); // it stands open
  const pale = new T3.Mesh(new T3.PlaneGeometry(3.4, 4.6), addShader(UVV, NOISE + 'uniform float uTime;varying vec2 vU;void main(){vec2 p=vU*2.-1.;gl_FragColor=vec4(vec3(.5,.66,.9)*smoothstep(1.,.1,length(p*vec2(1.,.8)))*(.5+.3*fb(p*2.+uTime*.1)),1.);}')); pale.position.set(WICKET.x, 2.1, WICKET.z - .8); N.add(pale); W.pitLights = [[light(WICKET.x, 2.2, WICKET.z + .8, 26, { col: '#a8c8f0', altar: true })], []]; // [north, south], lit only while their shore is there

  /* the furnace door */
  g.arch(0, 4.4, -781.6, 5.4, 'x', .9, 1.2, rust, 11, 1.15); for (const s of [-1, 1]) g.box(1.1, 4.6, 1.4, s * 5.4, 2.3, -781.6, rust).box(1.6, .5, 1.8, s * 5.4, .25, -781.6, dark); g.box(9.6, .7, 1.6, 0, .35, -780.6, dark); for (let i = -4; i <= 4; i++) g.box(.12, 1.1, .12, i * 1.1, .9, -779.9, dark); for (const s of [-1, 1]) for (const y of [1.6, 4]) g.box(1.6, .24, .3, s * 6.4, y, -780.8, dark); put(N, g, mI);
  W.maw = { value: .4 }; const maw = new T3.Mesh(new T3.PlaneGeometry(10.4, 10), addShader(UVV, NOISE + 'uniform float uTime,uK;varying vec2 vU;void main(){vec2 p=vU*vec2(3.,2.6);float n=fb(p+vec2(0.,-uTime*1.1)+fb(p*1.7-vec2(0.,uTime*1.6)));float f=smoothstep(.25,.9,n+(1.-vU.y)*.55-.12);float e=smoothstep(0.,.12,min(vU.x,1.-vU.x))*smoothstep(1.,.75,vU.y);gl_FragColor=vec4(mix(vec3(.55,.06,.01),vec3(1.1,.42,.09),f*f)*f*e*(.6+uK),1.);}', { uK: W.maw })); maw.position.set(0, 4.8, -781.9); N.add(maw);
  g = new Geo(3); for (let i = 0; i < 60; i++) { const a = -1.75 + i / 59 * 3.5, r = sr(19, 25); const x = Math.sin(a) * r, z = -764 - Math.cos(a) * r * .95; if (Math.abs(x) < 6.6 && z < -780 || inside(x, z, 1.2)) continue; hex(g, x, z, sr(1, 1.8), -4, 3 + Math.cos(a) * sr(5, 11)); } for (const x of [-13, 13]) hex(g, x, -778, 1.3, 0, 9); put(N, g, mR);

  /* the line: everyone from tonight, up to forty */
  g = new Geo(); g.add(Cy(.13, .33, 1.3, 7), { p: [0, .65, 0] }, '#5e544e').add(new T3.IcosahedronGeometry(.17, 1), { p: [0, 1.42, .03], s: [.9, 1.1, 1] }, '#7d7068').add(Cy(.03, .24, .36, 7), { p: [0, 1.5, -.05], r: [-.25, 0, 0] }, '#4a413c'); for (const s of [-1, 1]) g.box(.1, .55, .14, s * .22, .95, .06, '#544a45', 0, [-.2, 0, s * .12]);
  const geo = g.build(); W.line = new T3.InstancedMesh(geo, new T3.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), 40); W.line.frustumCulled = false; W.line.receiveShadow = true; W.line.count = 0; N.add(W.line);
  W.lineAt = Array.from({ length: 40 }, (_, i) => { const s = i % 4 < 2 ? -1 : 1; return { x: s * (6.6 + i % 2 * 1.4 + sr(-.15, .15)), z: -709 - Math.floor(i / 4) * 2.4 + sr(-.35, .35), r: Math.PI + sr(-.3, .3), k: sr(.92, 1.06), q: sr() }; });

  /* light from below */
  for (const [x, z] of [[-6, -626], [6, -626], [-13, -638], [13, -638], [-13, -648], [13, -648], [-13, -658], [13, -658], [0, -645], [0, -655]]) W.pitLights[1].push(light(x, 1.5, z, 26, hot)); for (const z of [-664, -671]) W.pitLights[1].push(light(z < -667 ? 3 : -3, 1.4, z, 20, hot));
  for (const [x, z, i] of [[-4, -698, 22], [4, -698, 22], [-16, -724, 26], [16, -724, 26], [16, -710, 26], [-8, -706, 22], [8, -731, 24], [-8, -731, 24], [0, -718, 26], [3, -740, 20], [-3, -740, 20], [-15, -752, 28], [15, -752, 28], [-15, -766, 28], [15, -766, 28], [0, -758, 24]]) W.pitLights[0].push(light(x, 1.6, z, i, hot)); W.pitLights[0].push(light(0, 4, -777, 70, { col: '#ff8a3a', altar: true })); for (const l of W.pitLights.flat()) l.i0 = l.i;
}

/* ================= Act V: the rules of the furnace ================= */
const over = (r, q) => q.x > r[0] && q.x < r[1] && q.z > r[2] && q.z < r[3];
function erupt(A, room, i, warn = BEAT[room].warn) { // one set of lanes: they glow, then they burn
  A.W.fires.push({ room, i, warn, t: 0, lit: false, hit: new Set() }); A.sfx('breath'); for (const [x0, x1, z0, z1] of BREATH[room][i]) A.mark((x0 + x1) / 2, (z0 + z1) / 2, { k: 1, w: x1 - x0, l: z1 - z0, dur: warn, c: '#ff7a28' });
}
function fires(A, dt) {
  const { G, W, P, hurt, emit, sfx } = A; for (const f of W.fires) { f.t += dt; if (f.t < f.warn) continue; const set = BREATH[f.room][f.i];
    if (!f.lit) { f.lit = true; sfx('flare'); G.shake = Math.max(G.shake, .12); for (const [x0, x1, z0, z1] of set) { const n = Math.ceil((x1 - x0) * (z1 - z0) / 5); for (let i = 0; i < n; i++) { const x = rnd(x0, x1), z = rnd(z0, z1); if (Math.hypot(x - P.x, z - P.z) < 20) emit(0, 3, x, .1, z, { c: i % 3 ? '#ff7a20' : '#ffb850', r: .8, s: .5, y0: 3, y1: 8, g: 0, t: .6, z: .4 }); } } }
    for (const e of [P, ...G.ents]) if (!e.dead && !e.boss && !f.hit.has(e) && !(e === P && P.inv > 0) && !(e.neutral && !e.done) && set.some(r => over(r, e))) { f.hit.add(e); hurt(e, e.side ? 90 : 40, null); } }
  W.fires = W.fires.filter(f => f.t < f.warn + BURN);
}
function breathe(A, dt) { // while the player is where the floor keeps time; in the mouth only its keeper calls the lanes
  const { W, P, say } = A, k = W.ride.state === 1 ? 'barge' : !W.ride.state && P.z > -662 ? 'terrace' : ''; if (k !== W.beat.k) W.beat = { k, t: .6, i: 0 }; if (!k) return;
  if ((W.beat.t -= dt) <= 0) { W.beat.t += BEAT[k].turn; erupt(A, k, W.beat.i++ % BREATH[k].length); if (k === 'terrace' && !W.told5 && W.beat.i > 2) { W.told5 = true; say('The floor breathes', 'Watch the grates. Everything here steps in time.', 4); } }
}
function cast(A) { // the chain is cut and the barge goes
  const { G, W, P, sfx, say, burst } = A; Object.assign(W.ride, { state: 1, t: 0, n: 0 }); sfx('chain'); sfx('boom'); G.shake = .6; burst(0, -691, '#ff8a30', 90); say('The river takes it', 'There is nowhere to go but the deck.', 3.5);
  for (const e of G.ents) if (!e.dead && e.z > -673) { if (!e.side && !(e.neutral && !e.done)) { e.x = clamp(P.x, -5, 5); e.z = P.z + .8; } else if (e.z < -661) { e.x = 0; e.z = -658; } } // servants come aboard; whoever was on the jetty is left behind
}
function ride(A, dt) {
  const { G, W, spawn, emit, sfx, say } = A, r = W.ride; if (r.state !== 1) return; r.t = Math.min(RIDE.len, r.t + dt);
  while (r.n < RIDE.u.length && r.t >= RIDE.u[r.n].t) { sfx('chain'); for (const [t, x, z, o] of RIDE.u[r.n].u) { spawn(t, x, z, 1, { awake: true, rise: 0, ride: true, cd: 1.2, ...o }); emit(0, 22, x, .4, z, { c: '#ff8a40', s: 2, y1: 5, t: .8, z: .24 }); } r.n++; }
  if (r.t < RIDE.len || G.ents.some(e => e.ride && !e.dead)) return; r.state = 2; W.fires = []; G.cp = { x: 0, z: -695 }; G.dirty = true; sfx('boom'); G.shake = .8; say('Nobody was guarding the shore', 'Who would want to come this way?', 4);
}
const barred = ({ G }) => G.ents.some(e => e.side && !e.dead && PACKS[e.pack]?.line); // those who keep the line in order
function theLine(A) { const { G, P, dialog, say, sfx } = A; dialog(QUEUED.h, QUEUED.p, Object.entries(QUEUED.o).map(([k, [a, d, f, h, p]]) => [a, d, () => { f(P); G.told.line = k; G.cp = { x: 0, z: -709 }; G.dirty = true; sfx(k === 'burn' ? 'fire' : 'bell'); say(h, p, 4.5); }])); }
function stoker(A, e, dt, sl) {
  const { G, W, P, say, spawn, hurt, after, emit, mark, slash, sfx, blaze, burst, dist, ang, wrap, move, inRoom } = A;
  if (G.intro) { e.mv = 0; return; } const d = dist(e, P), a = ang(e, P), ph = e.hp > e.max * .66 ? 1 : e.hp > e.max * .33 ? 2 : 3, live = () => G.boss === e && !e.dead && G.mode === 'play';
  if (ph !== e.ph3) { e.ph3 = ph; e.atk = -1; e.cd = 1.4; e.open = 0; sfx('bell'); sfx('fire'); G.shake = .6; mark(e.x, e.z, { k: 2, r: 10, dur: .7, c: '#ff8a40' }); say(...ph === 2 ? ['He puts his back into it', '“I was the first one they sent. Nobody was here. It was cold.”'] : ['He opens the door all the way', '“Nobody told me I could stop.”'], 4); return; }
  if (e.open > 0) { e.open -= dt; e.mv = 0; return; } // the shovel is on the floor
  if (e.atk >= 0) {
    e.mv = 0; e.atk += dt / e.dur * sl; if (e.mvk === 'shovel' && e.atk < .3) e.dir += wrap(a - e.dir) * dt * 2;
    if (!e.done && e.atk > .5) { e.done = true;
      if (e.mvk === 'shovel') { sfx('swing'); sfx('boom'); G.shake = .5; slash(e.x, e.z, e.dir, 5.8, '#ff9a50', e.combo === 1, 1.3); for (const q of [P, ...G.ents.filter(q => !q.side)]) if (!q.dead && dist(e, q) < 5.6 && Math.abs(wrap(ang(e, q) - e.dir)) < 1.2) hurt(q, e.dmg, e, { kb: 9 }); }
      if (e.mvk === 'coals') for (let i = 0; i < 3; i++) after(i * .4, () => { if (!live()) return; const x = P.x, z = P.z; mark(x, z, { r: 2, dur: 1, c: '#ff8a30' }); after(1, () => { if (!live()) return; sfx('fire'); burst(x, z, '#ff8a30', 80); emit(0, 40, x, 3, z, { c: '#ff8a30', s: 3, y0: -2, y1: 4, t: .6, z: .34 }); for (const q of [P, ...G.ents.filter(q => !q.side)]) if (!q.dead && Math.hypot(q.x - x, q.z - z) < 2.2) hurt(q, 46, null); blaze(x, z, 1.6, 3, { foe: 0 }); }); });
      if (e.mvk === 'stoke') { sfx('boom'); G.shake = .4; erupt(A, 'mouth', 0); after(ph === 3 ? 2.4 : 3.2, () => { if (live()) erupt(A, 'mouth', 1); }); }
      if (e.mvk === 'cinders') { sfx('bell'); for (let i = 0; i < 3; i++) { const b = e.dir + 1.571 + i * 1.571, x = clamp(e.x + Math.sin(b) * 6, -15, 15), z = clamp(e.z + Math.cos(b) * 6, -776, -747); if (inRoom(x, z)) { spawn('cinder', x, z, 1, { awake: true, rise: 0, xp: 8, cd: .8 }); emit(0, 20, x, .5, z, { c: '#ff8a40', s: 2, y1: 5, t: .8, z: .24 }); } } } }
    if (e.atk >= 1) { e.atk = -1; e.cd = rnd(.7, 1.3) / (ph === 3 ? 1.25 : 1); } return;
  }
  e.cd -= dt * sl; e.dir += wrap(a - e.dir) * Math.min(1, dt * 3.2); e.mv = d > 4.4 ? 1 : 0; if (e.mv) move(e, Math.sin(a) * e.spd * sl * dt, Math.cos(a) * e.spd * sl * dt);
  if (e.cd > 0) return; const o = d < 6 ? ['shovel', 'shovel', 'stoke', 'coals'] : ['coals', 'stoke', 'coals', 'stoke']; if (ph > 1) o.push('cinders'); if (ph > 2) o.push('door');
  const can = o.filter(k => !(k === 'stoke' && W.fires.length) && !(k === 'cinders' && G.ents.filter(q => q.type === 'cinder' && !q.dead).length > 2)); let k = pickOf(can); if (k === e.mvk) k = pickOf(can);
  Object.assign(e, { mvk: k, atk: 0, done: false, cast: k === 'cinders' || k === 'door', combo: k === 'shovel' ? Math.random() * 2 | 0 : 2, dir: a, dur: k === 'door' ? 2.4 : 1.6 });
  if (k === 'shovel') mark(e.x + Math.sin(a) * 2.8, e.z + Math.cos(a) * 2.8, { r: 3.6, dur: .8, c: '#ffb648' });
  if (k === 'cinders') mark(e.x, e.z, { k: 2, r: 8, dur: .8, c: '#ff8a40' });
  if (k === 'door') { if (!e.said) { e.said = true; say('The door opens', '', 1.6); } sfx('bell'); W.maw.value = 2; mark(e.x, e.z, { r: 6.4, dur: 1.7, c: '#ff8a40' }); G.zones.push({ kind: 'weigh', e, x: e.x, z: e.z, t: 1.7, dmg: 58, c: '#ff8a40' }); }
}
const lineM = new T3.Matrix4(), lineQ = new T3.Quaternion(), lineS = V3(), lineP = V3(), UP = V3(0, 1, 0);
ACT[5] = {
  group: ['pit'], build: buildPit,
  init(W) { W.ride = { state: 0, t: 0, n: 0 }; W.fires = []; W.beat = { k: '', t: 0, i: 0 }; }, // ride: 0 waits at the jetty, 1 on the river, 2 has landed
  look: { moon: ['#ff7a3a', '#ff7a3a', 0], moonI: 2, moonAt: [-6, 28, 12], hemi: ['#7a4a38', '#7a4a38', 0], hemiI: 1.7, fog: ['#140604', '#140604', 0], fogD: .032, lightK: 1.15, sin: () => .6 },
  chords: [[65.41, 98, 130.81, 155.56, 196], [69.3, 103.83, 138.59, 174.61, 207.65], [65.41, 98, 155.56, 196, 261.63], [58.27, 87.31, 138.59, 174.61, 233.08], [51.91, 155.56, 207.65, 261.63, 311.13], [43.65, 130.81, 174.61, 207.65, 261.63], [69.3, 103.83, 174.61, 207.65, 277.18], [49, 146.83, 196, 246.94, 349.23]], // C minor, leaning on the flat second
  locked: ({ W }, k) => k === 'jetty' ? W.ride.state > 0 : k === 'shore' && W.ride.state !== 2,
  enter({ W }, s) { W.fires = []; if (!s) Object.assign(W.ride, { state: 0, t: 0, n: 0 }); },
  signs: ({ G, W }) => !W.ride.state ? [{ x: RIDE.x, z: RIDE.z, on: true, name: 'The chain' }] : W.ride.state === 2 && !G.told.line ? [{ ...QUEUE, on: true, name: '' }] : [],
  objective(A) { const { G, W, P } = A, r = W.ride;
    if (G.boss) return ['Kill the Stoker', G.boss]; if (!r.state) return P.z > -672 ? ['Go on down', { x: 0, z: P.z > -655 ? -659 : -676 }] : ['Cut the chain', RIDE];
    if (r.state === 1) return [r.t < RIDE.len ? `Hold the deck, ${r.t / RIDE.len * 100 | 0}%` : 'Clear the deck', null];
    if (barred(A)) return ['Clear the way', { x: 0, z: P.z > -708 ? -712 : -722 }]; return G.told.line || P.z < -735 ? ['Go in to the fire', { x: 0, z: P.z > -744 ? -748 : -760 }] : ['Look at the line', QUEUE]; },
  usable(A) { const { G, W, P } = A, at = (o, r) => Math.hypot(P.x - o.x, P.z - o.z) < r; if (!W.ride.state && at(RIDE, 2.8)) return { t: 'Cut the chain', f: () => cast(A) }; return W.ride.state === 2 && !G.told.line && at(QUEUE, 3.4) ? barred(A) ? { t: 'Clear the way first', no: 1 } : { t: 'Look at the line', f: () => theLine(A) } : null; },
  update(A, dt) { const { G, W, P } = A; if (!W.ride.state && P.z < -664 && G.cp.z > -669) { G.cp = { x: 0, z: -670 }; G.dirty = true; } W.lineOb.forEach((o, i) => o.x = G.told.line && G.told.line !== 'stand' ? 999 : (i ? 1 : -1) * LINE[0]); breathe(A, dt); ride(A, dt); fires(A, dt); },
  blew(A, e) { const { G, sfx, say, dist } = A, b = G.boss; if (!b || b.dead || G.intro || b.open > 0 || dist(b, e) > 2.4 + b.r) return; b.open = 3; b.atk = -1; b.cd = .5; sfx('chain'); G.shake = .6; G.zones = G.zones.filter(z => z.kind !== 'weigh'); if (!b.told) { b.told = true; say('He drops the shovel', 'Now.', 2); } }, // his own fire is what he does not expect
  visuals(A, dt, tt) { const { G, W, P } = A, r = W.ride, s = r.state === 1 ? r.t * RIDE.v : r.state ? RIDE.len * RIDE.v : 0;
    W.pitS.visible = s < 60; W.pitS.position.z = s; W.pitN.visible = r.state === 2 || s > (RIDE.len - 11) * RIDE.v; W.pitN.position.z = s - (r.state ? RIDE.len * RIDE.v : 0); W.pitB.position.z = s % 60; W.river.value = s; W.tether.visible = !r.state;
    for (const [i, on] of [[0, r.state === 2], [1, !r.state]]) for (const l of W.pitLights[i]) l.i += ((on ? l.i0 : 0) - l.i) * Math.min(1, dt * 3);
    for (const e of G.ents) if (e.side && (r.state === 2 ? e.z > -672 : e.z < -704 || r.state && e.z > -672)) e.rig.root.visible = false; // the other shore is not there to stand on
    for (const k in W.lanes) W.lanes[k].forEach((u, i) => { let w = 0, f = 0; for (const q of W.fires) if (q.room === k && q.i === i) { w = Math.max(w, clamp(q.t / q.warn)); if (q.lit) f = 1; } u.uK.value += ((f ? 1 : w) - u.uK.value) * Math.min(1, dt * (w ? 14 : 3)); u.uF.value += (f - u.uF.value) * Math.min(1, dt * (f ? 20 : 5)); });
    W.maw.value += ((G.boss?.ph3 > 2 ? .9 : .4) - W.maw.value) * Math.min(1, dt * .8);
    const how = G.told.line, L = W.line; W.lineT = how === 'open' || how === 'burn' ? (W.lineT ?? (P && P.z < -745 || r.state !== 2 ? 1e9 : 0)) + dt : 0; L.count = Math.min(40, G.kills); // the first one goes, then all at once; or one after another, to the fire
    for (let i = 0; i < L.count; i++) { const h = W.lineAt[i]; let k = 0, x = h.x, z = h.z, y = 0; if (W.lineT) { k = how === 'open' ? clamp((W.lineT - (i ? 2 + h.q * .8 : .3)) / 1.8) : clamp((W.lineT - i * .7) / 7); const [tx, tz] = how === 'open' ? [WICKET.x, WICKET.z] : [0, -745]; x += (tx - x) * k; z += (tz - z) * k; if (how === 'open') y = Math.sin(k * Math.PI) * 1.6; } const c = Math.max(.0001, h.k * (k > .85 ? (1 - k) / .15 : 1)); lineM.compose(lineP.set(x, y, z), lineQ.setFromAxisAngle(UP, k ? Math.atan2(x - h.x, z - h.z) : h.r + Math.sin(tt * .3 + h.q * 6) * .08), lineS.set(c, c, c)); L.setMatrixAt(i, lineM); } L.instanceMatrix.needsUpdate = true; },
  boss: { stoker },
  woke({ W }) { W.fires = []; },
  won(A) { A.W.fires = []; A.after(1.2, () => A.say('The fire goes on without him', 'It only needed letters.', 3)); },
  died({ G, W }) { W.fires = []; W.beat.k = ''; if (W.ride.state !== 1) return; Object.assign(W.ride, { state: 0, t: 0, n: 0 }); for (const e of G.ents) if (e.ride) e.dead = e.gone = true; },
  save: ({ W }) => ({ ride: W.ride.state === 2 ? 1 : 0 }), // a ride that is not over has not happened
  restore({ W }, s) { Object.assign(W.ride, { state: s.ride ? 2 : 0, t: 0, n: 0 }); },
  reset({ W }) { Object.assign(W.ride, { state: 0, t: 0, n: 0 }); W.fires = []; W.told5 = false; W.beat = { k: '', t: 0, i: 0 }; }
};
