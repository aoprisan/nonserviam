{
const $ = i => document.getElementById(i), begin = $('begin');
const fail = m => { begin.disabled = true; begin.textContent = m; };
if (!T3) fail('The 3D library did not load. Check your connection.');
else loadArt(k => begin.textContent = `Raising the cathedral, ${Math.round(k * 100)}%`).then(() => new Promise(r => setTimeout(r, 30))).then(start).then(() => navigator.serviceWorker?.register('sw.js').catch(e => console.warn('No offline copy:', e))).catch(e => { console.error(e); fail(MODELS ? 'This browser cannot open the cathedral (WebGL needed).' : 'The cathedral did not finish loading. Reload the page.'); });

function start() {
/* ================= icons; the tables are in data.js ================= */
const S = p => `<svg viewBox="0 0 24 24">${p}</svg>`;
const IC = { sword: S('<path d="M20 3l-1 5-9 9-3-3 9-9zM5 12l7 7M8 16l-5 5"/>'), nova: S('<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-6 1-10zM3 20h18"/>'), wave: S('<path d="M3 20c2-9 8-15 18-16-6 3-9 7-9 11M8 21c1-5 4-9 9-10-2 3-3 5-3 8"/>'), claw: S('<path d="M5 3c0 8 1 13 4 18M11 3c-1 8 1 13 4 18M17 3c-1 7 0 11 3 16"/>'), bats: S('<path d="M12 9l2-3 1 3c3-3 6-3 7-2-2 2-2 4-2 6-2-1-4 0-5 1l-3 4-3-4c-1-1-3-2-5-1 0-2 0-4-2-6 1-1 4-1 7 2l1-3z"/>'), drop: S('<path d="M12 2c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12zM12 17a3 3 0 0 0 3-3"/>'), skull: S('<path d="M5 11a7 7 0 0 1 14 0c0 3-1 4-2 5v3H7v-3c-1-1-2-2-2-5zM10 19v-2M14 19v-2M9 11h.1M15 11h.1"/>'), hand: S('<path d="M8 21c-3-4-4-7-4-9l3 2V5l2 5 1-7 2 7 2-6v7l3-4c0 6-1 10-4 14zM3 21h18"/>'), mass: S('<path d="M12 21V3M7 15h10M12 21a9 9 0 1 1 .1 0"/>') };

/* ================= engine ================= */
const touch = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Settings: one set for all characters, apart from the saves. What cannot be read falls back to its default, each on its own. */
const SET_V = 1, SET_KEY = 'nonserviam.settings', SET = { music: 10, sfx: 10, shake: !calm, bright: false, large: false, left: false, picture: 'auto', god: false, tips: [] };
try { const s = JSON.parse(localStorage.getItem(SET_KEY)); if (s?.v === SET_V) for (const k in SET) if (typeof SET[k] === 'number' ? Number.isInteger(s[k]) && s[k] >= 0 && s[k] <= 10 : typeof SET[k] === 'boolean' ? typeof s[k] === 'boolean' : k === 'tips' ? Array.isArray(s[k]) && s[k].every(t => typeof t === 'string') : Object.hasOwn(PICTURE, s[k])) SET[k] = s[k]; } catch { }
/* God mode, for testing: blows land but take no life, rites cost nothing, any act can be visited, and saves and record are a set of their own, so real nights are left alone. A setting; ?god in the address switches it on too. */
if (new URLSearchParams(location.search).has('god')) SET.god = true; const own = k => (SET.god ? 'nonserviam.god.' : 'nonserviam.') + k;
const R = new T3.WebGLRenderer({ canvas: $('gl'), antialias: false, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.info.autoReset = true;
shared.uPS.value = new T3.Vector2(0, -.1); shared.uRes.value = new T3.Vector2(1, 1);
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(50, 1, .3, 400), post = new Post(R); scene.fog = new T3.FogExp2('#0b0d16', .024); scene.environment = reflections(R);
const hemi = new T3.HemisphereLight('#7482a4', '#2c221c', 1.5), moon = new T3.DirectionalLight('#b4c6ee', 2.6); scene.add(hemi, moon, moon.target);
moon.castShadow = true; moon.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048); Object.assign(moon.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 90 }); moon.shadow.bias = -.0006; moon.shadow.normalBias = .04;
const W = buildWorld(scene), pool = Array.from({ length: touch ? 5 : 7 }, () => { const l = new T3.PointLight('#fff', 0, 17, 1.7); scene.add(l); return l; }), fxL = [0, 1].map(() => { const l = new T3.PointLight('#fff', 0, 14, 1.6); scene.add(l); l.k = 0; return l; }), selfL = new T3.PointLight('#ff6a3a', 9, 9, 1.5); scene.add(selfL);
const full = () => Math.min(devicePixelRatio || 1, touch ? 1.5 : 1.75); let scale = full(), VW = 1, VH = 1;
function resize() { VW = innerWidth; VH = innerHeight; R.setPixelRatio(scale); R.setSize(VW, VH, false); post.size(Math.max(8, VW * scale | 0), Math.max(8, VH * scale | 0)); cam.aspect = VW / VH; cam.fov = clamp(66 - (cam.aspect - .5) * 16, 46, 66); cam.updateProjectionMatrix(); const h = VH * scale / Math.tan(cam.fov * Math.PI / 360) / 2; for (const m of [W.flameMat, W.ash.material, ...parts.map(p => p.mat)]) m.uniforms.uH.value = h; }

/* particles: 0 additive embers, 1 dark blood */
const parts = [T3.AdditiveBlending, T3.NormalBlending].map((bl, k) => {
  const N = k ? 500 : 1100, g = new T3.BufferGeometry(), P = new Float32Array(N * 3), C = new Float32Array(N * 4), Z = new Float32Array(N); g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.setAttribute('c', new T3.BufferAttribute(C, 4)); g.setAttribute('z', new T3.BufferAttribute(Z, 1));
  const mat = addShader('attribute vec4 c;attribute float z;uniform float uH;varying vec4 k;void main(){k=c;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=uH*z/-v.z;}', `varying vec4 k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(k.rgb${k ? '' : '*k.a*smoothstep(.5,0.,d)'},${k ? 'k.a*smoothstep(.5,.35,d)' : '1.'});}`, { uH: { value: 800 } }, { blending: bl }); const m = new T3.Points(g, mat); m.frustumCulled = false; scene.add(m);
  return { N, P, C, Z, g, mat, i: 0, v: Array.from({ length: N }, () => ({ t: 0 })) };
});
const tc = new T3.Color();
function emit(k, n, x, y, z, o) { const p = parts[k]; tc.set(o.c || '#ff6a2a'); const b = o.b || 1; for (let q = 0; q < n; q++) { const i = p.i = (p.i + 1) % p.N, a = rnd(6.283), s = rnd(o.s0 ?? .2, 1) * (o.s ?? 3), v = p.v[i]; v.t = v.T = rnd(.5, 1) * (o.t ?? .7); v.x = Math.cos(a) * s + (o.vx || 0); v.z = Math.sin(a) * s + (o.vz || 0); v.y = rnd(o.y0 ?? 0, o.y1 ?? 3); v.g = o.g ?? -5; v.s = (o.z ?? .22) * rnd(.5, 1.2); const sp = o.r || 0, u = rnd(6.283), w = Math.sqrt(rnd()) * sp; p.P[i * 3] = x + Math.cos(u) * w; p.P[i * 3 + 1] = y + rnd(-1, 1) * (o.h || 0); p.P[i * 3 + 2] = z + Math.sin(u) * w; p.C[i * 4] = tc.r * b; p.C[i * 4 + 1] = tc.g * b; p.C[i * 4 + 2] = tc.b * b; } }
function stepParts(dt) { for (const p of parts) { for (let i = 0; i < p.N; i++) { const v = p.v[i]; if (v.t <= 0) { p.Z[i] = 0; continue; } v.t -= dt; v.y += v.g * dt; const j = i * 3; p.P[j] += v.x * dt; p.P[j + 1] = Math.max(.03, p.P[j + 1] + v.y * dt); p.P[j + 2] += v.z * dt; if (p.P[j + 1] <= .04) { v.x *= .8; v.z *= .8; } const k = clamp(v.t / v.T); p.C[i * 4 + 3] = k; p.Z[i] = v.s * (.4 + .6 * k); } for (const a of ['position', 'c', 'z']) p.g.attributes[a].needsUpdate = true; } }

/* ground marks, slashes, blood stains */
const plane = new T3.PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2);
const MF = NOISE + `uniform float uTime,uK,uA,uKind,uBr;uniform vec3 uC;varying vec2 vU;void main(){vec2 p=vU*2.-1.;float r=length(p),v=0.,e=abs(r-.92);
 if(uKind<.5){v=smoothstep(.06,0.,abs(r-.95))*1.3+step(r,uK*.95)*.32*(.6+.4*fb(p*5.+uTime));}
 else if(uKind<1.5){v=(smoothstep(.12,0.,abs(abs(p.x)-.92))*1.1+step(1.-vU.y,uK)*.34)*step(abs(p.x),1.);}
 else if(uKind<2.5){v=smoothstep(.13,0.,abs(r-uK))*1.8+smoothstep(.35,0.,uK-r)*step(r,uK)*.5;}
 else {float n=fb(p*4.+vec2(uTime*.5,-uTime*.3));v=smoothstep(1.,.55,r)*n*n*1.3+smoothstep(.05,0.,abs(r-.93))+(step(abs(p.x),.025)*step(abs(p.y),.7)+step(abs(p.y-.3),.025)*step(abs(p.x),.35))*.9;}
 if(uBr>.5){if(uKind>1.5)e=abs(r-uK);else if(uKind>.5)e=abs(abs(p.x)-.88);} /* a brighter warning: white, half as strong again, on a dark edge */
 gl_FragColor=vec4(mix(uC,vec3(1.),uBr)*v*uA*(.55+.275*uBr),smoothstep(.2,.1,e)*.8*uA*uBr);}`; // alpha darkens what is under it; at 0 the light is only added
const marks = Array.from({ length: 26 }, () => { const m = new T3.Mesh(plane, addShader(UVV, MF, { uK: { value: 0 }, uA: { value: 1 }, uKind: { value: 0 }, uC: { value: new T3.Color() }, uBr: { value: 0 } }, { blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor })); m.visible = false; m.renderOrder = 2; scene.add(m); return m; });
function mark(x, z, o) { const m = marks.find(m => !m.visible) || marks[0]; m.visible = true; m.o = { t: 0, ...o }; m.position.set(x, .07 + rnd(.02), z); m.scale.set(o.w ?? o.r * 2, 1, o.l ?? o.r * 2); m.rotation.y = o.a || 0; const u = m.material.uniforms; u.uC.value.set(o.c || '#ffc860'); u.uKind.value = o.k || 0; u.uBr.value = SET.bright && (o.warn ?? (o.k || 0) < 2) ? 1 : 0; /* rings and lanes warn; what spreads does only if it says so */ u.uA.value = 1; u.uK.value = 0; return m; }
const slashG = new T3.RingGeometry(.35, 1, 28, 1, -1.35, 2.7); { const p = slashG.attributes.position, u = slashG.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, Math.atan2(p.getY(i), p.getX(i)) / 2.7 + .5, Math.hypot(p.getX(i), p.getY(i)) > .7 ? 1 : 0); }
const slashes = Array.from({ length: 8 }, () => { const m = new T3.Mesh(slashG, addShader(UVV, 'uniform float uK;uniform vec3 uC;varying vec2 vU;void main(){float h=uK*1.7,a=smoothstep(h-.75,h,vU.x)*step(vU.x,h);gl_FragColor=vec4(uC*a*pow(clamp(vU.y,0.,1.),1.8)*2.2*smoothstep(1.,.55,uK),1.);}', { uK: { value: 0 }, uC: { value: new T3.Color() } })); m.visible = false; m.rotation.order = 'YXZ'; scene.add(m); return m; });
function slash(x, z, dir, size, c, flip, y = 1.15, up) { const m = slashes.find(m => !m.visible) || slashes[0]; m.visible = true; m.t = 0; m.position.set(x, y, z); m.rotation.set(up ? 0 : -Math.PI / 2 + rnd(-.25, .25) * (size > 4 ? .1 : 1), up ? dir - Math.PI / 2 : dir - Math.PI / 2, 0); m.scale.set(size, flip ? -size : size, size); m.material.uniforms.uC.value.set(c); }
const stTex = new T3.CanvasTexture(canvas(128, 128, g => { g.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { const a = rnd(6.28), d = rnd() ** 1.6 * 52; g.beginPath(); g.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, rnd(2, 15) * (1 - d / 70), 0, 7); g.fill(); } }));
const stains = Array.from({ length: 40 }, () => { const m = new T3.Mesh(plane, new T3.MeshStandardMaterial({ color: '#2c0305', alphaMap: stTex, transparent: true, roughness: .25, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.visible = false; m.receiveShadow = true; scene.add(m); return m; }); let sti = 0;
const stain = (x, z, s, c = '#2c0305') => { const m = stains[sti++ % 40]; m.visible = true; m.position.set(x, .045 + (sti % 40) * .0006, z); m.scale.set(s, 1, s); m.rotation.y = rnd(6); m.material.color.set(c); };

/* ================= sound: everything synthesised ================= */
let AC, bus, wet, chan, out, muted = false, mus = { t: 0, i: 0 };
function audio() {
  if (AC) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  bus = AC.createGain(); bus.gain.value = muted ? 0 : .5; const cp = AC.createDynamicsCompressor(); bus.connect(cp).connect(AC.destination); const L = AC.sampleRate * 3.4, ir = AC.createBuffer(2, L, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / L) ** 3.2; }
  wet = AC.createConvolver(); wet.buffer = ir; const w = AC.createGain(); w.gain.value = .55; wet.connect(w).connect(bus);
  chan = { music: channel(), sfx: channel() }; out = chan.sfx; volumes();
}
function channel() { const dry = AC.createGain(), hall = AC.createGain(); dry.connect(bus); hall.connect(wet); return { dry, hall }; } // two for the two volumes; `out` is where a sound goes now
function volumes() { if (AC) for (const k in chan) chan[k].dry.gain.value = chan[k].hall.gain.value = (SET[k] / 10) ** 2; } // squared, as the ear hears it
function tone(f, t, d, v, type = 'sine', o = {}) { const a = AC.createOscillator(), g = AC.createGain(); a.type = type; a.frequency.setValueAtTime(f, t); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.at ?? .005)); g.gain.exponentialRampToValueAtTime(.0001, t + d); a.connect(g); g.connect(out.dry); if (o.w !== 0) g.connect(out.hall); a.start(t); a.stop(t + d + .05); }
function hiss(t, d, v, f, q = 1, to) { const n = AC.createBufferSource(), L = AC.sampleRate * d | 0, b = AC.createBuffer(1, Math.max(1, L), AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < L; i++) x[i] = Math.random() * 2 - 1; n.buffer = b; const F = AC.createBiquadFilter(), g = AC.createGain(); F.type = 'bandpass'; F.frequency.setValueAtTime(f, t); if (to) F.frequency.exponentialRampToValueAtTime(to, t + d); F.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(F).connect(g); g.connect(out.dry); g.connect(out.hall); n.start(t); }
function sfx(k) {
  if (!AC || muted) return; const t = AC.currentTime;
  ({ swing: () => hiss(t, .18, .22, 900, 1.5, 300), hit: () => { hiss(t, .1, .5, 420, .8); tone(130, t, .14, .35, 'triangle', { to: 50 }); }, bolt: () => { tone(420, t, .25, .1, 'sawtooth', { to: 130 }); hiss(t, .2, .12, 1800, 2, 500); }, holy: () => { tone(880, t, .5, .06); tone(1320, t, .6, .04); }, fire: () => { hiss(t, .9, .7, 300, .6, 90); tone(70, t, .7, .5, 'sine', { to: 30 }); }, hurt: () => { tone(180, t, .22, .25, 'sawtooth', { to: 70 }); hiss(t, .15, .35, 300); }, die: () => { tone(260, t, .6, .1, 'sawtooth', { to: 60 }); hiss(t, .6, .3, 700, 1, 150); }, dash: () => hiss(t, .3, .3, 300, 1, 1400), warn: () => { hiss(t, .4, .2, 380, 1.2, 1100); tone(110, t, .42, .12, 'triangle', { to: 165, at: .25 }); }, paper: () => hiss(t, .25, .3, 3000, 1, 900), breath: () => { hiss(t, 1.2, .5, 120, .8, 400); tone(38, t, 1.3, .4, 'sine', { to: 58, at: .9 }); }, flare: () => { hiss(t, .7, .5, 420, .6, 90); tone(60, t, .4, .3, 'sine', { to: 30 }); }, toll: () => { [[1, .3], [2, .2], [2.4, .16], [3, .1], [4.5, .06]].forEach(([m, v], i) => tone(98 * m, t, 4.5 / (1 + i * .4), v, 'sine')); hiss(t, .08, .4, 1800, 2); }, hand: () => { for (const d of [0, .16, .32]) for (const m of [1, 2.7, 4.1]) tone(1050 * m, t + d, .5, .035, 'sine'); }, chain: () => { for (const d of [0, .09, .2]) hiss(t + d, .07, .4, 2400, 4); }, horn: () => { tone(220, t, 1.4, .13, 'sawtooth', { at: .12 }); tone(165, t, 1.4, .13, 'sawtooth', { at: .12 }); }, knock: () => { for (const d of [0, .22, .44]) { hiss(t + d, .07, .5, 260, 2); tone(95, t + d, .09, .4, 'sine', { to: 50 }); } }, dog: () => { for (const d of [0, .3, .95, 1.2]) tone(420, t + d, .13, .06, 'sawtooth', { to: 210 }); }, bats: () => { for (let i = 0; i < 7; i++) tone(2200 + rnd(900), t + i * .05, .06, .04, 'square', { to: 3200 }); }, lvl: () => [146, 174, 220, 293].forEach((f, i) => tone(f, t + i * .09, 1.4, .13, 'triangle')), bell: () => [1, 2, 2.4, 3, 4.5, 5.3].forEach((m, i) => tone(73.4 * m, t, 5.5 / (1 + i * .5), .42 / (1 + i), 'sine')), boom: () => { hiss(t, 1.4, .9, 140, .6, 50); tone(55, t, 1.3, .7, 'sine', { to: 24 }); } })[k]?.();
}
function music() { if (!AC) return; out = chan.music; try { organ(); } finally { out = chan.sfx; } }
function organ() { // slow organ in D minor; a drum joins for the seraph
  if (!AC || muted || AC.state !== 'running') return; const t = AC.currentTime; if (t < mus.t - .4) return; const b = !!G.boss, d = b ? 2.7 : 5.4, s = Math.max(t + .05, mus.t); mus.t = s + d; const c = ACT[G.act].chords[mus.i++ % 8]; if (!b) ACT[G.act].sounds?.(A, s, d);
  if (!ACT[G.act].hush?.(A)) c.forEach((f, i) => { for (const [m, v] of [[1, 1], [2, .5], [3, .16], [4, .22]]) { const o = AC.createOscillator(), g = AC.createGain(), a = (b ? .052 : .036) * v * (i ? .8 : 1.7); o.type = m > 2 ? 'sine' : 'triangle'; o.frequency.value = f * m * (1 + rnd(-.0015, .0015)); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(a, s + (b ? .15 : .9)); g.gain.setValueAtTime(a, s + d * .8); g.gain.linearRampToValueAtTime(.0001, s + d * 1.12); o.connect(g); g.connect(out.dry); g.connect(out.hall); o.start(s); o.stop(s + d * 1.2); } });
  if (b) for (let i = 0; i < 8; i++) if (i % 4 !== 3) tone(i % 4 ? 62 : 82, s + i * d / 8, .3, i % 4 ? .28 : .5, 'sine', { to: 34 }); if (!b) { const k = c[2 + (mus.i % 3)] * 2; tone(k, s + d * .5, 2.2, .035, 'sine', { at: .3 }); }
}

