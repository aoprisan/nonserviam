// Act VI, the village: ordinary people, awake before light, who can call for each other. A loop of lanes, five doors, and a gate on the hill. North is -z.
const VILLAGE = { square: [-16, 16, -866, -838], laneW: [-34, -15, -858, -848], millyard: [-50, -33, -868, -842], ropewalk: [-46, -38, -910, -867], pond: [-39, -17, -910, -901], laneE: [15, 34, -858, -848], smithy: [33, 50, -868, -842], street: [-5, 5, -894, -865], green: [-18, 18, -920, -893], hillgate: [-3, 3, -932, -919], calvary: [-16, 16, -966, -931] };
Object.assign(ROOMS, VILLAGE);
const GATE = { x: 0, z: -919.4 }, CROSSES = [[-9, -944], [9, -944], [-11, -962], [11, -962]];
const THINGS = [[0, -850, .1, .1, 1.5], [-10, -845, 2, 1.2, 0], [10, -846, 1.4, 1.4, 0], [-42, -855, .1, .1, 1.6], [42, -853, 1.2, .8, 0], [-10, -900, .1, .1, .6], [11, -899, 1.6, 1, 0], ...CROSSES.map(([x, z]) => [x, z, .1, .1, .4])]; // the well, a cart, a stall, the millstone, the anvil, a shrine, hay, crosses: x, z, half its width and depth, and how round
const BLOCKS = [ // the houses: x0, x1, z0, z1, height of the wall, way the ridge runs
  [-23, -16.5, -866.4, -858.6, 2.9, 'z'], [-23, -16.5, -847.4, -840, 2.7, 'z'], [16.5, 23, -847.4, -840, 2.8, 'z'], [22.6, 29.6, -865.4, -858.5, 2.8, 'x'], [16.5, 21.8, -866.4, -858.6, 3.1, 'z'],
  [-13, -5.6, -874, -866.6, 3, 'x'], [5.6, 13, -874, -866.6, 2.8, 'x'], [-12, -5.5, -883, -875, 2.8, 'z'], [-12, -5.5, -892.4, -884.4, 3.1, 'z'], [5.5, 12, -884.2, -875.6, 2.9, 'z'], [5.5, 12, -892.4, -885.4, 2.7, 'z'],
  [-58, -50.5, -861, -849, 4.2, 'z'], [50.5, 58, -861, -849, 3, 'z'], [-37.4, -30, -876, -868.6, 2.8, 'x'], [35, 44, -876, -868.6, 2.9, 'x'], [18.6, 25.6, -913, -902, 2.9, 'z'], [-26, -18.6, -919.6, -911, 2.8, 'z']];
const DOORSIDE = [[1, 0], [0, 1], [-1, 0], [1, 0], [-1, 0]]; // which way each door in HOUSES looks

