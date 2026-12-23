{
const $ = i => document.getElementById(i), begin = $('begin');
const fail = m => { begin.disabled = true; begin.textContent = m; };
if (!T3) fail('The 3D library did not load. Check your connection.');
else loadArt(k => begin.textContent = `Raising the cathedral, ${Math.round(k * 100)}%`).then(() => new Promise(r => setTimeout(r, 30))).then(start).then(() => navigator.serviceWorker?.register('sw.js').catch(e => console.warn('No offline copy:', e))).catch(e => { console.error(e); fail(MODELS ? 'This browser cannot open the cathedral (WebGL needed).' : 'The cathedral did not finish loading. Reload the page.'); });

function start() {
/* ================= data ================= */
const S = p => `<svg viewBox="0 0 24 24">${p}</svg>`;
const IC = { sword: S('<path d="M20 3l-1 5-9 9-3-3 9-9zM5 12l7 7M8 16l-5 5"/>'), nova: S('<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-6 1-10zM3 20h18"/>'), wave: S('<path d="M3 20c2-9 8-15 18-16-6 3-9 7-9 11M8 21c1-5 4-9 9-10-2 3-3 5-3 8"/>'), claw: S('<path d="M5 3c0 8 1 13 4 18M11 3c-1 8 1 13 4 18M17 3c-1 7 0 11 3 16"/>'), bats: S('<path d="M12 9l2-3 1 3c3-3 6-3 7-2-2 2-2 4-2 6-2-1-4 0-5 1l-3 4-3-4c-1-1-3-2-5-1 0-2 0-4-2-6 1-1 4-1 7 2l1-3z"/>'), drop: S('<path d="M12 2c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12zM12 17a3 3 0 0 0 3-3"/>'), skull: S('<path d="M5 11a7 7 0 0 1 14 0c0 3-1 4-2 5v3H7v-3c-1-1-2-2-2-5zM10 19v-2M14 19v-2M9 11h.1M15 11h.1"/>'), hand: S('<path d="M8 21c-3-4-4-7-4-9l3 2V5l2 5 1-7 2 7 2-6v7l3-4c0 6-1 10-4 14zM3 21h18"/>'), mass: S('<path d="M12 21V3M7 15h10M12 21a9 9 0 1 1 .1 0"/>') };
const CL = [
  { id: 'fallen', tab: 'The Fallen', name: 'Azkarel', d: 'He was thrown out of heaven for one question. He has come back with a burning sword and has stopped asking.', s: 'Heavy blade, high life. Hellfire around him, a wave of flame ahead.', rim: '#ff4a18', c: '#ff5a1c', hp: 150, spd: 5, dmg: 24, rate: .56, reach: 3.1, arc: 1.25, icons: ['sword', 'nova', 'wave'], n: ['Hellfire', 'Wing of ash'], cost: [35, 25], cd: [6, 4], end: 'He sits in the bishop’s chair and waits for his Father to answer. The candles do not light again.' },
  { id: 'strigoi', tab: 'The Strigoi', name: 'Lady Ruxandra', d: 'Her family paid for this cathedral, then was buried under it without a prayer. She is hungry, and she knows the way in.', s: 'Fast claws that heal her. Hunting bats, and a tide that drains a whole room.', rim: '#ff2038', c: '#ff2038', hp: 110, spd: 6, dmg: 14, rate: .33, reach: 2.5, arc: 1.1, leech: .08, icons: ['claw', 'bats', 'drop'], n: ['Bats', 'Blood tide'], cost: [25, 40], cd: [4, 8], end: 'By morning the village comes to Mass as always. She meets each of them at the door, by name.' },
  { id: 'apostate', tab: 'The Apostate', name: 'Bishop Osric', d: 'He said Mass at this altar for thirty years and heard nothing. Then he tried another prayer, and something answered.', s: 'Strikes from afar. Raises the dead to fight for him, and says the black mass.', rim: '#46ff86', c: '#6dff98', hp: 100, spd: 4.8, dmg: 19, rate: .5, reach: 13, ranged: true, icons: ['skull', 'hand', 'mass'], n: ['Raise the dead', 'Black mass'], cost: [35, 30], cd: [7, 6], end: 'He climbs the pulpit one more time. The pews are full, and nobody in them is breathing.' }];
const FOE = {
  zealot: { hp: 64, dmg: 14, spd: 3.3, reach: 1.7, wind: .62, xp: 12, r: .45, rim: '#ffb050' }, templar: { hp: 190, dmg: 26, spd: 2.7, reach: 2.2, wind: .85, xp: 26, r: .55, sc: 1.12, rim: '#ffe0a0', armor: .55 },
  priest: { hp: 78, dmg: 17, spd: 2.5, reach: 10, wind: .9, xp: 18, r: .45, rim: '#ffd070', ranged: true }, angel: { hp: 135, dmg: 22, spd: 4.4, reach: 5.5, wind: .75, xp: 28, r: .5, sc: 1.1, rim: '#ffe7b0', fly: true, dive: true },
  thrall: { hp: 60, dmg: 11, spd: 4.4, reach: 1.7, wind: .4, xp: 0, r: .4, rim: '#46ff86' }, seraph: { hp: 4000, dmg: 33, spd: 3.5, reach: 4, wind: .9, xp: 0, r: 1.1, sc: 2.1, rim: '#ffd98a', fly: true, boss: true }
};
const PACKS = [ // z: wakes when the player walks past it
  { at: p => p.z < 35, u: [['zealot', -2, 27], ['zealot', 2, 26.5], ['zealot', 0, 25], ['zealot', -4, 24]] }, { at: p => p.z < 27, altar: 0, u: [['zealot', -4, 19], ['zealot', 4, 19], ['priest', 1.8, 14.5], ['templar', 0, 20]] },
  { at: p => p.z < 4, u: [['zealot', -1.5, -4], ['zealot', 1.5, -4], ['zealot', -8.5, -8], ['zealot', 8.5, -8]] }, { at: p => p.z < -9, u: [['templar', -1, -18], ['templar', 1.5, -18.5], ['priest', 0, -23], ['zealot', 8, -17], ['zealot', -8, -21]] }, { at: p => p.z < -20, u: [['angel', -8.5, -29], ['angel', 8.5, -29], ['templar', 0, -29], ['templar', -2, -31], ['priest', 3, -33]] },
  { at: p => p.x < -10 && p.z < -34, altar: 1, u: [['templar', -20, -40], ['templar', -20, -44], ['templar', -23, -42], ['priest', -27.5, -39], ['priest', -27.5, -45]] }, { at: p => p.x > 10 && p.z < -34, altar: 2, u: [['angel', 19, -39], ['angel', 19, -45], ['angel', 23, -42], ['priest', 27.5, -39], ['angel', 24, -46], ['priest', 27.5, -45]] }];
const BOONS = [
  { h: 'The pilgrims carried this light for three hundred miles. It gutters when you lean over it.', o: [['Drink the light', 'Heal fully and gain 30 life', p => { p.max += 30; p.hp = p.max; }], ['Let it drown in blood', 'All damage +15%', p => p.pow *= 1.15]] },
  { h: 'Forty martyrs lie in the wall. Their bones are warm to the touch, and they know what you are.', o: [['Wear their bones', 'Take 18% less damage', p => p.ward *= .82], ['Burn the relics', 'Rites deal 30% more damage', p => p.rite *= 1.3]] },
  { h: 'The choir has not stopped singing since you broke the doors. It is very beautiful. It has to stop.', o: [['Take their voices', 'Rites come back 25% sooner', p => p.cdr *= .75], ['Leave silence', 'Move 10% faster, critical hits +10%', p => { p.spd *= 1.1; p.crit += .1; }]] }];
const SINS = [['Wrath', 'All damage +18%', p => p.pow *= 1.18], ['Pride', 'Gain 30 life and heal fully', p => { p.max += 30; p.hp = p.max; }], ['Gluttony', 'Heal for 6% more of the damage you deal', p => p.leech += .06], ['Envy', 'Critical hits +12%', p => p.crit += .12], ['Sloth', 'The faithful move and strike 12% slower', p => p.sloth *= .88], ['Greed', 'Gain 40% more malice and experience', p => p.greed += .4], ['Lust', 'The slain have a 20% greater chance to rise and serve you', p => p.lust += .2]];

/* ================= engine ================= */
const touch = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const R = new T3.WebGLRenderer({ canvas: $('gl'), antialias: false, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.info.autoReset = true;
shared.uPS.value = new T3.Vector2(0, -.1); shared.uRes.value = new T3.Vector2(1, 1);
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(50, 1, .3, 400), post = new Post(R); scene.fog = new T3.FogExp2('#0b0d16', .024); scene.environment = reflections(R);
const hemi = new T3.HemisphereLight('#7482a4', '#2c221c', 1.5), moon = new T3.DirectionalLight('#b4c6ee', 2.6); scene.add(hemi, moon, moon.target);
moon.castShadow = true; moon.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048); Object.assign(moon.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 90 }); moon.shadow.bias = -.0006; moon.shadow.normalBias = .04;
const W = buildWorld(scene), pool = Array.from({ length: touch ? 5 : 7 }, () => { const l = new T3.PointLight('#fff', 0, 17, 1.7); scene.add(l); return l; }), fxL = [0, 1].map(() => { const l = new T3.PointLight('#fff', 0, 14, 1.6); scene.add(l); l.k = 0; return l; }), selfL = new T3.PointLight('#ff6a3a', 9, 9, 1.5); scene.add(selfL);
let scale = Math.min(devicePixelRatio || 1, touch ? 1.5 : 1.75), VW = 1, VH = 1;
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
const MF = NOISE + `uniform float uTime,uK,uA,uKind;uniform vec3 uC;varying vec2 vU;void main(){vec2 p=vU*2.-1.;float r=length(p),v=0.;
 if(uKind<.5){v=smoothstep(.06,0.,abs(r-.95))*1.3+step(r,uK*.95)*.32*(.6+.4*fb(p*5.+uTime));}
 else if(uKind<1.5){v=(smoothstep(.12,0.,abs(abs(p.x)-.92))*1.1+step(1.-vU.y,uK)*.34)*step(abs(p.x),1.);}
 else if(uKind<2.5){v=smoothstep(.13,0.,abs(r-uK))*1.8+smoothstep(.35,0.,uK-r)*step(r,uK)*.5;}
 else {float n=fb(p*4.+vec2(uTime*.5,-uTime*.3));v=smoothstep(1.,.55,r)*n*n*1.3+smoothstep(.05,0.,abs(r-.93))+(step(abs(p.x),.025)*step(abs(p.y),.7)+step(abs(p.y-.3),.025)*step(abs(p.x),.35))*.9;}
 gl_FragColor=vec4(uC*v*uA*.55,1.);}`;
const marks = Array.from({ length: 26 }, () => { const m = new T3.Mesh(plane, addShader(UVV, MF, { uK: { value: 0 }, uA: { value: 1 }, uKind: { value: 0 }, uC: { value: new T3.Color() } })); m.visible = false; m.renderOrder = 2; scene.add(m); return m; });
function mark(x, z, o) { const m = marks.find(m => !m.visible) || marks[0]; m.visible = true; m.o = { t: 0, ...o }; m.position.set(x, .07 + rnd(.02), z); m.scale.set(o.w ?? o.r * 2, 1, o.l ?? o.r * 2); m.rotation.y = o.a || 0; const u = m.material.uniforms; u.uC.value.set(o.c || '#ffc860'); u.uKind.value = o.k || 0; u.uA.value = 1; u.uK.value = 0; return m; }
const slashG = new T3.RingGeometry(.35, 1, 28, 1, -1.35, 2.7); { const p = slashG.attributes.position, u = slashG.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, Math.atan2(p.getY(i), p.getX(i)) / 2.7 + .5, Math.hypot(p.getX(i), p.getY(i)) > .7 ? 1 : 0); }
const slashes = Array.from({ length: 8 }, () => { const m = new T3.Mesh(slashG, addShader(UVV, 'uniform float uK;uniform vec3 uC;varying vec2 vU;void main(){float h=uK*1.7,a=smoothstep(h-.75,h,vU.x)*step(vU.x,h);gl_FragColor=vec4(uC*a*pow(clamp(vU.y,0.,1.),1.8)*2.2*smoothstep(1.,.55,uK),1.);}', { uK: { value: 0 }, uC: { value: new T3.Color() } })); m.visible = false; m.rotation.order = 'YXZ'; scene.add(m); return m; });
function slash(x, z, dir, size, c, flip, y = 1.15, up) { const m = slashes.find(m => !m.visible) || slashes[0]; m.visible = true; m.t = 0; m.position.set(x, y, z); m.rotation.set(up ? 0 : -Math.PI / 2 + rnd(-.25, .25) * (size > 4 ? .1 : 1), up ? dir - Math.PI / 2 : dir - Math.PI / 2, 0); m.scale.set(size, flip ? -size : size, size); m.material.uniforms.uC.value.set(c); }
const stTex = new T3.CanvasTexture(canvas(128, 128, g => { g.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { const a = rnd(6.28), d = rnd() ** 1.6 * 52; g.beginPath(); g.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, rnd(2, 15) * (1 - d / 70), 0, 7); g.fill(); } }));
const stains = Array.from({ length: 40 }, () => { const m = new T3.Mesh(plane, new T3.MeshStandardMaterial({ color: '#2c0305', alphaMap: stTex, transparent: true, roughness: .25, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.visible = false; m.receiveShadow = true; scene.add(m); return m; }); let sti = 0;
const stain = (x, z, s, c = '#2c0305') => { const m = stains[sti++ % 40]; m.visible = true; m.position.set(x, .045 + (sti % 40) * .0006, z); m.scale.set(s, 1, s); m.rotation.y = rnd(6); m.material.color.set(c); };

/* ================= sound: everything synthesised ================= */
let AC, bus, wet, muted = false, mus = { t: 0, i: 0 };
function audio() {
  if (AC) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  bus = AC.createGain(); bus.gain.value = muted ? 0 : .5; const cp = AC.createDynamicsCompressor(); bus.connect(cp).connect(AC.destination); const L = AC.sampleRate * 3.4, ir = AC.createBuffer(2, L, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / L) ** 3.2; }
  wet = AC.createConvolver(); wet.buffer = ir; const w = AC.createGain(); w.gain.value = .55; wet.connect(w).connect(bus);
}
function tone(f, t, d, v, type = 'sine', o = {}) { const a = AC.createOscillator(), g = AC.createGain(); a.type = type; a.frequency.setValueAtTime(f, t); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.at ?? .005)); g.gain.exponentialRampToValueAtTime(.0001, t + d); a.connect(g); g.connect(bus); if (o.w !== 0) g.connect(wet); a.start(t); a.stop(t + d + .05); }
function hiss(t, d, v, f, q = 1, to) { const n = AC.createBufferSource(), L = AC.sampleRate * d | 0, b = AC.createBuffer(1, Math.max(1, L), AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < L; i++) x[i] = Math.random() * 2 - 1; n.buffer = b; const F = AC.createBiquadFilter(), g = AC.createGain(); F.type = 'bandpass'; F.frequency.setValueAtTime(f, t); if (to) F.frequency.exponentialRampToValueAtTime(to, t + d); F.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(F).connect(g); g.connect(bus); g.connect(wet); n.start(t); }
function sfx(k) {
  if (!AC || muted) return; const t = AC.currentTime;
  ({ swing: () => hiss(t, .18, .22, 900, 1.5, 300), hit: () => { hiss(t, .1, .5, 420, .8); tone(130, t, .14, .35, 'triangle', { to: 50 }); }, bolt: () => { tone(420, t, .25, .1, 'sawtooth', { to: 130 }); hiss(t, .2, .12, 1800, 2, 500); }, holy: () => { tone(880, t, .5, .06); tone(1320, t, .6, .04); }, fire: () => { hiss(t, .9, .7, 300, .6, 90); tone(70, t, .7, .5, 'sine', { to: 30 }); }, hurt: () => { tone(180, t, .22, .25, 'sawtooth', { to: 70 }); hiss(t, .15, .35, 300); }, die: () => { tone(260, t, .6, .1, 'sawtooth', { to: 60 }); hiss(t, .6, .3, 700, 1, 150); }, dash: () => hiss(t, .3, .3, 300, 1, 1400), bats: () => { for (let i = 0; i < 7; i++) tone(2200 + rnd(900), t + i * .05, .06, .04, 'square', { to: 3200 }); }, lvl: () => [146, 174, 220, 293].forEach((f, i) => tone(f, t + i * .09, 1.4, .13, 'triangle')), bell: () => [1, 2, 2.4, 3, 4.5, 5.3].forEach((m, i) => tone(73.4 * m, t, 5.5 / (1 + i * .5), .42 / (1 + i), 'sine')), boom: () => { hiss(t, 1.4, .9, 140, .6, 50); tone(55, t, 1.3, .7, 'sine', { to: 24 }); } })[k]?.();
}
const CH = [[73.42, 146.83, 220, 293.66, 349.23], [58.27, 146.83, 233.08, 293.66, 466.16], [49, 146.83, 196, 233.08, 392], [55, 138.59, 220, 277.18, 329.63], [73.42, 174.61, 220, 293.66, 440], [51.91, 155.56, 207.65, 311.13, 415.3], [49, 155.56, 196, 233.08, 311.13], [55, 164.81, 207.65, 277.18, 329.63]];
function music() { // slow organ in D minor; a drum joins for the seraph
  if (!AC || muted || AC.state !== 'running') return; const t = AC.currentTime; if (t < mus.t - .4) return; const b = !!G.boss, d = b ? 2.7 : 5.4, s = Math.max(t + .05, mus.t); mus.t = s + d; const c = CH[mus.i++ % 8];
  c.forEach((f, i) => { for (const [m, v] of [[1, 1], [2, .5], [3, .16], [4, .22]]) { const o = AC.createOscillator(), g = AC.createGain(), a = (b ? .052 : .036) * v * (i ? .8 : 1.7); o.type = m > 2 ? 'sine' : 'triangle'; o.frequency.value = f * m * (1 + rnd(-.0015, .0015)); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(a, s + (b ? .15 : .9)); g.gain.setValueAtTime(a, s + d * .8); g.gain.linearRampToValueAtTime(.0001, s + d * 1.12); o.connect(g); g.connect(bus); g.connect(wet); o.start(s); o.stop(s + d * 1.2); } });
  if (b) for (let i = 0; i < 8; i++) if (i % 4 !== 3) tone(i % 4 ? 62 : 82, s + i * d / 8, .3, i % 4 ? .28 : .5, 'sine', { to: 34 }); if (!b) { const k = c[2 + (mus.i % 3)] * 2; tone(k, s + d * .5, 2.2, .035, 'sine', { at: .3 }); }
}

