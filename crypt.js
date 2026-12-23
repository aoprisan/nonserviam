// Act II, the undercroft: stairs, ossuary, the founders' hall with its two vaults, and the saint's tomb. North is -z, as above.
Object.assign(ROOMS, { stair: [-3.4, 3.4, -161, -149.5], bones: [-4.4, 4.4, -183, -160], hall: [-15, 15, -214, -182], west: [-34, -14, -204, -190], east: [14, 34, -204, -190], gate: [-2.4, 2.4, -221, -213], tomb: [-13.5, 13.5, -250, -220] });
const COFFINS = [{ id: 0, x: 0, z: -206, name: 'Matei the Builder' }, { id: 1, x: -29, z: -197, name: 'Radu the Patron' }, { id: 2, x: 29, z: -197, name: 'Mother Iustina' }], CELL = { x: -4.4, z: -171 };
function buildCrypt(W, { mW, mR, mL, mF, mI, mC, mO, glow, candle, light, ob, root }) {
  const box = new T3.Group(); root.add(box); W.crypt = box; W.coffins = []; W.drowned = []; seed = 77;
  const st = '#a9b5ad', dk = '#76827c', bone = ['#b9aa8a', '#a39577', '#c8bb9c', '#8d8068'], cold = '#8fd8bc';
  const mB = cutaway(new T3.MeshStandardMaterial({ vertexColors: true, roughness: .78, envMapIntensity: .35 }));
  const put = (g, m, cast) => { const o = g.mesh(m, cast); box.add(o); return o; };
  const skG = (() => { const h = new Geo(); h.add(new T3.IcosahedronGeometry(.115, 1), { p: [0, .13, 0], s: [.86, 1, 1.08] }, '#ffffff').box(.12, .08, .09, 0, .035, .06, '#e6e0d4'); for (const s of [-1, 1]) h.add(new T3.IcosahedronGeometry(.03, 0), { p: [s * .042, .12, .098] }, '#0c0806'); h.add(new T3.IcosahedronGeometry(.014, 0), { p: [0, .075, .115] }, '#0c0806'); return h; })();
  const skull = (g, x, y, z, ry, s = 1) => { const q = new T3.Quaternion().setFromEuler(new T3.Euler(sr(-.15, .15), ry + sr(-.3, .3), sr(-.12, .12))), v = V3(), c = new T3.Color(pickSr(bone)), k = sr(.75, 1.05); for (let i = 0; i < skG.p.length; i += 3) { v.set(skG.p[i], skG.p[i + 1], skG.p[i + 2]).multiplyScalar(s).applyQuaternion(q); g.p.push(v.x + x, v.y + y, v.z + z); v.set(skG.n[i], skG.n[i + 1], skG.n[i + 2]).applyQuaternion(q); g.n.push(v.x, v.y, v.z); g.c.push(skG.c[i] * c.r * k, skG.c[i + 1] * c.g * k, skG.c[i + 2] * c.b * k); g.f.push(0, 0); g.u.push(0, 0); } };
  const pickSr = a => a[sr(0, a.length) | 0];
  const heap = (g, x, z, r, n) => { for (let i = 0; i < n; i++) { const a = sr(0, 6.28), d = Math.sqrt(sr()) * r, y = (1 - d / r) * r * .5; if (sr() < .45) skull(g, x + Math.cos(a) * d, y, z + Math.sin(a) * d, sr(0, 6.28), sr(.95, 1.2)); else { const b = sr(0, 6.28), l = sr(.16, .26); g.limb([x + Math.cos(a) * d - Math.cos(b) * l, y + sr(0, .1), z + Math.sin(a) * d - Math.sin(b) * l], [x + Math.cos(a) * d + Math.cos(b) * l, y + sr(0, .12), z + Math.sin(a) * d + Math.sin(b) * l], .026, .026, 5, pickSr(bone)); } } };

  /* floors: worn flags, a runner of old carpet to the tomb */
  let g = new Geo(3.4); const fl = (x0, x1, z0, z1, c = '#8f9c95') => g.add(new T3.PlaneGeometry(x1 - x0, z1 - z0), { p: [(x0 + x1) / 2, 0, (z0 + z1) / 2], r: [-Math.PI / 2, 0, 0] }, c);
  fl(-5, 5, -182.5, -149); fl(-16, 16, -214.5, -182.5); for (const s of [-1, 1]) fl(Math.min(s * 16, s * 35), Math.max(s * 16, s * 35), -205, -189); fl(-14.5, 14.5, -251, -214.5); put(g, mF, false);
  g = new Geo(1.1); g.box(2.2, .03, 29, 0, .015, -235.5, '#200a10'); for (const s of [-1, 1]) g.box(.08, .035, 29, s * 1.0, .02, -235.5, '#5d4a26'); g.box(12, .03, 2, -26, .015, -197, '#2a0a0c'); put(g, mC, false);

  /* walls */
  g = new Geo(4); const wall = (w, d, x, z, h = 8) => g.box(w, h, d, x, h / 2, z, st);
  for (const s of [-1, 1]) { wall(1, 13, s * 4.4, -155); wall(1.6, 23, s * 5.9, -172); wall(12, 1, s * 10.4, -181.6); wall(1, 9.5, s * 15.9, -186); wall(1, 11, s * 15.9, -209); wall(20, 1, s * 25.5, -189.1); wall(20, 1, s * 25.5, -204.9); wall(1, 17, s * 35, -197); wall(13, 1.4, s * 9.1, -214.8); wall(1, 6, s * 3.2, -217.5); wall(12, 1, s * 9, -219.2); wall(1, 32, s * 14.5, -235); }
  wall(30, 1, 0, -251); g.box(6.2, 3, 1.4, 0, 6.5, -214.8, st); put(g, mW, false);
  /* the way down */
  g = new Geo(1.7); for (let i = 0; i < 14; i++) g.box(6.8, .34, .75, 0, .17 + i * .34, -148.9 + i * .7, st); put(g, mR); light(0, 5.2, -147.5, 60, { col: '#ffcf9a' }); light(0, 3, -155, 22, { col: '#ffc48a' });

  /* ribs, squat columns */
  g = new Geo(3); const col = (x, z, h = 4.4, r = .62) => { g.box(r * 3, .4, r * 3, x, .2, z, dk); g.add(Cy(r, r * 1.06, h, 14), { cyl: 1, p: [x, h / 2, z] }, st); g.add(La([[r, -.5], [r * 1.12, -.42], [r, -.34], [r * 1.5, .05], [r * 1.5, .16]], 14), { cyl: 1, p: [x, h, z] }, dk); g.box(r * 3.2, .3, r * 3.2, x, h + .3, z, dk); ob(x, z, .1, .1, r + .1); };
  for (const z of [-151.5, -156, -160.5]) g.arch(0, 3.2, z, 3.7, 'x', .5, .6, dk, 6, 1.2);
  for (const z of [-164.5, -169, -175, -179.5]) { g.arch(0, 3.6, z, 4.9, 'x', .5, .6, dk, 7, 1.15); for (const s of [-1, 1]) g.add(Cy(.24, .28, 3.8, 10), { cyl: .5, p: [s * 4.75, 1.9, z] }, st); }
  const hz = [-186.5, -192.6, -201.4, -208.5]; for (const s of [-1, 1]) hz.forEach((z, i) => { col(s * 7.4, z); g.arch(s * 11.4, 4.6, z, 3.7, 'x', .5, .6, st, 6, 1.15); if (i) g.arch(s * 7.4, 4.6, (z + hz[i - 1]) / 2, Math.abs(z - hz[i - 1]) / 2, 'z', .6, .7, st, 7, 1.15); }); for (const z of hz) g.arch(0, 4.6, z, 7.2, 'x', .6, .7, st, 9, 1.1);
  for (const s of [-1, 1]) for (const x of [20, 25.5]) for (const z of [-191.6, -202.4]) col(s * x, z, 3.8, .46); for (const s of [-1, 1]) for (const x of [20, 25.5]) g.arch(s * x, 3.9, -197, 5.4, 'z', .5, .6, st, 7, 1.1);
  for (const z of [-224, -230.5, -237, -243.5]) { for (const s of [-1, 1]) col(s * 10.6, z, 6.4, .7); g.arch(0, 6.6, z, 10.4, 'x', .7, .8, st, 10, 1.15); } put(g, mL);

  /* shelves of the dead along the ossuary */
  g = new Geo(1.7); for (const s of [-1, 1]) for (let y = 0; y < 4; y++) for (const [a, b] of s < 0 ? [[-182, -172.3], [-169.7, -161.5]] : [[-182, -161.5]]) g.box(.75, .12, b - a, s * 4.95, .5 + y * .72, (a + b) / 2, dk); put(g, mR);
  g = new Geo(); for (const s of [-1, 1]) for (let y = 0; y < 4; y++) for (let z = -181.6; z < -161.6; z += .31) { if (s < 0 && Math.abs(z - CELL.z) < 1.4 || sr() < .13) continue; y === 1 || y === 3 ? skull(g, s * 4.72, .57 + y * .72, z, -s * 1.57, sr(1, 1.2)) : (() => { for (let k = 0; k < 2; k++) g.limb([s * 5.2, .62 + y * .72 + k * .12, z + k * .1], [s * 4.6, .62 + y * .72 + k * .12, z + k * .1 + sr(-.05, .05)], .04, .05, 5, pickSr(bone)); })(); }
  for (const [x, z, r, n] of [[3.4, -165.4, .8, 26], [-3.3, -179, .9, 30], [13.4, -184, 1.2, 46], [-13.6, -212, 1.3, 50], [13.6, -212.2, 1, 34], [-33, -203, 1, 34], [-12.4, -248.5, 1.3, 44], [12.4, -248.5, 1.3, 44], [-12.6, -221.5, 1, 30]]) { heap(g, x, z, r, n); ob(x, z, .1, .1, r * .7); } put(g, mB);

  /* the walled cell: rough brick, a slot, and a light behind it */
  g = new Geo(1.2); for (let y = 0; y < 9; y++) for (let k = -2; k <= 2; k++) if (!(y === 5 && k === 0)) g.box(.34, .3, .5, -4.95 + sr(-.03, .05), .17 + y * .32, CELL.z + k * .52 + (y % 2) * .2, pickSr([dk, st, '#8c7f74']), 0, [0, sr(-.05, .05), 0]); g.box(.5, .2, .9, -4.72, 1.62, CELL.z + .1, dk); put(g, mR);
  g = new Geo(); g.box(.04, .3, .62, -5.0, 1.93, CELL.z + .15, '#ffb060', 1.6); candle(g, -4.62, 1.73, CELL.z + .42, .16); candle(g, -4.58, 1.73, CELL.z - .2, .1); light(-3.8, 1.9, CELL.z, 20, { col: '#ffb468' }); put(g, glow, false);

  /* lesser tombs */
  g = new Geo(1.7); const tomb = (x, z, ry = 0) => { const w = ry ? 2.3 : 1.1, d = ry ? 1.1 : 2.3; g.box(w + .3, .2, d + .3, x, .1, z, dk).box(w, .75, d, x, .55, z, st).box(w + .2, .16, d + .2, x, 1.0, z, dk).box(ry ? 1.5 : .12, .06, ry ? .12 : 1.5, x, 1.1, z, st).box(ry ? .12 : .6, .06, ry ? .6 : .12, x + (ry ? .3 : 0), 1.1, z - (ry ? 0 : .3), st); ob(x, z, w / 2 + .1, d / 2 + .1); };
  for (const s of [-1, 1]) for (const z of [-189.6, -205, -211]) tomb(s * 12, z); for (const x of [-18, -22.8, -28]) { tomb(x, -191.2, 1); tomb(x, -202.9, 1); } put(g, mR);

  /* candles and corpse-lights */
  g = new Geo(); const stand = (x, z, n = 6) => { g.add(Cy(.04, .05, 1.1, 7), { p: [x, .55, z] }, '#2a2320').add(Cy(.42, .3, .07, 12), { p: [x, 1.12, z] }, '#3a302a').add(Cy(.1, .3, .1, 8), { p: [x, .05, z] }, '#2a2320'); for (let i = 0; i < n; i++) { const a = i / n * 6.283; candle(g, x + Math.cos(a) * .28, 1.14, z + Math.sin(a) * .28, sr(.1, .34)); } ob(x, z, .15); light(x, 2, z, 30); };
  for (const [x, z] of [[-3, -162.2], [3.4, -173], [-3.2, -181], [5, -184.4], [-5, -184.4], [-5, -212.6], [5, -212.6], [-17, -192.4], [-17, -201.6], [-32.6, -193.4], [-32.6, -200.6], [-6.5, -222], [6.5, -222], [-8, -246], [8, -246]]) stand(x, z);
  const lamp = (x, y, z) => { g.add(new T3.TorusGeometry(.2, .02, 5, 14), { p: [x, y, z], r: [Math.PI / 2, 0, 0] }, '#2a2f2c').add(Sp(.12, 8), { p: [x, y, z] }, '#9fe8c8', 1.3).box(.02, 3, .02, x, y + 1.6, z, '#1c1f1d'); light(x, y - .2, z, 34, { col: cold }); };
  for (const [x, z] of [[0, -168], [0, -189.5], [-11, -197], [11, -197], [0, -201.5], [20, -197], [26, -197], [32.6, -197], [0, -217.5], [-10.4, -233.7], [10.4, -233.7], [-10.4, -240.2], [10.4, -240.2]]) lamp(x, 3.5, z);
  put(g, glow, false);

  /* east: the cistern has risen over the floor */
  const wn = mR.normalMap.clone(); wn.repeat.set(2.2, 1.8); wn.needsUpdate = true; const wm = new T3.MeshStandardMaterial({ color: '#07110f', roughness: .07, metalness: .2, normalMap: wn, normalScale: new T3.Vector2(.22, .22), transparent: true, opacity: .8, envMapIntensity: .35 }); W.waterN = wn;
  const wp = new T3.Mesh(new T3.PlaneGeometry(18.6, 14.8), wm); wp.rotation.x = -Math.PI / 2; wp.position.set(25.2, .07, -197); wp.receiveShadow = true; box.add(wp);

  /* the founders' coffins: a stone likeness on each lid */
  const sm = W.stone; COFFINS.forEach(c => {
    const h = new Geo(1.7).box(2.2, .24, 3.3, c.x, .12, c.z, dk).box(1.5, .95, 2.7, c.x, .7, c.z, st).box(1.7, .14, 2.9, c.x, .3, c.z, dk); put(h, mR); ob(c.x, c.z, .95, 1.5);
    const dark = new T3.Mesh(new T3.PlaneGeometry(1.2, 2.4), new T3.MeshBasicMaterial({ color: '#010302' })); dark.rotation.x = -Math.PI / 2; dark.position.set(c.x, 1.185, c.z); box.add(dark);
    const lid = new T3.Group(); lid.add(new Geo(1.7).box(1.7, .2, 2.9, 0, 0, 0, st).box(1.5, .1, 2.7, 0, .13, 0, dk).mesh(mR)); const r = makeRig(['templar', 'apostate', 'priest'][c.id], sm, .98 + .06 * (c.id === 0)); for (let i = 0; i < 2; i++) animate(r, { mv: 0 }, 1, 9); r.armL.rotation.set(-.7, 0, -.25); r.armR.rotation.set(-.7, 0, .25); r.foreL.rotation.x = r.foreR.rotation.x = -1.3; if (c.id) r.weap.visible = false; else { r.weap.visible = r.shield.visible = false; } r.root.rotation.x = -Math.PI / 2; r.root.position.set(0, .3, 1.0); lid.add(r.root); lid.position.set(c.x, 1.28, c.z); box.add(lid);
    W.coffins.push({ ...c, lid, state: 0, k: 0, L: light(c.x, 2.8, c.z + 1.2, 34, { col: '#ffd9a0', altar: true }) });
  });

  /* banners of the patron's line; the abbess's drowned statues */
  g = new Geo(.9); for (const x of [-18, -22.8, -28]) for (const z of [-189.72]) { g.box(1.3, 3.4, .05, x, 3.6, z, '#4a0a12').box(.12, 2.6, .06, x, 3.6, z, '#8a6a2c').box(.8, .12, .06, x, 4.2, z, '#8a6a2c'); } put(g, mC, false);
  for (const [k, x, z, r, s] of [['angel', 32.4, -191.6, -.6, 1.25], ['angel', 32.4, -202.4, -2.4, 1.25]]) { const a = makeRig(k, sm, s); for (let i = 0; i < 2; i++) animate(a, { mv: 0 }, 1, 9); a.head.rotation.x = .5; a.root.position.set(x, .1, z); a.root.rotation.y = r; box.add(a.root); W.drowned.push(a.root); ob(x, z, .5); }

  /* the bronze gate; it sinks when the third founder falls */
  g = new Geo(1); for (let i = -5; i <= 5; i++) g.box(.14, 4.9, .14, i * .42, 2.45, 0, '#5d4b30').add(Cy(0, .1, .3, 4), { p: [i * .42, 5.05, 0] }, '#5d4b30'); for (const y of [.5, 2, 3.5, 4.7]) g.box(4.7, .16, .2, 0, y, 0, '#6d5836'); g.add(new T3.TorusGeometry(.75, .07, 6, 30), { p: [0, 2.75, .1] }, '#a8853f').box(.14, 1.9, .1, 0, 2.6, .1, '#a8853f').box(.9, .14, .1, 0, 3.0, .1, '#a8853f'); W.gate = put(g, mI); W.gate.position.set(0, 0, -214.4);

  /* the tomb: a dais, four chains, and the last door */
  g = new Geo(1.7); g.add(Cy(3.6, 3.9, .16, 40), { p: [0, .06, -240] }, st).add(Cy(2.6, 2.8, .1, 40), { p: [0, .16, -240] }, dk); put(g, mR);
  g = new Geo(.6); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const A = V3(sx * .45, 2.7, -240 + sz * .2), B = V3(sx * 10, 6.2, -240 + sz * 3.4), n = 34, d = B.clone().sub(A), q = new T3.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()), tw = new T3.Quaternion().setFromAxisAngle(V3(0, 1, 0), 1.57); for (let i = 0; i <= n; i++) { const p = A.clone().addScaledVector(d, i / n); p.y -= Math.sin(i / n * 3.1416) * .7; g.add(new T3.TorusGeometry(.11, .03, 5, 10), { p: p.toArray(), q: i % 2 ? q : q.clone().multiply(tw), s: [.8, 1.5, .8] }, '#6a6a6c'); } } W.chains = put(g, mI);
  g = new Geo(1.4); g.add(new T3.TorusGeometry(4.6, .45, 8, 48), { p: [0, 4.4, -250.3] }, '#6d5836'); for (let i = 0; i < 12; i++) { const a = i * .5236; g.add(Sp(.24, 8), { p: [Math.cos(a) * 4.6, 4.4 + Math.sin(a) * 4.6, -249.85] }, '#8a6f42'); } g.add(new T3.CircleGeometry(4.4, 40), { p: [0, 4.4, -250.35] }, '#3a342c'); for (let i = 0; i < 6; i++) { const a = i * 1.047 + .52; g.bar([Math.cos(a) * 1.4, 4.4 + Math.sin(a) * 1.4, -250.2], [Math.cos(a) * 4.3, 4.4 + Math.sin(a) * 4.3, -250.2], .3, .2, '#6d5836'); } g.add(new T3.TorusGeometry(1.35, .16, 6, 30), { p: [0, 4.4, -250.15] }, '#a8853f'); put(g, mI, false);
  W.doorMat = addShader('varying vec2 vU;varying float vD;void main(){vU=uv;vec4 v=modelViewMatrix*vec4(position,1.);vD=-v.z;gl_Position=projectionMatrix*v;}', NOISE + 'uniform float uTime,uK;varying vec2 vU;varying float vD;void main(){vec2 p=vU*2.-1.;float r=length(p),a=atan(p.y,p.x),n=fb(p*5.+vec2(0.,-uTime*.25));float seam=smoothstep(.05,0.,abs(sin(a*3.))*r-.0)*step(.28,r)*step(r,.93)+smoothstep(.035,0.,abs(r-.935));float key=step(length(p-vec2(0.,.05)),.10)+step(abs(p.x),.045+.05*(-p.y))*step(p.y,.05)*step(-.17,p.y);gl_FragColor=vec4(vec3(1.7,.30,.07)*(seam*(.35+n)*(.35+uK)+key*(1.+n)*(.8+uK*1.6)+exp(-r*3.2)*.25*uK*n)*smoothstep(48.,26.,vD),1.);}', { uK: { value: 0 } });
  const dg = new T3.Mesh(new T3.PlaneGeometry(9.2, 9.2), W.doorMat); dg.position.set(0, 4.4, -249.95); box.add(dg); light(0, 5, -235.5, 60, { col: '#ffdcae' }); light(0, 4, -247, 46, { col: '#ff6a34', altar: true });
}