/* ================= state ================= */
const G = { mode: 'title', time: 0, act: 1, next: 0, cell: '', falls: 0, diff: 'compline', over: false, gz: 0, flash: 0, t: 0, sel: 0, ents: [], shots: [], zones: [], packs: [], timers: [], paused: false, shake: 0, stop: 0, sin: 0, hurt: 0, fade: 1, yaw: 0, altars: 0, boss: null, kills: 0, mercy: '', took: [], told: {}, vows: [0, 0], pen: [], chair: 0 }, inp = { x: 0, y: 0, mx: 0, my: 0, mouse: false, atk: false, keys: {} }; let P = null, eid = 0;
const after = (t, f) => G.timers.push({ t, f }), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), ang = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const inRoom = (x, z, pad = 0) => { for (const k in ROOMS) { if (ACT[G.act].locked(A, k)) continue; const r = ROOMS[k]; if (x > r[0] - pad && x < r[1] + pad && z > r[2] - pad && z < r[3] + pad) return true; } return false; };
function move(e, dx, dz) {
  if (inRoom(e.x + dx, e.z)) e.x += dx; if (inRoom(e.x, e.z + dz)) e.z += dz;
  for (const o of W.obst) { const ddx = e.x - o.x, ddz = e.z - o.z, R = e.r + o.r; if (Math.abs(ddx) > o.hx + R || Math.abs(ddz) > o.hz + R) continue; const cx = clamp(ddx, -o.hx, o.hx), cz = clamp(ddz, -o.hz, o.hz), nx = ddx - cx, nz = ddz - cz, d = Math.hypot(nx, nz); if (d < R) { let px, pz; if (d > .001) { px = o.x + cx + nx / d * R; pz = o.z + cz + nz / d * R; } else { px = o.x + Math.sign(ddx || 1) * (o.hx + R); pz = e.z; } if (inRoom(px, pz)) { e.x = px; e.z = pz; } } }
}
const tough = (e, d = DIFF[G.diff]) => e.boss || e.member ? d.boss * WEIGHT.boss[G.act - 1] : d.hp * WEIGHT.hp[G.act - 1];
function spawn(type, x, z, side = 1, o = {}) {
  const f = FOE[type], mat = new CharSet(f.rim, f.tint), rig = makeRig(f.model || type, mat, o.sc || f.sc || rnd(.95, 1.05), f); scene.add(rig.root); if (f.boss) mat.u.uGhost.value = 1; if (f.bleach) mat.u.uBl.value = f.bleach;
  const e = { ...f, type, x, z, y: 0, side, id: ++eid, max: o.hp || f.hp, rig, mat, dir: 0, atk: -1, cd: rnd(.3, 1.2), hitT: 0, st: 'idle', awake: false, slow: 0, kx: 0, kz: 0, mv: 0, ...o }; if (side && !f.boss) { const k = rank(f.home || 1, G.act); e.max = e.hp *= k.hp; e.dmg *= k.dmg; e.xp *= k.xp; } if (side) { e.max = e.hp *= tough(e); if (G.pen.includes('haste')) { e.spd *= PENANCE.haste.by; e.wind /= PENANCE.haste.by; } } G.ents.push(e); return e;
}
function makePlayer(i) {
  const c = CL[i], mat = new CharSet(c.rim), rig = makeRig(c.id, mat, 1.06); scene.add(rig.root);
  P = { ...c, cls: c.id, ...ACTS[1], y: 0, r: .45, side: 0, max: c.hp, mal: 60, dir: Math.PI, rig, mat, atk: -1, cool: 0, combo: 0, hitT: 0, cds: [0, 0], dcd: 0, dash: 0, inv: 0, lvl: 1, xp: 0, need: 45, pow: 1, rite: 1, ward: 1, cdr: 1, crit: .08, leech: c.leech || 0, sloth: 1, greed: 1, lust: 0, picks: 0, sins: {}, mv: 0, id: 0, kx: 0, kz: 0 }; G.cp = { ...ACTS[1] };
}
const free = e => scene.remove(e.rig.root), buried = e => e.grave && !e.awake;