/* ================= state ================= */
const G = { mode: 'title', t: 0, sel: 0, ents: [], shots: [], zones: [], packs: [], timers: [], paused: false, shake: 0, stop: 0, sin: 0, hurt: 0, fade: 1, yaw: 0, altars: 0, boss: null, kills: 0, mercy: '' }, inp = { x: 0, y: 0, mx: 0, my: 0, mouse: false, atk: false, keys: {} }; let P = null, eid = 0;
const after = (t, f) => G.timers.push({ t, f }), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), ang = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const inRoom = (x, z, pad = 0) => { for (const k in ROOMS) { if (k === 'porch' && !W.doorOpen) continue; if (k === 'sanct' && !W.sealOpen) continue; const r = ROOMS[k]; if (x > r[0] - pad && x < r[1] + pad && z > r[2] - pad && z < r[3] + pad) return true; } return false; };
function move(e, dx, dz) {
  if (inRoom(e.x + dx, e.z)) e.x += dx; if (inRoom(e.x, e.z + dz)) e.z += dz;
  for (const o of W.obst) { const ddx = e.x - o.x, ddz = e.z - o.z, R = e.r + o.r; if (Math.abs(ddx) > o.hx + R || Math.abs(ddz) > o.hz + R) continue; const cx = clamp(ddx, -o.hx, o.hx), cz = clamp(ddz, -o.hz, o.hz), nx = ddx - cx, nz = ddz - cz, d = Math.hypot(nx, nz); if (d < R) { let px, pz; if (d > .001) { px = o.x + cx + nx / d * R; pz = o.z + cz + nz / d * R; } else { px = o.x + Math.sign(ddx || 1) * (o.hx + R); pz = e.z; } if (inRoom(px, pz)) { e.x = px; e.z = pz; } } }
}
function spawn(type, x, z, side = 1, o = {}) {
  const f = FOE[type], mat = new CharSet(f.rim), rig = makeRig(type, mat, f.sc || rnd(.95, 1.05)); scene.add(rig.root); if (f.boss) mat.u.uGhost.value = 1;
  const e = { ...f, type, x, z, y: 0, side, id: ++eid, max: f.hp, rig, mat, dir: 0, atk: -1, cd: rnd(.3, 1.2), hitT: 0, st: 'idle', awake: false, slow: 0, kx: 0, kz: 0, mv: 0, ...o }; G.ents.push(e); return e;
}
function makePlayer(i) {
  const c = CL[i], mat = new CharSet(c.rim), rig = makeRig(c.id, mat, 1.06); scene.add(rig.root);
  P = { ...c, cls: c.id, x: 0, z: 40.5, y: 0, r: .45, side: 0, max: c.hp, mal: 60, dir: Math.PI, rig, mat, atk: -1, cool: 0, combo: 0, hitT: 0, cds: [0, 0], dcd: 0, dash: 0, inv: 0, lvl: 1, xp: 0, need: 45, pow: 1, rite: 1, ward: 1, cdr: 1, crit: .08, leech: c.leech || 0, sloth: 1, greed: 1, lust: 0, picks: 0, sins: {}, mv: 0, id: 0, kx: 0, kz: 0 }; G.cp = { x: 0, z: 40.5 };
}
const free = e => scene.remove(e.rig.root);

