// Act III, behind the last door: broken islands under a black sun, two choirs, and an empty chair. North is -z.
Object.assign(ROOMS, { sill: [-8, 8, -318, -300.5], span1: [-1.7, 1.7, -331, -317], quire: [-14, 14, -357, -330], spanL: [-28, -13, -344.7, -341.3], spanR: [13, 28, -344.7, -341.3], isleL: [-44, -27, -352, -334], isleR: [27, 44, -352, -334], span2: [-1.7, 1.7, -373, -356], throne: [-15, 15, -404, -372] });
const HYMNS = [{ id: 0, x: -35.5, z: -343, name: 'The left choir' }, { id: 1, x: 35.5, z: -343, name: 'The right choir' }], HOLD = 5.6; // metres: how far from the book the player still speaks over it
function buildHeaven(W, { mC, glow, light, ob, box }) {
  const pale = new T3.Color(2.3, 2.25, 2.15), mR = stoneMat(pbr('rock'), { color: pale }), mL = stoneMat(pbr('lime'), { color: pale, roughness: .85 }), mF = new T3.MeshStandardMaterial({ ...pbr('floor'), color: new T3.Color(1.5, 1.5, 1.5), roughness: 1, metalness: 0, envMapIntensity: .8, vertexColors: true }); // the same stone, bleached
  W.choirs = []; W.shades = []; W.far = []; W.drift = []; seed = 131;
  const st = '#ddd6c8', dk = '#a49c8e', gd = '#c89a48', put = (g, m, cast) => { const o = g.mesh(m, cast); box.add(o); return o; }, pick = a => a[sr(0, a.length) | 0];

  /* islands: flags on top, torn masonry round the rim, a root of rock below */
  const isles = [ROOMS.sill, ROOMS.quire, ROOMS.isleL, ROOMS.isleR, ROOMS.throne]; let g = new Geo(3.4); for (const [a, b, c, d] of isles) g.add(new T3.PlaneGeometry(b - a + 1.4, d - c + 1.4), { p: [(a + b) / 2, 0, (c + d) / 2], r: [-Math.PI / 2, 0, 0] }, '#efe8da'); put(g, mF, false);
  g = new Geo(2.6); for (const [a, b, c, d] of isles) {
    const cx = (a + b) / 2, cz = (c + d) / 2, w = (b - a) / 2 + .7, l = (d - c) / 2 + .7; g.box(w * 2, 1, l * 2, cx, -.52, cz, dk);
    for (let k = 0; k < 3; k++) g.add(Cy(1.3 - k * .3, 1.0 - k * .32, 4, 9), { p: [cx + sr(-1, 1), -3 - k * 3.6, cz + sr(-1, 1)], s: [w * (1 - k * .14), 1, l * (1 - k * .14)], r: [0, sr(0, 1), 0] }, k ? '#5f5a54' : '#7a746c');
    for (let q = 0; q < (w + l) * 2.2; q++) { const side = sr(0, 4) | 0, t = sr(-1, 1), o = sr(.1, 1), x = side < 2 ? cx + (side ? 1 : -1) * (w + o) : cx + t * w, z = side < 2 ? cz + t * l : cz + (side > 2 ? 1 : -1) * (l + o); if (Object.values(ROOMS).some(r => x > r[0] - .6 && x < r[1] + .6 && z > r[2] - .6 && z < r[3] + .6)) continue; g.box(sr(.6, 1.8), sr(.3, .8), sr(.6, 1.6), x, -.35 - o * sr(.2, .7), z, pick([st, dk, '#c0b8aa']), 0, [sr(-.12, .12), sr(-.5, .5), sr(-.12, .12)]); }
  } put(g, mR);
  g = new Geo(2.6); const slabs = ([a, b, c, d], n) => { const alongX = b - a > d - c; for (let i = 0; i < n; i++) { const t = (i + .5) / n; for (const s of [-.85, .85]) alongX ? g.box((b - a) / n * sr(.86, .97), .4, 1.66, a + (b - a) * t, -.2 + sr(-.05, .01), (c + d) / 2 + s, pick([st, '#cfc7b8']), 0, [sr(-.03, .03), sr(-.04, .04), 0]) : g.box(1.66, .4, (d - c) / n * sr(.86, .97), (a + b) / 2 + s, -.2 + sr(-.05, .01), c + (d - c) * t, pick([st, '#cfc7b8']), 0, [0, sr(-.04, .04), sr(-.03, .03)]); } }; slabs(ROOMS.span1, 9); slabs(ROOMS.spanL, 10); slabs(ROOMS.spanR, 10); put(g, mR);

  /* broken rails, columns that hold nothing, arches with no roof */
  g = new Geo(3); for (const [a, b, c, d] of isles) for (const x of [a - .3, b + .3]) for (let z = c + 1; z < d - .5; z += 2) { if (Math.abs(z + 343) < 3 || sr() < .4) continue; const h = sr(.5, 1); g.box(.34, h, sr(1, 1.8), x, h / 2, z, st); if (h > .85) g.box(.5, .14, 1.9, x, h, z, dk); }
  const col = (x, z, h) => { g.box(1.5, .4, 1.5, x, .2, z, dk); g.add(Cy(.5, .54, h, 18), { cyl: 1, p: [x, h / 2, z] }, st); for (let i = 0; i < 8; i++) { const a = i * .7854; g.add(Cy(.12, .12, h, 8), { cyl: .5, p: [x + Math.cos(a) * .5, h / 2, z + Math.sin(a) * .5] }, st); } if (h > 6) g.add(La([[.6, -.4], [.7, -.1], [1, .3], [1, .42]], 16), { cyl: 1, p: [x, h, z] }, dk); else g.add(new T3.IcosahedronGeometry(.55, 0), { p: [x, h, z], s: [1, .5, 1], r: [sr(), sr(), 0] }, st); ob(x, z, .1, .1, .68); };
  for (const s of [-1, 1]) { col(s * 6.4, -304, 7); col(s * 6.4, -311, s > 0 ? 7 : 3.4); col(s * 12.4, -332, s > 0 ? 2.6 : 7); col(s * 12.4, -354.6, 7); for (const z of [-376, -384, -392, -400]) col(s * 13, z, z === -384 && s < 0 ? 3 : 9); col(s * 42, -335.6, 5); col(s * 42, -350.4, 7); col(s * 29, -335.6, 7); col(s * 29, -350.4, 2.2); }
  g.arch(0, 7.3, -304, 6.4, 'x', .7, .8, st, 9, 1.15); g.arch(6.4, 7.3, -307.5, 3.5, 'z', .6, .7, st, 6, 1.15); for (const z of [-376, -392, -400]) g.arch(0, 9.3, z, 13, 'x', .8, .9, st, 11, 1.05); for (const s of [-1, 1]) g.arch(s * 13, 9.3, -396, 4, 'z', .7, .8, st, 6, 1.15); put(g, mL);

  /* witness stones: what stands south of one is hidden from the sun */
  g = new Geo(2.2); const sh = []; for (const [x, z] of [[-7.5, -336.5], [7.5, -338], [-6.5, -350.5], [7, -351], [-7.6, -380], [7.6, -380], [-7.6, -391.5], [7.6, -391.5]]) { g.box(3, 4.6, .8, x, 2.3, z, dk, 0, [0, sr(-.06, .06), sr(-.03, .03)]).box(3.4, .3, 1.2, x, .15, z, st).box(3.2, .3, 1, x, 4.7, z, st); g.box(.24, 2.2, .1, x, 2.8, z + .42, st).box(1.3, .22, .1, x, 3.2, z + .42, st); ob(x, z, 1.5, .4); sh.push([x, z]); W.shades.push({ x, z: z + 2.7, hx: 1.6, hz: 2.3 }); } put(g, mR);
  W.shadeMat = addShader(UVV, NOISE + 'uniform float uTime,uK;varying vec2 vU;void main(){vec2 p=abs(vU*2.-1.);float e=max(p.x,p.y),in1=smoothstep(1.,.8,e);float rim=smoothstep(.1,0.,abs(e-.9));gl_FragColor=vec4(mix(vec3(.012,.012,.02),vec3(1.4,1.,.5),rim*uK),in1*(.55+.25*uK)+rim*uK*.7);}', { uK: { value: 0 } }, { blending: T3.NormalBlending });
  for (const s of W.shades) { const m = new T3.Mesh(new T3.PlaneGeometry(s.hx * 2, s.hz * 2), W.shadeMat); m.rotation.x = -Math.PI / 2; m.position.set(s.x, .035, s.z); m.renderOrder = 1; box.add(m); }

  /* the door you came by, from the other side */
  g = new Geo(1.4); g.add(new T3.TorusGeometry(4.4, .5, 8, 44), { p: [0, 4.2, -300] }, '#6d5836'); for (let i = 0; i < 12; i++) { const a = i * .5236; g.add(Sp(.24, 8), { p: [Math.cos(a) * 4.4, 4.2 + Math.sin(a) * 4.4, -300.5] }, '#8a6f42'); } put(g, mL); const back = new T3.Mesh(new T3.CircleGeometry(4.1, 40), addShader(UVV, NOISE + 'uniform float uTime;varying vec2 vU;void main(){vec2 p=vU*2.-1.;float r=length(p);gl_FragColor=vec4(vec3(1.3,.32,.1)*fb(p*3.+uTime*.2)*smoothstep(1.,.3,r)*.8,1.);}', {}, { side: T3.FrontSide })); back.rotation.y = Math.PI; // seen only from the islands, so it never veils the camera
  back.position.set(0, 4.2, -300.1); box.add(back); light(0, 4, -302.5, 40, { col: '#ff8a50', altar: true });

  /* the choirs: a book on a stand, the ring it can be heard in, and stone singers */
  const beam = NOISE + 'uniform float uTime,uK;varying vec2 vU;void main(){float n=.55+.45*ns(vec2(vU.x*14.,vU.y*3.-uTime*.8));gl_FragColor=vec4(mix(vec3(1.,.84,.5),vec3(.9,.12,.05),uK)*n*pow(1.-vU.y,2.)*.32,1.);}', ring = 'uniform float uTime,uK,uOn;varying vec2 vU;void main(){vec2 p=vU*2.-1.;float r=length(p),a=atan(p.x,p.y)/6.2832+.5;float l=smoothstep(.022,0.,abs(r-.965)),f=step(a,uK);gl_FragColor=vec4(mix(vec3(1.,.8,.45),vec3(1.3,.2,.08),f)*(l*(.4+f)+step(r,.96)*f*.10)*(.35+uOn),1.);}';
  for (const H of HYMNS) {
    const s = Math.sign(H.x); g = new Geo(1.2); g.box(1.3, .25, 1.3, H.x, .12, H.z, st).add(Cy(.14, .2, 1.1, 10), { p: [H.x, .75, H.z] }, st).box(1, .1, .7, H.x, 1.36, H.z, dk, 0, [.35, 0, 0]); put(g, mR); g = new Geo(); for (const q of [-1, 1]) g.box(.44, .05, .6, H.x + q * .22, 1.44, H.z, '#e8dcc0', .12, [.35, 0, q * .12]); put(g, glow); ob(H.x, H.z, .4, .4);
    const bm = addShader(UVV, beam, { uK: { value: 0 } }), b = new T3.Mesh(new T3.CylinderGeometry(.6, .4, 10, 16, 1, true), bm); b.position.set(H.x, 6.4, H.z); box.add(b); const rm = addShader(UVV, ring, { uK: { value: 0 }, uOn: { value: 0 } }), r = new T3.Mesh(new T3.PlaneGeometry(HOLD * 2, HOLD * 2), rm); r.rotation.x = -Math.PI / 2; r.position.set(H.x, .05, H.z); box.add(r);
    for (const [dx, dz, ry] of [[6.6, -5, -2.2], [6.6, 5, -.9]]) { const a = makeRig('angel', W.stone, 1.35), x = H.x + s * dx, z = H.z + dz; for (let i = 0; i < 2; i++) animate(a, { mv: 0 }, 1, 9); a.head.rotation.x = -.5; a.root.position.set(x, .5, z); a.root.rotation.y = s * ry; box.add(a.root); W.far.push(a.root); box.add(new Geo(1.7).box(1.4, .5, 1.4, x, .25, z, dk).mesh(mR)); ob(x, z, .7); }
    W.choirs.push({ bm, rm, L: light(H.x, 2.6, H.z + 1, 56, { col: '#ffe0a0', altar: true }) });
  }

  /* the last bridge is only light, and only once nobody is singing */
  W.bridgeMat = addShader(UVV, NOISE + 'uniform float uTime,uK;varying vec2 vU;void main(){float n=fb(vec2(vU.x*3.,vU.y*14.-uTime*.4)),e=smoothstep(.12,0.,.5-abs(vU.x-.5)),on=smoothstep(vU.y,vU.y+.08,uK*1.1);float bar=smoothstep(.08,0.,abs(fract(vU.y*16.)-.5)*.5-.2);gl_FragColor=vec4(vec3(1.2,.95,.6)*(n*.35+e*.9+bar*.12)*on,1.);}', { uK: { value: 0 } });
  const br = new T3.Mesh(new T3.PlaneGeometry(3.6, 16.6), W.bridgeMat); br.rotation.x = -Math.PI / 2; br.position.set(0, .01, -364.4); box.add(br); light(0, 3, -364, 36, { col: '#ffe8bc' });

  /* the chair */
  g = new Geo(2.4); for (let i = 0; i < 4; i++) g.box(12 - i * 2, .3, 6 - i * 1.1, 0, .15 + i * .3, -401.4, st); g.box(5, 3.2, 3.4, 0, 2.8, -402.4, st).box(5.4, 11, .9, 0, 6.7, -404.2, st); for (const s of [-1, 1]) { g.box(.9, 2.6, 3.6, s * 2.6, 5, -402.3, dk).box(1, 12.6, 1.1, s * 2.9, 7.3, -404.2, dk).add(new T3.ConeGeometry(.75, 2.6, 4), { p: [s * 2.9, 14.8, -404.2], r: [0, .785, 0] }, dk); } g.arch(0, 11.4, -404.2, 2.7, 'x', .8, 1, st, 8, 1.3); put(g, mL); ob(0, -402.6, 5.6, 2.6);
  g = new Geo(); for (const s of [-1, 1]) g.box(.12, 9, .1, s * 2.2, 7, -403.7, gd, .12).add(Sp(.3, 12), { p: [s * 2.6, 6.5, -400.6] }, gd, .12); g.add(new T3.TorusGeometry(1.5, .07, 8, 48), { p: [0, 10, -403.65] }, gd, .3); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, l = i % 2 ? .7 : 1.3; g.add(Cy(0, .04, l, 5), { p: [Math.sin(a) * (1.65 + l / 2), 10 + Math.cos(a) * (1.65 + l / 2), -403.65], r: [0, 0, -a] }, gd, .3); } put(g, glow); g = new Geo(1.1); g.box(4.4, .08, 3, 0, 4.44, -402.2, '#5a0c14').box(2.4, .03, 27, 0, .02, -385.5, '#4a0d14'); for (const s of [-1, 1]) g.box(.1, .035, 27, s * 1.1, .024, -385.5, '#8a6a30'); put(g, mC, false); light(0, 5, -396, 70, { col: '#ffe4b4' });

  /* what has already broken off, still falling, very slowly */
  for (let i = 0; i < 22; i++) { const h = new Geo(2.2), s = sr(.6, 3.4), x = sr(-60, 60), z = sr(-425, -290); if (i % 3) h.add(new T3.IcosahedronGeometry(s, 0), { s: [1, sr(.4, .9), sr(.7, 1.2)] }, pick([dk, '#7a746c'])); else { h.add(Cy(.5, .5, s * 2, 14), { cyl: 1 }, st); h.box(1.5, .3, 1.5, 0, s, 0, dk); } const o = h.mesh(mR, false), low = Object.values(ROOMS).some(r => x > r[0] - 6 && x < r[1] + 6 && z > r[2] - 6 && z < r[3] + 6); o.position.set(x, low ? sr(-16, -9) : sr(-10, 9), z); o.rotation.set(sr(0, 6), sr(0, 6), sr(0, 6)); o.userData = { y: o.position.y, k: sr(.1, .4), q: sr(0, 6) }; box.add(o); W.drift.push(o); }

  /* lamps, though nobody lights them */
  g = new Geo(); for (const [x, z] of [[-4, -314], [4, -314], [-3, -333], [3, -333], [-11, -343], [11, -343], [-3.4, -354.6], [3.4, -354.6], [-31, -339], [31, -339], [-31, -347], [31, -347], [-5, -375], [5, -375], [-10.5, -386], [10.5, -386], [-10.5, -397], [10.5, -397]]) { if (Math.abs(x) === 11) { light(x, 2.4, z, 26, { col: '#ffe6bc' }); continue; } g.add(Cy(.05, .09, 1.5, 8), { p: [x, .75, z] }, gd, .02).add(new T3.TorusGeometry(.2, .025, 6, 20), { p: [x, 1.75, z] }, gd, .1).add(Sp(.1, 10), { p: [x, 1.75, z] }, '#fff0d0', 1.6); ob(x, z, .12); light(x, 2.1, z, 26, { col: '#ffe6bc' }); } put(g, glow);

  /* the sky: a sea of cloud below, and a sun that gives no light until it looks */
  W.sky3 = new T3.Mesh(new T3.SphereGeometry(180, 32, 24), new T3.ShaderMaterial({ uniforms: { uTime: shared.uTime, uK: { value: 0 }, uF: { value: 0 } }, side: T3.BackSide, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NOISE + `uniform float uTime,uK,uF;varying vec3 d;void main(){vec3 n=normalize(d),sd=normalize(vec3(0.,.22,-1.));float m=dot(n,sd),y=n.y;vec3 c=mix(vec3(.13,.12,.105),vec3(.018,.018,.024),smoothstep(-.05,.6,y));
    if(y<.05){vec2 q=n.xz/(.12-y);float f=fb(q*1.1+uTime*.02)*.6+fb(q*2.7-uTime*.015)*.4;c=mix(vec3(.035,.034,.036),vec3(.20,.185,.16),smoothstep(.3,.75,f))*smoothstep(-1.1,-.05,y)*(.55+.45*max(m,0.));c=mix(c,vec3(.13,.12,.105),smoothstep(-.12,.05,y));}
    else{float cl=fb(n.xz/(y+.25)*1.6+uTime*.01);c+=vec3(.05,.045,.035)*smoothstep(.45,.8,cl);}
    float a=acos(clamp(m,-1.,1.)),r=.2,an=atan(n.x-sd.x,n.y-sd.y),ray=.6+.4*ns(vec2(an*7.,uTime*.3));vec3 gold=mix(vec3(1.,.82,.55),vec3(1.4,1.25,1.),uK);c+=gold*(exp(-max(a-r,0.)*16.)*ray*(.8+uK*2.2)+exp(-max(a-r,0.)*3.5)*(.10+uK*.35))*step(r,a);float iris=smoothstep(.02,.0,abs(a-r*.42))*uK*3.+step(a,r*.16)*uK*4.;c=mix(c,gold*iris,step(a,r));gl_FragColor=vec4(c+gold*uF*.5,1.);}` })); box.add(W.sky3);
}