/* ================= combat ================= */
const mortal = k => P.sins[k] >= 3 ? MORTAL[k] : null, cost = i => SET.god ? 0 : P.cost[i] * (mortal('Greed')?.cost ?? 1), wait = i => P.cd[i] * Math.max(CAP.cdr, P.cdr);
const fury = () => { const m = mortal('Wrath'); return m && (P.fury = (P.fury || 0) + 1) % m.every === 0 ? m.k : 1; }; // asked once for each strike that hits
const nums = Array.from({ length: 18 }, () => { const s = document.createElement('span'); s.className = 'dn'; $('nums').append(s); s.t = 0; return s; }), pv = V3();
function num(x, y, z, txt, c) { const s = nums.reduce((a, b) => a.t < b.t ? a : b); s.t = .8; s.p = [x + rnd(-.3, .3), y, z]; s.textContent = txt; s.style.color = c; }
function hurt(e, n, src, o = {}) {
  if (e.dead) return; if (!e.side) n *= DIFF[G.diff].dmg * WEIGHT.dmg[G.act - 1]; if (e === P) {
    if (P.inv > 0 || G.mode !== 'play') return; n *= SET.god ? 0 : Math.max(CAP.ward, P.ward); P.hp -= n; P.hitT = .2; P.mat.u.uFlash.value = 1; G.hurt = 1; G.shake = Math.max(G.shake, .3); P.mal = Math.min(100, P.mal + 5); sfx('hurt'); emit(1, 10, P.x, 1.3, P.z, { c: '#4a0408', s: 3, z: .14 }); if (P.hp <= 0) die(); return;
  }
  if ((e.boss || e.member) && G.intro) return; if (e.chan > 0) { e.chan = 0; e.cut = true; e.atk = -1; e.cd = .6; } /* any hit stops what takes a while */ const crit = o.pl && Math.random() < Math.min(CAP.crit, P.crit); if (crit) { n *= 2; P.mal = Math.min(100, P.mal + (mortal('Envy')?.mal || 0)); } if (o.pl) { const m = mortal('Pride'); if (m && P.hp > P.max * m.above) n *= m.k; } if (e.armor && src && e.atk < 0 && !o.rite && Math.abs(wrap(ang(e, src) - e.dir)) < 1) { n *= e.armor; emit(0, 6, e.x, 1.2, e.z, { c: '#fff0c0', s: 4, z: .1, t: .3 }); }
  if (e.down > 0) n *= 1.6; if (e.open > 0) n *= 1.4; if (e.under > G.t) n *= .7; const other = o.half ? null : chained(e); if (other) n /= 2; n = o.half ? n : Math.round(n * rnd(.9, 1.1)); e.hp -= n; e.hitT = .18; e.mat.u.uFlash.value = 1; e.awake = true;
  if (e.side) { num(e.x, 2.1 * (e.sc || 1), e.z, n, crit ? '#ffd23c' : '#f6e8d6'); if (o.pl) { if (P.leech) P.hp = Math.min(P.max, P.hp + n * (other ? 2 : 1) * Math.min(CAP.leech, P.leech)); } if (!o.dot) { sfx('hit'); emit(1, crit ? 22 : 11, e.x, 1.2, e.z, { c: e.fly ? '#c79a3a' : '#5c060a', s: 3.6, z: .15, y1: 4, g: -11 }); if (Math.random() < .5) stain(e.x + rnd(-.6, .6), e.z + rnd(-.6, .6), rnd(.7, 1.5), e.fly ? '#4a3208' : '#2c0305'); } }
  if (src && !e.boss && !o.dot) { const a = ang(src, e), k = (o.kb ?? 5) * (e.heavy ? .15 : e.armor ? .5 : 1); e.kx = Math.sin(a) * k; e.kz = Math.cos(a) * k; if (e.atk >= 0 && e.atk < .4 && !e.armor && n > e.max * .25) { e.atk = -1; e.cd = .6; } }
  if (e.hp <= 0) e.rises && !e.fell && !o.rite ? fall(e) : kill(e); if (other) hurt(other, n, null, { half: 1, dot: 1, rite: o.rite });
}
const chained = e => e.link ? G.ents.find(q => q !== e && q.link === e.link && !q.dead) : null; // the one at the other end
function blow(e) { // a cinder goes off: twice as hard on its own side
  e.xp = 0; kill(e); sfx('fire'); sfx('boom'); G.shake = Math.max(G.shake, .4); burst(e.x, e.z, '#ff7a28', 150); mark(e.x, e.z, { k: 2, r: e.fuse + .5, dur: .4, c: '#ff8a30' }); emit(0, 70, e.x, .8, e.z, { c: '#ff8a30', s: 6, y1: 5, t: .6, z: .36, g: -4 });
  for (const q of [P, ...G.ents]) if (!q.dead && q !== e && !buried(q) && !(q.neutral && !q.done) && dist(e, q) < e.fuse + q.r * .5) hurt(q, e.dmg * (q.side ? 2 : 1), null); ACT[G.act].blew?.(A, e);
}
function fall(e) { e.fell = true; e.down = e.tolls ? 12 : 2.8; e.hp = Math.round(e.max * .4); e.atk = -1; sfx('hit'); emit(0, 10, e.x, .4, e.z, { c: '#8fe0c0', s: 1.4, t: .7, z: .16 }); if (e.tolls ? !G.told.tolls : !G.toldFall) { if (e.tolls) { G.told.tolls = 'yes'; return say('They wait for the bell', 'Struck down, they lie still until it rings. A rite ends it.', 4.5); } G.toldFall = true; say('It is not finished', 'The buried get up again. Strike them where they lie, or burn them with a rite.', 4.5); } }
const rouse = e => { e.down = .01; e.called = true; };
function toll() { for (const e of G.ents) if (e.tolls && e.down > 0 && !e.dead && dist(e, P) < 40) rouse(e); } // a bell: those who only get up for one, do
function kill(e) {
  const other = chained(e); e.dead = true; e.dis = 0; e.atk = -1; G.dirty = true; if (other) { other.spd *= 1.3; other.wind *= .75; sfx('chain'); } if (!e.side) return; G.kills++; sfx('die'); emit(0, 26, e.x, 1.1, e.z, { c: P.c, s: 2.2, y0: .5, y1: 4, g: -1, t: 1.3, z: .2, h: .8, b: 1.4 }); if (!e.fly) stain(e.x, e.z, 2.2);
  if (e.boss) { if (e.xp) gainXP(e.xp); return win(); } if (e.member) { const B = G.boss, left = B?.group.filter(q => !q.dead); if (!left || G.mode === 'won') return; B.x0 = e.x; B.z0 = e.z; if (left.length) return ACT[G.act].lost(A, e, left); gainXP(BOSS[G.act].xp); return win(); } if (e.bursts) pillar(e.x, e.z, 1, 2.2, 38); gainXP(e.xp); ACT[G.act].killed?.(A, e); if (Math.random() < (mortal('Gluttony')?.drop ?? .28) && !G.pen.includes('fast')) G.zones.push({ kind: 'orb', x: e.x, z: e.z, t: 14 });
  if (Math.random() < P.lust && G.ents.filter(q => !q.side && !q.dead).length < 5 + (mortal('Lust')?.more || 0)) raise(e.x, e.z, 14);
}
const rise = () => { P.need = NEED(P.lvl, P.need); P.lvl++; P.max += 8; P.pow *= 1.05; };
function gainXP(n) { P.xp += n * P.greed; if (P.xp >= P.need) { P.xp -= P.need; rise(); P.hp = Math.min(P.max, P.hp + 40); P.picks++; G.dirty = true; sfx('lvl'); mark(P.x, P.z, { k: 2, r: 5, dur: .8, c: P.c }); after(.5, sinPick); } }
function sinPick() { // three of the seven; one that would become mortal is always among them
  if (G.paused) return after(.1, sinPick); const has = s => P.sins[s[0]] || 0, all = [...SINS].sort(() => Math.random() - .5), pool = [...all.filter(s => has(s) === 2), ...all.filter(s => has(s) !== 2)].slice(0, 3);
  dialog('Choose a sin', `You are level ${P.lvl}. What they fear in you grows.`, pool.map(s => [s[0] + (['', ' again', ', and make it mortal'][has(s)] ?? ' again'), s[1] + (has(s) === 2 ? `. From now on, ${MORTAL[s[0]].d}` : ''), () => { s[2](P); P.sins[s[0]] = has(s) + 1; P.picks--; G.dirty = true; }]));
}
function vow(i) { // asked once; closing the game before the answer asks again
  if (G.vows[i]) return; if (G.paused) return after(.1, () => vow(i)); dialog('A vow', `Nobody here will hold you to it. That is why it counts. It changes one rite for the rest of the night: ${P.n[i]}.`, VOWS[P.cls][i].o.map(([a, b], k) => [a, b, () => { G.vows[i] = k + 1; G.dirty = true; sfx('bell'); mark(P.x, P.z, { k: 2, r: 6, dur: .8, c: P.c }); }]));
}
function raise(x, z, life, type = 'thrall') { const t = spawn(type, x, z, 0, { awake: true, life: life + (mortal('Lust')?.life || 0) }); t.dmg *= P.pow * P.rite * aid('dmg'); t.max = t.hp *= aid('hp'); t.mat.u.uRim.value.set(P.rim); t.rise = 0; emit(0, 24, x, .2, z, { c: P.c, s: 1.6, y1: 4, t: .9 }); return t; }
function shoot(o) { const m = new T3.Mesh(o.bat ? batG : shotG, o.bat ? batM : (shotM[o.c] ||= new T3.MeshBasicMaterial({ color: new T3.Color(o.c).lerp(new T3.Color('#ffffff'), .45).multiplyScalar(5) }))); m.scale.setScalar(o.sz || 1); scene.add(m); G.shots.push({ y: 1.25, r: .35, life: 1.6, m, hits: new Set(), ...o }); }
const shotG = new T3.IcosahedronGeometry(.075, 2), shotM = {}, batG = new T3.BufferGeometry(), batM = new T3.MeshBasicMaterial({ color: '#3a0610', side: T3.DoubleSide }); batG.setAttribute('position', new T3.Float32BufferAttribute([0, 0, .16, 0, 0, -.12, .5, .16, -.12, 0, 0, .16, -.5, .16, -.12, 0, 0, -.12, .5, .16, -.12, 0, 0, -.12, .28, 0, -.24, -.5, .16, -.12, -.28, 0, -.24, 0, 0, -.12], 3));
const foes = (x, z, r) => G.ents.filter(e => e.side && !e.dead && !buried(e) && Math.hypot(e.x - x, e.z - z) < r + e.r);
const near = (x, z, r, dir, w = .9) => { let b = null, bs = 1e9; for (const e of foes(x, z, r)) { const d = Math.hypot(e.x - x, e.z - z), s = d * (1 + (dir === undefined ? 0 : Math.abs(wrap(Math.atan2(e.x - x, e.z - z) - dir)) * w)); if (s < bs) { bs = s; b = e; } } return b; };
function burst(x, z, c, k) { const l = fxL.reduce((a, b) => a.k < b.k ? a : b); l.position.set(x, 1.8, z); l.color.set(c); l.k = k; }
function aim() { if (inp.mouse && !inp.keyAim && !touch) { const a = mouseDir(); const e = near(P.x, P.z, P.ranged ? 15 : 4.5, a, 3); return e && Math.abs(wrap(ang(P, e) - a)) < .6 ? ang(P, e) : a; } const e = near(P.x, P.z, P.ranged ? 15 : 6.5, P.dir, .5); return e ? ang(P, e) : P.dir; }
const ray = new T3.Raycaster(), gp = new T3.Plane(V3(0, 1, 0), -1);
function mouseDir() { ray.setFromCamera({ x: inp.mx, y: inp.my }, cam); const h = ray.ray.intersectPlane(gp, pv); return h ? Math.atan2(h.x - P.x, h.z - P.z) : P.dir; }
function attack() {
  if (P.atk >= 0 || P.cool > 0 || P.dash > 0) return; P.dir = aim(); P.atk = 0; P.cast = false; P.combo = P.ranged ? 0 : ((P.comT > 0 ? P.combo + 1 : 0) % 3); if (P.cls === 'strigoi') P.combo %= 2; P.comT = 1; P.adur = P.rate * (P.combo === 2 ? 1.25 : 1); P.done = false; if (P.ranged) P.combo = 2; sfx(P.ranged ? 'bolt' : 'swing');
}
function strike() {
  const n = P.dmg * P.pow, s = Math.sin(P.dir), c = Math.cos(P.dir);
  if (P.ranged) { shoot({ x: P.x + s * .8, z: P.z + c * .8, vx: s * 17, vz: c * 17, side: 0, dmg: n, c: P.c, home: 3.5, sz: 1.25, pl: 1 }); emit(0, 8, P.x + s, 1.4, P.z + c, { c: P.c, s: 2, z: .16 }); return; }
  const big = P.combo === 2, rch = P.reach * (big ? 1.2 : 1); slash(P.x + s * .3, P.z + c * .3, P.dir, rch, P.c, P.combo === 1, 1.15); if (P.cls === 'strigoi') slash(P.x + s * .5, P.z + c * .5, P.dir, rch * .8, '#ffb0a0', P.combo === 1, .9);
  const at = foes(P.x, P.z, rch).filter(e => Math.abs(wrap(ang(P, e) - P.dir)) < P.arc || dist(P, e) < 1), hit = at.length, k = hit ? fury() : 1; for (const e of at) hurt(e, n * k * (big ? 1.7 : 1), P, { pl: 1, kb: big ? 9 : 4 }); P.kx += s * 3; P.kz += c * 3;
  if (hit) { P.mal = Math.min(100, P.mal + (5 + hit * 3) * P.greed); G.stop = big ? .07 : .035; G.shake = Math.max(G.shake, big ? .28 : .12); }
}
function rite(i) {
  if (P.cds[i] > 0 || P.mal < cost(i) || P.dash > 0 || (P.atk >= 0 && P.cast)) return; P.cds[i] = wait(i); P.mal -= cost(i); P.atk = 0; P.cast = true; P.adur = .6; P.done = true; const d = aim(); P.dir = d; const n = P.pow * P.rite, s = Math.sin(d), c = Math.cos(d);
  const v = G.vows[i]; after(.24, () => { if (G.mode !== 'play') return;
    if (P.cls === 'fallen' && !i) { sfx('fire'); G.shake = .5; burst(P.x, P.z, P.c, 160); const r = v === 1 ? 7.5 : 5.6; mark(P.x, P.z, { k: 2, r: r + .6, dur: .5, c: '#ff5a1c' }); emit(0, 150, P.x, .4, P.z, { c: '#ff6a20', s: r * 1.8, s0: .6, y1: 5, t: .8, z: .42, g: -4 }); stain(P.x, P.z, 5, '#050303'); ACT[G.act].scorch?.(A, P.x, P.z, r); if (v === 2) blaze(P.x, P.z, 4, 3, { foe: 12 * n, me: 0, k: .5 }); for (const e of foes(P.x, P.z, r)) hurt(e, 52 * n * (v === 1 ? .85 : 1), P, { pl: 1, rite: 1, kb: 11 }); }
    if (P.cls === 'fallen' && i) { sfx('fire'); for (const q of v === 1 ? [-.25, .25] : [0]) G.zones.push({ kind: 'wave', x: P.x, z: P.z, s: Math.sin(d + q), c: Math.cos(d + q), d: 0, t: .75, dmg: 42 * n * (v === 1 ? .7 : 1), turn: v === 2, hits: new Set() }); }
    if (P.cls === 'strigoi' && !i) { sfx('bats'); const m = v === 1 ? 13 : 9; for (let k = 0; k < m; k++) { const a = d + (k - (m - 1) / 2) * (v === 1 ? .25 : .36); shoot({ x: P.x, z: P.z, vx: Math.sin(a) * 9, vz: Math.cos(a) * 9, side: 0, dmg: (v === 1 ? 13 : 17) * n, fed: v === 2, home: 6, life: 2.4, bat: 1, c: '#ff2038', pl: 1, y: 1 + rnd(1) }); } }
    if (P.cls === 'strigoi' && i) { sfx('boom'); G.zones.push({ kind: 'drain', t: v === 2 ? 3.6 : 2.2, k: 0, r: v === 1 ? 9 : 6.5, dmg: 15 * n }); }
    if (P.cls === 'apostate' && !i) { sfx('boom'); G.shake = .25; const a = G.ents.filter(e => (e.type === 'thrall' || e.type === 'captain') && !e.dead), room = (v === 1 ? 3 : 2) + (mortal('Lust')?.more || 0); while (a.reduce((n, e) => n + (e.type === 'captain' ? 2 : 1), 0) > room) kill(a.shift());
      for (const q of v === 1 ? [-1, 1, 0] : v === 2 ? [0] : [-1, 1]) { const f = q ? 1.6 : 2.4, x = P.x + s * f + c * q * 1.3, z = P.z + c * f - s * q * 1.3, t = inRoom(x, z) ? raise(x, z, 22, v === 2 ? 'captain' : 'thrall') : raise(P.x, P.z, 22, v === 2 ? 'captain' : 'thrall'); if (v === 1) { t.max = t.hp *= .8; t.dmg *= .8; } } }
    if (P.cls === 'apostate' && i) { sfx('boom'); const e = near(P.x, P.z, 14, P.dir), x = e ? e.x : P.x + s * 5, z = e ? e.z : P.z + c * 5; const r = v === 2 ? 5 : 3.5, m = mark(x, z, { k: 3, r: r + .1, dur: 5, c: P.c }); burst(x, z, P.c, 90); G.zones.push({ kind: 'mass', x, z, t: 5, k: 0, r, e: v === 1 ? e : null, m, o: m.o, dmg: 13 * n }); }
  });
}
function dash() { if (P.dcd > 0 || P.dash > 0) return; const m = Math.hypot(inp.x, inp.y) > .2; if (m) P.dir = moveDir(); P.dash = .22; P.inv = .34; P.dcd = 1.05; P.atk = -1; sfx('dash'); emit(0, 26, P.x, 1, P.z, { c: P.c, s: 2, z: .3, t: .5, h: .8 }); }
const moveDir = () => Math.atan2(inp.x, -inp.y * -1) + G.yaw;