/* ================= combat ================= */
const nums = Array.from({ length: 18 }, () => { const s = document.createElement('span'); s.className = 'dn'; $('nums').append(s); s.t = 0; return s; }), pv = V3();
function num(x, y, z, txt, c) { const s = nums.reduce((a, b) => a.t < b.t ? a : b); s.t = .8; s.p = [x + rnd(-.3, .3), y, z]; s.textContent = txt; s.style.color = c; }
function hurt(e, n, src, o = {}) {
  if (e.dead) return; if (e === P) {
    if (P.inv > 0 || G.mode !== 'play') return; n *= P.ward; P.hp -= n; P.hitT = .2; P.mat.u.uFlash.value = 1; G.hurt = 1; G.shake = Math.max(G.shake, .3); P.mal = Math.min(100, P.mal + 5); sfx('hurt'); emit(1, 10, P.x, 1.3, P.z, { c: '#4a0408', s: 3, z: .14 }); if (P.hp <= 0) die(); return;
  }
  if (e.boss && G.intro) return; const crit = o.pl && Math.random() < P.crit; if (crit) n *= 2; if (e.armor && src && e.atk < 0 && !o.rite && Math.abs(wrap(ang(e, src) - e.dir)) < 1) { n *= e.armor; emit(0, 6, e.x, 1.2, e.z, { c: '#fff0c0', s: 4, z: .1, t: .3 }); }
  n = Math.round(n * rnd(.9, 1.1)); e.hp -= n; e.hitT = .18; e.mat.u.uFlash.value = 1; e.awake = true;
  if (e.side) { num(e.x, 2.1 * (e.sc || 1), e.z, n, crit ? '#ffd23c' : '#f6e8d6'); if (o.pl) { if (P.leech) P.hp = Math.min(P.max, P.hp + n * P.leech); } if (!o.dot) { sfx('hit'); emit(1, crit ? 22 : 11, e.x, 1.2, e.z, { c: e.fly ? '#c79a3a' : '#5c060a', s: 3.6, z: .15, y1: 4, g: -11 }); if (Math.random() < .5) stain(e.x + rnd(-.6, .6), e.z + rnd(-.6, .6), rnd(.7, 1.5), e.fly ? '#4a3208' : '#2c0305'); } }
  if (src && !e.boss && !o.dot) { const a = ang(src, e), k = (o.kb ?? 5) * (e.armor ? .5 : 1); e.kx = Math.sin(a) * k; e.kz = Math.cos(a) * k; if (e.atk >= 0 && e.atk < .4 && !e.armor && n > e.max * .25) { e.atk = -1; e.cd = .6; } }
  if (e.hp <= 0) kill(e);
}
function kill(e) {
  e.dead = true; e.dis = 0; e.atk = -1; G.dirty = true; if (!e.side) return; G.kills++; sfx('die'); emit(0, 26, e.x, 1.1, e.z, { c: P.c, s: 2.2, y0: .5, y1: 4, g: -1, t: 1.3, z: .2, h: .8, b: 1.4 }); if (!e.fly) stain(e.x, e.z, 2.2);
  if (e.boss) return win(); gainXP(e.xp); if (Math.random() < .28) G.zones.push({ kind: 'orb', x: e.x, z: e.z, t: 14 });
  if (Math.random() < P.lust && G.ents.filter(q => !q.side && !q.dead).length < 5) raise(e.x, e.z, 14);
}
function gainXP(n) { P.xp += n * P.greed; if (P.xp >= P.need) { P.xp -= P.need; P.need = Math.round(P.need * 1.32 + 10); P.lvl++; P.max += 8; P.hp = Math.min(P.max, P.hp + 40); P.pow *= 1.05; P.picks++; G.dirty = true; sfx('lvl'); mark(P.x, P.z, { k: 2, r: 5, dur: .8, c: P.c }); after(.5, sinPick); } }
function sinPick() { const pool = [...SINS].sort(() => Math.random() - .5).slice(0, 3); dialog('Choose a sin', `You are level ${P.lvl}. What they fear in you grows.`, pool.map(s => [s[0] + (P.sins[s[0]] ? ' again' : ''), s[1], () => { s[2](P); P.sins[s[0]] = (P.sins[s[0]] || 0) + 1; P.picks--; G.dirty = true; }])); }
function raise(x, z, life) { const t = spawn('thrall', x, z, 0, { awake: true, life }); t.dmg *= P.pow * P.rite; t.mat.u.uRim.value.set(P.rim); t.rise = 0; emit(0, 24, x, .2, z, { c: P.c, s: 1.6, y1: 4, t: .9 }); return t; }
function shoot(o) { const m = new T3.Mesh(o.bat ? batG : shotG, o.bat ? batM : (shotM[o.c] ||= new T3.MeshBasicMaterial({ color: new T3.Color(o.c).lerp(new T3.Color('#ffffff'), .45).multiplyScalar(5) }))); m.scale.setScalar(o.sz || 1); scene.add(m); G.shots.push({ y: 1.25, r: .35, life: 1.6, m, hits: new Set(), ...o }); }
const shotG = new T3.IcosahedronGeometry(.075, 2), shotM = {}, batG = new T3.BufferGeometry(), batM = new T3.MeshBasicMaterial({ color: '#3a0610', side: T3.DoubleSide }); batG.setAttribute('position', new T3.Float32BufferAttribute([0, 0, .16, 0, 0, -.12, .5, .16, -.12, 0, 0, .16, -.5, .16, -.12, 0, 0, -.12, .5, .16, -.12, 0, 0, -.12, .28, 0, -.24, -.5, .16, -.12, -.28, 0, -.24, 0, 0, -.12], 3));
const foes = (x, z, r) => G.ents.filter(e => e.side && !e.dead && Math.hypot(e.x - x, e.z - z) < r + e.r);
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
  let hit = 0; for (const e of foes(P.x, P.z, rch)) if (Math.abs(wrap(ang(P, e) - P.dir)) < P.arc || dist(P, e) < 1) { hurt(e, n * (big ? 1.7 : 1), P, { pl: 1, kb: big ? 9 : 4 }); hit++; } P.kx += s * 3; P.kz += c * 3;
  if (hit) { P.mal = Math.min(100, P.mal + (5 + hit * 3) * P.greed); G.stop = big ? .07 : .035; G.shake = Math.max(G.shake, big ? .28 : .12); }
}
function rite(i) {
  if (P.cds[i] > 0 || P.mal < P.cost[i] || P.dash > 0 || (P.atk >= 0 && P.cast)) return; P.cds[i] = P.cd[i] * P.cdr; P.mal -= P.cost[i]; P.atk = 0; P.cast = true; P.adur = .6; P.done = true; const d = aim(); P.dir = d; const n = P.pow * P.rite, s = Math.sin(d), c = Math.cos(d);
  after(.24, () => { if (G.mode !== 'play') return;
    if (P.cls === 'fallen' && !i) { sfx('fire'); G.shake = .5; burst(P.x, P.z, P.c, 160); mark(P.x, P.z, { k: 2, r: 6.2, dur: .5, c: '#ff5a1c' }); emit(0, 150, P.x, .4, P.z, { c: '#ff6a20', s: 10, s0: .6, y1: 5, t: .8, z: .42, g: -4 }); stain(P.x, P.z, 5, '#050303'); for (const e of foes(P.x, P.z, 5.6)) hurt(e, 52 * n, P, { pl: 1, rite: 1, kb: 11 }); }
    if (P.cls === 'fallen' && i) { sfx('fire'); G.zones.push({ kind: 'wave', x: P.x, z: P.z, s, c, d: 0, t: .75, dmg: 42 * n, hits: new Set() }); }
    if (P.cls === 'strigoi' && !i) { sfx('bats'); for (let k = 0; k < 9; k++) { const a = d + (k - 4) * .36; shoot({ x: P.x, z: P.z, vx: Math.sin(a) * 9, vz: Math.cos(a) * 9, side: 0, dmg: 17 * n, home: 6, life: 2.4, bat: 1, c: '#ff2038', pl: 1, y: 1 + rnd(1) }); } }
    if (P.cls === 'strigoi' && i) { sfx('boom'); G.zones.push({ kind: 'drain', t: 2.2, k: 0, dmg: 15 * n }); }
    if (P.cls === 'apostate' && !i) { sfx('boom'); G.shake = .25; const a = G.ents.filter(e => e.type === 'thrall' && !e.dead); while (a.length > 2) kill(a.shift()); for (const q of [-1, 1]) { const x = P.x + s * 1.6 + c * q * 1.3, z = P.z + c * 1.6 - s * q * 1.3; inRoom(x, z) ? raise(x, z, 22) : raise(P.x, P.z, 22); } }
    if (P.cls === 'apostate' && i) { sfx('boom'); const e = near(P.x, P.z, 14, P.dir), x = e ? e.x : P.x + s * 5, z = e ? e.z : P.z + c * 5; mark(x, z, { k: 3, r: 3.6, dur: 5, c: P.c }); burst(x, z, P.c, 90); G.zones.push({ kind: 'mass', x, z, t: 5, k: 0, dmg: 13 * n }); }
  });
}
function dash() { if (P.dcd > 0 || P.dash > 0) return; const m = Math.hypot(inp.x, inp.y) > .2; if (m) P.dir = moveDir(); P.dash = .22; P.inv = .34; P.dcd = 1.05; P.atk = -1; sfx('dash'); emit(0, 26, P.x, 1, P.z, { c: P.c, s: 2, z: .3, t: .5, h: .8 }); }
const moveDir = () => Math.atan2(inp.x, -inp.y * -1) + G.yaw;