function buildVillage(W, { mW, mR, mI, mO, glow, light, ob, box }) {
  seed = 167; const put = (g, m, cast) => { const o = g.mesh(m, cast); box.add(o); return o; }, pick = a => a[sr(0, a.length) | 0], within = (r, x, z, m = 0) => x > r[0] - m && x < r[1] + m && z > r[2] - m && z < r[3] + m, inside = (x, z, m = 0) => Object.values(VILLAGE).some(r => within(r, x, z, m)), built = (x, z, m = 0) => BLOCKS.some(r => within(r, x, z, m));
  const earth = cutaway(new T3.MeshStandardMaterial({ ...pbr('ground'), roughness: 1, envMapIntensity: .3, vertexColors: true })), warm = { col: '#ffb868' }, wood = ['#5a4634', '#4c3a2a', '#66503a'], stone = ['#b4b8c4', '#a0a4b0', '#c6cad4'];
  THINGS.forEach(([x, z, hx, hz, r]) => ob(x, z, hx, hz, r));

  /* the ground, white with frost, and the lanes worn into it */
  let g = new Geo(4.2); g.add(new T3.PlaneGeometry(520, 520), { p: [0, -.02, -900], r: [-Math.PI / 2, 0, 0] }, '#e4ecfa'); put(g, earth, false);
  g = new Geo(2.6); const pave = (x0, x1, z0, z1, keep) => { for (let z = z0; z < z1; z += 1.25) for (let x = x0; x < x1; x += 1.25) if (sr() < keep) g.box(sr(.8, 1.12), .1, sr(.8, 1.12), x + sr(-.12, .12), sr(-.045, -.015), z + sr(-.12, .12), pick(['#c4cad8', '#aab0be', '#d6dce8']), 0, [sr(-.02, .02), sr(-.2, .2), sr(-.02, .02)]); };
  pave(-6, 7, -861, -841, .6); pave(-2, 3, -894, -861, .72); pave(-2, 3, -932, -894, .5); pave(-48, -16, -854, -851, .5); pave(16, 48, -854, -851, .5); pave(-43, -40, -908, -858, .35); put(g, mR, false);

  /* walls of field stone wherever no house stands */
  g = new Geo(1.6); const snow = new Geo(2); for (const k in VILLAGE) { const [x0, x1, z0, z1] = VILLAGE[k]; for (const [side, at, a, b, s] of [['x', x0, z0, z1, -1], ['x', x1, z0, z1, 1], ['z', z0, x0, x1, -1], ['z', z1, x0, x1, 1]]) for (let q = a - .3; q <= b + .3; q += .92) {
    const x = side === 'x' ? at + s * .7 : q, z = side === 'x' ? q : at + s * .7; if (inside(x, z, .3) || built(x, z, .25)) continue; const h = sr(.75, 1.05), t = sr(-.08, .08), w = side === 'x' ? [.52, h, .98] : [.98, h, .52]; g.box(...w, x, h / 2 - .06, z, pick(stone), 0, [0, t, 0]); snow.box(w[0] + .05, .06, w[2] + .05, x, h - .05, z, '#f4f8ff', 0, [0, t, sr(-.04, .04)]); } }
  put(g, mR); put(snow, earth, false);

  /* houses: plaster between timbers under thatch */
  const wall = new Geo(3), beam = new Geo(1), roof = new Geo(1.1), white = new Geo(2.4), lit = new Geo(); W.smoke = [];
  const roofOf = (to, x0, x1, z0, z1, y, h, axis, over, col) => { const s = new T3.Shape(), w = (axis === 'x' ? z1 - z0 : x1 - x0) / 2 + over, L = (axis === 'x' ? x1 - x0 : z1 - z0) + over * 1.6; s.moveTo(-w, 0); s.quadraticCurveTo(-w * .4, h * .72, 0, h); s.quadraticCurveTo(w * .4, h * .72, w, 0); s.lineTo(w - .3, -.16); s.lineTo(0, h - .55); s.lineTo(-w + .3, -.16); s.closePath(); to.add(new T3.ExtrudeGeometry(s, { depth: L, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -L / 2), { p: [(x0 + x1) / 2, y, (z0 + z1) / 2], r: [0, axis === 'x' ? Math.PI / 2 : 0, 0] }, col); };
  for (const [x0, x1, z0, z1, h, axis] of BLOCKS) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, half = (axis === 'x' ? d : w) / 2, rise = half * 1.02, plaster = pick(['#f4ead6', '#e6dac4', '#f8f0e2']), t = pick(wood);
    wall.box(w, h, d, cx, h / 2, cz, plaster); const gable = new T3.Shape(); gable.moveTo(-half, 0); gable.lineTo(0, rise); gable.lineTo(half, 0); for (const s of [-1, 1]) wall.add(new T3.ShapeGeometry(gable), { p: axis === 'x' ? [cx + s * w / 2, h, cz] : [cx, h, cz + s * d / 2], r: [0, axis === 'x' ? s * Math.PI / 2 : s > 0 ? 0 : Math.PI, 0] }, plaster);
    wall.box(w + .16, .5, d + .16, cx, .2, cz, '#8a8884'); roofOf(roof, x0, x1, z0, z1, h - .1, rise + .35, axis, .5, pick(['#c0a478', '#ac9068', '#ccb084'])); roofOf(white, x0 + .5, x1 - .5, z0 + .5, z1 - .5, h + .42, rise - .02, axis, .25, '#e8f0ff');
    for (const [n, at, a, b, s] of [['x', x0, z0, z1, -1], ['x', x1, z0, z1, 1], ['z', z0, x0, x1, -1], ['z', z1, x0, x1, 1]]) { const p = (q, y) => n === 'x' ? [at + s * .02, y, q] : [q, y, at + s * .02], m = Math.max(2, Math.round((b - a) / 1.9)); beam.bar(p(a, h - .1), p(b, h - .1), .17, .17, t).bar(p(a, h * .5), p(b, h * .5), .13, .13, t); for (let i = 0; i <= m; i++) beam.bar(p(a + (b - a) * i / m, 0), p(a + (b - a) * i / m, h), .16, .16, t); beam.bar(p(a, h * .5), p(a + (b - a) / m, h), .11, .11, t).bar(p(b, h * .5), p(b - (b - a) / m, h), .11, .11, t);
      for (let i = 0; i < m; i++) { const q = a + (b - a) * (i + .5) / m; if (sr() < .55 || HOUSES.some(o => Math.hypot(p(q, 0)[0] - o.x, p(q, 0)[2] - o.z) < 2.1)) continue; const [x, , z] = p(q, 0), on = sr() < .55, size = n === 'x' ? [.05, .66, .56] : [.56, .66, .05]; (on ? lit : beam).box(...size, x + (n === 'x' ? s * .05 : 0), h * .72, z + (n === 'z' ? s * .05 : 0), on ? '#ffb858' : '#1a1c24', on ? 1.1 : 0); beam.box(n === 'x' ? .1 : .7, .07, n === 'x' ? .7 : .1, x + (n === 'x' ? s * .06 : 0), h * .72 - .37, z + (n === 'z' ? s * .06 : 0), t); } }
    const px = cx + (axis === 'x' ? w * .3 : half * .3), pz = cz + (axis === 'x' ? half * .3 : -d * .3); wall.box(.8, 1.9, .8, px, h + rise * .9, pz, '#77716c'); if (sr() < .6) W.smoke.push([px, h + rise * .9 + 1.1, pz]); }

  /* the five doors, each with its own window and lamp */
  W.doors5 = []; W.panes = []; W.lamps5 = []; HOUSES.forEach((o, i) => { const [dx, dz] = DOORSIDE[i], out = (a, u) => [o.x - dx * .5 + dx * a - dz * u, o.z - dz * .5 + dz * a + dx * u], at = (to, w, h, t, a, u, y, col, gl) => { const [x, z] = out(a, u); return to.box(dx ? t : w, h, dx ? w : t, x, y, z, col, gl); };
    at(beam, 1.7, .2, .24, .1, 0, 2.4, '#4c3a2a'); for (const s of [-1, 1]) at(beam, .18, 2.4, .24, .1, s * .76, 1.2, '#4c3a2a'); at(wall, 1.6, .16, .7, .4, 0, .04, '#8a8884');
    const leaf = new Geo(1); at(leaf, 1.32, 2.24, .1, .1, 0, 1.18, ['#5a3a30', '#3a4a58', '#6a5434', '#4a4a3a', '#443a38'][i]); for (const y of [.5, 1.85]) at(leaf, 1.24, .09, .03, .17, 0, y, '#2c2a28'); at(leaf, .1, .16, .08, .2, .46, 1.15, '#8a7446'); W.doors5.push(put(leaf, mO));
    const pane = new Geo(); at(pane, .72, .8, .05, .05, 1.7, 1.7, '#ffc068', 1.5); W.panes.push(put(pane, glow, false)); at(beam, .06, .84, .08, .06, 1.7, 1.7, '#3a2c20'); at(beam, .76, .06, .08, .06, 1.7, 1.7, '#3a2c20'); const [lx, lz] = out(1.4, 1.2); W.lamps5.push(light(lx, 2, lz, 34, warm)); });
  put(wall, mW); put(beam, mO); put(roof, earth); put(white, earth, false); put(lit, glow, false);

  /* what stands about */
  g = new Geo(1.2); const w = new Geo(.9), iron = new Geo(1); for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) { const a = (i + k * .5) / 12 * 6.283; g.box(.72, .42, .42, Math.sin(a) * 1.25, .2 + k * .4, -850 + Math.cos(a) * 1.25, pick(stone), 0, [0, a, 0]); } for (const s of [-1, 1]) w.box(.16, 2.5, .16, s * 1.3, 1.25, -850, wood[0]); w.box(3, .14, .14, 0, 2.4, -850, wood[1]).add(Cy(.13, .13, 2.3, 8), { p: [0, 1.75, -850], r: [0, 0, 1.571] }, wood[2]); roofOf(w, -1.5, 1.5, -850.7, -849.3, 2.45, .75, 'x', .25, '#6a5a44'); iron.bar([.3, 1.7, -850], [.3, .9, -850], .03, .03, '#5a5856'); w.add(Cy(.2, .16, .32, 9), { p: [.3, .8, -850] }, wood[0]);
  const wheelAt = (x, y, z, r, ry = 0) => { w.add(new T3.TorusGeometry(r, .06, 6, 18), { p: [x, y, z], r: [0, ry, 0] }, wood[1]); for (let i = 0; i < 4; i++) { const a = i * .785, c = Math.cos(a) * r, s = Math.sin(a) * r; w.bar([x - c * Math.cos(ry), y - s, z + c * Math.sin(ry)], [x + c * Math.cos(ry), y + s, z - c * Math.sin(ry)], .06, .06, wood[2]); } };
  w.box(3.2, .12, 1.7, -10, .85, -845, wood[0]); for (const s of [-1, 1]) { w.box(3.2, .5, .08, -10, 1.12, -845 + s * .85, wood[2]); wheelAt(-10.4, .62, -845 + s * 1.05, .6); w.bar([-8.5, .85, -845 + s * .5], [-6.9, .25, -845 + s * .5], .09, .09, wood[1]); } for (let i = 0; i < 5; i++) w.add(Sp(.3, 7), { p: [-11 + i * .5, 1.15, -845 + sr(-.4, .4)], s: [1.2, .8, 1] }, '#8a7a5c');
  w.box(2.6, .1, 2.6, 10, .82, -846, wood[2]); for (const a of [-1, 1]) for (const b of [-1, 1]) w.box(.11, 2.2, .11, 10 + a * 1.2, 1.1, -846 + b * 1.2, wood[0]); roofOf(w, 8.6, 11.4, -847.4, -844.6, 2.2, .6, 'x', .15, '#6e3a30');
  g.add(Cy(1.35, 1.35, .42, 22), { p: [-42, .3, -855] }, stone[0]).add(Cy(.2, .2, .5, 8), { p: [-42, .32, -855] }, '#3a3a40'); const u = new Geo(1.2); u.add(Cy(1.35, 1.35, .4, 22), { p: [-42.1, .86, -855], r: [.05, 0, .06] }, stone[1]); put(u, mR);
  w.box(.9, .62, .7, 42, .31, -853, wood[0]); iron.box(.34, .3, .34, 42, .74, -853, '#5a5a5e').box(1.05, .22, .36, 42, .98, -853, '#6a6a70').add(Cy(0, .16, .5, 8), { p: [42.72, .98, -853], r: [0, 0, -1.571] }, '#6a6a70'); const forge = new Geo(); forge.box(.05, .8, 1.5, 50.42, 1.1, -859.4, '#ff7a28', 1.5); put(forge, glow, false); light(48.4, 1.6, -859, 30, { col: '#ff8a40' });
  w.box(.22, 2.1, .22, -10, 1.05, -900, wood[1]).box(.7, .8, .4, -10, 2.2, -900, wood[0]); roofOf(w, -10.4, -9.6, -900.3, -899.7, 2.6, .4, 'x', .15, '#6a5a44'); const saint = new Geo(); saint.box(.3, .4, .05, -10, 2.2, -899.78, '#ffb858', 1); put(saint, glow, false); light(-10, 2, -898.6, 22, warm);
  const hay = new Geo(.8); hay.add(Sp(1.1, 12), { p: [11, .5, -899], s: [1.4, 1, .95] }, '#a08c58'); put(hay, earth);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) w.box(.12, 1.2, .12, -42 + s * 2.7, .6, -872 - i * 4, wood[1]); for (const s of [-1, 0, 1]) w.bar([-42 + s * 2.6, 1.2, -872], [-42 + s * 2.6, 1.2, -904], .05, .05, '#9a8c6c'); // ropes, stretched the length of the walk: the player goes under them

  /* the gate on the hill, the crosses, the bare trees */
  for (const s of [-1, 1]) g.box(.9, 3, .9, s * 3.5, 1.5, GATE.z, stone[1]).box(1.1, .2, 1.1, s * 3.5, 3.05, GATE.z, stone[2]); W.leaves = [-1, 1].map(s => { const l = new Geo(1); for (let i = 0; i < 6; i++) l.box(.44, 2.3 + Math.sin(i / 5 * 3.1) * .3, .1, -s * (.27 + i * .5), 1.25, 0, wood[i % 3]); for (const y of [.6, 1.9]) l.box(2.95, .16, .06, -s * 1.5, y, .08, '#3a3836'); const o = l.mesh(mO); o.position.set(s * 3, 0, GATE.z); o.userData.s = s; box.add(o); return o; }); light(-4, 2.6, GATE.z + 1.4, 30, warm); light(4, 2.6, GATE.z + 1.4, 30, warm);
  const lamp = new Geo(); for (const s of [-1, 1]) { lamp.add(Sp(.15, 8), { p: [s * 3.5, 3.38, GATE.z + .1] }, '#ffc070', 1.8); w.bar([s * 3.5, 3.1, GATE.z], [s * 3.5, 3.3, GATE.z], .3, .3, wood[0]); } put(lamp, glow, false);
  for (const [x, z] of CROSSES) { const t = sr(-.06, .06); w.box(.28, 3.5, .24, x, 1.7, z, wood[1], 0, [0, 0, t]).box(1.7, .24, .2, x, 2.75, z, wood[1], 0, [0, sr(-.2, .2), t]); for (let i = 0; i < 6; i++) g.add(new T3.DodecahedronGeometry(sr(.2, .36), 0), { p: [x + Math.cos(i) * .42, .08, z + Math.sin(i) * .42] }, pick(stone)); }
  for (let i = 0; i < 34; i++) { const a = i / 33 * 4.2 - 2.1, r = sr(19, 25), x = Math.sin(a) * r, z = -951 - Math.cos(a) * r * 1.05; if (!inside(x, z, 1.4)) g.add(new T3.DodecahedronGeometry(sr(.9, 2.3), 0), { p: [x, sr(-.6, .3), z], s: [1, sr(.6, 1.1), 1], r: [0, sr(0, 6), 0] }, pick(stone)); }
  const twig = (a, dir, len, r, d) => { const e = a.clone().addScaledVector(dir, len); w.limb(a.toArray(), e.toArray(), r, r * .66, d > 1 ? 6 : 4, '#4a4440'); if (d) for (let i = 0; i < (d > 2 ? 3 : 2); i++) twig(e, dir.clone().add(V3(sr(-.85, .85), sr(-.1, .5), sr(-.85, .85))).normalize(), len * sr(.62, .8), r * .6, d - 1); };
  for (const [x, z] of [[-14, -836], [15, -835.6], [-28, -880], [-27, -893], [28, -881], [21, -893], [21, -924], [-22, -925], [-8, -927], [9, -926], [-20, -940], [20, -946], [-31, -844], [31, -843.6]]) twig(V3(x, -.1, z), V3(sr(-.15, .15), 1, sr(-.15, .15)).normalize(), sr(1.5, 2), .2, 4);
  put(g, mR); put(w, mO); put(iron, mI);

  /* the pond, half frozen */
  const ice = new T3.Mesh(new T3.PlaneGeometry(20, 11), new T3.MeshStandardMaterial({ color: '#3c4a66', roughness: .5, metalness: .1, envMapIntensity: .35 })); ice.rotation.x = -Math.PI / 2; ice.position.set(-29, .03, -916.6); ice.receiveShadow = true; box.add(ice);

  /* the sky before light, and the cathedral black against it */
  W.dawn = new T3.Mesh(new T3.SphereGeometry(230, 24, 14), new T3.ShaderMaterial({ uniforms: { uTime: shared.uTime }, side: T3.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NOISE + 'uniform float uTime;varying vec3 d;void main(){vec3 n=normalize(d);float y=max(n.y,0.),nn=pow(clamp(-n.z*.5+.5,0.,1.),2.);vec3 c=mix(vec3(.030,.040,.085),vec3(.008,.013,.040),smoothstep(0.,.6,y));c+=vec3(.110,.085,.110)*nn*exp(-y*7.)+vec3(.12,.055,.03)*nn*nn*exp(-y*16.);float cl=smoothstep(.45,.8,fb(n.xz/(n.y+.2)*1.1+uTime*.008));c=mix(c,c*1.5+vec3(.012,.012,.02),cl*.6*smoothstep(0.,.2,y));gl_FragColor=vec4(c,1.);}' })); W.dawn.renderOrder = -3; box.add(W.dawn);
  const tex = new T3.CanvasTexture(canvas(512, 384, c => { c.fillStyle = '#fff'; const spire = (x, w, h, s) => { c.fillRect(x - w / 2, 384 - h, w, h); c.beginPath(); c.moveTo(x - w / 2, 385 - h); c.lineTo(x, 384 - h - s); c.lineTo(x + w / 2, 385 - h); c.fill(); }; spire(150, 74, 190, 150); spire(362, 74, 190, 128); spire(256, 150, 170, 74); c.fillRect(40, 300, 432, 90); for (const x of [60, 100, 412, 452]) spire(x, 14, 110, 44); for (const x of [120, 180, 332, 392]) spire(x, 10, 200, 40); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(256, 226, 17, 0, 7); c.fill(); for (const x of [138, 162, 350, 374]) c.fillRect(x - 4, 212, 8, 52); }));
  const far = new T3.Mesh(new T3.PlaneGeometry(64, 48), new T3.MeshBasicMaterial({ color: '#04050a', map: null, alphaMap: tex, transparent: true, fog: false, depthWrite: false })); far.position.set(0, 23, -1010); far.renderOrder = -2; box.add(far); const rose = new T3.Mesh(new T3.CircleGeometry(2, 20), new T3.MeshBasicMaterial({ color: '#a8552a', fog: false, depthWrite: false, transparent: true })); rose.position.set(0, 18.8, -1010.5); rose.renderOrder = -2; box.add(rose);

  /* the lamp the last three carry */
  W.lampL = light(0, 2, -955, 0, { col: '#ffd890', altar: true }); for (const [x, z] of [[-15, -936], [15, -936], [-15, -958], [15, -958]]) light(x, 3, z, 26, { col: '#8fa8e0', altar: true });
}