/* ================= the faithful ================= */
function think(e, dt) {
  const lazy = e.side && mortal('Sloth'), sl = (e.side ? P.sloth : 1) * (lazy && dist(e, P) < lazy.r ? lazy.k : 1) * (e.slow > 0 ? .5 : 1); e.slow -= dt; e.hitT -= dt; e.mat.u.uFlash.value = Math.max(0, e.mat.u.uFlash.value - dt * 7);
  if (e.life !== undefined && (e.life -= dt) < 0) return kill(e); e.kx *= Math.exp(-dt * 9); e.kz *= Math.exp(-dt * 9); if (Math.abs(e.kx) + Math.abs(e.kz) > .1) move(e, e.kx * dt, e.kz * dt);
  if (!e.awake) { e.mv = 0; return; } if (e.boss || e.member) { const was = e.atk; ACT[G.act].boss[e.type](A, e, dt, sl); if (e.atk >= 0 && (was < 0 || e.atk < was)) sfx('warn'); return; } // whatever a boss begins can be heard
  if (e.grave && e.rise === undefined) { e.rise = 0; e.cd = 1; emit(0, 16, e.x, .1, e.z, { c: '#8fe0c0', s: 1.5, y1: 3, t: .8, z: .18 }); emit(1, 12, e.x, .1, e.z, { c: '#1c1a16', s: 2.4, z: .2, y1: 4, g: -9 }); } if (e.grave && e.rise < 1) { e.mv = 0; return; }
  if (e.down > 0) { e.mv = 0; if ((e.down -= dt) <= 0) { if (e.tolls && !e.called) return kill(e); /* nobody rang */ e.cd = .7; emit(0, 14, e.x, .4, e.z, { c: '#8fe0c0', s: 1.4, y1: 3, t: .7, z: .18 }); } return; }
  if (e.song !== undefined && (e.song -= dt * sl) <= 0 && e.atk < 0) { const o = G.ents.filter(q => q !== e && q.side && !q.dead && !q.boss && !buried(q) && dist(q, e) < 11 && (q.down > 0 || q.hp < q.max * .95)); e.song = o.length ? 5.5 : 1; if (o.length) { sfx('holy'); e.atk = 0; e.done = e.cast = true; mark(e.x, e.z, { k: 2, r: 11, dur: .9, c: '#7fffd0' }); for (const q of o) { if (q.down > 0) rouse(q); q.hp = Math.min(q.max, q.hp + q.max * .22); emit(0, 10, q.x, 1, q.z, { c: '#7fffd0', s: .8, y1: 3, g: 0, t: .8, z: .2, h: .7 }); } } }
  if (e.call) { // lifts a horn, and if nobody stops him somebody comes
    if (e.cut) { e.cut = false; e.callT = 8; } if (e.chan > 0) { e.mv = 0; e.atk = .42; if (P.dead) { e.chan = 0; e.atk = -1; } else if ((e.chan -= dt * sl) <= 0) { e.atk = -1; e.cd = 1; e.callT = 20; ACT[G.act].heard?.(A, e); } return; }
    e.callT = (e.callT ?? e.call) - dt * sl; if (e.callT <= 0 && e.atk < 0 && !P.dead && dist(e, P) < 16 && ACT[G.act].calls?.(A)) { e.chan = 3; e.atk = .3; e.done = e.cast = true; e.dir = ang(e, P); sfx('knock'); mark(e.x, e.z, { r: 1.7, dur: 3 / sl, c: '#ffd070' }); if (!G.told.horn) { G.told.horn = 'yes'; say('He lifts his horn', 'Hit him before he has finished.', 3); } return; }
  }
  let tg = null, bd = 1e9; if (e.side) { for (const q of [P, ...G.ents]) if (!q.side && !q.dead && !(q.neutral && !q.done) && !q.leave) { const d = dist(e, q) * (q === P ? .85 : 1); if (d < bd) { bd = d; tg = q; } } } else { tg = near(e.x, e.z, 13); if (!tg) { const d = dist(e, P); e.mv = d > 2.6 ? 1 : 0; if (d > 2.6) { e.dir = ang(e, P); step(e, e.spd * 1.2 * dt); } if (d > 20) { e.x = P.x; e.z = P.z; } e.atk = -1; return; } }
  if (!tg) { e.atk = -1; e.mv = 0; return; } // the player is dead and nobody else is left to fight
  if (e.link) { const q = chained(e); if (q && dist(e, q) > 5) { const b = ang(e, q); move(e, Math.sin(b) * 3 * dt, Math.cos(b) * 3 * dt); } }
  const d = dist(e, tg), a = ang(e, tg); if (e.roll) return wheel(e, dt, sl, tg, d, a);
  if (e.atk >= 0) {
    e.mv = 0; e.atk += dt / (e.wind * 1.7) * sl; if (e.atk < .3 && !e.throws && !e.aimed) e.dir += wrap(a - e.dir) * dt * 6; if (e.aimed && !e.done) { const m = e.line, on = m && m.o === e.lineO; if (e.atk < .25) { e.dir = a; if (on) { m.position.x = e.x + Math.sin(a) * 7.7; m.position.z = e.z + Math.cos(a) * 7.7; m.rotation.y = a + Math.PI; } } else e.dir = e.lock ??= e.dir; } if (e.fuse) e.mat.u.uFlash.value = Math.max(0, Math.sin(e.atk * e.atk * 60)) * .8; if (e.dive && e.atk > .42 && e.atk < .75) { step(e, 13 * dt); }
    if (e.ray) { const k = (e.atk - .35) / .6, b = e.rayA - .8 + 1.6 * clamp(k); e.dir = b; if (k > 0 && k < 1) { if (!e.beam) { sfx('holy'); e.beam = mark(e.x, e.z, { k: 1, w: .7, l: e.ray, a: 0, dur: e.wind * 1.02 / sl, c: '#fff0b0', warn: true }); e.beamO = e.beam.o; } const s = Math.sin(b), c = Math.cos(b), m = e.beam; if (m.o === e.beamO) { m.position.x = e.x + s * e.ray / 2; m.position.z = e.z + c * e.ray / 2; m.rotation.y = b + Math.PI; } emit(0, 2, e.x + s * rnd(1, e.ray), 1, e.z + c * rnd(1, e.ray), { c: '#ffe6a8', s: .3, y1: 1, g: 0, t: .4, z: .26 });
        for (const q of [P, ...G.ents.filter(q => !q.side)]) { const x = q.x - e.x, z = q.z - e.z, on = x * s + z * c; if (q.dead || e.hits.has(q) || q === P && P.inv > 0 || on < 0 || on > e.ray + q.r || Math.abs(x * c - z * s) > .3 + q.r) continue; e.hits.add(q); hurt(q, e.dmg, e, { kb: 2 }); } } if (e.atk >= 1) { e.atk = -1; e.cd = rnd(1, 1.8); } return; } // light, drawn slowly across the floor
    if (!e.done && e.atk > (e.pages ? .62 : .5)) { /* light as they are, sheets need the longer way to arrive */ e.done = true; const s = Math.sin(e.dir), c = Math.cos(e.dir);
      if (e.fuse) return blow(e);
      if (e.throws) { sfx('chain'); sfx('swing'); for (let k = 1; k < 9; k++) emit(0, 2, e.x + s * k * e.hook / 9, 1.1, e.z + c * k * e.hook / 9, { c: '#ffb070', s: .4, t: .35, z: .18, g: 0 }); // an iron hook, straight ahead; who is caught is pulled in
        for (const q of [P, ...G.ents.filter(q => !q.side)]) { const x = q.x - e.x, z = q.z - e.z, on = x * s + z * c; if (q.dead || q === P && P.inv > 0 || on < 0 || on > e.hook + q.r || Math.abs(x * c - z * s) > .6 + q.r * .5) continue; hurt(q, e.dmg * .4, null); const k = Math.max(0, on - 1.6) * (q === P ? 11 : 9); q.kx = -s * k; q.kz = -c * k; } }
      else if (e.slam) { sfx('boom'); G.shake = Math.max(G.shake, .4); emit(0, 40, e.sx, .2, e.sz, { c: '#ffb070', s: 6, y1: 3, t: .5, z: .24 }); emit(1, 26, e.sx, .2, e.sz, { c: '#221e18', s: 5, y1: 6, z: .2, g: -12 }); mark(e.sx, e.sz, { k: 2, r: e.slam + .6, dur: .35, c: '#ffb070' }); for (const q of [P, ...G.ents.filter(q => !q.side)]) if (!q.dead && Math.hypot(q.x - e.sx, q.z - e.sz) < e.slam + q.r * .5) hurt(q, e.dmg, e, { kb: 9 }); }
      else if (e.aimed) { sfx('bolt'); shoot({ x: e.x + s * .7, z: e.z + c * .7, vx: s * 22, vz: c * 22, side: 1, dmg: e.dmg, c: '#ffe0b0', life: .66, r: .2 }); }
      else if (e.ranged) { sfx('holy'); const n = e.volley || 1; for (let i = 0; i < n; i++) { const b = e.dir + (i - (n - 1) / 2) * .16, s = Math.sin(b), c = Math.cos(b); shoot({ x: e.x + s * .7, z: e.z + c * .7, vx: s * 8.5, vz: c * 8.5, side: 1, dmg: e.dmg * (n > 1 ? .7 : 1), c: '#ffcf6a', life: 2.2 }); } } else { slash(e.x, e.z, e.dir, e.dive ? 2.4 : e.reach + .3, e.side ? '#d8b070' : P.c, false, 1.1); sfx('swing'); for (const q of e.side ? [P, ...G.ents.filter(q => !q.side)] : foes(e.x, e.z, 3)) if (!q.dead && dist(e, q) < (e.dive ? 2.2 : e.reach + .35) + q.r && Math.abs(wrap(ang(e, q) - e.dir)) < 1.25) { hurt(q, e.dmg, e, { kb: 2 }); if (!e.side) break; } } }
    if (e.atk >= 1) { e.atk = -1; e.cd = rnd(.7, 1.5); } return;
  }
  e.cd -= dt * sl; e.dir += wrap(a - e.dir) * Math.min(1, dt * 8); const maze = ACT[G.act].paths && !inLine(e, tg), want = e.aimed ? 11 : e.ranged ? 7.5 : e.dive ? 3.8 : e.reach * .85 + tg.r * .4;
  if (e.hook && d > 3.5 && d < e.hook && e.cd <= 0 && inLine(e, tg)) { Object.assign(e, { atk: 0, done: false, throws: true, combo: 2, cast: false, dir: a }); sfx('warn'); mark(e.x + Math.sin(a) * e.hook / 2, e.z + Math.cos(a) * e.hook / 2, { k: 1, w: 1.2, l: e.hook, a: a + Math.PI, dur: e.wind * .85, c: '#ff9440' }); return; }
  if (d < e.reach + (e.ranged ? 1 : tg.r) && e.cd <= 0 && inLine(e, tg)) { e.atk = 0; e.done = e.throws = false; e.combo = Math.random() * 2 | 0; e.cast = false; if (e.fuse || e.ray || e.aimed || e.slam) sfx('warn'); if (e.fuse) { e.combo = 2; mark(e.x, e.z, { r: e.fuse, dur: e.wind * .85, c: '#ff6a20' }); return; } if (e.ranged) e.combo = 2; e.dir = a; if (e.ray) { Object.assign(e, { rayA: a, beam: null, hits: new Set(), cast: true }); mark(e.x + Math.sin(a - .8) * e.ray / 2, e.z + Math.cos(a - .8) * e.ray / 2, { k: 1, w: .4, l: e.ray, a: a - .8 + Math.PI, dur: e.wind * .6 / sl, c: '#ffd070' }); return; } if (e.aimed) { e.lock = undefined; e.line = mark(e.x + Math.sin(a) * 7.7, e.z + Math.cos(a) * 7.7, { k: 1, w: .5, l: 14, a: a + Math.PI, dur: e.wind * .85, c: '#ffb648' }); e.lineO = e.line.o; return; } if (e.slam) { e.combo = 2; e.sx = e.x + Math.sin(a) * Math.min(d, 2.2); e.sz = e.z + Math.cos(a) * Math.min(d, 2.2); mark(e.sx, e.sz, { r: e.slam, dur: e.wind * .85, c: '#ff9440' }); } else if (e.side) mark(e.x + (e.ranged ? 0 : Math.sin(a) * 1), e.z + (e.ranged ? 0 : Math.cos(a) * 1), { r: e.ranged ? .8 : e.dive ? 1 : 1.25, dur: e.wind * .85, c: '#ffb648' }); return; }
  let m = 0; if (d > want || maze) m = 1; else if (e.ranged && d < 4.5) m = -.8; e.mv += ((m ? 1 : 0) - e.mv) * dt * 8;
  if (m) { let dir = maze ? ang(e, way(e, tg)) : a; if (maze) e.dir = dir; for (const q of G.ents) if (q !== e && !q.dead && q.side === e.side) { const dd = dist(e, q); if (dd < 1.4 && dd > .01) { const x = e.x + (e.x - q.x) / dd * dt * 1.6, z = e.z + (e.z - q.z) / dd * dt * 1.6; if (inRoom(x, z)) { e.x = x; e.z = z; } } } if (!inRoom(e.x + Math.sin(dir) * .6, e.z + Math.cos(dir) * .6)) dir += Math.sin(e.id) > 0 ? .9 : -.9; const ox = e.x, oz = e.z, sp = e.spd * sl * Math.abs(m) * dt; move(e, Math.sin(dir) * sp * Math.sign(m), Math.cos(dir) * sp * Math.sign(m)); if (Math.hypot(e.x - ox, e.z - oz) < sp * .3) { const q = dir + 1.3 * (Math.sin(e.id * 7 + (G.t / 2 | 0)) > 0 ? 1 : -1); move(e, Math.sin(q) * sp * 1.5, Math.cos(q) * sp * 1.5); } }
  else if (!e.ranged) { const q = a + 1.57 * (e.id % 2 ? 1 : -1); e.mv = .35; move(e, Math.sin(q) * dt * .8, Math.cos(q) * dt * .8); }
}
/* The way through the rooms of the live act, for acts whose rooms go round corners (`paths`): the point to walk to next. The middle of the floor two rooms share is the door between them. */
function way(from, to) {
  const open = Object.keys(ROOMS).filter(k => !ACT[G.act].locked(A, k)).map(k => ROOMS[k]), has = (r, q) => q.x > r[0] && q.x < r[1] && q.z > r[2] && q.z < r[3], far = new Map(open.filter(r => has(r, to)).map(r => [r, 0])), share = (a, b) => { const x0 = Math.max(a[0], b[0]), x1 = Math.min(a[1], b[1]), z0 = Math.max(a[2], b[2]), z1 = Math.min(a[3], b[3]); return x1 > x0 && z1 > z0 ? { x: (x0 + x1) / 2, z: (z0 + z1) / 2 } : null; };
  for (const [r, n] of far) for (const q of open) if (!far.has(q) && share(r, q)) far.set(q, n + 1); // a Map also visits what is added on the way
  let at = null; for (const r of open) if (has(r, from) && far.has(r) && (!at || far.get(r) < far.get(at))) at = r; if (!at || !far.get(at)) return to; let best = null, bd = 1e9; for (const q of open) if (far.get(q) === far.get(at) - 1) { const p = share(at, q); if (p && dist(p, from) < bd) { bd = dist(p, from); best = p; } } return best || to;
}
const inLine = (a, b) => { for (let i = 1; i < 6; i++) if (!inRoom(a.x + (b.x - a.x) * i / 6, a.z + (b.z - a.z) * i / 6, .5)) return false; return true; };
const step = (e, d) => move(e, Math.sin(e.dir) * d, Math.cos(e.dir) * d);
function blaze(x, z, r, t, o = {}) { mark(x, z, { k: 3, r, dur: t, c: '#ff7a28' }); G.zones.push({ kind: 'blaze', x, z, r, t, k: 0, foe: 45, me: 14, tick: .5, ...o }); } // fire on the ground, for both sides. It counts as a rite: who dies in it stays down
function pillar(x, z, dl = 1.05, r = 1.7, dmg = 28) { mark(x, z, { r, dur: dl, c: '#ffc860' }); after(dl, () => { if (G.mode !== 'play') return; emit(0, 40, x, .2, z, { c: '#ffdf90', s: 1.4, r: r * .7, y0: 4, y1: 15, g: 0, t: .55, z: .36, b: 1.5 }); burst(x, z, '#ffd080', 70); sfx('holy'); G.shake = Math.max(G.shake, .12); for (const q of [P, ...G.ents.filter(q => !q.side)]) if (!q.dead && Math.hypot(q.x - x, q.z - z) < r + .2) hurt(q, dmg, null); }); }

function wheel(e, dt, sl, tg, d, a) { // rolls down a marked line, or opens its eyes
  if (e.atk >= 0) {
    e.atk += dt / 1.7 * sl; if (e.look) { if (!e.done && e.atk > .5) { e.done = true; sfx('holy'); for (let i = 0; i < 10; i++) { const b = e.dir + i * .6283; shoot({ x: e.x, z: e.z, vx: Math.sin(b) * 7.5, vz: Math.cos(b) * 7.5, side: 1, dmg: e.dmg * .6, c: '#ffcf6a', life: 1.8, sz: 1.3 }); } } }
    else if (e.atk > .47 && e.atk < .82) { if (!e.done) { e.done = true; sfx('boom'); } step(e, 21 * dt * sl); emit(0, 3, e.x, .2, e.z, { c: '#ffd070', s: 2, z: .24, y1: 3 }); for (const q of [P, ...G.ents.filter(q => !q.side)]) if (!q.dead && !e.hits.has(q) && dist(e, q) < 1.2 + q.r) { e.hits.add(q); hurt(q, e.dmg, e, { kb: 10 }); } }
    if (e.atk >= 1) { e.atk = -1; e.cd = rnd(1, 1.9); } return;
  }
  e.cd -= dt * sl; e.dir += wrap(a - e.dir) * Math.min(1, dt * 5); if (d > 8) move(e, Math.sin(a) * e.spd * sl * dt, Math.cos(a) * e.spd * sl * dt); else if (d < 3.5) move(e, -Math.sin(a) * e.spd * .6 * sl * dt, -Math.cos(a) * e.spd * .6 * sl * dt);
  if (e.cd <= 0 && d < e.reach) { e.atk = 0; e.done = false; e.dir = a; e.hits = new Set(); e.look = Math.random() < .35; e.look ? mark(e.x, e.z, { r: 1.6, dur: .85, c: '#ffcf6a' }) : mark(e.x + Math.sin(a) * 6.3, e.z + Math.cos(a) * 6.3, { k: 1, w: 2.4, l: 12.6, a: a + Math.PI, dur: .8, c: '#ff9440' }); }
}