/* ================= the faithful ================= */
function think(e, dt) {
  const sl = (e.side ? P.sloth : 1) * (e.slow > 0 ? .5 : 1); e.slow -= dt; e.hitT -= dt; e.mat.u.uFlash.value = Math.max(0, e.mat.u.uFlash.value - dt * 7);
  if (e.life !== undefined && (e.life -= dt) < 0) return kill(e); e.kx *= Math.exp(-dt * 9); e.kz *= Math.exp(-dt * 9); if (Math.abs(e.kx) + Math.abs(e.kz) > .1) move(e, e.kx * dt, e.kz * dt);
  if (!e.awake) { e.mv = 0; return; } if (e.boss) return seraph(e, dt, sl);
  let tg = null, bd = 1e9; if (e.side) { for (const q of [P, ...G.ents]) if (!q.side && !q.dead && !(q.neutral && !q.done) && !q.leave) { const d = dist(e, q) * (q === P ? .85 : 1); if (d < bd) { bd = d; tg = q; } } } else { tg = near(e.x, e.z, 13); if (!tg) { const d = dist(e, P); e.mv = d > 2.6 ? 1 : 0; if (d > 2.6) { e.dir = ang(e, P); step(e, e.spd * 1.2 * dt); } if (d > 20) { e.x = P.x; e.z = P.z; } e.atk = -1; return; } }
  if (!tg) { e.atk = -1; e.mv = 0; return; } // the player is dead and nobody else is left to fight
  const d = dist(e, tg), a = ang(e, tg);
  if (e.atk >= 0) {
    e.mv = 0; e.atk += dt / (e.wind * 1.7) * sl; if (e.atk < .3) e.dir += wrap(a - e.dir) * dt * 6; if (e.dive && e.atk > .42 && e.atk < .75) { step(e, 13 * dt); }
    if (!e.done && e.atk > .5) { e.done = true; const s = Math.sin(e.dir), c = Math.cos(e.dir);
      if (e.ranged) { sfx('holy'); shoot({ x: e.x + s * .7, z: e.z + c * .7, vx: s * 8.5, vz: c * 8.5, side: 1, dmg: e.dmg, c: '#ffcf6a', life: 2.2 }); } else { slash(e.x, e.z, e.dir, e.dive ? 2.4 : e.reach + .3, e.side ? '#d8b070' : P.c, false, 1.1); sfx('swing'); for (const q of e.side ? [P, ...G.ents.filter(q => !q.side)] : foes(e.x, e.z, 3)) if (!q.dead && dist(e, q) < (e.dive ? 2.2 : e.reach + .35) + q.r && Math.abs(wrap(ang(e, q) - e.dir)) < 1.25) { hurt(q, e.dmg, e, { kb: 2 }); if (!e.side) break; } } }
    if (e.atk >= 1) { e.atk = -1; e.cd = rnd(.7, 1.5); } return;
  }
  e.cd -= dt * sl; e.dir += wrap(a - e.dir) * Math.min(1, dt * 8); const want = e.ranged ? 7.5 : e.dive ? 3.8 : e.reach * .85 + tg.r * .4;
  if (d < e.reach + (e.ranged ? 1 : tg.r) && e.cd <= 0 && inLine(e, tg)) { e.atk = 0; e.done = false; e.combo = Math.random() * 2 | 0; e.cast = false; if (e.ranged) e.combo = 2; e.dir = a; if (e.side) mark(e.x + (e.ranged ? 0 : Math.sin(a) * 1), e.z + (e.ranged ? 0 : Math.cos(a) * 1), { r: e.ranged ? .8 : e.dive ? 1 : 1.25, dur: e.wind * .85, c: '#ffb648' }); return; }
  let m = 0; if (d > want) m = 1; else if (e.ranged && d < 4.5) m = -.8; e.mv += ((m ? 1 : 0) - e.mv) * dt * 8;
  if (m) { let dir = a; for (const q of G.ents) if (q !== e && !q.dead && q.side === e.side) { const dd = dist(e, q); if (dd < 1.4 && dd > .01) { e.x += (e.x - q.x) / dd * dt * 1.6; e.z += (e.z - q.z) / dd * dt * 1.6; } } if (!inRoom(e.x + Math.sin(dir) * .6, e.z + Math.cos(dir) * .6)) dir += Math.sin(e.id) > 0 ? .9 : -.9; const ox = e.x, oz = e.z, sp = e.spd * sl * Math.abs(m) * dt; move(e, Math.sin(dir) * sp * Math.sign(m), Math.cos(dir) * sp * Math.sign(m)); if (Math.hypot(e.x - ox, e.z - oz) < sp * .3) { const q = dir + 1.3 * (Math.sin(e.id * 7 + (G.t / 2 | 0)) > 0 ? 1 : -1); move(e, Math.sin(q) * sp * 1.5, Math.cos(q) * sp * 1.5); } }
  else if (!e.ranged) { const q = a + 1.57 * (e.id % 2 ? 1 : -1); e.mv = .35; move(e, Math.sin(q) * dt * .8, Math.cos(q) * dt * .8); }
}
const inLine = (a, b) => { for (let i = 1; i < 6; i++) if (!inRoom(a.x + (b.x - a.x) * i / 6, a.z + (b.z - a.z) * i / 6, .5)) return false; return true; };
const step = (e, d) => move(e, Math.sin(e.dir) * d, Math.cos(e.dir) * d);
function pillar(x, z, dl = 1.05, r = 1.7) { mark(x, z, { r, dur: dl, c: '#ffc860' }); after(dl, () => { if (G.mode !== 'play') return; emit(0, 40, x, .2, z, { c: '#ffdf90', s: 1.4, r: r * .7, y0: 4, y1: 15, g: 0, t: .55, z: .36, b: 1.5 }); burst(x, z, '#ffd080', 70); sfx('holy'); G.shake = Math.max(G.shake, .12); for (const q of [P, ...G.ents.filter(q => !q.side)]) if (!q.dead && Math.hypot(q.x - x, q.z - z) < r + .2) hurt(q, 28, null); }); }
function seraph(e, dt, sl) {
  if (G.intro) { e.mv = 0; return; } const d = dist(e, P), a = ang(e, P), ph = e.hp > e.max * .66 ? 1 : e.hp > e.max * .33 ? 2 : 3;
  if (ph !== e.ph3) { if (e.ph3) { sfx('bell'); say(ph === 2 ? 'The choir answers' : 'The seraph burns', ph === 2 ? '“Host of heaven, to me.”' : '“Then we fall together.”'); mark(e.x, e.z, { k: 2, r: 9, dur: .7, c: '#ffd98a' }); for (const s of [-1, 1]) spawn(ph === 2 ? 'angel' : 'templar', s * 8, -60, 1, { awake: true }); } e.ph3 = ph; }
  if (e.atk >= 0) {
    e.mv = 0; e.atk += dt / e.dur * sl; if (e.mvk === 'sweep' && e.atk < .35) e.dir += wrap(a - e.dir) * dt * 5;
    if (!e.done && e.atk > .5) { e.done = true; const s = Math.sin(e.dir), c = Math.cos(e.dir);
      if (e.mvk === 'sweep') { sfx('swing'); sfx('boom'); slash(e.x, e.z, e.dir, 5.4, '#ffd070', e.combo === 1, 1.4); G.shake = .4; for (const q of [P, ...G.ents.filter(q => !q.side)]) if (!q.dead && dist(e, q) < 5.3 && Math.abs(wrap(ang(e, q) - e.dir)) < 1.3) hurt(q, e.dmg, e); }
      if (e.mvk === 'spears') { sfx('holy'); const n = ph + 2; for (let k = -n; k <= n; k++) { const b = e.dir + k * .2; shoot({ x: e.x + s, z: e.z + c, vx: Math.sin(b) * 10, vz: Math.cos(b) * 10, side: 1, dmg: 22, c: '#ffcf6a', life: 2.6, sz: 1.5 }); } }
      if (e.mvk === 'ring') { sfx('boom'); mark(e.x, e.z, { k: 2, r: 16, dur: 1.7, c: '#ffcf70' }); G.zones.push({ kind: 'ring', x: e.x, z: e.z, t: 1.7, T: 1.7, R: 16 }); } }
    if (e.mvk === 'charge' && e.atk > .5 && e.atk < .82) { step(e, 26 * dt); emit(0, 3, e.x, 1, e.z, { c: '#ffd98a', s: 1, z: .4 }); if (!e.hitc && dist(e, P) < 2.1) { e.hitc = true; hurt(P, 38, e); } } if (e.atk >= 1) { e.atk = -1; e.cd = rnd(.5, 1.1) / (1 + ph * .15); } return;
  }
  e.cd -= dt * sl; e.dir += wrap(a - e.dir) * Math.min(1, dt * 4); e.mv = d > 4 ? 1 : 0; if (d > 4) move(e, Math.sin(a) * e.spd * sl * dt, Math.cos(a) * e.spd * sl * dt);
  if (e.cd <= 0) { const o = d < 5 ? ['sweep', 'sweep', 'pillars', ph > 2 ? 'ring' : 'spears'] : ['spears', 'charge', 'pillars', ph > 1 ? 'ring' : 'charge']; let k = pickOf(o); if (k === e.mvk) k = pickOf(o); e.mvk = k; e.atk = 0; e.done = false; e.hitc = false; e.cast = k !== 'sweep' && k !== 'charge'; e.combo = Math.random() * 2 | 0; e.dir = a; e.dur = k === 'charge' ? 1.7 : 1.5;
    if (k === 'sweep') mark(e.x + Math.sin(a) * 2.4, e.z + Math.cos(a) * 2.4, { r: 3.1, dur: .75, c: '#ffb648' }); if (k === 'charge') mark(e.x + Math.sin(a) * 7, e.z + Math.cos(a) * 7, { k: 1, w: 3, l: 14, a: a + Math.PI, dur: .85, c: '#ffb648' }); if (k === 'pillars') { pillar(P.x, P.z); for (let i = 0; i < 4 + ph * 2; i++) after(i * .16, () => { const x = clamp(P.x + rnd(-6, 6), -10, 10), z = clamp(P.z + rnd(-6, 6), -73, -50); pillar(x, z); }); } }
}

