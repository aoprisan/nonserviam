// The graveyard, the cathedral, and its lights. North is -z. Units are metres.
const ROOMS = { yard: [-15.5, 15.5, 9.6, 44], porch: [-1.9, 1.9, 5, 11], nave: [-11, 11, -35, 7], trans: [-29, 29, -49.5, -34.5], sanct: [-11, 11, -78, -48] };
const ACT = {}; // the rules of each act, by number; docs/TECH.md, T1. Each act's file adds its own, and game.js calls the live one with A
const ALTARS = [
  { id: 0, x: 0, z: 17, name: 'Shrine of the Pilgrims' }, { id: 1, x: -25.5, z: -42, name: 'Chapel of the Martyrs' }, { id: 2, x: 25.5, z: -42, name: 'Chapel of the Choir' }];
function buildWorld(root) { // the graveyard and cathedral are built at once, in W.church; every other act by W.raise, in the first group its ACT[n] names; the game shows one at a time
  const scene = new T3.Group(); root.add(scene); const W = { church: scene, own: {}, altars: [], doorOpen: false, sealOpen: false }, bare = () => ({ obst: [], lights: [], flames: [] }); let now = W.own[1] = bare(); // now: the act being built
  const ob = (x, z, hx, hz = hx, r = 0) => now.obst.push({ x, z, hx, hz, r });
  const mW = stoneMat(pbr('wall')), mR = stoneMat(pbr('rock')), mL = stoneMat(pbr('lime'), { roughness: .85 }), mF = new T3.MeshStandardMaterial({ ...pbr('floor'), roughness: 1, metalness: 0, envMapIntensity: 1.1, vertexColors: true }), mD = new T3.MeshStandardMaterial({ ...pbr('ground'), roughness: .96, envMapIntensity: .4, vertexColors: true });
  const mO = cutaway(new T3.MeshStandardMaterial({ ...pbr('wood'), color: new T3.Color(1.6, 1.6, 1.6), roughness: .62, vertexColors: true })), mI = cutaway(new T3.MeshStandardMaterial({ ...pbr('metal'), roughness: 1, metalness: .85, envMapIntensity: 1.2, vertexColors: true })), mP = mO, glow = charMat('#000000', { roughness: .5, envMapIntensity: .8 }), mG = charMat('#000000', { ...pbr('metal'), roughness: .9, metalness: .92, envMapIntensity: 1.6 }), mC = charMat('#000000', { ...pbr('cloth'), color: new T3.Color(2.2, 2.2, 2.2), roughness: .95 }); glow.side = T3.FrontSide;
  const put = (g, m, cast) => { const o = g.mesh(m, cast); scene.add(o); return o; };
  const candle = (g, x, y, z, h) => { g.add(La([[.05, 0], [.034, .012], [.031, h * .55], [.033, h * .8], [.028, h - .004], [.018, h - .012], [0, h - .014]], 9), { p: [x, y, z] }, '#c9b48c', .13); g.add(Cy(.0025, .0025, .03, 4), { p: [x, y + h, z] }, '#120c08'); now.flames.push(x, y + h + .1, z, sr(.8, 1.15)); };
  const light = (x, y, z, i = 30, o = {}) => { const l = { x, y, z, i, col: '#ffba88', ...o }; now.lights.push(l); return l; };
  seed = 5;

  /* graveyard */
  let g = new Geo(4.2); g.add(new T3.PlaneGeometry(110, 60, 1, 1), { p: [0, 0, 38], r: [-Math.PI / 2, 0, 0] }, '#ffffff'); put(g, mD, false);
  g = new Geo(2.6); for (let z = 9; z < 43; z += 1.15) for (let x = -1.5; x <= 1.5; x += 1) if (sr() > .16) g.box(sr(.75, .98), .12, sr(.85, 1.05), x + sr(-.12, .12) + Math.sin(z * .22) * .5, sr(-.055, -.015), z, '#ffffff', 0, [sr(-.035, .035), sr(-.12, .12), sr(-.035, .035)]); put(g, mR, false);
  g = new Geo(1.7); const slab = (pts, d, o, c) => { const h = new T3.Shape(); pts(h); g.add(new T3.ExtrudeGeometry(h, { depth: d, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 2, curveSegments: 10 }), o, c); };
  const tomb = (x, z) => {
    const k = sr(), R = [sr(-.13, .13), sr(-.3, .3), sr(-.12, .12)], c = pickOf(['#ffffff', '#dcdce2', '#c9c6c2']), at = { p: [x, -.1, z], r: R };
    if (k < .4) { const a = .1, w = .42, H = 1.75; slab(h => { h.moveTo(-a, 0); for (const [u, v] of [[-a * .9, 1.05], [-w, 1.0], [-w, 1.26], [-a * .9, 1.21], [-a * 1.25, H], [a * 1.25, H], [a * .9, 1.21], [w, 1.26], [w, 1.0], [a * .9, 1.05], [a, 0]]) h.lineTo(u, v); }, .13, at, c); if (k < .16) g.add(new T3.TorusGeometry(.27, .04, 8, 26), { p: [x, -.1, z], r: R }, c); g.box(.7, .3, .5, x, .08, z + .06, c, 0, [0, R[1], 0]); }
    else if (k < .8) { const w = sr(.34, .44), H = sr(.7, 1.05), t = k < .6 ? 1 : 0; slab(h => { h.moveTo(-w, 0); h.lineTo(-w, H); t ? h.absarc(0, H, w, Math.PI, 0, true) : (h.quadraticCurveTo(-w * .9, H + .28, 0, H + .46), h.quadraticCurveTo(w * .9, H + .28, w, H)); h.lineTo(w, 0); }, .14, at, c); g.box(1.05, .2, .5, x, .05, z + .07, c, 0, [0, R[1], 0]); }
    else { slab(h => { h.moveTo(-.46, -.95); h.lineTo(.46, -.95); h.lineTo(.46, .95); h.lineTo(-.46, .95); }, .5, { p: [x, .5, z], r: [Math.PI / 2, 0, 0] }, c); slab(h => { h.moveTo(-.56, -1.05); h.lineTo(.56, -1.05); h.lineTo(.56, 1.05); h.lineTo(-.56, 1.05); }, .09, { p: [x, .66, z], r: [Math.PI / 2, .02, sr(-.1, .1)] }, c); }
    ob(x, z, k < .8 ? .4 : .55, k < .8 ? .15 : 1);
  };
  for (let z = 12.5; z < 43; z += 3.4) for (const x of [-13, -9.8, -6.6, 6.6, 9.8, 13]) if (sr() > .14) tomb(x + sr(-.6, .6), z + sr(-.7, .7)); put(g, mR);
  g = new Geo(.9); const twig = (a, dir, len, w, d) => { const m = a.clone().addScaledVector(dir, len * .5).add(V3(sr(-.09, .09), sr(-.03, .06), sr(-.09, .09)).multiplyScalar(len)), e = a.clone().addScaledVector(dir, len), n = d > 3 ? 10 : d > 1 ? 7 : 4; g.limb(a.toArray(), m.toArray(), w, w * .84, n, '#6d6258'); g.limb(m.toArray(), e.toArray(), w * .84, w * .68, n, '#6d6258'); if (d) for (let i = 0; i < (d > 4 ? 4 : d > 2 ? 3 : 2); i++) twig(i % 2 && d < 5 ? m : e, dir.clone().multiplyScalar(.9).add(V3(sr(-.85, .85), sr(-.2, .5), sr(-.85, .85))).normalize(), len * sr(.6, .84), w * (i ? .5 : .66), d - 1); };
  for (const [x, z] of [[-11.5, 36], [11.8, 30], [-12.5, 21], [12.6, 14.5], [-19, 30], [19, 40]]) { twig(V3(x, -.1, z), V3(sr(-.2, .2), 1, sr(-.2, .2)).normalize(), sr(1.7, 2.2), .27, 5); for (let i = 0; i < 6; i++) { const q = i * 1.05 + sr(0, .5); g.limb([x, .35, z], [x + Math.cos(q) * .75, -.05, z + Math.sin(q) * .75], .15, .05, 6, '#6d6258'); } ob(x, z, .1, .1, .35); }
  put(g, mR); g = new Geo(.6);
  for (const x of [-16.4, 16.4]) for (let z = 10; z < 46; z += .55) { g.box(.05, 2, .05, x, 1, z, '#55555c'); g.add(Cy(0, .07, .25, 4), { p: [x, 2.1, z] }, '#55555c'); } for (let x = -16.4; x < 16.5; x += .55) { g.box(.05, 2, .05, x, 1, 45, '#55555c'); }
  for (const x of [-16.4, 16.4]) for (const y of [.5, 1.7]) g.box(.06, .06, 36, x, y, 28, '#55555c'); put(g, mI);
  g = new Geo(); { const tri = (x, z, h, a, c) => { const w = .005 + h * .011, dx = Math.cos(a) * w, dz = Math.sin(a) * w, lx = -Math.sin(a) * h * .45 * sr(.3, 1.3), lz = Math.cos(a) * h * .45 * sr(.3, 1.3), m = [x + lx * .35, h * .6, z + lz * .35], tp = [x + lx, h, z + lz]; for (const [q, k] of [[[x - dx, 0, z - dz], 0], [[x + dx, 0, z + dz], 0], [[m[0] + dx * .7, m[1], m[2] + dz * .7], 1], [[x - dx, 0, z - dz], 0], [[m[0] + dx * .7, m[1], m[2] + dz * .7], 1], [[m[0] - dx * .7, m[1], m[2] - dz * .7], 1], [[m[0] - dx * .7, m[1], m[2] - dz * .7], 1], [[m[0] + dx * .7, m[1], m[2] + dz * .7], 1], [tp, 2]]) { g.p.push(...q); g.n.push(lx * .8, 1, lz * .8); g.u.push(0, 0); const b = [.35, .8, 1.15][k]; g.c.push(c[0] * b, c[1] * b, c[2] * b); g.f.push(0, [0, .012, .035][k]); } };
    for (let i = 0; i < 2100; i++) { const x = sr(-17, 17), z = sr(9.8, 45), path = Math.abs(x - Math.sin(z * .22) * .5); if (path < 2.1 && sr() < .85) continue; const d = sr(.7, 1), c = sr() < .3 ? [.21 * d, .17 * d, .085 * d] : [.075 * d, .11 * d, .042 * d], n = 9 + sr(0, 8) | 0, H = sr(.12, .42); for (let k = 0; k < n; k++) tri(x + sr(-.13, .13), z + sr(-.13, .13), H * sr(.6, 1.2), sr(0, 6.28), c); }
    const gm = charMat('#000000', { roughness: .9, envMapIntensity: .3 }); W.grass = put(g, gm, false); }
  g = new Geo(); for (const [x, z] of [[-3.2, 37], [3.4, 31], [-3.4, 24.5], [4.4, 12], [-4.4, 12]]) { g.box(.1, 2.6, .1, x, 1.3, z, '#1a1716'); g.box(.6, .07, .07, x, 2.5, z, '#1a1716'); for (const [u, v] of [[-.13, -.13], [.13, -.13], [-.13, .13], [.13, .13]]) g.box(.025, .42, .025, x + u, 2.85, z + v, '#1a1716'); g.box(.32, .03, .32, x, 2.64, z, '#1a1716'); candle(g, x, 2.65, z, .16); g.add(Cy(0, .3, .25, 4), { p: [x, 3.2, z], r: [0, .78, 0] }, '#1a1716'); ob(x, z, .08); light(x, 2.8, z + .1, 22); } put(g, glow);

  /* facade: gabled front, twin towers, rose window over a deep pointed door */
  g = new Geo(4); const st = '#ffffff', dk = '#c4bfbd';
  for (const s of [-1, 1]) {
    g.box(8, 17, 1.6, s * 6.2, 8.5, 8, st); g.box(6, 26, 6, s * 13.4, 13, 7, st); g.add(new T3.ConeGeometry(4.1, 15, 4), { p: [s * 13.4, 33.5, 7], r: [0, .785, 0] }, '#6f6d74');
    for (const dx of [-3, 3]) { g.box(1, 24, 1.4, s * 13.4 + dx, 12, 10.2, dk); g.add(new T3.ConeGeometry(.7, 4, 4), { p: [s * 13.4 + dx, 26, 10.2], r: [0, .785, 0] }, dk); }
    for (let i = 0; i < 4; i++) { g.add(Cy(.17, .17, 3.6, 16), { cyl: .5, p: [s * (2.35 + i * .42), 1.8, 8.95 + i * .22] }, i % 2 ? dk : st); g.box(.44, .3, .44, s * (2.35 + i * .42), 3.7, 8.95 + i * .22, st); }
    ob(s * 13.4, 7, 3.2, 3.6); ob(s * 6, 8, 4, 1);
  }
  g.box(4.6, 12, 1.4, 0, 12.4, 7.8, st); for (let i = 0; i < 4; i++) g.arch(0, 3.85, 8.95 + i * .22, 2.35 + i * .42, 'x', .4, .4, i % 2 ? dk : st, 8, 1.6); g.arch(0, 17, 8, 9.6, 'x', 1.4, 1.6, dk, 8, 1.3);
  for (let y = 0; y < 5; y++) g.box(18 - y * 3.4, 2.2, 1.4, 0, 18 + y * 2.1, 7.8, st);
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; g.box(.95, .5, .7, Math.cos(a) * 3.75, 12.6 + Math.sin(a) * 3.75, 8.9, dk, 0, [0, 0, a + 1.57]); } g.box(20, .5, 2, 0, 8.1, 8.3, dk); W.facade = put(g, mW);
  const rose = roseTex(), rm = (o = {}) => new T3.MeshBasicMaterial({ map: rose, color: new T3.Color(1.1, 1.05, 1), transparent: true, alphaTest: .5, ...o });
  let m = new T3.Mesh(new T3.CircleGeometry(3.6, 40), cutaway(rm())); m.position.set(0, 12.6, 9.0); scene.add(m); W.rose1 = m;
  W.roseMat = []; light(0, 10, 13, 50, { col: '#8c94ac' });
  W.doors = [-1, 1].map(s => { const d = new Geo(); d.w = 2.1; d.box(2.15, 6.4, .22, s * -1.07, 3.2, 0, '#ffffff'); const o = d.mesh(mO), ir = new Geo(.6); for (const y of [1, 3, 5]) { ir.box(1.9, .13, .27, s * -1.0, y, 0, '#6a6a70'); for (let i = 0; i < 9; i++) ir.add(Sp(.035, 8), { p: [s * (-.14 - i * .21), y, .14], s: [1, 1, .6] }, '#8a8a90'); } ir.add(new T3.TorusGeometry(.16, .022, 8, 26), { p: [s * -1.85, 2.5, .17] }, '#8a8a90'); o.add(ir.mesh(mI)); o.position.set(s * 2.15, 0, 8); scene.add(o); return o; });

  /* cathedral floor */
  g = new Geo(3.4); const fl = (x0, x1, z0, z1, y = 0, c = '#ffffff') => g.add(new T3.PlaneGeometry(x1 - x0, z1 - z0), { p: [(x0 + x1) / 2, y, (z0 + z1) / 2], r: [-Math.PI / 2, 0, 0] }, c);
  fl(-12, 12, -34, 9, .01); fl(-30, 30, -50, -34, .01); fl(-12, 12, -80, -50, .01); put(g, mF, false);
  g = new Geo(1.1); g.box(2.6, .03, 40, 0, .02, -13, '#3d0a0d'); g.box(2.6, .03, 26, 0, .02, -62, '#3d0a0d'); for (const s of [-1, 1]) { g.box(.1, .035, 40, s * 1.18, .025, -13, '#7d5f2c'); g.box(.1, .035, 26, s * 1.18, .025, -62, '#7d5f2c'); } g.box(46, .03, 2, 0, .015, -42, '#2e090b');
  W.carpet = put(g, mC, false);

  /* columns, arcades, vaults */
  g = new Geo(3); const col = (x, z, h = 8.4) => { g.box(1.5, .5, 1.5, x, .25, z, dk); g.add(Cy(.42, .42, h, 20), { cyl: 1, p: [x, h / 2, z] }, st); for (let i = 0; i < 8; i++) { const a = i * .7854, r = i % 2 ? .11 : .16; g.add(Cy(r, r, h, 12), { cyl: .5, p: [x + Math.cos(a) * .46, h / 2, z + Math.sin(a) * .46] }, st); } g.add(La([[.78, .5], [.78, .56], [.68, .62], [.7, .70], [.6, .78], [.56, .80]], 24), { cyl: 1, p: [x, 0, z] }, dk); g.add(La([[.56, -.4], [.62, -.34], [.58, -.28], [.66, -.1], [.86, .16], [.96, .3], [.96, .36]], 24), { cyl: 1, p: [x, h, z] }, dk); g.box(1.7, .3, 1.7, x, h + .45, z, dk); ob(x, z, .1, .1, .62); };
  const vault = z => { g.arch(0, 13, z, 6, 'x', .5, .6, st, 9, 1.5); for (const s of [-1, 1]) { g.add(Cy(.18, .18, 5, 14), { cyl: .5, p: [s * 5.7, 11, z] }, st); g.arch(s * 9, 7, z, 2.9, 'x', .35, .45, dk, 6); } };
  const naveZ = [2.5, -4, -10.5, -17, -23.5, -30], sanZ = [-53, -60, -67, -74];
  for (const zs of [naveZ, sanZ]) zs.forEach((z, i) => { vault(z); for (const s of [-1, 1]) { col(s * 6, z); if (i) g.arch(s * 6, 8.7, (z + zs[i - 1]) / 2, Math.abs(z - zs[i - 1]) / 2, 'z', .5, .7, st, 6, 1.25); } });
  for (const x of [-22, -14, 14, 22]) for (const z of [-36, -48.4]) col(x, z); for (const x of [-22, -14, 14, 22]) g.arch(x, 11, -42, 6.4, 'z', .5, .6, st, 8, 1.4);
  for (const s of [-1, 1]) { col(s * 6.6, -35); col(s * 6.6, -49.4); g.arch(0, 10, -35 + (s < 0 ? -14.400 : 0), 6.6, 'x', .8, .9, st, 9, 1.5); } put(g, mL);

  /* walls (they do not cast, so moonlight reaches the floor through the ribs) */
  g = new Geo(4); for (const s of [-1, 1]) {
    g.box(1, 10, 42, s * 12.1, 5, -13.5, st); g.box(1, 10, 30, s * 12.1, 5, -65, st); g.box(18, 14, 1, s * 21.1, 7, -33.8, st); g.box(18, 14, 1, s * 21.1, 7, -50.3, st); g.box(1, 16, 17, s * 30.2, 8, -42, st);
    g.box(.8, 8, 34, s * 6, 17.5, -14, dk); g.box(.8, 8, 23, s * 6, 17.5, -63.5, dk);
  } g.box(25, 26, 1, 0, 13, -80.2, st); g.box(9, 16, 1, 7.5, 8, 6.7, dk); g.box(9, 16, 1, -7.5, 8, 6.7, dk); put(g, mW, false);

  /* stained glass and the light it throws */
  const gt = [0, 1, 2, 3].map(glassTex), gm = gt.map(t => new T3.MeshBasicMaterial({ map: t, color: new T3.Color(1.05, 1.05, 1.05) })); W.glass = gm;
  const lan = new T3.Shape(); lan.moveTo(-1, 0); lan.lineTo(-1, 3.6); lan.quadraticCurveTo(-.9, 5, 0, 5.8); lan.quadraticCurveTo(.9, 5, 1, 3.6); lan.lineTo(1, 0); const lg = new T3.ShapeGeometry(lan, 8); { const p = lg.attributes.position, u = lg.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 2 + .5, p.getY(i) / 5.8); }
  const SH = NOISE + 'uniform float uTime,uSin,uA;uniform vec3 uC;varying vec2 vU;varying float vD;void main(){float e=exp(-vD*.07)*smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x);float n=.6+.4*ns(vec2(vU.x*7.,uTime*.15));gl_FragColor=vec4(mix(uC,vec3(.75,.32,.24),uSin*.7)*e*n*pow(clamp(vU.y,0.,1.),1.3)*uA,1.);}';
  const cols = ['#a08a90', '#7f93c0', '#b8a888', '#8aa0a8'], shaft = cols.map(c => addShader('varying vec2 vU;varying float vD;void main(){vU=uv;vec4 v=modelViewMatrix*vec4(position,1.);vD=-v.z;gl_Position=projectionMatrix*v;}', SH, { uC: { value: new T3.Color(c) }, uA: { value: .17 } }));
  const fr = new Geo(3), win = (x, z, ax, s, k, y = 2.6) => {
    const o = new T3.Mesh(lg, gm[k % 4]); o.position.set(x, y, z); o.rotation.y = ax === 'x' ? -s * Math.PI / 2 : 0; scene.add(o);
    fr.arch(x, y + 3.5, z, 1.1, ax === 'x' ? 'z' : 'x', .28, .3, dk, 5, 1.7); for (const q of [-1.1, 1.1]) fr.box(ax === 'x' ? .3 : .28, 3.6, ax === 'x' ? .28 : .3, x + (ax === 'x' ? 0 : q), y + 1.8, z + (ax === 'x' ? q : 0), dk); fr.box(ax === 'x' ? .5 : 2.6, .25, ax === 'x' ? 2.6 : .5, x, y - .1, z, dk);
    if (ax === 'x') for (const dz of [-.6, .1, .7]) { const q = new T3.BufferGeometry(); q.setAttribute('position', new T3.Float32BufferAttribute([x, y + 5, z + dz, x, y + .4, z + dz, x - s * 7.5, .05, z + dz, x - s * 3.2, .05, z + dz], 3)); q.setAttribute('uv', new T3.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); q.setIndex([0, 1, 2, 1, 3, 2]); scene.add(new T3.Mesh(q, shaft[k % 4])); }
  };
  [-.8, -7.2, -13.8, -20.2, -26.8].forEach((z, i) => { win(-11.55, z, 'x', -1, i); win(11.55, z, 'x', 1, i + 2); }); [-56.5, -63.5, -70.5].forEach((z, i) => { win(-11.55, z, 'x', -1, i + 1); win(11.55, z, 'x', 1, i + 3); });
  for (const s of [-1, 1]) { for (const z of [-45, -39]) win(s * 29.6, z, 'x', s, z & 3, 4); for (const x of [18, 26]) win(s * x, -49.7, 'z', 1, x & 3, 4); } put(fr, mL, false);
  m = new T3.Mesh(new T3.CircleGeometry(5.2, 48), rm({ color: new T3.Color(1.5, 1.35, 1.2) })); m.position.set(0, 13.4, -79.6); scene.add(m); W.rose2 = m;
  g = new Geo(3); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283; g.box(1.15, .55, .7, Math.cos(a) * 5.4, 13.4 + Math.sin(a) * 5.4, -79.5, dk, 0, [0, 0, a + 1.57]); }

  /* sanctuary: steps, high altar, great cross */
  for (let i = 0; i < 3; i++) g.box(13 - i * 2.4, .22, 5.5 - i * 1.2, 0, .11 + i * .22, -76.8, st); ob(0, -77, 6.3, 2.6); put(g, mW, false);
  g = new Geo(); g.box(4.4, 1.2, 1.4, 0, 1.25, -77.4, '#cfc4b2'); g.box(4.6, .12, 1.6, 0, 1.9, -77.4, '#d6a544', .1); g.box(1.6, 1.25, .04, 0, 1.25, -76.65, '#7b1420'); g.box(.4, 5.6, .35, 0, 5, -78.6, '#d6a544', .25); g.box(3, .4, .35, 0, 6.4, -78.6, '#d6a544', .25); for (let i = 0; i < 9; i++) candle(g, -2 + i * .5, 1.95, -77.3, .35 + Math.abs(i - 4) * .1); light(0, 4, -74.5, 70); put(g, glow);

  /* pews, candle stands, chandeliers, stone angels */
  g = new Geo(1.6); for (const z of [-6, -8.2, -13, -15.2, -20.4]) for (const s of [-1, 1]) { const x = s * 3.9, wd = '#ffffff'; g.box(2.5, .09, .5, x, .5, z, wd); g.box(2.5, .7, .08, x, .85, z + .26, wd); for (const e of [-1.25, 1.25]) g.box(.09, 1.25, .6, x + e, .62, z + .04, '#d8d0c8'); ob(x, z, 1.3, .32); } put(g, mO);
  g = new Geo(); const stand = (x, z, n = 7) => { g.add(Cy(.04, .05, 1.1, 7), { p: [x, .55, z] }, '#2a2320').add(Cy(.42, .3, .07, 12), { p: [x, 1.12, z] }, '#3a302a').add(Cy(.1, .3, .1, 8), { p: [x, .05, z] }, '#2a2320'); for (let i = 0; i < n; i++) { const a = i / n * 6.283; candle(g, x + Math.cos(a) * .28, 1.14, z + Math.sin(a) * .28, sr(.12, .4)); } ob(x, z, .15); light(x, 2, z, 28); };
  for (const z of [-.8, -10.5, -20, -30]) for (const s of [-1, 1]) stand(s * 7.6, z + s); for (const s of [-1, 1]) { stand(s * 17, -36.5); stand(s * 17, -47.6); stand(s * 4.6, -51.2); stand(s * 8.6, -62); stand(s * 8.6, -72); }
  for (const [x, z] of [[0, -7], [0, -20], [0, -42], [0, -62]]) { g.add(new T3.TorusGeometry(1.5, .06, 6, 26), { p: [x, 7.6, z], r: [Math.PI / 2, 0, 0] }, '#2a2320').box(.04, 7, .04, x, 11.2, z, '#1a1614'); for (let i = 0; i < 3; i++) { const a = i * 2.09; g.bar([x + Math.cos(a) * 1.5, 7.6, z + Math.sin(a) * 1.5], [x, 8.8, z], .03, .03, '#2a2320'); } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; candle(g, x + Math.cos(a) * 1.5, 7.62, z + Math.sin(a) * 1.5, .26); } light(x, 6.6, z, 60); } put(g, glow, false);
  const sm = new T3.MeshStandardMaterial({ ...pbr('rock'), roughness: .95, envMapIntensity: .4, side: T3.DoubleSide }); sm.map = sm.map.clone(); sm.normalMap = sm.normalMap.clone(); for (const t of [sm.map, sm.normalMap]) { t.repeat.set(.45, .45); t.needsUpdate = true; } W.stone = sm; sm.cut = {}; for (const k of ['feather', 'hair', 'hair2']) sm.cut[k] = new T3.MeshStandardMaterial({ map: TX[k], alphaTest: .4, color: '#6d6d70', roughness: .95, envMapIntensity: .4, side: T3.DoubleSide }); W.statues = [];
  for (const [x, z, r, s] of [[-7.6, 11, 0, 1.7], [7.6, 11, 0, 1.7], [-9.6, -33, .8, 1.5], [9.6, -33, -.8, 1.5]]) { const a = makeRig('angel', sm, s); a.root.position.set(x, 1.0, z); a.root.rotation.y = r; animate(a, { mv: 0 }, 1, 9); animate(a, { mv: 0 }, 1, 9); a.head.rotation.x = .45; scene.add(a.root); const p = new Geo(1.7).box(1.5, .9, 1.5, x, .45, z, dk).box(1.7, .14, 1.7, x, .93, z, dk).box(1.7, .16, 1.7, x, .08, z, dk).mesh(mR); scene.add(p); ob(x, z, .8); W.statues.push(a.root); }

  /* the three altars */
  const beamF = NOISE + 'uniform float uTime,uL;varying vec2 vU;varying float vE;void main(){float n=.55+.45*ns(vec2(vU.x*16.,vU.y*3.-uTime*.7));vec3 c=mix(vec3(.8,.10,.04),vec3(1.,.82,.52),uL);gl_FragColor=vec4(c*n*pow(clamp(1.-vU.y,0.,1.),2.2)*vE*vE*vE*mix(.20,.26,uL),1.);}';
  for (const A of ALTARS) {
    g = new Geo(1.7); g.box(2.4, .2, 1.8, A.x, .1, A.z, '#ffffff').box(1.7, .95, .95, A.x, .65, A.z, '#ffffff').box(1.95, .13, 1.15, A.x, 1.17, A.z, '#ffffff'); put(g, mR); g = new Geo(.6); g.box(.62, .97, 1.0, A.x, .72, A.z, '#4a0c10').box(.63, .05, 1.01, A.x, .3, A.z, '#9a7434').box(.64, .012, 1.18, A.x, 1.24, A.z, '#4a0c10'); put(g, mC);
    g = new Geo(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) candle(g, A.x + s * (.42 + i * .13), 1.235, A.z + (i % 2) * .22 - .1, sr(.1, .34)); put(g, glow);
    const mo = new Geo(.3); mo.add(La([[.001, 0], [.13, .0], [.135, .02], [.09, .045], [.03, .07], [.024, .13], [.045, .16], [.024, .19], [.018, .30], [.03, .33]], 26), {}, '#c89a48').add(new T3.TorusGeometry(.135, .013, 10, 40), { p: [0, .5, 0] }, '#c89a48', .05).add(Sp(.075, 18), { p: [0, .5, 0], s: [1, 1, .35] }, '#ffe9c0', 1.5); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283; mo.add(Cy(0, .009, i % 2 ? .1 : .17, 5), { p: [Math.sin(a) * (i % 2 ? .195 : .23), .5 + Math.cos(a) * (i % 2 ? .195 : .23), 0], r: [0, 0, -a] }, '#c89a48', .05); }
    const mt = charMat('#000000', { ...pbr('metal'), roughness: .8, metalness: .95, envMapIntensity: 1.8 }), mm = mo.mesh(mt); mm.position.set(A.x, 1.23, A.z); scene.add(mm); ob(A.x, A.z, 1, .7);
    const bm = addShader('varying vec2 vU;varying float vE;void main(){vU=uv;vec4 v=modelViewMatrix*vec4(position,1.);vE=abs(dot(normalize(normalMatrix*normal),normalize(v.xyz)));gl_Position=projectionMatrix*v;}', beamF, { uL: { value: 1 } }), beam = new T3.Mesh(new T3.CylinderGeometry(.55, .4, 9, 18, 1, true), bm); beam.position.set(A.x, 5.7, A.z); scene.add(beam);
    W.altars.push({ ...A, lit: 1, on: true, mon: mm, mt, bm, L: light(A.x, 2.6, A.z + .9, 60, { col: '#ffd080', altar: true }) });
  }

  /* golden seal across the sanctuary */
  W.sealMat = addShader(UVV, NOISE + 'uniform float uTime,uK;varying vec2 vU;void main(){vec2 p=vU*vec2(12.,7.);float n=fb(p+vec2(0,-uTime*.5));vec2 q=vU-.5;q.x*=1.6;float a=atan(q.y,q.x),r=length(q);float ring=smoothstep(.012,0.,abs(r-.34))+smoothstep(.01,0.,abs(r-.27))+smoothstep(.02,0.,abs(sin(a*6.+uTime*.3))*r-.004)*step(r,.34)*step(.27,r);float cr=(step(abs(q.x),.018)*step(abs(q.y),.24)+step(abs(q.y-.07),.02)*step(abs(q.x),.14));float d=step(uK,n+.12);gl_FragColor=vec4(vec3(1.1,.78,.38)*(n*n*.32+ring*.55+cr*.5)*d*(1.-uK),1.);}', { uK: { value: 0 } });
  m = new T3.Mesh(new T3.PlaneGeometry(13, 9), W.sealMat); m.position.set(0, 4.5, -49.6); scene.add(m); W.seal = m; g = new Geo(3); for (const s of [-1, 1]) { g.box(5.5, 3.2, .7, s * 9.2, 1.6, -49.9, st); } put(g, mW); for (const s of [-1, 1]) ob(s * 9.3, -49.9, 2.7, .4);

  const kit = { mW, mR, mL, mF, mI, mC, mO, glow, candle, light, ob };

  /* flames, mist, ash, sky, moon: these follow the player into every act */
  W.flameMat = addShader('attribute float s;uniform float uTime,uH;varying float f;void main(){f=.8+.2*sin(uTime*11.*s+position.x*31.+position.z*17.);vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=uH*.24*s/-v.z;}', 'uniform float uSin,uTime;varying float f;void main(){vec2 p=gl_PointCoord*2.-1.;float y=.62-p.y;p.x+=sin(uTime*7.+f*40.+y*3.)*.05*y;float w=.17*sqrt(clamp(y*1.7,0.,1.))*(1.-smoothstep(.1,1.25*f,y));float c=(1.-smoothstep(w*.25,w+.002,abs(p.x)))*step(.002,y)*step(.002,w);float hl=exp(-dot(p-vec2(0.,.25),p-vec2(0.,.25))*5.);vec3 k=mix(vec3(1.,.50,.14),vec3(1.,.86,.55),1.-smoothstep(0.,w*.9+.002,abs(p.x)));k=mix(k,vec3(.12,.2,.7),(1.-smoothstep(0.,.14,y))*.7);k=mix(k,k*vec3(1.1,.45,.3),uSin*.7);gl_FragColor=vec4(k*c*3.4+vec3(1.,.48,.16)*hl*hl*.16*f,1.);}', { uH: { value: 800 } }); const burn = box => { const f = now.flames, fg = new T3.BufferGeometry(), fp = [], fs = []; for (let i = 0; i < f.length; i += 4) { fp.push(f[i], f[i + 1], f[i + 2]); fs.push(f[i + 3]); } fg.setAttribute('position', new T3.Float32BufferAttribute(fp, 3)); fg.setAttribute('s', new T3.Float32BufferAttribute(fs, 1)); const m = new T3.Points(fg, W.flameMat); m.frustumCulled = false; box.add(m); }; burn(scene);
  W.mist = new T3.Mesh(new T3.PlaneGeometry(80, 80), addShader('varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', NOISE + 'uniform float uTime,uSin;varying vec3 w;void main(){float n=fb(w.xz*.22+vec2(uTime*.05,uTime*.03))*fb(w.xz*.5-vec2(uTime*.06,0.));float d=distance(w.xz,cameraPosition.xz);vec3 c=mix(vec3(.070,.080,.10),vec3(.075,.05,.047),uSin);if(w.z<-100.&&w.z>-400.&&(w.z>-149.||abs(w.x)>(w.z>-182.?4.:w.z>-189.||w.z<-205.&&w.z>-214.5?15.4:w.z<-214.5?14.:34.5)))discard;if(w.z>-100.&&w.z<7.4&&abs(w.x)>(w.z<-33.8&&w.z>-50.3?29.7:11.6))discard;gl_FragColor=vec4(c,smoothstep(.06,.55,n)*.27*smoothstep(38.,14.,d)*smoothstep(3.,8.,d)*(w.z<8.?.55:1.));}', {}, { blending: T3.NormalBlending })); W.mist.rotation.x = -Math.PI / 2; W.mist.position.y = .2; root.add(W.mist); for (const y of [.09, -.1]) { const q = new T3.Mesh(W.mist.geometry, W.mist.material); q.position.z = y; W.mist.add(q); }
  const ag = new T3.BufferGeometry(), ap = []; for (let i = 0; i < 420; i++) ap.push(rnd(30), rnd(12), rnd(30)); ag.setAttribute('position', new T3.Float32BufferAttribute(ap, 3));
  W.ash = new T3.Points(ag, addShader('uniform float uTime,uH,uPage;uniform vec3 uO;varying float a;void main(){vec3 p=position;p.y-=uTime*.22;p.x+=sin(uTime*.4+position.z)*.7;p=mod(p-uO,vec3(30.,12.,30.))-vec3(15.,0.,15.);p+=uO;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=uH*(.035+.055*uPage)/-v.z;a=.45+.3*sin(position.x*9.+uTime);}', 'uniform float uSin,uPage,uTime;varying float a;void main(){vec2 q=gl_PointCoord-.5;float d=length(q),t=a*9.+uTime*.3;q=mat2(cos(t),-sin(t),sin(t),cos(t))*q;vec3 c=mix(vec3(.75,.7,.6),vec3(1.5,.35,.12),uSin)*smoothstep(.5,.0,d)*a*.32,p=vec3(.50,.45,.34)*step(abs(q.x),.22)*step(abs(q.y),.32)*a*.55;gl_FragColor=vec4(mix(c,p,uPage),1.);}', { uH: { value: 800 }, uPage: { value: 0 }, uO: { value: V3() } })); W.ash.frustumCulled = false; root.add(W.ash);
  W.sky = new T3.Mesh(new T3.SphereGeometry(170, 24, 16), new T3.ShaderMaterial({ uniforms: { uTime: shared.uTime, uSin: shared.uSin, uDay: { value: 0 } }, side: T3.BackSide, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NOISE + `uniform float uTime,uSin,uDay;varying vec3 d;void main(){vec3 n=normalize(d);float y=max(n.y,0.);
    if(uDay>.5){float s=pow(max(dot(n,normalize(vec3(1.,.16,.1))),0.),5.);vec3 k=mix(vec3(.46,.24,.115),vec3(.050,.085,.16),smoothstep(-.02,.55,y));k+=vec3(.8,.4,.13)*s*.6;float l=smoothstep(.45,.85,fb(n.xz/(n.y+.25)*1.2+uTime*.01));k=mix(k,vec3(.50,.31,.20)*(.7+s),l*.6*smoothstep(0.,.12,y));gl_FragColor=vec4(k,1.);return;}
   vec3 c=mix(vec3(.020,.024,.036),vec3(.007,.009,.018),smoothstep(0.,.5,y));
    vec3 md=normalize(vec3(-.30,.36,-1.));float m=dot(n,md);float disc=smoothstep(.9958,.9964,m);float cr=ns(n.xy*42.)*.45+ns(n.xy*90.)*.2;vec3 mc=mix(vec3(1.25,1.2,1.05),vec3(1.4,.3,.18),uSin);c+=mc*disc*(1.-cr*.55)+mc*(pow(max(m,0.),260.)*.35+pow(max(m,0.),30.)*.10);
    vec2 q=n.xz/(n.y+.22);float cl=smoothstep(.42,.8,fb(q*1.3+uTime*.012));c=mix(c,vec3(.024,.028,.038)+mc*pow(max(m,0.),12.)*.16,cl*.8*smoothstep(.0,.16,y));c*=smoothstep(-.12,.02,n.y);gl_FragColor=vec4(c,1.);}` })); W.sky.position.z = 0; root.add(W.sky);

  /* The other acts. What has happened in one (`init`) is kept all night; its stone, lights and obstacles are made by `raise` and thrown away by `raze`.
     Everything a build puts on W is taken off again, so nothing that must last belongs there. */
  Object.assign(W, { lights: now.lights, obst: now.obst }); for (const n in ACT) { ACT[n].init?.(W); if (ACT[n].build) for (const k of ACT[n].group) if (!W[k]) root.add(W[k] = new T3.Group()); }
  const lent = new Set([...Object.values(kit).filter(m => m.isMaterial), W.stone, W.flameMat]), stock = new Set(Object.values(TX));
  W.raise = n => { // true if there was something to build
    if (W.own[n]) return false; const had = new Set(Object.keys(W)), box = W[ACT[n].group[0]]; now = W.own[n] = bare(); ACT[n].build(W, { ...kit, box }); burn(box); now.keys = Object.keys(W).filter(k => !had.has(k)); return true;
  };
  W.raze = n => {
    if (n < 2 || !W.own[n]) return; const box = W[ACT[n].group[0]], clean = o => {
      if (o.children.some(c => c.isSkinnedMesh)) return o.children.forEach(c => c.skeleton?.dispose()); // a statue: its body and stone are shared with every other
      o.geometry?.dispose(); for (const m of o.material ? [o.material].flat() : []) if (!lent.has(m)) { for (const t of Object.values(m)) if (t?.isTexture && !stock.has(t)) t.dispose(); m.dispose(); } o.children.forEach(clean);
    }; clean(box); box.clear(); for (const k of W.own[n].keys) delete W[k]; delete W.own[n];
  };
  return W;
}