/* ================= story ================= */
let sayT = 0; function say(h, p = '', t = 3.4) { const s = $('say'); s.children[0].textContent = h; s.children[1].textContent = p; s.style.opacity = 1; sayT = Math.max(t, 1 + (h + p).length / 15); } // never shorter than it takes to read, at 15 letters a second
function teach() { // one line at a time, and never over the story's own words
  if (sayT > 0 || G.intro || SET.tips.length >= TIPS.length) return; const t = TIPS.find(t => !SET.tips.includes(t.id) && t.when(A)); if (!t) return;
  change('tips', [...SET.tips, t.id]); say(t.h, [t.how[by].replace(/{(\w+)}/g, (_, k) => KEY.pad[k]), t.p].filter(Boolean).join(' '), 4.5);
}
const veil = () => { $('hud').inert = $('title').inert = !($('dlg').hidden && $('set').hidden); }; // behind a dialog nothing can be reached
function dialog(h, p, opts) { if (G.paused) return after(.1, () => dialog(h, p, opts)); G.paused = true; inp.atk = false; joyEnd(); $('dh').textContent = h; $('dp').textContent = p; $('opts').replaceChildren(...opts.map(([a, b, f]) => { const x = document.createElement('button'), q = document.createElement('b'), r = document.createElement('span'); q.textContent = a; r.textContent = b; x.append(q, r); x.onclick = () => { if (performance.now() - G.dlgAt < 450) return; $('dlg').hidden = true; G.paused = false; veil(); f(); hud(); if (G.mode === 'title' && $('dlg').hidden && $('set').hidden && by !== 'touch') begin.focus({ preventScroll: true }); }; return x; })); $('far').hidden = true; $('dlg').hidden = false; veil(); G.dlgAt = performance.now(); if (by !== 'touch') $('opts').firstChild.focus({ preventScroll: true }); }
function pause() { // the save is written first, so closing the page from here loses nothing
  if (G.mode !== 'play' || G.paused) return; save(); inp.keys = {}; dialog('The night holds still', `${SET.god ? 'God mode. ' : ''}This is ${DIFF[G.diff].name}${G.pen.length ? ', with ' + penNames(G.pen) : ''}. Leaving keeps what you have done; you return at the last altar.`, [['Go on', 'Back to the night', () => { G.resting = false; }], ['Settings', 'Sound, picture and reading', () => { G.resting = false; settings(); }], ['Save and load', 'Or start over: this act, or the whole night', () => saves()], ...(SET.god ? [['Choose an act', 'God mode: go to any of the seven', acts]] : []), ['Difficulty', `${DIFF[G.diff].name}. ${DIFF[G.diff].d}`, darkness], ['Leave', 'Back to the title', () => { G.resting = false; reset(); }]]); G.resting = true; soFar();
}
/* From the pause menu. Esc and B take the first choice, so that is always the way back. */
const tale = s => `Act ${ACTN[s.act ?? 1]}, level ${s.p.lvl}, ${new Date(s.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`;
function saves(done = '') {
  const i = me(), s = load(i, keptKey), b = G.act > 1 ? load(i, startKey) : null, sure = (h, p, yes, f) => dialog(h, p, [['Go back', 'Change nothing', () => saves()], [yes, 'What you have done since is lost', f]]);
  dialog('Save and load', `${done || 'The night is kept as you go. A save you make yourself stays as it is until you make another.'} Loading it brings you back to the last altar.`, [['Back', 'To the pause menu', pause],
    ['Save', s ? 'In place of ' + tale(s) : 'You have none yet', () => saves(keep() ? 'Saved.' : 'It could not be saved. The browser has no room for it, or does not allow it.')],
    ...(s ? [['Load', tale(s), () => sure('Load your save?', `It goes back to ${tale(s)}.`, 'Load', () => turn(s))]] : []),
    ...(G.act === 1 || b?.act === G.act ? [['Start this act again', b ? `Act ${ACTN[G.act]}, at level ${b.p.lvl}, as you came in` : 'Act I, at level 1', () => sure('Start this act again?', b ? `You come into Act ${ACTN[G.act]} at level ${b.p.lvl}, and everyone in it is alive.` : 'You stand before the graveyard at level 1.', 'Start again', () => turn(b && { ...b, diff: G.diff }))]] : []), // how dark the night is stays as it is now
    ['Start the night again', 'From the graveyard, at level 1', () => sure('Start the night again?', 'You choose again how dark it is. A save you have made yourself is not touched.', 'Start again', () => { G.resting = false; G.sel = i; reset(); night(); })]]);
}
function turn(s) { const i = me(), { diff, pen } = G; G.resting = false; G.sel = i; reset(); if (!s) wipe(i); back(i, s); play(i, s, diff, pen); save(); } // to another point of the night; without a save, to its beginning
function acts() { // god mode
  dialog('Choose an act', 'It begins as if you had just come in. What you have grown into comes along, and you are raised to about the level most have by then. What you chose in the story does not.', [['Back', 'To the pause menu', pause], ...Object.keys(ACTS).map(n => [DOORS[n]?.go[1] ?? 'Act I: the cathedral', +n === 1 ? 'A new night, at level 1' : `At level ${Math.max(P.lvl, COMES[n])}`, () => visit(+n)])]);
}
function visit(n) {
  if (n === 1) return turn(null); const now = Object.fromEntries(KEEP.map(k => [k, P[k]])), { sins } = P, { took, vows } = G; turn(null); Object.assign(P, now, { sins: { ...sins } }); Object.assign(G, { took, vows });
  while (P.lvl < COMES[n]) { const s = SINS[P.lvl % SINS.length]; rise(); s[2](P); P.sins[s[0]] = (P.sins[s[0]] || 0) + 1; } // the sins in turn, without asking
  descend(n); for (let k = 0; k < P.picks; k++) after(1.5, sinPick);
}
function godly(on) { // switched in the settings. In the middle of a night: on, the night goes on as a copy; off, it is left behind, and the real one waits at the title
  if (G.mode === 'title') return choose(G.sel); G.over = !on; if (on) { save(); from ? put(startKey(me()), from) : drop(startKey(me())); }
}
let from = null; // the start of this night's act, carried along when god mode is switched
function back(i, s) { if (s && 'from' in s) s.from ? put(startKey(i), s.from) : drop(startKey(i)); } // a save the player made brings along the start of its own act
function soFar() { // under the pause menu: what was taken and what was chosen tonight
  const l = [...G.took.map(t => { const [k, i, n] = t.split('.'); return GOT[k]?.[i]?.o[n]; }), ...Object.keys(CHOSE).map(k => CHOSE[k][G[k] || G.told[k]]), ...G.vows.map((v, i) => VOWS[P.cls][i]?.o[v - 1])].filter(Boolean); $('far').hidden = !l.length;
  $('got').replaceChildren(...l.map(([a, b]) => { const x = document.createElement('li'), q = document.createElement('b'); q.textContent = a; x.append(q, ' ' + b); return x; }));
}
function settings() { G.paused = true; for (const k in SET) { const f = $('set').querySelectorAll(`[name=${k}]`); for (const x of f) x.type === 'radio' ? x.checked = x.value === SET[k] : x.type === 'checkbox' ? x.checked = SET[k] : x.value = SET[k]; } $('set').hidden = false; veil(); $('set').firstElementChild.scrollTop = 0; if (by !== 'touch') $('done').focus({ preventScroll: true }); }
function settled() { $('set').hidden = true; G.paused = false; veil(); if (G.mode === 'title') { if (by !== 'touch') $('gear').focus(); } else if (G.over) { G.resting = false; reset(); if (by !== 'touch') begin.focus(); } else pause(); } // back to where it was opened; the night of a god mode that was switched off is gone
function change(k, v) { if (k === 'god' && P && !G.over) from = load(me(), startKey); SET[k] = v; if (k === 'god') godly(v); try { localStorage.setItem(SET_KEY, JSON.stringify({ v: SET_V, ...SET })); } catch (e) { console.warn('Settings not saved:', e); } if (k === 'picture') picture(); if (k === 'large' || k === 'left') looks(); volumes(); }
const looks = () => { for (const k of ['large', 'left']) document.documentElement.classList.toggle(k, SET[k]); };
function picture() { const fast = SET.picture === 'fast'; scale = fast ? Math.min(1, full()) : full(); post.lite = fast; moon.castShadow = true; frames = slow = long = good = 0; given.length = 0; resize(); }
$('set').addEventListener('input', e => { const x = e.target; change(x.name, x.type === 'checkbox' ? x.checked : x.type === 'radio' ? x.value : +x.value); }); // `change` is not asked for volumes while dragging
$('set').addEventListener('change', e => { if (e.target.name === 'sfx') { audio(); AC?.resume(); sfx('hit'); } }); $('done').onclick = settled; $('gear').onclick = () => { if (!begin.disabled) settings(); };
const nights = () => ['vespers', 'compline', ...(dark() || G.diff === 'tenebrae' ? ['tenebrae'] : [])]; // how dark it may be made from here
function darkness() { // from the pause menu; Esc still takes the first choice
  dialog('How dark is the night?', `This is ${DIFF[G.diff].name}. A change counts at once, for everyone still standing.`, [['Back', 'To the pause menu', pause], ...nights().map(k => k === G.diff ? [DIFF[k].name + ': now', DIFF[k].d, pause] : [DIFF[k].name, DIFF[k].d, () => { const up = DIFF[k].dmg > DIFF[G.diff].dmg; G.resting = false; ease(k); say(DIFF[k].name, up ? 'They hit harder, and live longer.' : 'They hurt you less, and fall sooner.'); }])]);
  $('opts').children[1 + nights().indexOf(G.diff)].classList.add('on');
}
function ease(to) { for (const e of G.ents) if (e.side && !e.dead) { const k = tough(e, DIFF[to]) / tough(e); e.hp *= k; e.max *= k; } G.diff = to; G.dirty = true; } // the living keep the share of life they had
function unpause() { G.dlgAt = -1e9; $('opts').firstChild.click(); }
const guard = i => G.ents.some(e => e.altar === i && !e.dead) || !G.packs[PACKS.findIndex(p => p.altar === i)];
function usable() {
  if (!P || P.dead) return null; return ACT[G.act].usable(A);
}
const aid = t => G.act > 3 ? RANK[t][G.act - 1] : 1; // servants keep up with the later acts
function arm(b) { const hp = 260 * aid('hp') * (G.told.home ? 2 : 1); Object.assign(b, { done: true, awake: true, hp, max: hp, dmg: 18 * aid('dmg'), spd: 4.6 }); b.mat.u.uRim.value.set(P.rim); G.dirty = true; }
function band(group) { // several people, one life bar: what the game asks of a boss, answered for all of them
  const live = () => group.filter(q => !q.dead), mid = k => { const l = live(); return l.length ? l.reduce((n, q) => n + q[k], 0) / l.length : null; };
  return { type: BOSS[G.act].name, group, r: 1, get hp() { return live().reduce((n, q) => n + q.hp, 0); }, get max() { return group.reduce((n, q) => n + q.max, 0); }, get x() { return mid('x') ?? this.x0; }, get z() { return mid('z') ?? this.z0; }, get dead() { return !live().length; } };
}
function bossIn() { const B = BOSS[G.act], now = v => typeof v === 'function' ? v(A) : v; sfx('bell'); const weak = G.pen.includes('vigil') ? 1 : clamp(1 - .1 * (G.falls - 2), .4), one = (t, x, z) => { const e = spawn(t, x, z, 1, { awake: true, ph3: 1 }); e.hp = e.max *= weak; /* from the third defeat on, a boss comes back weaker */ return e; }, b = B.group ? band(B.group.map(q => one(...q))) : one(now(B.type), B.x, B.z); G.boss = b; G.intro = 3.4; G.cp = { ...B.cp }; G.dirty = true; say(...now(B.say), 3.4); $('boss').firstElementChild.textContent = now(B.name); $('boss').hidden = false; for (const p of G.ents) if (p.side && !p.boss && !p.member && !p.dead && p.z > B.back - 1) p.awake = false;
  ACT[G.act].woke?.(A, b); }
function win() { G.mode = 'won'; sfx('bell'); sfx('boom'); G.shake = 1; G.sinT = 1; const b = G.boss; for (let i = 0; i < 6; i++) after(i * .25, () => emit(0, 90, b.x, 2.4, b.z, { c: '#ffd98a', s: 7, y1: 7, t: 1.8, z: .4, h: 1.6, g: -1 })); for (const e of G.ents) if (e.side && !e.dead) kill(e); $('boss').hidden = true;
  const n = G.act + 1, q = ACT[G.act]; if (BOSS[n]) { after(3, () => ready(n)); /* the stop it makes falls between the last sparks and the door */ if (!q.end) G.next = n; }
  q.won?.(A); after(4.2, () => q.end ? q.end(A) : BOSS[n] ? door(n) : finish('back')); }
function door(n) { G.next = n; G.dirty = true; const d = DOORS[n]; dialog(d.h, d[P.cls], [[...d.go, () => descend(n)]]); } // from here on the save stands in the next act
function onward(k) { G.told.chair = k; G.chair = 0; G.over = false; door(G.act + 1); } // k: what was done with the chair
function finish(k) { G.over = true; /* nothing is saved from here on; the save goes when the player begins again, or now if this is the end */ after(.4, () => { const l = { devour: 'Nobody remembers the novice.', turn: 'The novice locks the doors from the inside, smiling.', spare: `On the hill road a novice hears ${['ring', 'leave'].includes(k) ? 'the bell for morning' : 'the bells stop'}, and keeps walking.` }[G.mercy] || '', a = { ask: 'In a cell with no door a woman hears the saint fall silent, and weeps with relief.', free: 'A woman sits in a broken cell and does not come out.', shut: '' }[G.cell] || '', i = me(), more = BOSS[G.act + 1]; if (!more) wipe(i); const was = dark(); noted(k === 'back' ? 'cut' : k, !more);
  dialog('Compline is over', `${[k === 'back' ? P.end : ENDS[P.cls][k], l, a, ...REMEMBERED.map(f => f(G.told))].filter(Boolean).join(' ')} You reached level ${P.lvl} and put out ${G.kills} of the faithful.${!was && dark() ? ' From now on a night can be darker: Tenebrae, and three penances.' : ''}`, [['Rise again', 'Choose another of the damned', () => { wipe(i); reset(); }], ...(more ? [['Get up', 'The bell is still ringing', () => onward(k)]] : [])]); }); }
/* What outlasts every night: which endings each character has seen, the highest level, and the shortest whole night in seconds. */
const REC_V = 1;
function record() { try { const r = JSON.parse(localStorage.getItem(own('record'))); if (r?.v === REC_V && typeof r.seen === 'object' && typeof r.best === 'object' && r.seen && r.best) return r; } catch { } return { v: REC_V, seen: {}, best: {} }; }
const seenBy = (id, k = 'seen') => { const l = record()[k]?.[id]; return Array.isArray(l) ? ENDINGS.filter(q => l.includes(q)) : []; }; // red: those reached with all three penances
function noted(k, whole) { const r = record(), c = P.cls, b = r.best[c] || {}, add = t => (r[t] ||= {})[c] = [...new Set([...seenBy(c, t), k])]; add('seen'); if (G.pen.length === Object.keys(PENANCE).length) add('red'); r.best[c] = { lvl: Math.max(b.lvl || 0, P.lvl), time: whole ? Math.min(b.time || Infinity, Math.round(G.time)) : b.time }; try { localStorage.setItem(own('record'), JSON.stringify(r)); } catch (e) { console.warn('Record not saved:', e); } }
function ready(n) { if (aside(() => W.raise(n))) { R.setRenderTarget(post.main); /* shaders are made for the target they draw to */ aside(() => R.compile(scene, cam)); R.setRenderTarget(null); } } // builds an act, if it is not there yet
function setAct(n) { ready(n); G.act = n; W.lights = W.own[n].lights; W.obst = W.own[n].obst; for (const k in ACT) if (+k !== n) W.raze(+k); /* the church stays */ for (const k in ACT) for (const g of ACT[k].group) W[g].visible = ACT[n].group.includes(g); W.mist.visible = !!ACT[n].look.mist; W.ash.material.uniforms.uPage.value = ACT[n].look.paper ? 1 : 0; }
function fill(s) { PACKS.forEach((p, i) => { if ((p.act || 1) === G.act) p.u.forEach(([t, x, z, o], k) => { const slot = i + '.' + k; if (!s || s.alive.includes(slot)) spawn(t, x, z, 1, { pack: i, altar: p.altar, slot, ...o }); }); }); }
function descend(n) { // everyone who follows you comes along; the dead stay behind
  for (const e of G.ents) if (e.side || e.dead || (e.neutral && !e.done) || e.leave) { e.dead = e.gone = true; free(e); } G.ents = G.ents.filter(e => !e.gone); for (const s of G.shots) scene.remove(s.m); for (const s of stains) s.visible = false;
  Object.assign(G, { mode: 'play', next: 0, falls: 0, gz: 0, sinT: 0, boss: null, shots: [], zones: [], fade: 0, yaw: 0, cp: { ...ACTS[n] } }); setAct(n); Object.assign(P, { x: G.cp.x, z: G.cp.z, dir: Math.PI, hp: P.max, atk: -1, inv: 2, kx: 0, kz: 0 }); for (const e of G.ents) { e.x = P.x; e.z = P.z + 1; } if (n > 3 && G.brother && !G.brother.dead && G.brother.done && !G.brother.side && G.mercy === 'turn') arm(G.brother); fill(null); ACT[n].enter?.(A); camSnap(); put(startKey(me()), save()); after(.6, () => say(...DOORS[n].say, 4.5));
}
function die() { P.dead = true; P.dis = 0; G.mode = 'dead'; sfx('bell'); P.hp = 0; emit(0, 60, P.x, 1.2, P.z, { c: P.c, s: 3, y1: 5, t: 1.5, h: .8 }); if (G.boss) { G.falls++; G.dirty = true; } say('Cast out', G.boss && G.falls > 2 && !G.pen.includes('vigil') ? 'Each time, it costs them more.' : 'Hell spits you back up.', 3); after(2.8, () => { P.dead = false; P.dis = undefined; P.mat.u.uDis.value = 0; P.hp = P.max; if (G.mode !== 'dead') return; /* a servant or a rite killed the boss meanwhile: the act is won */ P.mal = 60; P.x = G.cp.x; P.z = G.cp.z; P.inv = 2; P.atk = -1; G.mode = 'play'; if (G.boss) { for (const e of G.ents) if (e.boss || e.member || (e.z < BOSS[G.act].back && e.side)) { e.dead = true; e.gone = true; } G.boss = null; $('boss').hidden = true; G.zones = G.zones.filter(z => z.kind !== 'ring' && !['weigh', 'thirst', 'grace', 'blaze'].includes(z.kind)); } ACT[G.act].died?.(A); for (const e of G.ents) if (e.side && !e.dead) { e.hp = Math.min(e.max, e.hp + e.max * .3); e.atk = -1; e.cd = 1.5; } camSnap(); }); }
function reset() { for (const e of G.ents) free(e); for (const s of G.shots) scene.remove(s.m); if (P) free(P); P = null; Object.assign(G, { mode: 'title', ents: [], shots: [], zones: [], packs: [], timers: [], sinT: 0, boss: null, kills: 0, mercy: '', yaw: 0, intro: 0, next: 0, falls: 0, over: false, chair: 0, told: {}, vows: [0, 0], pen: [], fade: 1, toldFall: false }); setAct(1); for (const n in ACT) ACT[n].reset?.(A); for (const s of stains) s.visible = false; $('hud').hidden = $('boss').hidden = true; $('title').hidden = false; showcase(true); camSnap(); choose(G.sel); }
function objective() { if (!P) return ['', null];
  return ACT[G.act].objective(A); }

/* ================= saved progress =================
   One save per character. A save is what a death keeps: the player's growth, the last altar, who is still alive, how often the boss has won. Life, malice and the boss start afresh.
   Two more of the same shape stand beside it: `kept`, which only the player writes, and `start`, the night on the way into the act. A kept one holds the start that belongs to it, as `from`. */