/* ================= story ================= */
let sayT = 0; function say(h, p = '', t = 3.4) { const s = $('say'); s.children[0].textContent = h; s.children[1].textContent = p; s.style.opacity = 1; sayT = t; }
function dialog(h, p, opts) { if (G.paused) return after(.1, () => dialog(h, p, opts)); G.paused = true; inp.atk = false; joyEnd(); $('dh').textContent = h; $('dp').textContent = p; $('opts').replaceChildren(...opts.map(([a, b, f]) => { const x = document.createElement('button'), q = document.createElement('b'), r = document.createElement('span'); q.textContent = a; r.textContent = b; x.append(q, r); x.onclick = () => { if (performance.now() - G.dlgAt < 450) return; $('dlg').hidden = true; G.paused = false; f(); hud(); }; return x; })); $('dlg').hidden = false; G.dlgAt = performance.now(); if (!touch) $('opts').firstChild.focus({ preventScroll: true }); }
function pause() { // the save is written first, so closing the page from here loses nothing
  if (G.mode !== 'play' || G.paused) return; save(); inp.keys = {}; dialog('The night holds still', 'Leaving keeps what you have done; you return at the last altar.', [['Go on', 'Back to the night', () => { G.resting = false; }], ['Leave', 'Back to the title', () => { G.resting = false; reset(); }]]); G.resting = true;
}
function unpause() { G.dlgAt = -1e9; $('opts').firstChild.click(); }
const guard = i => G.ents.some(e => e.altar === i && !e.dead) || !G.packs[PACKS.findIndex(p => p.altar === i)];
function usable() {
  if (!P || P.dead) return null; for (const A of W.altars) if (A.on && Math.hypot(P.x - A.x, P.z - A.z) < 3) return guard(A.id) ? { t: 'Silence the guardians first', no: 1 } : { t: 'Snuff the altar light', f: () => snuff(A) };
  const b = G.brother; if (b && !b.done && dist(P, b) < 2.6) return { t: 'Speak to the penitent', f: talk }; return null;
}
function snuff(A) { const b = BOONS[A.id]; dialog(A.name, b.h, b.o.map(([a, d, f]) => [a, d, () => { f(P); A.on = false; G.altars++; G.dirty = true; G.cp = { x: A.x, z: A.z + (A.id ? 0 : 2.5) }; if (A.id) G.cp.x -= Math.sign(A.x) * 3; sfx('bell'); G.shake = .7; burst(A.x, A.z, '#ff3018', 220); emit(0, 120, A.x, 1.8, A.z, { c: '#ff3a18', s: 5, y1: 7, t: 1.3, z: .34 }); mark(A.x, A.z, { k: 2, r: 13, dur: 1, c: '#ff3018' });
  if (!A.id) { W.doorOpen = true; after(1, () => { sfx('boom'); say('The doors give way', 'Inside, they are singing louder.'); }); } else if (G.altars === 3) { after(1.2, () => { sfx('boom'); W.sealOpen = true; G.shake = .8; say('The seal is broken', 'Something under the rose window opens its eyes.'); }); } else say('A light goes out', 'One more, across the transept.'); }])); }
function talk() { const b = G.brother; dialog('The penitent', 'A novice kneels where the others left him, chained for doubting. He looks at you and does not scream. “I prayed for someone to come,” he says.', [['Devour him', 'Heal fully and gain experience', () => { b.done = true; G.mercy = 'devour'; P.hp = P.max; kill(b); gainXP(40); say('He forgives you', 'It tastes of nothing.'); }], ['Give him a sword', 'He rises as your servant for the rest of the night', () => { G.mercy = 'turn'; arm(b); sfx('bell'); say('He takes your name', '“Show me where they are.”'); }], ['Break the chain', 'Let him go. You gain nothing', () => { b.done = true; G.mercy = 'spare'; b.leave = 1; G.dirty = true; say('He runs for the doors', 'He looks back once.'); }]]); }
function arm(b) { Object.assign(b, { done: true, awake: true, hp: 260, max: 260, dmg: 18, spd: 4.6 }); b.mat.u.uRim.value.set(P.rim); G.dirty = true; }
function bossIn() { sfx('bell'); const b = spawn('seraph', 0, -70, 1, { awake: true, ph3: 1 }); G.boss = b; G.intro = 3.4; G.cp = { x: 0, z: -46 }; G.dirty = true; say('The seraph wakes', '“I held this door before there was a church around it.”', 3.4); $('boss').hidden = false; for (const p of G.ents) if (p.side && !p.boss && !p.dead && p.z > -50) p.awake = false;
  if (G.mercy === 'spare') after(5, () => { if (!b.dead && G.boss === b) { b.hp -= b.max * .15; b.mat.u.uFlash.value = 1; sfx('bell'); G.shake = .5; say('The bell rings wrong', 'High in the tower, the novice has cut the rope. The seraph falters.'); } }); }
function win() { G.mode = 'won'; sfx('bell'); sfx('boom'); G.shake = 1; G.sinT = 1; const b = G.boss; for (let i = 0; i < 6; i++) after(i * .25, () => emit(0, 90, b.x, 2.4, b.z, { c: '#ffd98a', s: 7, y1: 7, t: 1.8, z: .4, h: 1.6, g: -1 })); for (const e of G.ents) if (e.side && !e.dead) kill(e); $('boss').hidden = true; after(4.2, () => { const l = { devour: 'Nobody remembers the novice.', turn: 'The novice locks the doors from the inside, smiling.', spare: 'On the hill road a novice hears the bells stop, and keeps walking.' }[G.mercy] || ''; wipe(CL.findIndex(c => c.id === P.cls)); dialog('Compline is over', `${P.end} ${l} You reached level ${P.lvl} and put out ${G.kills} of the faithful.`, [['Rise again', 'Choose another of the damned', reset]]); }); }
function die() { P.dead = true; P.dis = 0; G.mode = 'dead'; sfx('bell'); P.hp = 0; emit(0, 60, P.x, 1.2, P.z, { c: P.c, s: 3, y1: 5, t: 1.5, h: .8 }); say('Cast out', 'Hell spits you back up.', 3); after(2.8, () => { P.dead = false; P.dis = undefined; P.mat.u.uDis.value = 0; P.hp = P.max; P.mal = 60; P.x = G.cp.x; P.z = G.cp.z; P.inv = 2; P.atk = -1; G.mode = 'play'; if (G.boss) { for (const e of G.ents) if (e.boss || (e.z < -49 && e.side)) { e.dead = true; e.gone = true; } G.boss = null; $('boss').hidden = true; G.zones = G.zones.filter(z => z.kind !== 'ring'); } for (const e of G.ents) if (e.side && !e.dead) { e.hp = Math.min(e.max, e.hp + e.max * .3); e.atk = -1; e.cd = 1.5; } camSnap(); }); }
function reset() { for (const e of G.ents) free(e); for (const s of G.shots) scene.remove(s.m); if (P) free(P); P = null; Object.assign(G, { mode: 'title', ents: [], shots: [], zones: [], packs: [], timers: [], sinT: 0, altars: 0, boss: null, kills: 0, mercy: '', brother: null, yaw: 0, intro: 0, inside: 0 }); W.doorOpen = W.sealOpen = false; W.sealMat.uniforms.uK.value = 0; for (const A of W.altars) { A.on = true; A.lit = 1; } for (const s of stains) s.visible = false; $('hud').hidden = $('boss').hidden = true; $('title').hidden = false; showcase(true); camSnap(); choose(G.sel); }
function objective() { if (!P) return ['', null]; if (!W.doorOpen) return ['Put out the pilgrims’ light', W.altars[0]]; if (!W.sealOpen) { const l = W.altars.filter(a => a.on).sort((a, b) => dist(P, a) - dist(P, b)); return [`Put out the altar lights in the transept, ${G.altars - 1} of 2`, P.z > 4 ? { x: 0, z: 0 } : P.z > -34 && l[0] ? { x: 0, z: -40 } : l[0]]; } if (G.boss) return ['Kill the seraph', G.boss]; return ['Go up to the sanctuary', { x: 0, z: -58 }]; }

/* ================= saved progress =================
   One save per character. A save is what a death keeps: the player's growth, the last altar, who is still alive. Life, malice and the seraph start afresh. */