/* ================= Act I: the rules of the graveyard and the cathedral ================= */
function snuff(A, q) { const { G, W, P, say, dialog, after, emit, mark, burst, sfx } = A; const b = BOONS[q.id]; dialog(q.name, b.h, b.o.map(([a, d, f], way) => [a, d, () => { f(P); G.took.push(`boon.${q.id}.${way}`); q.on = false; G.altars++; G.dirty = true; G.cp = { x: q.x, z: q.z + (q.id ? 0 : 2.5) }; if (q.id) G.cp.x -= Math.sign(q.x) * 3; sfx('bell'); G.shake = .7; burst(q.x, q.z, '#ff3018', 220); emit(0, 120, q.x, 1.8, q.z, { c: '#ff3a18', s: 5, y1: 7, t: 1.3, z: .34 }); mark(q.x, q.z, { k: 2, r: 13, dur: 1, c: '#ff3018' });
  if (!q.id) { W.doorOpen = true; after(1, () => { sfx('boom'); say('The doors give way', 'Inside, they are singing louder.'); }); } else if (G.altars === 3) { after(1.2, () => { sfx('boom'); W.sealOpen = true; G.shake = .8; say('The seal is broken', 'Something under the rose window opens its eyes.'); }); } else say('A light goes out', 'One more, across the transept.'); }])); }