// A stat added to KEEP later needs its starting value in KEEP_DEF: saves without it get that.
const SAVE_V = 1, KEEP = ['max', 'spd', 'pow', 'rite', 'ward', 'cdr', 'crit', 'leech', 'sloth', 'greed', 'lust', 'lvl', 'xp', 'need', 'picks'], KEEP_DEF = {}, saveKey = i => own('save.' + CL[i].id), keptKey = i => own('kept.' + CL[i].id), startKey = i => own('start.' + CL[i].id);
const me = () => CL.findIndex(c => c.id === P.cls), drop = k => { try { localStorage.removeItem(k); } catch { } };
function put(k, s) { try { localStorage.setItem(k, JSON.stringify(s)); return true; } catch (e) { console.warn('Progress not saved:', e); return false; } }
const diffOf = s => Object.hasOwn(DIFF, s.diff) ? s.diff : 'compline'; // older saves have none
function save() {
  G.dirty = false; if (!P || G.over || (G.mode !== 'play' && G.mode !== 'dead' && !G.next && !G.chair)) return; const b = G.brother, act = G.next || G.act; // once a boss is dead the save already stands in the next act
  const s = { v: SAVE_V, act, at: Date.now(), p: Object.fromEntries(KEEP.map(k => [k, P[k]])), sins: P.sins, cp: G.next ? ACTS[act] : G.cp, kills: G.kills, falls: G.next ? 0 : G.falls, diff: G.diff, pen: G.pen, took: G.took, told: G.told, vows: G.vows, time: Math.round(G.time), st: {}, mercy: G.mercy, servant: G.mercy === 'turn' && !!b && !b.dead, alive: G.next ? PACKS.flatMap((p, i) => p.act === act ? p.u.map((_, k) => i + '.' + k) : []) : G.ents.filter(e => e.slot && !e.dead).map(e => e.slot) };
  for (const n in ACT) if (ACT[n].save) ACT[n].flat ? Object.assign(s, ACT[n].save(A)) : s.st[n] = ACT[n].save(A); // every act, not only the live one: what was done there still counts. The first three write beside the rest (`flat`), as they always did
  put(saveKey(me()), s); if (G.next) put(startKey(me()), s); return s;
}
function keep() { const s = save(); return !!s && put(keptKey(me()), { ...s, from: s.act > 1 ? load(me(), startKey) : null }); }
function load(i, key = saveKey) { // a save that is damaged or from another version counts as none
  try { const s = JSON.parse(localStorage.getItem(key(i))); s.p = { ...KEEP_DEF, ...s.p }; return s.v === SAVE_V && [...KEEP.map(k => s.p[k]), s.at, s.cp.x, s.cp.z, s.kills, s.falls ?? 0].every(Number.isFinite) && Object.values(s.sins).every(Number.isFinite) && Array.isArray(s.snuffed) && Array.isArray(s.alive) && ACTS[s.act ?? 1] && Array.isArray(s.open ?? []) && Array.isArray(s.hymns ?? []) && Array.isArray(s.took ?? []) && [s.told ?? {}, s.st ?? {}].every(q => typeof q === 'object' && !Array.isArray(q)) ? s : null; } catch { return null; }
}
function wipe(i) { drop(saveKey(i)); drop(startKey(i)); } // not the one the player made
function restore(s) { // after makePlayer, before anyone is spawned
  for (const k of KEEP) P[k] = s.p[k]; P.hp = P.max; P.sins = { ...s.sins }; Object.assign(G, { kills: s.kills, falls: s.falls ?? 0, diff: diffOf(s), pen: Object.keys(PENANCE).filter(k => Array.isArray(s.pen) && s.pen.includes(k)), took: (s.took ?? []).filter(t => typeof t === 'string'), told: { ...s.told }, vows: [0, 1].map(i => [1, 2].includes(s.vows?.[i]) ? s.vows[i] : 0), mercy: s.mercy, time: Number.isFinite(s.time) ? s.time : 0 }); setAct(s.act ?? 1); // saves from before the undercroft have no act
  if (G.act > 1) { G.cp = { ...ACTS[G.act] }; P.x = G.cp.x; P.z = G.cp.z; }
  for (const n in ACT) ACT[n].restore?.(A, ACT[n].flat ? s : s.st?.[n] || {});
  if (inRoom(s.cp.x, s.cp.z)) { G.cp = { x: s.cp.x, z: s.cp.z }; P.x = G.cp.x; P.z = G.cp.z; } P.inv = 2; for (let k = 0; k < P.picks; k++) after(1.5, sinPick);
}
addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); pause(); } });

/* ================= title ================= */
let show = []; function showcase(on) { if (on && !show.length) show = CL.map((c, i) => { const mat = new CharSet(c.rim), rig = makeRig(c.id, mat, 1.06); rig.root.position.set((i - 1) * 2.5, .06, 27 + (i === 1 ? .7 : 0)); rig.root.rotation.y = (1 - i) * .3; scene.add(rig.root); return { rig, mat, id: i * 3, mv: 0, atk: -1 }; }); show.forEach(s => s.rig.root.visible = on); }
const wicks = () => { const w = document.createElement('span'); w.className = 'wicks'; w.append(...ENDINGS.map(() => document.createElement('i'))); return w; };
$('tabs').replaceChildren(...CL.map((c, i) => { const b = document.createElement('button'); b.append(c.tab, wicks()); b.onclick = () => choose(i); return b; }));
function candles() { // one for each ending a character has seen, and a line about the one that is chosen
  CL.forEach((c, i) => { const s = seenBy(c.id), r = seenBy(c.id, 'red'), b = $('tabs').children[i]; b.setAttribute('aria-label', `${c.tab}, ${s.length} of ${ENDINGS.length} endings seen`); [...b.lastChild.children].forEach((x, k) => { x.classList.toggle('lit', s.includes(ENDINGS[k])); x.classList.toggle('red', r.includes(ENDINGS[k])); }); });
  const id = CL[G.sel].id, n = seenBy(id).length, b = record().best[id] || {}, m = Math.max(1, Math.round(b.time / 60)); $('rec').hidden = !n;
  $('rec').textContent = [`${n} of ${ENDINGS.length} endings`, b.lvl > 0 && `best level ${+b.lvl}`, m > 0 && `shortest night ${m < 60 ? '' : Math.floor(m / 60) + ' h '}${m % 60} min`].filter(Boolean).join(', ');
}
function choose(i) { G.sel = i; candles(); const c = CL[i]; $('pn').textContent = c.name; $('pd').textContent = c.d; $('ps').textContent = (SET.god ? 'God mode is on. ' : '') + c.s; [...$('tabs').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const s = load(i); begin.textContent = s ? `Continue at level ${s.p.lvl}` + (diffOf(s) === 'compline' ? '' : ', ' + DIFF[diffOf(s)].name) : 'Go to the cathedral'; begin.disabled = false; $('anew').hidden = !s; const own = load(i, keptKey); $('load').hidden = !own; if (own) $('load').lastChild.textContent = ` Act ${ACTN[own.act ?? 1]}, level ${own.p.lvl}`; if (show[i]) { show[i].atk = 0; show[i].cast = true; show[i].adur = 1.4; } }
const enter = (s, diff, pen) => { audio(); AC?.resume(); if (!matchMedia('(display-mode: browser)').matches) navigator.storage?.persist?.().catch(() => { }); play(G.sel, s, diff, pen); }; // once installed, ask the browser not to clear the save
const dark = () => CL.some(c => seenBy(c.id).some(k => ENDINGS.indexOf(k) > 1)), penNames = l => l.map(k => PENANCE[k].name).join(' and ').replace(' and ', l.length > 2 ? ', ' : ' and '); // dark: the last act has ended once, as anyone; then a night can be harder
const night = () => dialog('How dark is the night?', 'You can change it later, from the pause menu.', [...['compline', 'vespers', ...(dark() ? ['tenebrae'] : [])].map(k => [DIFF[k].name, DIFF[k].d, () => dark() ? penance(k) : dusk(k)]), ['Not yet', 'Go back', () => { }]]);
const dusk = (k, pen) => { wipe(G.sel); enter(null, k, pen); };
function penance(k, l = [], at = 0) { // choosing one opens the dialog again, with the mark on the same line
  const all = Object.keys(PENANCE); dialog('Will you do penance?', 'For the whole night. An ending reached with all three burns red.', [[l.length ? 'Begin, with ' + penNames(l) : 'Begin without', DIFF[k].name, () => dusk(k, l)], ...all.map((q, i) => [PENANCE[q].name + (l.includes(q) ? ': taken' : ''), PENANCE[q].d, () => penance(k, all.filter(p => l.includes(p) !== (p === q)), i + 1)]), ['Not yet', 'Go back', () => { }]]);
  all.forEach((q, i) => $('opts').children[i + 1].classList.toggle('on', l.includes(q))); if (at) { G.dlgAt = -1e9; if (by !== 'touch') $('opts').children[at].focus(); }
}
begin.onclick = () => { const s = load(G.sel); s ? enter(s) : night(); };
$('load').onclick = () => { const s = load(G.sel, keptKey), now = load(G.sel), go = () => { back(G.sel, s); enter(s); save(); }; if (!s) return choose(G.sel);
  now ? dialog('Load your save?', `It goes back to ${tale(s)}. The night as it stands now is ${tale(now)}.`, [['Go back', 'Change nothing', () => { }], ['Load', 'The night as it stands now is lost', go]]) : go(); };
$('anew').onclick = () => dialog('Begin again?', `The night ${CL[G.sel].name} has already lived through will be lost.`, [['Keep it', 'Go back', () => { }], ['Begin again', 'Start over at level 1', night]]);
function play(i, s = null, diff = 'compline', pen = []) {
  reseed();   showcase(false); setAct(1); makePlayer(i); rose = enough = good = 0; G.diff = diff; G.pen = [...pen]; G.took = []; G.told = {}; G.vows = [0, 0]; G.chair = 0; G.time = 0; if (s) restore(s); G.mode = 'play'; G.packs = PACKS.map(() => false); fill(s);
  ACT[G.act].enter?.(A, s); if (s?.servant) arm(G.brother = spawn('zealot', P.x, P.z, 0, { neutral: true }));
  ['bA', 'b1', 'b2'].forEach((k, n) => $(k).innerHTML = IC[CL[i].icons[n]] + '<u></u><kbd></kbd>'); hints(); $('b1').setAttribute('aria-label', P.n[0]); $('b2').setAttribute('aria-label', P.n[1]); $('title').hidden = true; $('hud').hidden = false; sfx('bell'); say(s ? DOORS[G.act]?.say[0] || 'The bell still rings' : 'The bell for Compline', by === 'touch' ? `Drag on the ${SET.left ? 'right' : 'left'} to walk. Hold the red button to strike.` : by === 'pad' ? `Left stick to walk, ${KEY.pad.bA} to strike, ${KEY.pad.b1} and ${KEY.pad.b2} for rites, ${KEY.pad.bD} to dash, ${KEY.pad.use} to act, Start to pause.` : 'WASD to walk, J or click to strike, Q and E for rites, Space to dash, F to act, Esc to pause.', 5); camSnap();
}

/* ================= input ================= */
/* What the player holds: it decides which names of buttons are shown, and whether a dialog marks its first choice. */
let by = touch ? 'touch' : 'keys'; const PAD = [['A', 'X', 'Y', 'B', 'RB'], ['✕', '□', '△', '○', 'R1']], KEY = { keys: { bA: 'J or click', b1: 'Q', b2: 'E', bD: 'Space', use: 'F' }, pad: {} };
function hints() { for (const k of ['bA', 'b1', 'b2', 'bD']) { const x = $(k).querySelector('kbd'); if (x) x.textContent = KEY[by]?.[k] || ''; } document.body.classList.toggle('keys', by !== 'touch'); document.body.classList.toggle('pad', by === 'pad'); }
function holds(k) { if (by !== k) { by = k; hints(); } }
addEventListener('pointerdown', e => { holds(e.pointerType === 'mouse' ? 'keys' : 'touch'); wake(); }, true); addEventListener('keydown', () => { holds('keys'); wake(); }, true);
const wake = () => { if (AC?.state === 'suspended' && !document.hidden) AC.resume(); }; // a night begun with a gamepad may have to wait for this to be heard
/* Gamepads: read once a frame, all of them as one. `was`: what was down in the last frame; `free`: the strike button has been let go since it last answered something. */
const pad = { was: [], free: true, dir: '', t: 0 }, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
function gamepad(dt) {
  const all = [...navigator.getGamepads?.() || []].filter(p => p?.connected && p.mapping === 'standard'); inp.gx = inp.gy = 0; inp.atkG = false; if (!all.length) { pad.was = []; return; }
  const down = i => all.some(p => p.buttons[i]?.pressed || p.buttons[i]?.value > .5), stick = i => { let x = 0, y = 0, l = 0; for (const p of all) { const m = Math.hypot(p.axes[i], p.axes[i + 1]); if (m > l) { x = p.axes[i]; y = p.axes[i + 1]; l = m; } } const k = l > .2 ? Math.min(1, (l - .2) / .75) / l : 0; return [x * k, y * k]; }; // the rest of a worn stick is not a step
  const now = Array.from({ length: 16 }, (_, i) => down(i)), hit = i => now[i] && !pad.was[i], [lx, ly] = stick(0), [rx, ry] = stick(2), any = now.some((v, i) => v && !pad.was[i]) || lx || ly || rx || ry;
  if (any) { if (by !== 'pad') { const n = PAD[+/054c|sony|playstation|dualsense|dualshock/i.test(all.map(p => p.id).join())]; ['bA', 'b1', 'b2', 'bD', 'use'].forEach((k, i) => KEY.pad[k] = n[i]); holds('pad'); } inp.keyAim = true; }
  if (!now[0] && !now[7]) pad.free = true;
  if (G.mode === 'title' || G.paused) menu(dt, now, hit, lx, ly, ry);
  else {
    inp.gx = lx; inp.gy = ly; G.yaw -= rx * dt * 2.6; inp.atkG = (now[0] || now[7]) && pad.free;
    if (hit(9)) pause(); else if (live()) { if (hit(1)) dash(); if (hit(2)) rite(0); if (hit(3)) rite(1); if (hit(5)) U?.f?.(); }
  }
  pad.was = now;
}
function menu(dt, now, hit, lx, ly, ry) { // the D-pad or the left stick moves, A chooses, B or Start goes back where Esc would
  const set = !$('set').hidden, box = set ? $('set') : !$('dlg').hidden ? $('dlg') : null; if (!box && begin.disabled) return;
  const d = now[UP] || ly < -.6 ? 'up' : now[DOWN] || ly > .6 ? 'down' : now[LEFT] || lx < -.6 ? 'left' : now[RIGHT] || lx > .6 ? 'right' : ''; let go = '';
  if (d !== pad.dir) { pad.dir = go = d; pad.t = .4; } else if (d && (pad.t -= dt) <= 0) { go = d; pad.t = .12; } // held: again, after a moment
  const list = box ? [...box.querySelectorAll('button, input')].filter(x => x.type !== 'radio' || x.checked) : [begin, $('load'), $('anew'), $('gear')].filter(x => !x.hidden), at = list.indexOf(document.activeElement), x = list[at];
  if (by === 'pad' && at < 0) list[0].focus({ preventScroll: true });
  if (box && ry) box.firstElementChild.scrollTop += ry * dt * 900;
  if ((go === 'up' || go === 'down') && at >= 0) list[clamp(at + (go === 'up' ? -1 : 1), 0, list.length - 1)].focus();
  else if (go === 'left' || go === 'right') { const s = go === 'left' ? -1 : 1;
    if (!box) choose((G.sel + s + CL.length) % CL.length); else if (x?.type === 'range') { x.value = +x.value + s; for (const k of ['input', 'change']) x.dispatchEvent(new Event(k, { bubbles: true })); }
    else if (x?.type === 'radio') { const r = [...box.querySelectorAll(`[name=${x.name}]`)], n = r[r.indexOf(x) + s]; if (n) { n.focus(); n.click(); } } }
  if (hit(0)) { pad.free = false; if (x && x.type !== 'range' && x.type !== 'radio') x.click(); } else if (hit(1) || hit(9)) { if (set) settled(); else if (G.resting) unpause(); }
}
addEventListener('gamepaddisconnected', () => { if (by === 'pad') pause(); });
const joy = $('joy'), J = { id: null, x: 0, y: 0 }, D = { id: null, x: 0 }; function joyEnd() { J.id = null; inp.jx = inp.jy = 0; joy.style.display = 'none'; }
const cv = $('gl'); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => { if (G.mode === 'title') return; if (e.pointerType === 'mouse') { inp.mouse = true; inp.keyAim = false; if (e.button === 0) inp.atk = true; else { D.id = e.pointerId; D.x = e.clientX; } } else { inp.mouse = false; if (e.clientX < VW * .5 !== SET.left && J.id === null) { J.id = e.pointerId; J.x = e.clientX; J.y = e.clientY; joy.style.display = 'block'; joy.style.left = J.x + 'px'; joy.style.top = J.y + 'px'; joy.firstChild.style.transform = ''; } else { D.id = e.pointerId; D.x = e.clientX; } } });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { inp.mx = e.clientX / VW * 2 - 1; inp.my = 1 - e.clientY / VH * 2; if (!touch) inp.mouse = true; } if (e.pointerId === J.id) { let x = (e.clientX - J.x) / 48, y = (e.clientY - J.y) / 48; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } inp.jx = x; inp.jy = y; joy.firstChild.style.transform = `translate(${x * 40}px,${y * 40}px)`; } if (e.pointerId === D.id) { G.yaw -= (e.clientX - D.x) * .006; D.x = e.clientX; } });
const up = e => { if (e.pointerId === J.id) joyEnd(); if (e.pointerId === D.id) D.id = null; if (e.pointerType === 'mouse' && e.button === 0) inp.atk = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
const live = () => G.mode === 'play' && !G.paused && !G.intro;
$('bA').addEventListener('pointerdown', e => { inp.atkB = true; try { e.target.setPointerCapture(e.pointerId); } catch {} }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) $('bA').addEventListener(k, () => inp.atkB = false);
$('b1').addEventListener('pointerdown', () => live() && rite(0)); $('b2').addEventListener('pointerdown', () => live() && rite(1)); $('bD').addEventListener('pointerdown', () => live() && dash()); let U = null; $('use').onclick = () => live() && U?.f?.();
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if ((k === 'escape' || k === 'p') && !e.repeat) return !$('set').hidden ? settled() : G.resting ? unpause() : pause(); if (G.mode === 'title' || G.paused || e.ctrlKey || e.metaKey || e.altKey) return; if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault(); if (e.repeat) return; inp.keys[k] = true; if (!live()) return; if (k === 'j') inp.keyAim = true; /* aim at the nearest, not at the resting pointer */ if (k === ' ' || k === 'shift') dash(); if (k === 'q' || k === '1') rite(0); if (k === 'e' || k === '2') rite(1); if (k === 'f' || k === 'enter') U?.f?.(); if (k === 'm') $('snd').click(); }); addEventListener('keyup', e => inp.keys[e.key.toLowerCase()] = false); addEventListener('blur', () => { inp.keys = {}; inp.atk = inp.atkB = false; joyEnd(); });
$('stop').onclick = e => { e.currentTarget.blur(); pause(); };
$('snd').onclick = e => { muted = !muted; $('wav').style.display = muted ? 'none' : ''; $('snd').setAttribute('aria-pressed', !muted); if (bus) bus.gain.value = muted ? 0 : .5; e.currentTarget.blur(); }; document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });

/* ================= update ================= */
function update(dt) {
  G.t += dt; G.time += dt; for (const t of [...G.timers]) if ((t.t -= dt) <= 0) { G.timers.splice(G.timers.indexOf(t), 1); t.f(); } if (sayT > 0 && (sayT -= dt) <= 0) $('say').style.opacity = 0;
  const K = inp.keys; inp.x = (inp.jx || 0) + (inp.gx || 0) + (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0); inp.y = (inp.jy || 0) + (inp.gy || 0) + (K.s || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0); const l = Math.hypot(inp.x, inp.y); if (l > 1) { inp.x /= l; inp.y /= l; }
  if (G.intro > 0 && (G.intro -= dt) <= 0) G.intro = 0;
  if (!P.dead) {
    P.inv -= dt; P.cool -= dt; P.comT -= dt; P.hitT -= dt; P.dcd -= dt; P.cds = P.cds.map(c => c - dt); P.mal = Math.min(100, P.mal + dt * 3.2 * P.greed); P.mat.u.uFlash.value = Math.max(0, P.mat.u.uFlash.value - dt * 6);
    if (P.kx || P.kz) { P.kx *= Math.exp(-dt * 11); P.kz *= Math.exp(-dt * 11); move(P, P.kx * dt, P.kz * dt); }
    if (P.dash > 0) { P.dash -= dt; const n = 3; for (let i = 0; i < n; i++) step(P, 21 * dt / n); emit(0, 4, P.x, 1, P.z, { c: P.c, s: .6, z: .36, t: .45, h: .8, g: 0, y1: .6 }); P.mv = 1; }
    else if (!G.intro) { const m = Math.min(1, l), sp = P.spd * m * (P.atk >= 0 ? .35 : 1); P.mv += (m * (P.atk >= 0 ? .4 : 1) - P.mv) * Math.min(1, dt * 12); if (m > .08) { const a = moveDir(); if (P.atk < 0) P.dir += wrap(a - P.dir) * Math.min(1, dt * 14); move(P, Math.sin(a) * sp * dt, Math.cos(a) * sp * dt); } if ((inp.atk || inp.atkB || inp.atkG || K.j) && G.mode === 'play') attack(); } else P.mv *= .9;
    if (P.atk >= 0) { P.atk += dt / P.adur; if (!P.done && P.atk > .44) { P.done = true; strike(); } if (P.atk >= 1) P.atk = -1; }
    for (let i = 0; i < PACKS.length; i++) if (!G.packs[i] && (PACKS[i].act || 1) === G.act && PACKS[i].at(P)) { G.packs[i] = true; for (const e of G.ents) if (e.pack === i) after(rnd(.1, .7), () => e.awake = true); }
    if (!G.boss && G.mode === 'play' && BOSS[G.act].open(A) && P.z < BOSS[G.act].at) bossIn(); ACT[G.act].update?.(A, dt); if (G.mode === 'play') teach();
  } else { P.dis += dt * .6; P.mat.u.uDis.value = Math.min(1.05, P.dis); }
  for (const e of G.ents) { if (e.rise < 1) e.rise = Math.min(1, e.rise + dt * 1.6); /* climbing out of the floor */ if (e.dead) { e.dis += dt * (e.boss ? .3 : .9); e.mat.u.uDis.value = e.dis; if (e.dis > 1.05) e.gone = true; e.mv = 0; continue; } if (e.neutral && !e.done) { e.mv = 0; e.hp = e.max; continue; } if (e.leave) { e.leave(A, e, dt); continue; } think(e, dt); }
  G.ents = G.ents.filter(e => !e.gone || (free(e), false));
  for (const s of G.shots) { s.life -= dt; if (s.home) { const t = near(s.x, s.z, 9); if (t) { const v = Math.hypot(s.vx, s.vz), a = Math.atan2(s.vx, s.vz), b = a + clamp(wrap(ang(s, t) - a), -s.home * dt, s.home * dt); s.vx = Math.sin(b) * v; s.vz = Math.cos(b) * v; } } s.x += s.vx * dt; s.z += s.vz * dt; s.m.position.set(s.x, s.y, s.z); s.m.rotation.y = Math.atan2(s.vx, s.vz); if (s.bat) s.m.scale.y = 1 + Math.sin(G.t * 40 + s.y * 9) * 2.2; if (Math.random() < dt * 45) emit(0, 1, s.x, s.y, s.z, { c: s.c, s: .5, y1: .5, g: 0, t: .45, z: .24 * (s.sz || 1) });
    if (!inRoom(s.x, s.z, .5)) s.life = 0; for (const e of s.side ? [P, ...G.ents] : G.ents) if (e.side !== s.side && !e.dead && !buried(e) && !(e.neutral && !e.done) && s.life > 0 && Math.hypot(e.x - s.x, e.z - s.z) < e.r + s.r) { if (e === P && P.inv > 0) continue; hurt(e, s.dmg * (s.pl && !s.bat ? fury() : 1), s, { pl: s.pl, kb: 3 }); if (s.fed && !P.dead) P.hp = Math.min(P.max, P.hp + 3); if (s.pl) P.mal = Math.min(100, P.mal + 6 * P.greed * (s.bat ? .2 : 1)); s.life = 0; emit(0, 10, s.x, s.y, s.z, { c: s.c, s: 3, t: .35 }); } }
  G.shots = G.shots.filter(s => s.life > 0 || (scene.remove(s.m), false));
  for (const z of G.zones) { z.t -= dt;
    if (z.kind === 'orb') { if (Math.random() < dt * 16) emit(0, 1, z.x, .5, z.z, { c: '#ff2028', s: .3, y1: 1, g: 0, z: .4, t: .8, b: 1.6 }); if (!P.dead && dist(P, z) < 1.5 && P.hp < P.max) { z.t = 0; P.hp = Math.min(P.max, P.hp + (18 + P.max * .06) * (mortal('Gluttony')?.heal || 1)); num(P.x, 2.2, P.z, 'blood', '#ff4a42'); emit(0, 14, P.x, 1, P.z, { c: '#ff2028', s: 1, y1: 3, g: 0 }); } }
    if (z.kind === 'wave') { z.d += (z.back ? -17 : 17) * dt; const x = z.x + z.s * z.d, q = z.z + z.c * z.d; if (!z.back && !inRoom(x, q, .5)) z.t = 0; emit(0, 7, x, .5, q, { c: '#ff6a20', s: 1.2, r: 1.2, y1: 5, t: .7, z: .5, g: -2 }); burst(x, q, P.c, 70); ACT[G.act].scorch?.(A, x, q, 1.6); for (const e of foes(x, q, 1.6)) if (!z.hits.has(e)) { z.hits.add(e); hurt(e, z.dmg, P, { pl: 1, rite: 1 }); } if (z.turn && z.t <= 0) { z.turn = false; z.back = true; z.t = z.d / 17; z.hits = new Set(); } }
    if (z.kind === 'drain') { z.k -= dt; for (const e of foes(P.x, P.z, z.r)) { const k = Math.random(); emit(0, 1, e.x + (P.x - e.x) * k, 1.2, e.z + (P.z - e.z) * k, { c: '#ff1428', s: .3, vx: (P.x - e.x) * 1.4, vz: (P.z - e.z) * 1.4, y1: .3, g: 0, t: .5, z: .32, b: 1.4 }); e.slow = .3; } if (z.k <= 0) { z.k = .32; mark(P.x, P.z, { k: 2, r: z.r, dur: .45, c: '#a00c18' }); for (const e of foes(P.x, P.z, z.r)) { hurt(e, z.dmg, P, { pl: 1, dot: 1, rite: 1 }); P.hp = Math.min(P.max, P.hp + 3.5); } } }
    if (z.kind === 'mass') { z.k -= dt; if (z.e) { if (z.e.dead) z.e = near(z.x, z.z, 8) || z.e; const d = dist(z, z.e), k = Math.min(1, 3 * dt / (d || 1)); if (!z.e.dead) { z.x += (z.e.x - z.x) * k; z.z += (z.e.z - z.z) * k; if (z.m.o === z.o) { z.m.position.x = z.x; z.m.position.z = z.z; } } } if (Math.random() < dt * 40) emit(0, 1, z.x, .1, z.z, { c: P.c, r: z.r - .2, s: .2, y0: 1, y1: 4, g: 0, t: 1, z: .3 }); if (z.k <= 0) { z.k = .4; for (const e of foes(z.x, z.z, z.r)) { hurt(e, z.dmg, P, { pl: 1, dot: 1, rite: 1 }); e.slow = .5; } } }
    if (z.kind === 'grace') { z.k -= dt; if (Math.random() < dt * 30) emit(0, 1, z.x, .1, z.z, { c: '#ffe6a8', r: 2.3, s: .2, y0: 1, y1: 4, g: 0, t: 1, z: .24 }); if (z.k <= 0) { z.k = .5; if (dist(P, z) < z.r + .2) hurt(P, 15, null); } }
    if (z.kind === 'blaze') { z.k -= dt; if (Math.random() < dt * 14 * z.r) emit(0, 1, z.x, .1, z.z, { c: '#ff8a30', r: z.r, s: .3, y0: 1, y1: 4, g: 0, t: .9, z: .32 }); if (z.k <= 0) { z.k += z.tick; if (z.foe) for (const e of foes(z.x, z.z, z.r)) hurt(e, z.foe * (e.paper ? 3 : 1), null, { dot: 1, rite: 1 }); if (z.me && dist(P, z) < z.r + .2) hurt(P, z.me, null); } }
    if (z.kind === 'thirst') { z.k -= dt; const e = z.e; if (e.dead) z.t = 0; else { emit(0, 2, P.x + (e.x - P.x) * Math.random(), 1.2, P.z + (e.z - P.z) * Math.random(), { c: '#ffe6a8', s: .3, g: 0, t: .4, z: .24 }); if (z.k <= 0) { z.k = .4; mark(e.x, e.z, { k: 2, r: 6.5, dur: .5, c: '#ffe6a8' }); if (dist(P, e) < 6.5) { hurt(P, 13, null); e.hp = Math.min(e.max, e.hp + e.max * .008); } } } }
    if (z.kind === 'weigh') { if (!P.dead && P.dash <= 0) { const d = dist(P, z), k = 3.3 * dt / (d || 1); if (d > 1.6) move(P, (z.x - P.x) * k, (z.z - P.z) * k); } if (Math.random() < dt * 60) { const a = rnd(6.283); emit(0, 1, z.x + Math.sin(a) * 7, .4, z.z + Math.cos(a) * 7, { c: z.c || '#ffd98a', s: .1, vx: -Math.sin(a) * 6, vz: -Math.cos(a) * 6, y1: 1, g: 0, t: 1, z: .26 }); } if (z.t <= 0 && !z.e.dead) { sfx('boom'); G.shake = .8; burst(z.x, z.z, '#ffd080', 200); mark(z.x, z.z, { k: 2, r: 7, dur: .45, c: '#ffd98a' }); emit(0, 110, z.x, .4, z.z, { c: '#ffdf90', s: 10, s0: .5, y1: 5, t: .7, z: .36 }); if (dist(P, z) < 6.4) hurt(P, z.dmg ?? 54, null); } }
    if (z.kind === 'ring') { const r = (1 - z.t / z.T) * z.R, d = dist(P, z); if (!z.hit && Math.abs(d - r) < .7 && P.inv <= 0) { z.hit = 1; hurt(P, z.dmg ?? 34, null); } } }
  G.zones = G.zones.filter(z => z.t > 0);
}
/* the chain between two who are chained: links on a slack line, all drawn in one call */
const LINKS = 12, links = aside(() => { const m = new T3.InstancedMesh(new T3.TorusGeometry(.085, .026, 5, 9).scale(.8, 1.35, 1), new T3.MeshStandardMaterial({ color: '#b09488', metalness: .5, roughness: .45 }), LINKS * 6); m.count = 0; m.frustumCulled = false; scene.add(m); return m; }), lm = new T3.Matrix4(), lq = new T3.Quaternion(), lt = new T3.Quaternion().setFromAxisAngle(V3(0, 1, 0), 1.571), ld = V3(), lp = V3(), l1 = V3(1, 1, 1), lu = V3(0, 1, 0);
function chains() {
  let n = 0; for (const e of G.mode === 'title' ? [] : G.ents) { if (!e.link || e.dead || n >= LINKS * 6) continue; const q = chained(e); if (!q || q.id < e.id || !e.rig.root.visible) continue; const d = dist(e, q) || .1, sag = Math.max(.06, (5 - d) * .16); ld.set(q.x - e.x, 0, q.z - e.z).normalize(); lq.setFromUnitVectors(lu, ld);
    for (let i = 0; i < LINKS; i++) { const k = (i + .5) / LINKS; lp.set(e.x + (q.x - e.x) * k, Math.max(.1, 1 - Math.sin(k * Math.PI) * sag), e.z + (q.z - e.z) * k); links.setMatrixAt(n++, lm.compose(lp, i % 2 ? pvq.copy(lq).multiply(lt) : lq, l1)); } }
  links.count = n; if (n) links.instanceMatrix.needsUpdate = true;
}
const pvq = new T3.Quaternion();
/* visuals that run in every mode */
const camP = V3(0, 3, 40), camT = V3(), tv = V3(); let snap = true; const camSnap = () => { snap = true; };
function visuals(dt) {
  shared.uTime.value += dt; const tt = shared.uTime.value, sin = G.mode === 'title' ? 0 : G.sinT || ACT[G.act].look.sin(A); G.fade = Math.min(1, G.fade + dt * .8); post.comp.uniforms.uFade.value = G.fade; G.sin += (sin - G.sin) * Math.min(1, dt * .9); shared.uSin.value = G.sin; G.hurt = Math.max(P && P.hp / P.max < .3 && !P.dead ? .45 + Math.sin(tt * 5) * .15 : 0, G.hurt - dt * 1.8); post.comp.uniforms.uHurt.value = G.hurt;
  for (const m of marks) if (m.visible) { const o = m.o; o.t += dt; const k = o.t / o.dur, u = m.material.uniforms; u.uK.value = o.k === 2 ? k * .93 : k; u.uA.value = o.k === 2 ? 1 - k * k : o.k === 3 ? Math.min(1, k * 8, (1 - k) * 5) : 1; if (k >= 1) m.visible = false; } for (const s of slashes) if (s.visible) { s.t += dt / .26; s.material.uniforms.uK.value = s.t; if (s.t >= 1) s.visible = false; }
  chains(); stepParts(dt); const list = G.mode === 'title' ? [] : [P, ...G.ents]; for (const e of list) { const far = P && Math.hypot(e.x - P.x, e.z - P.z) > 30 || (P && e !== P && e.z > P.z + 13 && Math.abs(G.yaw) < .5); e.rig.root.visible = !far && !buried(e); if (far || buried(e)) continue; animate(e.rig, e, tt, dt); e.rig.root.position.set(e.x, (e.lift || 0) - (e.rise < 1 ? (1 - e.rise) * 1.7 : 0), e.z); e.rig.root.rotation.y = e.dir; if (e.neutral && !e.done) { e.rig.root.position.y = -.47; e.rig.torso.rotation.x = .45; e.rig.weap.visible = false; e.rig.legL.rotation.x = e.rig.legR.rotation.x = -.1; e.rig.shinL.rotation.x = e.rig.shinR.rotation.x = 1.5; e.rig.armR.rotation.x = e.rig.armL.rotation.x = -1; e.rig.foreL.rotation.x = e.rig.foreR.rotation.x = -1.1; } else if (e.neutral) e.rig.weap.visible = !e.leave; e.lie = (e.lie || 0) + ((e.down > 0 ? 1 : 0) - (e.lie || 0)) * Math.min(1, dt * 7); if (e.dead && !e.boss) e.rig.root.rotation.x = -Math.max(Math.min(1.3, e.dis * 2.4), e.fell ? e.lie0 || 0 : 0); else { e.rig.root.rotation.x = -(e.lie0 = e.lie * 1.45); if (e.lie > .01) e.rig.root.position.y += e.lie * .16; } }
  if (P && P.cls === 'fallen' && !P.dead) { for (let i = 0; i < 3; i++) { pv.set(0, rnd(.3, 1.35), 0).applyMatrix4(P.rig.weap.matrixWorld); emit(0, 1, pv.x, pv.y, pv.z, { c: i ? '#ff6a1c' : '#ffb050', s: .15, y0: .4, y1: 1.4, g: .8, t: .38, z: .12, b: .55 }); } } if (P) P.rig.root.visible = !(P.inv > .4 && Math.sin(tt * 40) > 0);
  show.forEach((s, i) => { if (!s.rig.root.visible) return; const on = G.sel === i, k = ((i - G.sel + 4) % 3) - 1, q = s.rig.root.position; tv.set(on ? 0 : k * 2.7, .06, on ? 29 : 25.6); q.lerp(tv, Math.min(1, dt * 4)); s.rig.root.rotation.y = on ? -.12 : -k * .35; s.mv = 0; if (s.atk >= 0 && (s.atk += dt / s.adur) >= 1) s.atk = -1; animate(s.rig, s, tt, dt); s.mat.u.uRim.value.set(CL[i].rim); });
  /* camera */
  const por = cam.aspect < 1; shared.uCut.value = G.mode === 'title' ? 0 : 1;
  if (G.mode === 'title') { const off = por ? 0 : -1.55, z = por ? 35.2 : 33.6; tv.set(off + Math.sin(tt * .2) * .25, 1.2, z); camP.lerp(tv, snap ? 1 : Math.min(1, dt * 3)); tv.set(off, por ? .95 : 1.75, 27); camT.lerp(tv, snap ? 1 : Math.min(1, dt * 3)); }
  else if (G.mode === 'won' || (G.intro && G.boss)) { const b = G.boss; tv.set(b.x + Math.sin(tt * .25) * 3, 3, b.z + 9); camP.lerp(tv, Math.min(1, dt * 1.8)); tv.set(b.x, 3.6, b.z); camT.lerp(tv, Math.min(1, dt * 2.6)); }
  else { const D = por ? 10.4 : 10.8, h = por ? 6.2 : 6; tv.set(P.x + Math.sin(G.yaw) * D, h, P.z + Math.cos(G.yaw) * D); camP.lerp(tv, snap ? 1 : Math.min(1, dt * 6)); tv.set(P.x - Math.sin(G.yaw) * 2.2, por ? 1.1 : 1.5, P.z - Math.cos(G.yaw) * 2.2); camT.lerp(tv, snap ? 1 : Math.min(1, dt * 7)); } snap = false;
  G.shake = Math.max(0, G.shake - dt * 1.6); const sh = !SET.shake ? 0 : G.shake * G.shake * .7; cam.position.copy(camP); cam.position.x += rnd(-sh, sh); cam.position.y += rnd(-sh, sh); cam.lookAt(camT);
  const f = P || { x: 0, z: 27 }; if (P) { cam.updateMatrixWorld(); pv.set(P.x, 1.1, P.z).applyMatrix4(cam.matrixWorldInverse); shared.uPD.value = -pv.z; pv.applyMatrix4(cam.projectionMatrix); shared.uPS.value.set(pv.x, pv.y); }
  ACT[G.act].visuals?.(A, dt, tt);
  const L = ACT[G.act].look, now = v => typeof v === 'function' ? v(A, f) : v, mix = (c, [a, b, k]) => c.set(a).lerp(tc.set(b), G.sin * k); // colours turn from the first to the second as the act is won
  moon.target.position.set(Math.round(f.x), 0, Math.round(f.z) - 2); moon.position.copy(moon.target.position).add(tv.set(...now(L.moonAt))); mix(moon.color, L.moon); moon.intensity = now(L.moonI); mix(hemi.color, L.hemi); hemi.intensity = now(L.hemiI); mix(scene.fog.color, L.fog); scene.fog.density = L.fogD; 
  selfL.position.set(f.x, 2.2, f.z + 1); if (P) selfL.color.set(P.c).lerp(tc.set('#ffd8b0'), .72); selfL.intensity = P ? 7 : 0;
  W.lights.forEach(l => l.d = Math.hypot(l.x - f.x, l.z - f.z + 3)); const s = [...W.lights].sort((a, b) => a.d - b.d); const cut = s[pool.length] ? s[pool.length].d : 40; pool.forEach((l, i) => { const q = s[i]; if (!q) return l.intensity = 0; l.position.set(q.x, q.y, q.z); l.color.set(q.col); if (!q.altar) l.color.lerp(tc.set('#ff6a3a'), G.sin * .7); l.intensity = q.i * now(L.lightK) * clamp((cut - q.d) / 3) * (.9 + .1 * Math.sin(tt * 9 + q.x * 3)); }); for (const l of fxL) { l.k *= Math.exp(-dt * 6); l.intensity = l.k; } if (G.mode === 'title') { const l = fxL[0]; l.position.set(-1.7, 2.6, 31.4); l.color.set(CL[G.sel].c).lerp(tc.set('#ffd9b8'), .85); l.intensity = 17; }
  W.mist.position.set(Math.round(f.x), .2, Math.round(f.z)); W.ash.material.uniforms.uO.value.set(f.x, 0, f.z);
  /* objective marker, numbers, prompt */
  if (P) { const [t, o] = objective(); if ($('ot').textContent !== t) $('ot').textContent = t; if (o && live()) { const d = dist(P, o); if (d > 4.5) { const a = ang(P, o); arrow.visible = true; arrow.position.set(P.x + Math.sin(a) * 1.7, .12, P.z + Math.cos(a) * 1.7); arrow.rotation.y = a; } else arrow.visible = false; } else arrow.visible = false; } else arrow.visible = false;
  for (const n of nums) if (n.t > 0) { n.t -= dt; pv.set(n.p[0], n.p[1] + (.8 - n.t) * 1.3, n.p[2]).project(cam); n.style.opacity = clamp(n.t * 3); n.style.transform = `translate(${(pv.x * .5 + .5) * VW}px,${(.5 - pv.y * .5) * VH}px) translate(-50%,-50%)`; }
}
const arrow = new T3.Mesh(new T3.BufferGeometry(), new T3.MeshBasicMaterial({ color: new T3.Color(1.5, .5, .3), transparent: true, opacity: .75, side: T3.DoubleSide, depthWrite: false })); arrow.geometry.setAttribute('position', new T3.Float32BufferAttribute([0, 0, .42, .2, 0, -.05, 0, 0, .06, 0, 0, .42, 0, 0, .06, -.2, 0, -.05], 3)); arrow.visible = false; scene.add(arrow);
const bar = (id, k, x = $(id)) => { k = clamp(k); x.lastElementChild.style.transform = `scaleX(${k})`; const n = Math.ceil(k * 100); if (x.now !== n) x.setAttribute('aria-valuenow', x.now = n); };
let alarmShown; let sinsShown = ''; function sinList() { // a pip for each time a sin was taken, up to three; then it is mortal, and glows
  const key = JSON.stringify(P.sins); if (key === sinsShown) return; sinsShown = key;
  $('sins').replaceChildren(...Object.entries(P.sins).map(([k, n]) => { const s = document.createElement('span'); s.textContent = k; s.classList.toggle('mortal', n >= 3); s.setAttribute('role', 'img'); s.setAttribute('aria-label', n >= 3 ? k + ', mortal' : `${k}, ${n} of 3`); for (let i = 0; i < Math.min(3, n); i++) s.append(document.createElement('i')); return s; }));
}
function hud() { if (!P) return; $('carry').toggleAttribute('hidden', !ACT[G.act].carry?.(A)); /* a drawing has no .hidden */ const al = ACT[G.act].alarm?.(A); if (al !== alarmShown) { alarmShown = al; $('horns').hidden = al === undefined; $('horns').setAttribute('aria-label', `The alarm: ${al} of 3`); [...$('horns').children].forEach((x, i) => x.classList.toggle('on', i < al)); } bar('hp', P.hp / P.max); bar('ml', P.mal / 100); bar('xp', P.xp / P.need); $('lv').firstChild.textContent = P.lvl; sinList(); for (const [k, c, m, low] of [['b1', P.cds[0], wait(0), P.mal < cost(0)], ['b2', P.cds[1], wait(1), P.mal < cost(1)], ['bD', P.dcd, 1.05, false]]) { $(k).querySelector('u').style.transform = `scaleY(${clamp(c / m)})`; $(k).classList.toggle('low', low); } if (G.boss) bar('bb', G.boss.hp / G.boss.max); U = live() ? usable() : null; $('use').hidden = !U; if (U) { const t = U.t + (by !== 'touch' && !U.no ? ` (${KEY[by].use})` : ''); if ($('use').textContent !== t) $('use').textContent = t; } }