const SAVE_V = 1, KEEP = ['max', 'spd', 'pow', 'rite', 'ward', 'cdr', 'crit', 'leech', 'sloth', 'greed', 'lust', 'lvl', 'xp', 'need', 'picks'], saveKey = i => 'nonserviam.save.' + CL[i].id;
function save() {
  G.dirty = false; if (!P || (G.mode !== 'play' && G.mode !== 'dead')) return; const b = G.brother;
  const s = { v: SAVE_V, at: Date.now(), p: Object.fromEntries(KEEP.map(k => [k, P[k]])), sins: P.sins, cp: G.cp, kills: G.kills, mercy: G.mercy, servant: G.mercy === 'turn' && !!b && !b.dead, inside: G.inside ? 1 : 0, snuffed: W.altars.filter(a => !a.on).map(a => a.id), alive: G.ents.filter(e => e.slot && !e.dead).map(e => e.slot) };
  try { localStorage.setItem(saveKey(CL.findIndex(c => c.id === P.cls)), JSON.stringify(s)); } catch (e) { console.warn('Progress not saved:', e); }
}
function load(i) { // a save that is damaged or from another version counts as none
  try { const s = JSON.parse(localStorage.getItem(saveKey(i))); return s.v === SAVE_V && [...KEEP.map(k => s.p[k]), s.at, s.cp.x, s.cp.z, s.kills].every(Number.isFinite) && Object.values(s.sins).every(Number.isFinite) && Array.isArray(s.snuffed) && Array.isArray(s.alive) ? s : null; } catch { return null; }
}
function wipe(i) { try { localStorage.removeItem(saveKey(i)); } catch { } }
function restore(s) { // after makePlayer, before anyone is spawned
  for (const k of KEEP) P[k] = s.p[k]; P.hp = P.max; P.sins = { ...s.sins }; Object.assign(G, { kills: s.kills, mercy: s.mercy, inside: s.inside, altars: s.snuffed.length });
  for (const A of W.altars) if (s.snuffed.includes(A.id)) { A.on = false; A.lit = 0; } W.doorOpen = !W.altars[0].on; W.sealOpen = W.altars.every(a => !a.on);
  if (inRoom(s.cp.x, s.cp.z)) { G.cp = { x: s.cp.x, z: s.cp.z }; P.x = G.cp.x; P.z = G.cp.z; } P.inv = 2; for (let k = 0; k < P.picks; k++) after(1.5, sinPick);
}
addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); pause(); } });

/* ================= title ================= */
let show = []; function showcase(on) { if (on && !show.length) show = CL.map((c, i) => { const mat = new CharSet(c.rim), rig = makeRig(c.id, mat, 1.06); rig.root.position.set((i - 1) * 2.5, .06, 27 + (i === 1 ? .7 : 0)); rig.root.rotation.y = (1 - i) * .3; scene.add(rig.root); return { rig, mat, id: i * 3, mv: 0, atk: -1 }; }); show.forEach(s => s.rig.root.visible = on); }
$('tabs').replaceChildren(...CL.map((c, i) => { const b = document.createElement('button'); b.textContent = c.tab; b.onclick = () => choose(i); return b; }));
function choose(i) { G.sel = i; const c = CL[i]; $('pn').textContent = c.name; $('pd').textContent = c.d; $('ps').textContent = c.s; [...$('tabs').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const s = load(i); begin.textContent = s ? `Continue at level ${s.p.lvl}` : 'Go to the cathedral'; begin.disabled = false; $('anew').hidden = !s; if (show[i]) { show[i].atk = 0; show[i].cast = true; show[i].adur = 1.4; } }
const enter = s => { audio(); AC?.resume(); if (!matchMedia('(display-mode: browser)').matches) navigator.storage?.persist?.().catch(() => { }); play(G.sel, s); }; // once installed, ask the browser not to clear the save
begin.onclick = () => enter(load(G.sel));
$('anew').onclick = () => dialog('Begin again?', `The night ${CL[G.sel].name} has already lived through will be lost.`, [['Keep it', 'Go back', () => { }], ['Begin again', 'Start over at level 1', () => { wipe(G.sel); enter(null); }]]);
function play(i, s = null) {
  showcase(false); makePlayer(i); if (s) restore(s); G.mode = 'play'; G.packs = PACKS.map(() => false); PACKS.forEach((p, i) => p.u.forEach(([t, x, z], k) => { const slot = i + '.' + k; if (!s || s.alive.includes(slot)) spawn(t, x, z, 1, { pack: i, altar: p.altar, slot }); }));
  if (!s || !s.mercy) { const b = spawn('zealot', -8.6, -18, 0, { neutral: true }); b.dir = .6; G.brother = b; } else if (s.servant) arm(G.brother = spawn('zealot', P.x, P.z, 0, { neutral: true }));
  ['bA', 'b1', 'b2'].forEach((k, n) => $(k).innerHTML = IC[CL[i].icons[n]] + `<u></u><kbd>${['J or click', 'Q', 'E'][n]}</kbd>`); $('b1').setAttribute('aria-label', P.n[0]); $('b2').setAttribute('aria-label', P.n[1]); $('title').hidden = true; $('hud').hidden = false; document.body.classList.toggle('keys', !touch); sfx('bell'); say(s ? 'The bell still rings' : 'The bell for Compline', touch ? 'Drag on the left to walk. Hold the red button to strike.' : 'WASD to walk, J or click to strike, Q and E for rites, Space to dash, F to act, Esc to pause.', 5); camSnap();
}

/* ================= input ================= */
const joy = $('joy'), J = { id: null, x: 0, y: 0 }, D = { id: null, x: 0 }; function joyEnd() { J.id = null; inp.jx = inp.jy = 0; joy.style.display = 'none'; }
const cv = $('gl'); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => { if (G.mode === 'title') return; if (e.pointerType === 'mouse') { inp.mouse = true; inp.keyAim = false; if (e.button === 0) inp.atk = true; else { D.id = e.pointerId; D.x = e.clientX; } } else { inp.mouse = false; if (e.clientX < VW * .5 && J.id === null) { J.id = e.pointerId; J.x = e.clientX; J.y = e.clientY; joy.style.display = 'block'; joy.style.left = J.x + 'px'; joy.style.top = J.y + 'px'; joy.firstChild.style.transform = ''; } else { D.id = e.pointerId; D.x = e.clientX; } } });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { inp.mx = e.clientX / VW * 2 - 1; inp.my = 1 - e.clientY / VH * 2; if (!touch) inp.mouse = true; } if (e.pointerId === J.id) { let x = (e.clientX - J.x) / 48, y = (e.clientY - J.y) / 48; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } inp.jx = x; inp.jy = y; joy.firstChild.style.transform = `translate(${x * 40}px,${y * 40}px)`; } if (e.pointerId === D.id) { G.yaw -= (e.clientX - D.x) * .006; D.x = e.clientX; } });
const up = e => { if (e.pointerId === J.id) joyEnd(); if (e.pointerId === D.id) D.id = null; if (e.pointerType === 'mouse' && e.button === 0) inp.atk = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
const live = () => G.mode === 'play' && !G.paused && !G.intro;
$('bA').addEventListener('pointerdown', e => { inp.atkB = true; try { e.target.setPointerCapture(e.pointerId); } catch {} }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) $('bA').addEventListener(k, () => inp.atkB = false);
$('b1').addEventListener('pointerdown', () => live() && rite(0)); $('b2').addEventListener('pointerdown', () => live() && rite(1)); $('bD').addEventListener('pointerdown', () => live() && dash()); let U = null; $('use').onclick = () => live() && U?.f?.();
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if ((k === 'escape' || k === 'p') && !e.repeat) return G.resting ? unpause() : pause(); if (G.mode === 'title' || G.paused || e.ctrlKey || e.metaKey || e.altKey) return; if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault(); if (e.repeat) return; inp.keys[k] = true; if (!live()) return; if (k === 'j') inp.keyAim = true; /* aim at the nearest, not at the resting pointer */ if (k === ' ' || k === 'shift') dash(); if (k === 'q' || k === '1') rite(0); if (k === 'e' || k === '2') rite(1); if (k === 'f' || k === 'enter') U?.f?.(); if (k === 'm') $('snd').click(); }); addEventListener('keyup', e => inp.keys[e.key.toLowerCase()] = false); addEventListener('blur', () => { inp.keys = {}; inp.atk = inp.atkB = false; joyEnd(); });
$('stop').onclick = e => { e.currentTarget.blur(); pause(); };
$('snd').onclick = e => { muted = !muted; $('wav').style.display = muted ? 'none' : ''; if (bus) bus.gain.value = muted ? 0 : .5; e.currentTarget.blur(); }; document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });

/* ================= update ================= */
function update(dt) {
  G.t += dt; for (const t of [...G.timers]) if ((t.t -= dt) <= 0) { G.timers.splice(G.timers.indexOf(t), 1); t.f(); } if (sayT > 0 && (sayT -= dt) <= 0) $('say').style.opacity = 0;
  const K = inp.keys; inp.x = (inp.jx || 0) + (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0); inp.y = (inp.jy || 0) + (K.s || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0); const l = Math.hypot(inp.x, inp.y); if (l > 1) { inp.x /= l; inp.y /= l; }
  if (G.intro > 0 && (G.intro -= dt) <= 0) G.intro = 0;
  if (!P.dead) {
    P.inv -= dt; P.cool -= dt; P.comT -= dt; P.hitT -= dt; P.dcd -= dt; P.cds = P.cds.map(c => c - dt); P.mal = Math.min(100, P.mal + dt * 3.2 * P.greed); P.mat.u.uFlash.value = Math.max(0, P.mat.u.uFlash.value - dt * 6);
    if (P.kx || P.kz) { P.kx *= Math.exp(-dt * 11); P.kz *= Math.exp(-dt * 11); move(P, P.kx * dt, P.kz * dt); }
    if (P.dash > 0) { P.dash -= dt; const n = 3; for (let i = 0; i < n; i++) step(P, 21 * dt / n); emit(0, 4, P.x, 1, P.z, { c: P.c, s: .6, z: .36, t: .45, h: .8, g: 0, y1: .6 }); P.mv = 1; }
    else if (!G.intro) { const m = Math.min(1, l), sp = P.spd * m * (P.atk >= 0 ? .35 : 1); P.mv += (m * (P.atk >= 0 ? .4 : 1) - P.mv) * Math.min(1, dt * 12); if (m > .08) { const a = moveDir(); if (P.atk < 0) P.dir += wrap(a - P.dir) * Math.min(1, dt * 14); move(P, Math.sin(a) * sp * dt, Math.cos(a) * sp * dt); } if ((inp.atk || inp.atkB || K.j) && G.mode === 'play') attack(); } else P.mv *= .9;
    if (P.atk >= 0) { P.atk += dt / P.adur; if (!P.done && P.atk > .44) { P.done = true; strike(); } if (P.atk >= 1) P.atk = -1; }
    for (let i = 0; i < PACKS.length; i++) if (!G.packs[i] && PACKS[i].at(P)) { G.packs[i] = true; for (const e of G.ents) if (e.pack === i) after(rnd(.1, .7), () => e.awake = true); }
    if (W.sealOpen && !G.boss && P.z < -54 && G.mode === 'play') bossIn(); if (W.doorOpen && !G.inside && P.z < 5) { G.inside = 1; say('The Cathedral of Saint Aurel', 'Two altars still burn in the transept.'); }
  } else { P.dis += dt * .6; P.mat.u.uDis.value = Math.min(1.05, P.dis); }
  for (const e of G.ents) { if (e.dead) { e.dis += dt * (e.boss ? .3 : .9); e.mat.u.uDis.value = e.dis; if (e.dis > 1.05) e.gone = true; e.mv = 0; continue; } if (e.neutral && !e.done) { e.mv = 0; e.hp = e.max; continue; } if (e.leave) { e.dir += wrap(ang(e, { x: 0, z: e.z > 2 ? 40 : 6 }) - e.dir) * dt * 5; step(e, 5 * dt); e.mv = 1; if (e.z > 8) e.gone = true; continue; } think(e, dt); }
  G.ents = G.ents.filter(e => !e.gone || (free(e), false));
  for (const s of G.shots) { s.life -= dt; if (s.home) { const t = near(s.x, s.z, 9); if (t) { const v = Math.hypot(s.vx, s.vz), a = Math.atan2(s.vx, s.vz), b = a + clamp(wrap(ang(s, t) - a), -s.home * dt, s.home * dt); s.vx = Math.sin(b) * v; s.vz = Math.cos(b) * v; } } s.x += s.vx * dt; s.z += s.vz * dt; s.m.position.set(s.x, s.y, s.z); s.m.rotation.y = Math.atan2(s.vx, s.vz); if (s.bat) s.m.scale.y = 1 + Math.sin(G.t * 40 + s.y * 9) * 2.2; if (Math.random() < dt * 45) emit(0, 1, s.x, s.y, s.z, { c: s.c, s: .5, y1: .5, g: 0, t: .45, z: .24 * (s.sz || 1) });
    if (!inRoom(s.x, s.z, .5)) s.life = 0; for (const e of s.side ? [P, ...G.ents] : G.ents) if (e.side !== s.side && !e.dead && !(e.neutral && !e.done) && s.life > 0 && Math.hypot(e.x - s.x, e.z - s.z) < e.r + s.r) { if (e === P && P.inv > 0) continue; hurt(e, s.dmg, s, { pl: s.pl, kb: 3 }); if (s.pl) P.mal = Math.min(100, P.mal + 6 * P.greed * (s.bat ? .2 : 1)); s.life = 0; emit(0, 10, s.x, s.y, s.z, { c: s.c, s: 3, t: .35 }); } }
  G.shots = G.shots.filter(s => s.life > 0 || (scene.remove(s.m), false));
  for (const z of G.zones) { z.t -= dt;
    if (z.kind === 'orb') { if (Math.random() < dt * 16) emit(0, 1, z.x, .5, z.z, { c: '#ff2028', s: .3, y1: 1, g: 0, z: .4, t: .8, b: 1.6 }); if (!P.dead && dist(P, z) < 1.5 && P.hp < P.max) { z.t = 0; P.hp = Math.min(P.max, P.hp + 18 + P.max * .06); num(P.x, 2.2, P.z, 'blood', '#ff4a42'); emit(0, 14, P.x, 1, P.z, { c: '#ff2028', s: 1, y1: 3, g: 0 }); } }
    if (z.kind === 'wave') { z.d += 17 * dt; const x = z.x + z.s * z.d, q = z.z + z.c * z.d; if (!inRoom(x, q, .5)) z.t = 0; emit(0, 7, x, .5, q, { c: '#ff6a20', s: 1.2, r: 1.2, y1: 5, t: .7, z: .5, g: -2 }); burst(x, q, P.c, 70); for (const e of foes(x, q, 1.6)) if (!z.hits.has(e)) { z.hits.add(e); hurt(e, z.dmg, P, { pl: 1, rite: 1 }); } }
    if (z.kind === 'drain') { z.k -= dt; for (const e of foes(P.x, P.z, 6.5)) { const k = Math.random(); emit(0, 1, e.x + (P.x - e.x) * k, 1.2, e.z + (P.z - e.z) * k, { c: '#ff1428', s: .3, vx: (P.x - e.x) * 1.4, vz: (P.z - e.z) * 1.4, y1: .3, g: 0, t: .5, z: .32, b: 1.4 }); e.slow = .3; } if (z.k <= 0) { z.k = .32; mark(P.x, P.z, { k: 2, r: 6.5, dur: .45, c: '#a00c18' }); for (const e of foes(P.x, P.z, 6.5)) { hurt(e, z.dmg, P, { pl: 1, dot: 1, rite: 1 }); P.hp = Math.min(P.max, P.hp + 3.5); } } }
    if (z.kind === 'mass') { z.k -= dt; if (Math.random() < dt * 40) emit(0, 1, z.x, .1, z.z, { c: P.c, r: 3.3, s: .2, y0: 1, y1: 4, g: 0, t: 1, z: .3 }); if (z.k <= 0) { z.k = .4; for (const e of foes(z.x, z.z, 3.5)) { hurt(e, z.dmg, P, { pl: 1, dot: 1, rite: 1 }); e.slow = .5; } } }
    if (z.kind === 'ring') { const r = (1 - z.t / z.T) * z.R, d = dist(P, z); if (!z.hit && Math.abs(d - r) < .7 && P.inv <= 0) { z.hit = 1; hurt(P, 34, null); } } }
  G.zones = G.zones.filter(z => z.t > 0);
}
/* visuals that run in every mode */
const camP = V3(0, 3, 40), camT = V3(), tv = V3(); let snap = true; const camSnap = () => { snap = true; };
function visuals(dt) {
  shared.uTime.value += dt; const tt = shared.uTime.value, sin = G.mode === 'title' ? 0 : G.sinT || G.altars / 3 * .85; G.sin += (sin - G.sin) * Math.min(1, dt * .9); shared.uSin.value = G.sin; G.hurt = Math.max(P && P.hp / P.max < .3 && !P.dead ? .45 + Math.sin(tt * 5) * .15 : 0, G.hurt - dt * 1.8); post.comp.uniforms.uHurt.value = G.hurt;
  for (const m of marks) if (m.visible) { const o = m.o; o.t += dt; const k = o.t / o.dur, u = m.material.uniforms; u.uK.value = o.k === 2 ? k * .93 : k; u.uA.value = o.k === 2 ? 1 - k * k : o.k === 3 ? Math.min(1, k * 8, (1 - k) * 5) : 1; if (k >= 1) m.visible = false; } for (const s of slashes) if (s.visible) { s.t += dt / .26; s.material.uniforms.uK.value = s.t; if (s.t >= 1) s.visible = false; }
  stepParts(dt); const list = G.mode === 'title' ? [] : [P, ...G.ents]; for (const e of list) { const far = P && Math.hypot(e.x - P.x, e.z - P.z) > 30 || (P && e !== P && e.z > P.z + 13 && Math.abs(G.yaw) < .5); e.rig.root.visible = !far; if (far) continue; animate(e.rig, e, tt, dt); e.rig.root.position.set(e.x, (e.boss ? .3 : 0) - (e.rise !== undefined && e.rise < 1 ? (1 - (e.rise = Math.min(1, e.rise + dt * 1.6))) * 1.7 : 0), e.z); e.rig.root.rotation.y = e.dir; if (e.neutral && !e.done) { e.rig.root.position.y = -.47; e.rig.torso.rotation.x = .45; e.rig.weap.visible = false; e.rig.legL.rotation.x = e.rig.legR.rotation.x = -.1; e.rig.shinL.rotation.x = e.rig.shinR.rotation.x = 1.5; e.rig.armR.rotation.x = e.rig.armL.rotation.x = -1; e.rig.foreL.rotation.x = e.rig.foreR.rotation.x = -1.1; } else if (e.neutral) e.rig.weap.visible = !e.leave; if (e.dead && !e.boss) e.rig.root.rotation.x = -Math.min(1.3, e.dis * 2.4); else e.rig.root.rotation.x = 0; }
  if (P && P.cls === 'fallen' && !P.dead) { for (let i = 0; i < 3; i++) { pv.set(0, rnd(.3, 1.35), 0).applyMatrix4(P.rig.weap.matrixWorld); emit(0, 1, pv.x, pv.y, pv.z, { c: i ? '#ff6a1c' : '#ffb050', s: .15, y0: .4, y1: 1.4, g: .8, t: .38, z: .12, b: .55 }); } } if (P) P.rig.root.visible = !(P.inv > .4 && Math.sin(tt * 40) > 0);
  show.forEach((s, i) => { if (!s.rig.root.visible) return; const on = G.sel === i, k = ((i - G.sel + 4) % 3) - 1, q = s.rig.root.position; tv.set(on ? 0 : k * 2.7, .06, on ? 29 : 25.6); q.lerp(tv, Math.min(1, dt * 4)); s.rig.root.rotation.y = on ? -.12 : -k * .35; s.mv = 0; if (s.atk >= 0 && (s.atk += dt / s.adur) >= 1) s.atk = -1; animate(s.rig, s, tt, dt); s.mat.u.uRim.value.set(CL[i].rim); });
  for (const A of W.altars) { A.lit += ((A.on ? 1 : 0) - A.lit) * Math.min(1, dt * 1.5); A.bm.uniforms.uL.value = A.lit; A.L.col = A.on ? '#ffd080' : '#ff2414'; A.mon.rotation.y = tt * .5; A.mon.rotation.z += ((A.on ? 0 : Math.PI) - A.mon.rotation.z) * Math.min(1, dt * 2); A.mon.position.y = 1.23 + (1 - A.lit) * 1.25; }
  W.doors.forEach((d, i) => { const w = W.doorOpen ? (i ? -1.75 : 1.75) : 0; d.rotation.y += (w - d.rotation.y) * Math.min(1, dt * 1.6); }); const uk = W.sealMat.uniforms.uK; uk.value += ((W.sealOpen ? 1 : 0) - uk.value) * Math.min(1, dt * 1.4); W.seal.visible = uk.value < .98;
  /* camera */
  const por = cam.aspect < 1; shared.uCut.value = G.mode === 'title' ? 0 : 1;
  if (G.mode === 'title') { const off = por ? 0 : -1.55, z = por ? 35.2 : 33.6; tv.set(off + Math.sin(tt * .2) * .25, 1.2, z); camP.lerp(tv, snap ? 1 : Math.min(1, dt * 3)); tv.set(off, por ? .95 : 1.75, 27); camT.lerp(tv, snap ? 1 : Math.min(1, dt * 3)); }
  else if (G.mode === 'won' || (G.intro && G.boss)) { const b = G.boss; tv.set(b.x + Math.sin(tt * .25) * 3, 3, b.z + 9); camP.lerp(tv, Math.min(1, dt * 1.8)); tv.set(b.x, 3.6, b.z); camT.lerp(tv, Math.min(1, dt * 2.6)); }
  else { const D = por ? 10.4 : 10.8, h = por ? 6.2 : 6; tv.set(P.x + Math.sin(G.yaw) * D, h, P.z + Math.cos(G.yaw) * D); camP.lerp(tv, snap ? 1 : Math.min(1, dt * 6)); tv.set(P.x - Math.sin(G.yaw) * 2.2, por ? 1.1 : 1.5, P.z - Math.cos(G.yaw) * 2.2); camT.lerp(tv, snap ? 1 : Math.min(1, dt * 7)); } snap = false;
  G.shake = Math.max(0, G.shake - dt * 1.6); const sh = calm ? 0 : G.shake * G.shake * .7; cam.position.copy(camP); cam.position.x += rnd(-sh, sh); cam.position.y += rnd(-sh, sh); cam.lookAt(camT);
  const f = P || { x: 0, z: 27 }; if (P) { cam.updateMatrixWorld(); pv.set(P.x, 1.1, P.z).applyMatrix4(cam.matrixWorldInverse); shared.uPD.value = -pv.z; pv.applyMatrix4(cam.projectionMatrix); shared.uPS.value.set(pv.x, pv.y); }
  moon.target.position.set(Math.round(f.x), 0, Math.round(f.z) - 2); moon.position.copy(moon.target.position).add(tv.set(-16, 30, f.z > 9 ? -22 : 6)); moon.color.set('#b4c6ee').lerp(tc.set('#d8a898'), G.sin * .7); hemi.color.set('#7482a4').lerp(tc.set('#80615c'), G.sin * .8); hemi.intensity = f.z > 9 ? 1.7 : .85; scene.fog.color.set('#0b0d16').lerp(tc.set('#0f0807'), G.sin); selfL.position.set(f.x, 2.2, f.z + 1); if (P) selfL.color.set(P.c).lerp(tc.set('#ffd8b0'), .72); selfL.intensity = P ? 7 : 0;
  W.lights.forEach(l => l.d = Math.hypot(l.x - f.x, l.z - f.z + 3)); const s = [...W.lights].sort((a, b) => a.d - b.d); const cut = s[pool.length] ? s[pool.length].d : 40; pool.forEach((l, i) => { const q = s[i]; l.position.set(q.x, q.y, q.z); l.color.set(q.col); if (!q.altar) l.color.lerp(tc.set('#ff6a3a'), G.sin * .7); l.intensity = q.i * (f.z > 9 ? 1.1 : .72) * clamp((cut - q.d) / 3) * (.9 + .1 * Math.sin(tt * 9 + q.x * 3)); }); for (const l of fxL) { l.k *= Math.exp(-dt * 6); l.intensity = l.k; } if (G.mode === 'title') { const l = fxL[0]; l.position.set(-1.7, 2.6, 31.4); l.color.set(CL[G.sel].c).lerp(tc.set('#ffd9b8'), .85); l.intensity = 17; }
  W.glass.forEach(m => m.color.setScalar(1.05).lerp(tc.setRGB(.95, .42, .34), G.sin)); W.mist.position.set(Math.round(f.x), .2, Math.round(f.z)); W.ash.material.uniforms.uO.value.set(f.x, 0, f.z); W.sky.position.set(cam.position.x, 0, cam.position.z);
  /* objective marker, numbers, prompt */
  if (P) { const [t, o] = objective(); if ($('ot').textContent !== t) $('ot').textContent = t; if (o && live()) { const d = dist(P, o); if (d > 4.5) { const a = ang(P, o); arrow.visible = true; arrow.position.set(P.x + Math.sin(a) * 1.7, .12, P.z + Math.cos(a) * 1.7); arrow.rotation.y = a; } else arrow.visible = false; } else arrow.visible = false; } else arrow.visible = false;
  for (const n of nums) if (n.t > 0) { n.t -= dt; pv.set(n.p[0], n.p[1] + (.8 - n.t) * 1.3, n.p[2]).project(cam); n.style.opacity = clamp(n.t * 3); n.style.transform = `translate(${(pv.x * .5 + .5) * VW}px,${(.5 - pv.y * .5) * VH}px) translate(-50%,-50%)`; }
}
const arrow = new T3.Mesh(new T3.BufferGeometry(), new T3.MeshBasicMaterial({ color: new T3.Color(1.5, .5, .3), transparent: true, opacity: .75, side: T3.DoubleSide, depthWrite: false })); arrow.geometry.setAttribute('position', new T3.Float32BufferAttribute([0, 0, .42, .2, 0, -.05, 0, 0, .06, 0, 0, .42, 0, 0, .06, -.2, 0, -.05], 3)); arrow.visible = false; scene.add(arrow);
const bar = (id, k) => $(id).firstElementChild.style.transform = `scaleX(${clamp(k)})`;
function hud() { if (!P) return; bar('hp', P.hp / P.max); bar('ml', P.mal / 100); bar('xp', P.xp / P.need); $('lv').firstChild.textContent = P.lvl; $('sins').textContent = Object.entries(P.sins).map(([k, n]) => k + (n > 1 ? ' ×' + n : '')).join(', '); for (const [k, c, m, low] of [['b1', P.cds[0], P.cd[0] * P.cdr, P.mal < P.cost[0]], ['b2', P.cds[1], P.cd[1] * P.cdr, P.mal < P.cost[1]], ['bD', P.dcd, 1.05, false]]) { $(k).querySelector('u').style.transform = `scaleY(${clamp(c / m)})`; $(k).classList.toggle('low', low); } if (G.boss) $('boss').querySelector('i').style.transform = `scaleX(${clamp(G.boss.hp / G.boss.max)})`; U = live() ? usable() : null; $('use').hidden = !U; if (U) { const t = U.t + (!touch && !U.no ? ' (F)' : ''); if ($('use').textContent !== t) $('use').textContent = t; } }