/* ================= Act VI: the rules of the village ================= */
const hillOpen = ({ G, W }) => !!G.told.key || W.alarm > 2;
function unlock(A) { A.G.told.key = 'yes'; A.sfx('chain'); }
function alarm(A) { // one step louder; it never goes down
  const { G, W, say, sfx } = A; if (W.alarm > 2) return; const n = ++W.alarm; G.dirty = true; sfx('horn'); if (n === 1) sfx('dog'); if (n > 2) sfx('bell'); W.mob.push(...MOB[n - 1].map(t => [t, n])); say(...[['Somebody has heard', 'Doors open. They have forks and lamps.'], ['The whole street is up', 'They are looking for you now.'], ['They have opened the gate', 'They are coming down to you.']][n - 1], 4);
}
function muster(A, dt) { // who was called comes out of the dark, and never more than nine at a time
  const { G, W, P, spawn, dist, inRoom } = A; if (!W.mob.length || G.boss || P.dead || G.mode !== 'play' || (W.mobT -= dt) > 0) return; if (G.ents.filter(e => e.side && !e.dead && e.awake).length > 8) return; W.mobT = .35;
  const [t, n] = W.mob.shift(), at = o => dist(P, { x: o[0], z: o[1] }), [x, z] = n > 2 && at(HILL) >= 12 ? HILL : [...MOBAT].sort((a, b) => at(a) - at(b)).find(o => at(o) >= 12), i = W.mob.length, q = [[0, 0], [1.6, .4], [-1.6, .6], [.8, 1.8], [-.9, -1.6]].map(([a, b]) => [x + a, z + b]).filter(o => inRoom(...o)); spawn(t, ...q[i % q.length], 1, { awake: true, mob: true, fade: 1 });
}
function knock(A, i) { // three ways to stand at a door; walking away is always one
  const { G, P, dialog, say, sfx, burst, emit, after } = A, o = HOUSES[i], way = o.way?.(A) ?? 0, last = o.o.length - 1; sfx('knock');
  const done = (how, k) => { const [, , f, words] = o.o[k]; (G.told.doors ||= {})[i] = how; G.took.push(`house.${i}.${k}`); f(P, A); G.cp = { x: P.x, z: P.z }; G.dirty = true; say(...words, 4.5); };
  dialog(o.name, Array.isArray(o.what) ? o.what[way] : o.what, [['Speak', [o.hint[0]].flat()[way], () => done('speak', way)], ['Break the door down', `${o.hint[1]}. It will be heard`, () => { sfx('boom'); sfx('hit'); G.shake = .6; burst(o.x, o.z, '#ffb060', 90); emit(1, 40, o.x, 1.2, o.z, { c: '#4a3626', s: 5, y1: 4, z: .24 }); done('break', last); after(3.2, () => { if (G.act === 6 && G.mode === 'play') alarm(A); }); }], ['Leave it', 'You can knock again', () => { }]]);
}
const doorAt = ({ G, P }, r = 2.6) => HOUSES.findIndex((o, i) => !G.told.doors?.[i] && Math.hypot(P.x - o.x, P.z - o.z) < r);