/* ================= Act III: the rules of the islands ================= */
function speak(A, h) { const { G, say, burst, sfx } = A; h.state = 1; h.p = 0; h.wait = 1; sfx('bell'); G.shake = .5; burst(h.x, h.z, '#ff5030', 150); say('You begin to speak', 'They will come to stop you. Stay inside the circle.', 4); }
function hymn(A, h, dt) { // state 1: the player holds the circle until p reaches 1
  const { G, P, spawn, kill, after, emit, inRoom } = A;
  const inside = !P.dead && Math.hypot(P.x - h.x, P.z - h.z) < HOLD; h.p = clamp(h.p + (inside ? dt / 20 : -dt / 45)); if ((h.wait -= dt) <= 0 && h.p < .92) { h.wait = 4.6; if (G.ents.filter(e => e.hymn === h.id && !e.dead).length < 5) CHORUS[h.id].forEach((t, i) => { const a = rnd(6.283), x = h.x + Math.sin(a) * 6.8, z = h.z + Math.cos(a) * 6.8; if (inRoom(x, z)) { spawn(t, x, z, 1, { awake: true, hymn: h.id, rise: 0, cd: 1 + i * .3 }); emit(0, 20, x, .3, z, { c: '#fff0c8', s: 1.4, y1: 5, t: .8, z: .2 }); } }); }
  if (h.p >= 1) { h.state = 2; for (const e of G.ents) if (e.hymn === h.id && !e.dead) { e.bursts = false; kill(e); } after(.9, () => voice(A, h)); }
}
function voice(A, h) { const { G, W, P, say, dialog, after, mark, burst, sfx } = A; const g = VOICES[h.id]; dialog(h.name, g.h, g.o.map(([a, d, f], way) => [a, d, () => { f(P); G.took.push(`voice.${h.id}.${way}`); G.cp = { x: h.x - Math.sign(h.x) * 3.2, z: h.z }; G.dirty = true; sfx('bell'); G.shake = .6; mark(h.x, h.z, { k: 2, r: 13, dur: 1, c: '#ff3018' }); burst(h.x, h.z, '#ff3018', 180); after(1.1, () => { if (W.hymns.some(q => q.state !== 2)) return say('Half the sky goes quiet', 'The other choir sings louder, across the way.'); W.bridge = true; sfx('boom'); G.shake = .6; say('Silence', 'Something that was holding its breath lets it go. There is a way across.', 4.5); }); }])); }
function mirror(A, e, dt, sl) { // the player's own quarrel, from the other side: quick, and with the player's own rites
  const { G, P, say, spawn, hurt, after, emit, mark, slash, burst, sfx, shoot, dist, ang, wrap, move, step } = A;
  if (G.intro) { e.mv = 0; return; } const d = dist(e, P), a = ang(e, P), ph = e.hp > e.max * .66 ? 1 : e.hp > e.max * .33 ? 2 : 3, live = () => G.boss === e && !e.dead && G.mode === 'play';
  if (ph !== e.ph3) { e.ph3 = ph; sfx('bell'); G.shake = .6; e.atk = -1; e.cd = 1.2; mark(e.x, e.z, { k: 2, r: 10, dur: .7, c: '#fff0c8' }); say(ph === 2 ? 'The sun opens' : 'There were always more of you', ph === 2 ? 'Stand behind the stones when it looks.' : '“Every time you said no, one of us said yes.”', 4); if (ph === 2) G.gz = 4; for (let i = 0; i < ph; i++) { const b = i * 6.283 / ph + 1; const x = clamp(e.x + Math.sin(b) * 5, -12, 12), z = clamp(e.z + Math.cos(b) * 5, -397, -374); spawn('echo_' + P.cls, x, z, 1, { awake: true, rise: 0 }); } return; }
  if (e.atk >= 0) {
    e.mv = 0; e.atk += dt / e.dur * sl;
    if (e.mvk === 'lunge') { if (e.atk < .3) e.dir = a; if (e.atk > .5 && e.atk < .74) { step(e, 30 * dt * sl); emit(0, 4, e.x, 1, e.z, { c: '#fff0c8', s: .6, z: .36, h: .8 }); if (!e.hitc && d < 2.2) { e.hitc = true; hurt(P, e.dmg * .9, e, { kb: 6 }); } } }
    if (e.mvk === 'flurry') { if (e.n < 3 && e.atk > .3 + e.n * .22) { e.n++; e.combo = e.n % 2; sfx('swing'); e.dir = a; step(e, 1); slash(e.x, e.z, a, 4.2, '#fff0c8', e.n % 2 === 1, 1.25); if (d < 4.1) hurt(P, e.dmg * .55, e); } }
    if (!e.done && e.atk > .5) { e.done = true;
      if (e.mvk === 'fan') for (const k of ph > 1 ? [0, .35] : [0]) after(k, () => { if (!live()) return; sfx('holy'); const b0 = ang(e, P); for (let i = -4; i <= 4; i++) { const b = b0 + (i + (k ? .5 : 0)) * .2; shoot({ x: e.x + Math.sin(b), z: e.z + Math.cos(b), vx: Math.sin(b) * 10.5, vz: Math.cos(b) * 10.5, side: 1, dmg: 26, c: '#ffe6a8', life: 2.4, sz: 1.3 }); } });
      if (e.mvk === 'rite') {
        if (P.cls === 'fallen') { sfx('fire'); G.shake = .6; burst(e.x, e.z, '#fff0c8', 200); mark(e.x, e.z, { k: 2, r: 7, dur: .5, c: '#fff0c8' }); emit(0, 130, e.x, .4, e.z, { c: '#ffe6a8', s: 11, s0: .6, y1: 5, t: .8, z: .4, g: -4 }); if (d < 6.5) hurt(P, 52, e, { kb: 11 }); }
        if (P.cls === 'strigoi') { sfx('boom'); G.zones.push({ kind: 'thirst', e, t: 2.6, k: 0 }); }
        if (P.cls === 'apostate') { sfx('boom'); for (let i = 0; i < 3; i++) after(i * .45, () => { if (!live()) return; const x = P.x, z = P.z; mark(x, z, { r: 2.6, dur: .7, c: '#ffe6a8' }); after(.7, () => { if (!live()) return; mark(x, z, { k: 3, r: 2.6, dur: 5, c: '#ffe6a8' }); G.zones.push({ kind: 'grace', x, z, r: 2.6, t: 5, k: 0 }); }); }); } } }
    if (e.atk >= 1) { e.atk = -1; e.cd = rnd(.45, .95) - ph * .08; } return;
  }
  e.cd -= dt * sl; e.dir += wrap(a - e.dir) * Math.min(1, dt * 7); const want = P.cls === 'apostate' ? 6.5 : 3; e.mv = d > want ? 1 : 0; if (e.mv) move(e, Math.sin(a) * e.spd * sl * dt, Math.cos(a) * e.spd * sl * dt); else { const q = a + 1.57 * (Math.sin(G.t * .7) > 0 ? 1 : -1); e.mv = .4; move(e, Math.sin(q) * dt * 2, Math.cos(q) * dt * 2); }
  if (e.cd > 0) return; const o = d < 5 ? ['flurry', 'flurry', 'rite', 'fan', 'lunge'] : ['lunge', 'fan', 'lunge', 'rite', 'fan']; let k = pickOf(o); if (k === e.mvk) k = pickOf(o);
  Object.assign(e, { mvk: k, atk: 0, done: false, hitc: false, n: 0, cast: k === 'rite' || k === 'fan', combo: 0, dir: a, dur: k === 'fan' ? 1.25 : 1.5 });
  if (k === 'lunge') mark(e.x + Math.sin(a) * 5.5, e.z + Math.cos(a) * 5.5, { k: 1, w: 2.6, l: 11, a: a + Math.PI, dur: .75, c: '#ffb648' }); if (k === 'flurry') mark(e.x + Math.sin(a) * 1.5, e.z + Math.cos(a) * 1.5, { r: 3.4, dur: .45, c: '#ffb648' }); if (k === 'rite' && P.cls !== 'apostate') mark(e.x, e.z, { r: 6.5, dur: .75, c: '#ffb648' });
}
/* the black sun: every so often it looks, and only the shade of a witness stone hides the player */
const GAZE = 13, gazing = ({ G, W, P }) => G.act === 3 && !P.dead && (P.z < -330 && P.z > -357 && Math.abs(P.x) < 14 && !W.bridge || !!G.boss && G.boss.ph3 > 1), shaded = ({ W }, q) => W.shades.some(s => Math.abs(q.x - s.x) < s.hx && Math.abs(q.z - s.z) < s.hz);
function gaze(A, dt) {
  const { G, P, say, hurt, emit, sfx } = A;
  if (!gazing(A)) { G.gz = Math.min(G.gz, GAZE - 5); if (G.gz > 0) G.gz -= dt; return; } const was = G.gz; G.gz += dt; if (was < GAZE - 3 && G.gz >= GAZE - 3) { sfx('bell'); if (!G.toldGaze) { G.toldGaze = true; say('It is about to look', 'Get behind a stone, into the shade.', 3); } }
  if (G.gz >= GAZE) { G.gz = 0; G.flash = 1; sfx('holy'); sfx('boom'); G.shake = Math.max(G.shake, .4); if (!shaded(A, P) && P.inv <= 0) { hurt(P, 60, null); emit(0, 40, P.x, 1, P.z, { c: '#fff0c8', s: 3, y1: 6, t: .8, z: .3, h: .8 }); } }
}
ACT[3] = {
  flat: true, group: ['heaven'], build: buildHeaven,
  init(W) { W.hymns = HYMNS.map(h => ({ ...h, state: 0, p: 0, wait: 0 })); W.bridge = false; },
  look: { moon: ['#ffe9c8', '#ffe9c8', 0], moonI: ({ G, W, calm }) => 2 + W.sky3.material.uniforms.uK.value * 3 + G.flash * (calm ? 2 : 7), moonAt: [3, 19, -24], hemi: ['#b8ad9c', '#b8ad9c', 0], hemiI: ({ G, calm }) => 1.25 + G.flash * (calm ? .5 : 2),
    fog: ['#1f1c18', '#1f1c18', 0], fogD: .017, lightK: .6, sin: ({ W }) => .12 + W.hymns.filter(h => h.state === 2).length * .12 },
  chords: [[73.42, 293.66, 369.99, 440, 587.33], [82.41, 246.94, 369.99, 493.88, 587.33], [98, 293.66, 369.99, 493.88, 587.33], [92.5, 277.18, 369.99, 440, 554.37], [73.42, 293.66, 392, 440, 659.25], [61.74, 246.94, 369.99, 440, 587.33], [98, 246.94, 293.66, 392, 554.37], [110, 220, 293.66, 329.63, 554.37]], // the hymn, in D major, that nobody stops
  locked: ({ W }, k) => (k === 'span2' || k === 'throne') && !W.bridge,
  signs: ({ W }) => W.hymns.map(h => ({ x: h.x, z: h.z, on: h.state !== 2, name: h.name })),
  objective(A) { const { G, W, P, dist } = A;
    if (G.chair) return ['Decide about the chair', null]; if (G.boss) return ['Kill the one who stayed', G.boss]; if (W.bridge) return ['Cross to the chair', Math.abs(P.x) > 13 ? { x: 0, z: -343 } : { x: 0, z: P.z > -353 ? -355 : -380 }]; const h = W.hymns.find(h => h.state === 1); if (h) return [`Keep speaking, ${h.p * 100 | 0}%`, h]; const q = W.hymns.filter(h => h.state !== 2).sort((a, b) => dist(P, a) - dist(P, b)); return [`Silence the choirs, ${2 - q.length} of 2`, P.z > -330 ? { x: 0, z: -336 } : q[0] || null]; },
  usable(A) { const { W, P } = A; for (const h of W.hymns) if (!h.state && Math.hypot(P.x - h.x, P.z - h.z) < 2.8) return { t: 'Speak over the hymn', f: () => speak(A, h) }; return null; },
  update(A, dt) { gaze(A, dt); for (const h of A.W.hymns) if (h.state === 1) hymn(A, h, dt); },
  visuals(A, dt, tt) { const { G, W, P, cam, calm } = A; W.sky3.position.copy(cam.position);
    const f0 = P || G.cp; for (const s of W.far) s.visible = Math.hypot(s.position.x - f0.x, s.position.z - f0.z) < 34; for (const o of W.drift) { const q = o.userData; o.position.y = q.y + Math.sin(tt * q.k + q.q) * 1.1; o.rotation.y += dt * q.k * .15; o.rotation.x += dt * q.k * .08; }
    for (const h of W.hymns) { const { bm, rm, L } = W.choirs[h.id]; rm.uniforms.uK.value = h.state === 2 ? 0 : h.p; rm.uniforms.uOn.value = h.state === 1 ? 1 : 0; const u = bm.uniforms.uK; u.value += ((h.state === 2 ? 1 : 0) - u.value) * Math.min(1, dt * 2); L.col = h.state === 2 ? '#ff2414' : '#ffe0a0'; }
    const warn = P && gazing(A) ? clamp((G.gz - GAZE + 3) / 2.6) : 0; G.flash = Math.max(0, G.flash - dt * 1.4); W.shadeMat.uniforms.uK.value = warn; const u = W.sky3.material.uniforms; u.uK.value += (Math.max(warn, G.flash) - u.uK.value) * Math.min(1, dt * 6); u.uF.value = calm ? G.flash * .15 : G.flash * .7; W.bridgeMat.uniforms.uK.value += ((W.bridge ? 1 : 0) - W.bridgeMat.uniforms.uK.value) * Math.min(1, dt * .9); },
  boss: { mirror_fallen: mirror, mirror_strigoi: mirror, mirror_apostate: mirror },
  woke({ G }) { G.gz = 0; },
  won({ G }) { G.chair = 1; G.cp = { x: 0, z: -396 }; }, // closing the game now comes back to the chair
  enter(A) { if (A.G.chair) A.after(1.2, () => ACT[3].end(A)); },
  end(A) { const { dialog, finish, onward } = A; dialog('The empty chair', 'There is dust on the seat. There has always been dust on the seat. Behind you the door is still open, and a long way down a bell is ringing for morning.', [['Sit down', 'Somebody should', () => finish('sit')], ['Break it', 'Nobody should', () => finish('smash')], ['Go back', 'The bell is still ringing', () => onward('back')]]); },
  died({ G, W }) { for (const h of W.hymns) if (h.state === 1) { h.state = h.p = 0; for (const e of G.ents) if (e.hymn === h.id) e.dead = e.gone = true; } },
  save: ({ G, W }) => ({ chair: G.chair, hymns: W.hymns.filter(h => h.state === 2).map(h => h.id) }),
  restore({ G, W }, s) { G.chair = s.chair ? 1 : 0; for (const h of W.hymns) if ((s.hymns || []).includes(h.id)) { h.state = 2; h.p = 1; } W.bridge = W.hymns.every(h => h.state === 2); },
  reset({ G, W }) { G.gz = G.flash = 0; G.toldGaze = W.bridge = false; for (const h of W.hymns) h.state = h.p = 0; }
};