/* ================= loop ================= */
function tick(dt) { let g = dt; if (G.stop > 0) { G.stop -= dt; g = dt * .08; } if (G.mode !== 'title' && !G.paused) update(g); visuals(G.paused ? dt * .15 : g); hud(); if (G.dirty) save(); }
const perf = new URLSearchParams(location.search).has('perf') && { n: 0, ms: 0, cpu: 0, worst: 0, all: [], steps: [], t0: performance.now(), gpu: (() => { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); })() };
if (perf) { R.info.autoReset = false; $('perf').hidden = false; }
function measure(raw, cpu) { // ?perf in the address: once a second, what a frame costs and what the loop has given up to keep pace
  if (raw > 0 && raw < 1) { perf.n++; perf.ms += raw * 1000; perf.cpu += cpu; perf.worst = Math.max(perf.worst, raw * 1000); if (G.mode === 'play' && !G.paused) perf.all.push(raw * 1000); if (perf.all.length > 36000) perf.all.shift(); }
  const now = Math.round((performance.now() - perf.t0) / 1000), q = `scale ${scale.toFixed(2)}, occlusion ${post.lite ? 'off' : 'on'}, shadows ${moon.castShadow ? 'on' : 'off'}`; if (perf.q !== q) { perf.q = q; perf.steps.push(`${now}s ${q}`); }
  if (perf.ms < 1000) return; const f = n => n.toFixed(1), i = R.info.render, a = [...perf.all].sort((x, y) => x - y), at = k => f(a[Math.min(a.length - 1, a.length * k | 0)] || 0);
  $('perf').textContent = `${f(1000 * perf.n / perf.ms)} fps, frame ${f(perf.ms / perf.n)} ms, worst ${f(perf.worst)}, script ${f(perf.cpu / perf.n)}\n${i.calls} draw calls, ${(i.triangles / 1000).toFixed()}k triangles\n${R.domElement.width}x${R.domElement.height} on ${VW}x${VH} @${devicePixelRatio}\nplay so far: median ${at(.5)} ms, slowest 1% ${at(.99)} ms (${a.length} frames)\n${perf.steps.slice(-4).join('\n')}\n${perf.gpu}`; perf.n = perf.ms = perf.cpu = perf.worst = 0;
}
let last = 0, slow = 0, frames = 0, hold = false;
function loop(now) { requestAnimationFrame(loop); if (hold) return; const raw = (now - last) / 1000; last = now; const dt = Math.min(.05, raw || .016); const c0 = perf && performance.now(); if (perf) R.info.reset(); tick(dt); post.render(scene, cam); if (perf) measure(raw, performance.now() - c0); music(); if (raw < .2) { frames++; slow += raw; if (frames >= 50) { const a = slow / frames; if (a > .026 && scale > .7) { scale = Math.max(.7, scale * .85); if (scale < 1.05) post.lite = true; if (scale < .8 && moon.castShadow) { moon.castShadow = false; } resize(); } frames = 0; slow = 0; } } }
addEventListener('resize', resize); resize(); showcase(true); { const at = CL.map((c, i) => load(i)?.at || 0); choose(at.indexOf(Math.max(...at))); } requestAnimationFrame(loop);
window.__c = { G, inp, W, get P() { return P; }, tick, play, load, save, rite, dash, attack, step: (n, d = 1 / 30) => { for (let i = 0; i < n; i++) tick(d); }, draw: () => post.render(scene, cam), hold: v => hold = v, snap: camSnap, mk: spawn, look: (x, y, z, a, b, c) => { cam.position.set(x, y, z); cam.lookAt(a, b, c); }, usable, info: () => R.info, CL };
}
}