function talk(A) { const { G, P, say, dialog, kill, sfx, gainXP, arm } = A; const b = G.brother; dialog('The penitent', 'A novice kneels where the others left him, chained for doubting. He looks at you and does not scream. “I prayed for someone to come,” he says.', [['Devour him', 'Heal fully and gain experience', () => { b.done = true; G.mercy = 'devour'; P.hp = P.max; kill(b); gainXP(40); say('He forgives you', 'It tastes of nothing.'); }], ['Give him a sword', 'He rises as your servant for the rest of the night', () => { G.mercy = 'turn'; arm(b); sfx('bell'); say('He takes your name', '“Show me where they are.”'); }], ['Break the chain', 'Let him go. You gain nothing', () => { b.done = true; G.mercy = 'spare'; b.leave = walkOut; G.dirty = true; say('He runs for the doors', 'He looks back once.'); }]]); }
function walkOut(A, e, dt) { e.dir += A.wrap(A.ang(e, { x: 0, z: e.z > 2 ? 40 : 6 }) - e.dir) * dt * 5; A.step(e, 5 * dt); e.mv = 1; if (e.z > 8) e.gone = true; } // the freed penitent
function seraph(A, e, dt, sl) {
  const { G, P, say, spawn, hurt, after, emit, mark, slash, sfx, pillar, shoot, dist, ang, wrap, move, step } = A;
  if (G.intro) { e.mv = 0; return; } const d = dist(e, P), a = ang(e, P), ph = e.hp > e.max * .66 ? 1 : e.hp > e.max * .33 ? 2 : 3;
  if (ph !== e.ph3) { if (e.ph3) { sfx('bell'); say(ph === 2 ? 'The choir answers' : 'The seraph burns', ph === 2 ? '“Host of heaven, to me.”' : '“Then we fall together.”'); mark(e.x, e.z, { k: 2, r: 9, dur: .7, c: '#ffd98a' }); for (const s of [-1, 1]) spawn(ph === 2 ? 'angel' : 'templar', s * 8, -60, 1, { awake: true }); } e.ph3 = ph; }
  if (e.atk >= 0) {
    e.mv = 0; e.atk += dt / e.dur * sl; if (e.mvk === 'sweep' && e.atk < .35) e.dir += wrap(a - e.dir) * dt * 5;
    if (!e.done && e.atk > .5) { e.done = true; const s = Math.sin(e.dir), c = Math.cos(e.dir);
      if (e.mvk === 'sweep') { sfx('swing'); sfx('boom'); slash(e.x, e.z, e.dir, 5.4, '#ffd070', e.combo === 1, 1.4); G.shake = .4; for (const q of [P, ...G.ents.filter(q => !q.side)]) if (!q.dead && dist(e, q) < 5.3 && Math.abs(wrap(ang(e, q) - e.dir)) < 1.3) hurt(q, e.dmg, e); }
      if (e.mvk === 'spears') { sfx('holy'); const n = ph + 2; for (let k = -n; k <= n; k++) { const b = e.dir + k * .2; shoot({ x: e.x + s, z: e.z + c, vx: Math.sin(b) * 10, vz: Math.cos(b) * 10, side: 1, dmg: 22, c: '#ffcf6a', life: 2.6, sz: 1.5 }); } }
      if (e.mvk === 'ring') { sfx('boom'); mark(e.x, e.z, { k: 2, r: 16, dur: 1.7, c: '#ffcf70', warn: true }); G.zones.push({ kind: 'ring', x: e.x, z: e.z, t: 1.7, T: 1.7, R: 16 }); } }
    if (e.mvk === 'charge' && e.atk > .5 && e.atk < .82) { step(e, 26 * dt); emit(0, 3, e.x, 1, e.z, { c: '#ffd98a', s: 1, z: .4 }); if (!e.hitc && dist(e, P) < 2.1) { e.hitc = true; hurt(P, 38, e); } } if (e.atk >= 1) { e.atk = -1; e.cd = rnd(.5, 1.1) / (1 + ph * .15); } return;
  }
  e.cd -= dt * sl; e.dir += wrap(a - e.dir) * Math.min(1, dt * 4); e.mv = d > 4 ? 1 : 0; if (d > 4) move(e, Math.sin(a) * e.spd * sl * dt, Math.cos(a) * e.spd * sl * dt);
  if (e.cd <= 0) { const o = d < 5 ? ['sweep', 'sweep', 'pillars', ph > 2 ? 'ring' : 'spears'] : ['spears', 'charge', 'pillars', ph > 1 ? 'ring' : 'charge']; let k = pickOf(o); if (k === e.mvk) k = pickOf(o); e.mvk = k; e.atk = 0; e.done = false; e.hitc = false; e.cast = k !== 'sweep' && k !== 'charge'; e.combo = Math.random() * 2 | 0; e.dir = a; e.dur = k === 'charge' ? 1.7 : 1.5;
    if (k === 'sweep') mark(e.x + Math.sin(a) * 2.4, e.z + Math.cos(a) * 2.4, { r: 3.1, dur: .75, c: '#ffb648' }); if (k === 'charge') mark(e.x + Math.sin(a) * 7, e.z + Math.cos(a) * 7, { k: 1, w: 3, l: 14, a: a + Math.PI, dur: .85, c: '#ffb648' }); if (k === 'pillars') { pillar(P.x, P.z); for (let i = 0; i < 4 + ph * 2; i++) after(i * .16, () => { const x = clamp(P.x + rnd(-6, 6), -10, 10), z = clamp(P.z + rnd(-6, 6), -73, -50); pillar(x, z); }); } }
}
const RED = new T3.Color(.95, .42, .34); // the glass, once the altars are out
ACT[1] = {
  flat: true,
  group: ['church', 'sky'],
  look: { // f: where the player is; the graveyard (z > 9) is lit from the north and brighter
    moon: ['#b4c6ee', '#d8a898', .7], moonI: 2.6, moonAt: (A, f) => [-16, 30, f.z > 9 ? -22 : 6], hemi: ['#7482a4', '#80615c', .8], hemiI: (A, f) => f.z > 9 ? 1.7 : .85,
    fog: ['#0b0d16', '#0f0807', 1], fogD: .024, mist: true, lightK: (A, f) => f.z > 9 ? 1.1 : .72, sin: A => A.G.altars / 3 * .85 },
  chords: [[73.42, 146.83, 220, 293.66, 349.23], [58.27, 146.83, 233.08, 293.66, 466.16], [49, 146.83, 196, 233.08, 392], [55, 138.59, 220, 277.18, 329.63], [73.42, 174.61, 220, 293.66, 440], [51.91, 155.56, 207.65, 311.13, 415.3], [49, 155.56, 196, 233.08, 311.13], [55, 164.81, 207.65, 277.18, 329.63]], // D minor
  locked: ({ W }, k) => k === 'porch' && !W.doorOpen || k === 'sanct' && !W.sealOpen,
  enter(A, s) { if (s?.mercy) return; const b = A.spawn('zealot', -8.6, -18, 0, { neutral: true }); b.dir = .6; A.G.brother = b; },
  signs: ({ W }) => W.altars.map(({ x, z, on, name }) => ({ x, z, on, name: name || 'Altar' })),
  objective(A) { const { G, W, P, dist } = A;
    if (!W.doorOpen) return ['Put out the pilgrims’ light', W.altars[0]]; if (!W.sealOpen) { const l = W.altars.filter(a => a.on).sort((a, b) => dist(P, a) - dist(P, b)); return [`Put out the altar lights in the transept, ${G.altars - 1} of 2`, P.z > 4 ? { x: 0, z: 0 } : P.z > -34 && l[0] ? { x: 0, z: -40 } : l[0]]; } if (G.boss) return ['Kill the seraph', G.boss]; return ['Go up to the sanctuary', { x: 0, z: -58 }]; },
  usable(A) { const { G, W, P, dist, guard } = A;
    for (const q of W.altars) if (q.on && Math.hypot(P.x - q.x, P.z - q.z) < 3) return guard(q.id) ? { t: 'Silence the guardians first', no: 1 } : { t: 'Snuff the altar light', f: () => snuff(A, q) };
    const b = G.brother; return b && !b.done && dist(P, b) < 2.6 ? { t: 'Speak to the penitent', f: () => talk(A) } : null; },
  update(A) { const { G, W, P, say } = A; if (W.doorOpen && !G.inside && P.z < 5) { G.inside = 1; say('The Cathedral of Saint Aurel', 'Two altars still burn in the transept.'); } },
  visuals(A, dt, tt) { const { G, W } = A;
    for (const q of W.altars) { q.lit += ((q.on ? 1 : 0) - q.lit) * Math.min(1, dt * 1.5); q.bm.uniforms.uL.value = q.lit; q.L.col = q.on ? '#ffd080' : '#ff2414'; q.mon.rotation.y = tt * .5; q.mon.rotation.z += ((q.on ? 0 : Math.PI) - q.mon.rotation.z) * Math.min(1, dt * 2); q.mon.position.y = 1.23 + (1 - q.lit) * 1.25; }
    W.doors.forEach((d, i) => { const w = W.doorOpen ? (i ? -1.75 : 1.75) : 0; d.rotation.y += (w - d.rotation.y) * Math.min(1, dt * 1.6); }); const uk = W.sealMat.uniforms.uK; uk.value += ((W.sealOpen ? 1 : 0) - uk.value) * Math.min(1, dt * 1.4); W.seal.visible = uk.value < .98;
    W.sky.position.set(A.cam.position.x, 0, A.cam.position.z); W.sky.material.uniforms.uDay.value = 0; W.glass.forEach(m => m.color.setScalar(1.05).lerp(RED, G.sin)); },
  boss: { seraph },
  woke(A, b) { const { G, say, after, sfx } = A; if (G.mercy === 'spare') after(5, () => { if (!b.dead && G.boss === b) { b.hp -= b.max * .15; b.mat.u.uFlash.value = 1; sfx('bell'); G.shake = .5; say('The bell rings wrong', 'High in the tower, the novice has cut the rope. The seraph falters.'); } }); }, // the freed penitent helps
  save: ({ G, W }) => ({ inside: G.inside ? 1 : 0, snuffed: W.altars.filter(a => !a.on).map(a => a.id) }),
  restore({ G, W }, s) { G.inside = s.inside; G.altars = s.snuffed.length; for (const q of W.altars) if (s.snuffed.includes(q.id)) { q.on = false; q.lit = 0; } W.doorOpen = !W.altars[0].on; W.sealOpen = W.altars.every(a => !a.on); },
  reset({ G, W }) { G.altars = G.inside = 0; G.brother = null; W.doorOpen = W.sealOpen = false; W.sealMat.uniforms.uK.value = 0; for (const q of W.altars) { q.on = true; q.lit = 1; } }
};