/* ================= what the tables and the acts see of the game ================= */
const A = { G, W, get P() { return P; }, get bright() { return SET.bright; }, say, dialog, spawn, hurt, kill, after, emit, mark, slash, burst, stain, sfx, tone, hiss, pillar, blaze, shoot, near, foes, dist, ang, wrap, move, step, inRoom, inLine, way, gainXP, guard, arm, camSnap, descend, toll, finish, onward, vow, cam, calm, rnd };

/* ================= loop ================= */
function tick(dt) { gamepad(dt); let g = dt; if (G.stop > 0) { G.stop -= dt; g = dt * .08; } if (G.mode !== 'title' && !G.paused) update(g); visuals(G.paused ? dt * .15 : g); hud(); if (G.dirty) save(); }
const perf = new URLSearchParams(location.search).has('perf') && { n: 0, ms: 0, cpu: 0, worst: 0, steps: [], t0: performance.now(), gpu: (() => { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); })() };
if (perf) { R.info.autoReset = false; $('perf').hidden = false; }
/* For the whole night, by act: how many frames took how long (in steps of half a millisecond), the most triangles, and whether quality was given up. Kept over a reload; ?perf=new forgets it. */
const PERF_KEY = 'nonserviam.perf', ACTN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII']; if (perf) { try { if (new URLSearchParams(location.search).get('perf') === 'new') localStorage.removeItem(PERF_KEY); perf.acts = JSON.parse(localStorage.getItem(PERF_KEY)); } catch { } if (!perf.acts || typeof perf.acts !== 'object') perf.acts = {}; }
const slowest = (q, k) => { let n = 0; for (const b of Object.keys(q.ms).map(Number).sort((x, y) => x - y)) if ((n += q.ms[b]) > q.n * k) return (b / 2).toFixed(1); return '0'; };
function measure(raw, cpu) { // ?perf in the address: once a second, what a frame costs and what the loop has given up to keep pace
  const now = Math.round((performance.now() - perf.t0) / 1000), q = `scale ${scale.toFixed(2)}, occlusion ${post.lite ? 'off' : 'on'}, shadows ${moon.castShadow ? 'on' : 'off'}`, i = R.info.render;
  if (raw > 0 && raw < 8) { /* longer is loading or a hidden page */ const ms = raw * 1000; perf.n++; perf.ms += ms; perf.cpu += cpu; perf.worst = Math.max(perf.worst, ms);
    if (G.mode === 'play' && !G.paused) { const a = perf.acts[G.act] ||= { n: 0, ms: {}, tris: 0, low: '' }, b = Math.min(400, Math.round(ms * 2)); a.n++; a.ms[b] = (a.ms[b] || 0) + 1; a.tris = Math.max(a.tris, i.triangles); a.low = given.length ? q : a.low; } }
  if (perf.q !== q) { perf.q = q; perf.steps.push(`${now}s ${q}`); }
  if (perf.ms < 1000) return; const f = n => n.toFixed(1); try { localStorage.setItem(PERF_KEY, JSON.stringify(perf.acts)); } catch { }
  $('perf').textContent = [`${f(1000 * perf.n / perf.ms)} fps, frame ${f(perf.ms / perf.n)} ms, worst ${f(perf.worst)}, script ${f(perf.cpu / perf.n)}`, `${i.calls} draw calls, ${(i.triangles / 1000).toFixed()}k triangles`, `${R.domElement.width}x${R.domElement.height} on ${VW}x${VH} @${devicePixelRatio}`, ...perf.steps.slice(-2), perf.gpu, 'act: median, slowest 1%, most triangles', ...Object.entries(perf.acts).map(([n, a]) => `${ACTN[n]}: ${slowest(a, .5)} ms, ${slowest(a, .99)} ms, ${(a.tris / 1000).toFixed()}k${a.low ? ', lowered to ' + a.low : ''}`)].join('\n'); perf.n = perf.ms = perf.cpu = perf.worst = 0;
}
let last = 0, slow = 0, long = 0, frames = 0, good = 0, rose = 0, enough = 0, hold = false; const given = []; // given: the quality before each step down; enough: the act in which a step up was too much
/* Lowers quality when frames are slow. One frame over .2 s is a hitch and is left out; when they outnumber the others by eight, the device is that slow.
   After 20 s of play at 53 fps or more it takes back one step, and later the next, until one has to be given up again: then that was enough for this act. (A 60 Hz screen never shows a frame in less than 16.7 ms, so there is no telling how much is to spare without trying.) */
function pace(raw) {
  if (SET.picture === 'sharp' || !raw || raw >= 8) return; /* longer is loading or a hidden page */ if (raw < .2) { frames++; slow += raw; long = Math.max(0, long - 1); } else long++;
  if (frames < 50 && long < 8) return; const a = long < 8 ? slow / frames : 1; frames = slow = long = 0;
  if (G.mode === 'play' && !G.paused) good = a < .019 ? good + a * 50 : 0;
  if (good >= 20 && given.length && enough !== G.act && !G.boss && !foes(P.x, P.z, 16).some(e => e.awake)) { /* not in a fight: changing it may cost a frame */ const q = given.pop(); scale = q.scale; post.lite = q.lite; moon.castShadow = q.shadows; good = 0; rose = G.act; resize(); }
  if (a > .026 && scale > .7) { if (rose === G.act) enough = G.act; given.push({ scale, lite: post.lite, shadows: moon.castShadow }); scale = Math.max(.7, scale * .85); if (scale < 1.05) post.lite = true; if (scale < .8) moon.castShadow = false; resize(); }
}
function loop(now) { requestAnimationFrame(loop); if (hold) return; const raw = last ? (now - last) / 1000 : 0; last = now; const dt = Math.min(.05, raw || .016); const c0 = perf && performance.now(); if (perf) R.info.reset(); tick(dt); post.render(scene, cam); if (perf) measure(raw, performance.now() - c0); music(); pace(raw); }
addEventListener('resize', resize); looks(); picture(); showcase(true); { const at = CL.map((c, i) => load(i)?.at || 0); choose(at.indexOf(Math.max(...at))); } setAct(1); requestAnimationFrame(loop);
window.__c = { A, G, inp, W, get P() { return P; }, tick, play, load, save, rite, dash, attack, step: (n, d = 1 / 30) => { for (let i = 0; i < n; i++) tick(d); }, draw: () => post.render(scene, cam), hold: v => hold = v, snap: camSnap, mk: spawn, look: (x, y, z, a, b, c) => { cam.position.set(x, y, z); cam.lookAt(a, b, c); }, usable, descend, hurt, inLine, gazing: () => gazing(A), shaded: q => shaded(A, q), GAZE, pace, quality: () => ({ scale, lite: !!post.lite, shadows: moon.castShadow }), KEEP, KEEP_DEF, SET, sound: () => ({ AC, chan, audio, music, sfx }), info: () => R.info, CL };
}
}