function vigil(A, e, dt, sl) { // Petru, Ana or Toma. What they do changes with who is dead, not with how much life is left
  const { G, P, hurt, after, emit, mark, slash, sfx, shoot, burst, dist, ang, wrap, move, step } = A, B = G.boss; if (G.intro || !B?.group) { e.mv = 0; return; }
  const with3 = B.group.filter(q => !q.dead), n = with3.length, last = n === 1, fast = n === 2 ? 1.2 : 1, d = dist(e, P), a = ang(e, P), live = () => G.boss === B && !e.dead && G.mode === 'play', who = e.type.slice(6), mine = () => [P, ...G.ents.filter(q => !q.side && !q.dead && !(q.neutral && !q.done))];
  const lane = (w, l, dur, c = '#ffb648') => mark(e.x + Math.sin(a) * l / 2, e.z + Math.cos(a) * l / 2, { k: 1, w, l, a: a + Math.PI, dur, c }), along = (q, w, l) => { const x = q.x - e.x, z = q.z - e.z, s = Math.sin(e.dir), c = Math.cos(e.dir), on = x * s + z * c; return on > -.5 && on < l + q.r && Math.abs(x * c - z * s) < w / 2 + q.r * .4; };
  if (e === with3[0]) { if ((B.turn = (B.turn ?? 5) - dt) <= 0) { B.turn = 5; B.rest = ((B.rest ?? 0) + 1) % 3; } } // with all three alive one of them holds back, in turn
  const rests = n === 3 && B.group[B.rest ?? 0] === e;
  if (e.cut) { e.cut = false; e.mend = 9; e.mvk = ''; }
  if (e.atk >= 0) { e.mv = 0;
    if (e.mvk === 'mend') { e.atk = .42; if (Math.random() < dt * 40) emit(0, 1, e.x, 1.6, e.z, { c: '#fff0b8', r: .8, s: .3, y1: 2, g: 0, t: .8, z: .22 }); if ((e.chan -= dt * sl) > 0) return; e.chan = 0; e.atk = -1; e.cd = .8; e.mend = 9; const q = with3.sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; q.hp = Math.min(q.max, q.hp + q.max * .05); sfx('holy'); mark(q.x, q.z, { k: 2, r: 3, dur: .7, c: '#fff0b8' }); emit(0, 30, q.x, 1, q.z, { c: '#fff0b8', s: 1, y1: 4, g: 0, t: .9, z: .26 }); return; }
    e.atk += dt * sl / e.dur; if (e.mvk === 'rush' && e.atk > .5 && e.atk < .8) { step(e, 9 * dt * sl / e.dur / .3); for (const q of mine()) if (!e.hits.has(q) && dist(e, q) < 1.1 + q.r) { e.hits.add(q); hurt(q, 60, e, { kb: 6 }); } }
    if (!e.done && e.atk > .5) { e.done = true;
      if (e.mvk === 'beam') { sfx('swing'); sfx('boom'); G.shake = .5; const s = Math.sin(e.dir), c = Math.cos(e.dir); for (let k = 1; k < 9; k++) emit(1, 5, e.x + s * k * 1.3, .1, e.z + c * k * 1.3, { c: '#6a7080', s: 2.4, y1: 4, z: .22, g: -10 }); for (const q of mine()) if (along(q, 3, 11)) hurt(q, e.dmg, e, { kb: 7 }); }
      if (e.mvk === 'plant') { sfx('boom'); sfx('bell'); G.shake = .5; burst(e.x, e.z, '#ffe0a0', 90); mark(e.x, e.z, { k: 3, r: 5, dur: 6, c: '#ffe0a0' }); B.cross = { x: e.x, z: e.z, t: 6 }; for (const q of mine()) if (dist(e, q) < 5 + q.r * .4) hurt(q, 60, null); }
      if (e.mvk === 'light') { sfx('holy'); for (let i = -3; i <= 3; i++) { const b = e.dir + i * .2; shoot({ x: e.x + Math.sin(b), z: e.z + Math.cos(b), vx: Math.sin(b) * 9, vz: Math.cos(b) * 9, side: 1, dmg: 32, c: '#ffe6a8', life: 2.2, sz: 1.3 }); } }
      if (e.mvk === 'rush') sfx('dash');
      if (e.mvk === 'trip') { sfx('swing'); const x = e.x + Math.sin(e.dir) * 2, z = e.z + Math.cos(e.dir) * 2; for (const q of mine()) if (Math.hypot(q.x - x, q.z - z) < 2 + q.r * .4) hurt(q, 30, e, { kb: 1 }); for (let i = 1; i < 4; i++) after(i * .28, () => { if (!live()) return; e.dir += clamp(wrap(ang(e, P) - e.dir), -.5, .5); sfx('swing'); slash(e.x, e.z, e.dir, 3, '#ffd0a0', i % 2 === 0, 1.1); for (const q of mine()) if (dist(e, q) < 3 + q.r && Math.abs(wrap(ang(e, q) - e.dir)) < .6) hurt(q, 30, e, { kb: 1 }); }); } }
    if (e.atk >= 1) { e.atk = -1; e.cd = A.rnd(.9, 1.7) / fast; } return;
  }
  e.cd -= dt * sl; e.dir += wrap(a - e.dir) * Math.min(1, dt * 5); const near = rests ? 7 : who === 'ana' ? 7 : who === 'petru' ? 3.6 : 3, spd = e.spd * sl * (last ? 1.15 : 1) * dt, go = d > near + .6 ? 1 : d < near - 1.6 && (rests || who === 'ana') ? -.8 : 0; e.mv += ((go ? 1 : 0) - e.mv) * Math.min(1, dt * 8); if (go) move(e, Math.sin(a) * spd * go, Math.cos(a) * spd * go); for (const q of with3) if (q !== e && dist(e, q) < 2 && dist(e, q) > .01) move(e, (e.x - q.x) / dist(e, q) * dt * 2, (e.z - q.z) / dist(e, q) * dt * 2);
  const act = (mvk, dur, o = {}) => Object.assign(e, { mvk, atk: 0, done: false, cast: false, combo: 2, dir: a, dur: dur * 2 / fast, hits: new Set(), ...o }), T = t => t / fast; // dur: the warning is half of it
  if (who === 'ana' && (e.mend = (e.mend ?? 9) - dt * sl) <= 0) { if (!with3.some(q => q.hp < q.max * .98)) e.mend = 2; else { act('mend', 1, { cast: true, done: true }); e.chan = 1.2; mark(e.x, e.z, { r: 1.6, dur: 1.2, c: '#fff0b8', warn: true }); return; } }
  if (e.cd > 0 || rests || P.dead) return;
  const o = who === 'petru' ? d < 5 ? ['beam', 'plant', 'beam'] : d < 11 ? ['beam'] : [] : who === 'ana' ? d < 13 ? ['light'] : [] : d < 3.6 ? ['trip', 'trip', 'rush'] : d < 9 ? ['rush'] : []; if (last && who !== 'ana' && d < 13) o.push('light'); let k = pickOf(o); if (!k) return; if (k === e.mvk) k = pickOf(o);
  if (k === 'beam') { act(k, 1); lane(3, 11, T(1)); } if (k === 'plant') { act(k, 1.4, { cast: true }); mark(e.x, e.z, { r: 5, dur: T(1.4), c: '#ffb648' }); } if (k === 'light') { act(k, .75, { cast: true }); mark(e.x, e.z, { r: 1.6, dur: T(.75), c: '#ffcf6a' }); }
  if (k === 'rush') { act(k, .55, { combo: 0 }); lane(2, 9, T(.55)); } if (k === 'trip') { act(k, .55, { combo: 0 }); mark(e.x + Math.sin(a) * 2, e.z + Math.cos(a) * 2, { r: 2, dur: T(.55), c: '#ffb648' }); }
}
const LASTWORDS = { vigil_petru: '“I carried it this far.”', vigil_ana: '“I was at most of these births.”', vigil_toma: '“Go on, then.”' };
ACT[6] = {
  group: ['village'], build: buildVillage, paths: true,
  init(W) { W.alarm = 0; W.mob = []; W.mobT = 0; }, // alarm: how loud the night has been, 0 to 3; mob: who has been called and is still on the way
  look: { moon: ['#8fa8d8', '#8fa8d8', 0], moonI: 2.6, moonAt: [12, 24, 8], hemi: ['#7080b0', '#7080b0', 0], hemiI: 2.6, fog: ['#1a2036', '#1a2036', 0], fogD: .02, lightK: 1, mist: true, sin: () => .05 },
  chords: [[98, 146.83, 196, 233.08, 293.66], [65.41, 196, 261.63, 329.63, 392], [98, 146.83, 233.08, 293.66, 349.23], [87.31, 130.81, 220, 261.63, 349.23], [58.27, 174.61, 233.08, 293.66, 349.23], [65.41, 196, 261.63, 329.63, 440], [73.42, 110, 174.61, 220, 293.66], [98, 146.83, 196, 220, 293.66]], // G, the old mode for the morning
  sounds(A, s) { const W = A.W; if (s < (W.tollT ?? 0)) return; W.tollT = s + 21; [1, 2, 2.4, 3, 4.5].forEach((m, i) => A.tone(73.4 * m, s + 1, 5 / (1 + i * .5), .14 / (1 + i), 'sine')); }, // the great bell, up the hill
  locked: (A, k) => (k === 'hillgate' || k === 'calvary') && !hillOpen(A),
  alarm: ({ W }) => W.alarm, calls: ({ W }) => W.alarm < 3, heard: A => alarm(A),
  enter(A, s) { const { G, W, say, after, vow } = A; W.mob = []; W.tollT = 0; after(1.8, () => { if (G.act === 6) vow(1); }); if (!s) after(5.6, () => say('The windows are lit', 'They are awake, and they are afraid.', 4.5)); },
  signs: ({ G }) => HOUSES.map((h, i) => ({ x: h.x, z: h.z, on: !G.told.doors?.[i], name: h.name })),
  objective(A) { const { G, P, way } = A, to = q => way(P, q), door = i => ({ x: HOUSES[i].x - Math.sign(HOUSES[i].x) * .6, z: HOUSES[i].z });
    if (G.boss) return ['Kill the vigil', G.boss]; if (hillOpen(A)) return ['Go up the hill', to(P.z > -930 ? { x: 0, z: -931.5 } : { x: 0, z: -945 })];
    if (G.told.mill && !G.told.doors?.[3]) return ['The miller has the key', to(door(3))]; if (G.told.gate) return ['The gate is locked. Ask at the doors', G.told.doors?.[0] ? to(door(3)) : to(door(0))]; return ['Go up the hill', to({ x: 0, z: -917 })]; },
  usable(A) { const { G, P, dist } = A, i = doorAt(A); if (i >= 0) return G.ents.some(e => e.side && !e.dead && e.awake && dist(e, P) < 9) ? { t: 'Not while they are here', no: 1 } : { t: 'Knock', f: () => knock(A, i) }; return !hillOpen(A) && Math.hypot(P.x, P.z + 919) < 3.4 ? { t: 'The gate is locked', no: 1 } : null; },
  update(A, dt) { const { G, P } = A; muster(A, dt); if (!G.told.gate && !hillOpen(A) && Math.hypot(P.x, P.z + 919) < 4) { G.told.gate = 'yes'; G.dirty = true; }
    const c = G.boss?.cross; if (c && (c.t -= dt) > 0) for (const q of G.ents) if (q.side && !q.dead && A.dist(q, c) < 5) q.under = G.t + .1; }, // under his cross they are harder to hurt
  lost(A, e, left) { const { G, say, sfx, mark } = A; sfx('bell'); G.shake = .6; for (const q of left) { q.cd = 1.2; if (q.atk >= 0) q.atk = -1; q.chan = 0; } if (left.length === 2) say('The others do not run', 'They look at each other, and move closer together.', 3.5); else { mark(left[0].x, left[0].z, { k: 2, r: 6, dur: .8, c: '#ffe0a0' }); say('The last one picks up the lamp', LASTWORDS[left[0].type], 3.5); } },
  visuals(A, dt, tt) { const { G, W, P, cam, emit } = A; W.dawn.position.set(cam.position.x, 0, cam.position.z);
    HOUSES.forEach((o, i) => { const how = G.told.doors?.[i]; W.panes[i].visible = !how; W.lamps5[i].i = how ? 5 : 34; W.doors5[i].visible = how !== 'break'; });
    for (const l of W.leaves) { const to = hillOpen(A) ? l.userData.s * 1.9 : 0; l.rotation.y += (to - l.rotation.y) * Math.min(1, dt * 1.6); }
    if (P) for (const [x, y, z] of W.smoke) if (Math.hypot(x - P.x, z - P.z) < 34 && Math.random() < dt * 3) emit(1, 1, x, y, z, { c: '#3a4254', s: .3, vx: .5, y0: .7, y1: 1.3, g: .1, t: 3.4, z: 1.1 });
    for (const e of [P, ...G.ents]) if (e && !e.dead && e.rig.root.visible) { if (Math.random() < dt * .8) emit(0, 2, e.x + Math.sin(e.dir) * .35, 1.62 * (e.sc || 1), e.z + Math.cos(e.dir) * .35, { c: '#8a9ab8', s: .3, vx: Math.sin(e.dir) * .5, vz: Math.cos(e.dir) * .5, y1: .4, g: .1, t: .8, z: .22, b: .35 }); if (e.fade > 0) { e.fade -= dt * 1.4; e.mat.u.uDis.value = Math.max(0, e.fade); } }
    const B = G.boss?.group, h = B && (B.find(q => q.type === 'vigil_ana' && !q.dead) || (B.filter(q => !q.dead).length === 1 && B.find(q => !q.dead))); W.lampL.i += ((h ? 40 : 0) - W.lampL.i) * Math.min(1, dt * 3); if (h) { W.lampL.x = h.x; W.lampL.z = h.z + .6; } },
  boss: { vigil_petru: vigil, vigil_ana: vigil, vigil_toma: vigil },
  won(A) { A.W.mob = []; A.after(1.2, () => A.say('The lamp stays lit', 'It is an ordinary lamp.', 3)); },
  save: ({ W }) => ({ alarm: W.alarm }), restore({ W }, s) { W.alarm = clamp(s.alarm | 0, 0, 3); W.mob = []; },
  reset({ W }) { W.alarm = 0; W.mob = []; }
};
