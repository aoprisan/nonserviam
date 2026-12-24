// Textures, shaders, geometry building and character rigs. Everything is procedural.
const T3 = window.THREE;
// ?seed=n in the address: chance runs the same way every time, so a run of the bot can be repeated. `play` starts it over.
const SEED = new URLSearchParams(location.search).get('seed'), chance = Math.random;
function reseed(n = SEED) { if (n === null) return; let a = n >>> 0; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; } // mulberry32
reseed();
function aside(f) { const r = Math.random; Math.random = chance; try { return f(); } finally { Math.random = r; } } // for work that must not use up the seeded numbers
const V3 = (x, y, z) => new T3.Vector3(x, y, z);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pickOf = a => a[Math.random() * a.length | 0];
let seed = 7; const sr = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const shared = { uTime: { value: 0 }, uSin: { value: 0 }, uPS: { value: null }, uPD: { value: 10 }, uRes: { value: null }, uCut: { value: 1 } };

/* ---------- geometry builder: merges primitives with colour, glow and cloth sway ---------- */
class Geo {
  constructor(wuv = 0) { this.w = wuv; this.p = []; this.n = []; this.u = []; this.c = []; this.f = []; }
  add(g, o = {}, col = '#fff', glow = 0, sway = 0) {
    if (g.index) g = g.toNonIndexed();
    const q = o.q || new T3.Quaternion().setFromEuler(new T3.Euler(...(o.r || [0, 0, 0])));
    const s = o.s === undefined ? [1, 1, 1] : Array.isArray(o.s) ? o.s : [o.s, o.s, o.s];
    const m = new T3.Matrix4().compose(V3(...(o.p || [0, 0, 0])), q, V3(...s));
    const nm = new T3.Matrix3().getNormalMatrix(m), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    const c = new T3.Color(col), v = V3(), n = V3(), flip = s[0] * s[1] * s[2] < 0;
    for (let i = 0; i < P.count; i++) {
      const j = flip ? i - i % 3 + [0, 2, 1][i % 3] : i;
      v.fromBufferAttribute(P, j).applyMatrix4(m); n.fromBufferAttribute(N, j).applyMatrix3(nm).normalize();
      this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(c.r, c.g, c.b);
      this.f.push(glow, typeof sway === 'function' ? sway(v) : sway);
      if (this.w && o.cyl) { this.u.push(U.getX(j) * Math.max(1, Math.round(6.283 * o.cyl / this.w)), v.y / this.w); }
      else if (this.w) { const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z), w = this.w; if (ay > ax && ay > az) this.u.push(v.x / w, v.z / w); else if (ax > az) this.u.push(v.z / w, v.y / w); else this.u.push(v.x / w, v.y / w); }
      else this.u.push(U ? U.getX(j) : 0, U ? U.getY(j) : 0);
    }
    return this;
  }
  box(w, h, d, x, y, z, col, glow, r) { return this.add(new T3.BoxGeometry(w, h, d), { p: [x, y, z], r }, col, glow); }
  // bar between two points
  bar(a, b, w, d, col, glow) {
    const A = V3(...a), B = V3(...b), dir = B.clone().sub(A), L = dir.length();
    return this.add(new T3.BoxGeometry(w, L * 1.04, d), { p: A.add(B).multiplyScalar(.5).toArray(), q: new T3.Quaternion().setFromUnitVectors(V3(0, 1, 0), dir.normalize()) }, col, glow);
  }
  // tapered round limb between two points
  limb(a, b, r0, r1, n, col) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), L = d.length(); return this.add(new T3.CylinderGeometry(r1, r0, L, n, 1, true), { p: A.add(B).multiplyScalar(.5).toArray(), q: new T3.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()) }, col); }
  // pointed gothic arch; axis 'x' or 'z' is the span direction
  arch(cx, y, cz, half, axis, w, d, col, n = 7, sharp = 1.7) {
    const R = half * sharp, off = R - half, top = Math.acos(off / R), pt = (s, k) => { const a = top * k, h = s * (Math.cos(a) * R - off), v = Math.sin(a) * R; return axis === 'x' ? [cx + h, y + v, cz] : [cx, y + v, cz + h]; };
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) axis === 'x' ? this.bar(pt(s, i / n), pt(s, (i + 1) / n), w, d, col) : this.bar(pt(s, i / n), pt(s, (i + 1) / n), d, w, col);
    return this;
  }
  build() {
    const g = new T3.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new T3.Float32BufferAttribute(a, k));
    A('position', this.p, 3); A('normal', this.n, 3); A('uv', this.u, 2); A('color', this.c, 3); A('fx', this.f, 2); return g;
  }
  mesh(mat, cast = true) { const m = new T3.Mesh(this.build(), mat); m.castShadow = cast; m.receiveShadow = true; return m; }
}
const Cy = (a, b, h, n = 9, open) => new T3.CylinderGeometry(a, b, h, n, 1, open), Sp = (r, n = 10) => new T3.SphereGeometry(r, n, n * .7 | 0), Bx = (w, h, d) => new T3.BoxGeometry(w, h, d);
const La = (pts, n = 14) => new T3.LatheGeometry(pts.map(p => new T3.Vector2(...p)), n);

/* ---------- textures ---------- */
function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
const TX = {}, TEXN = { wall: 1, floor: 1, ground: 1, rock: 1, lime: 1, cloth: 1, metal: 1, gold: 1, mail: 1, leather: 1, wood: 1, feather: 0, hair: 0, hair2: 0, skin_old: 0, skin_f: 0, skin_m: 0 };
async function loadArt(step) {
  const jobs = [], L = new T3.TextureLoader(), get = (k, f, srgb) => jobs.push(L.loadAsync(f).then(t => { t.wrapS = t.wrapT = T3.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T3.SRGBColorSpace; TX[k] = t; }));
  for (const k in TEXN) { get(k, `tex/${k}.webp`, true); if (TEXN[k]) get(k + '_n', `tex/${k}_n.webp`); } for (const k of ['floor', 'metal', 'gold']) get(k + '_r', `tex/${k}_r.webp`);
  let done = 0; const all = jobs.length + 1; jobs.push(loadModels()); jobs.forEach(j => j.then(() => step(++done / all))); await Promise.all(jobs);
}
const pbr = (k, o = {}) => ({ map: TX[k], normalMap: TX[k + '_n'] || null, roughnessMap: TX[k + '_r'] || null, ...o });
const GLASS = ['#7c1a1c', '#1f3b6e', '#a87a2c', '#28543f', '#46284f', '#8f4a22', '#b5a884'];
function age(g, w, h) { for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${sr() < .6 ? '6,4,3' : '230,215,180'},${sr(0, .13)})`; g.beginPath(); g.ellipse(sr(0, w), sr(0, h), sr(1, 16), sr(1, 26), sr(0, 3), 0, 7); g.fill(); } g.strokeStyle = 'rgba(8,5,5,.9)'; }
function shard(g, x, y, r, n, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + sr(0, .5), q = r * sr(.7, 1.15); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); }
const glassTex = hue => { const t = new T3.CanvasTexture(canvas(512, 1024, (g, w, h) => { // a lancet: a robed saint over a mosaic
  g.scale(2, 2); w = 256; h = 512; g.fillStyle = '#050304'; g.fillRect(0, 0, w, h); g.strokeStyle = '#060304'; g.lineWidth = 2.6;
  for (let y = 0; y < h + 20; y += 19) for (let x = 0; x < w + 20; x += 19) shard(g, x + sr(-4, 4), y + sr(-4, 4), 14, 5, [GLASS[hue % 6], GLASS[(hue + 1) % 6], GLASS[1]][sr(0, 3) | 0]);
  g.lineWidth = 4; g.fillStyle = GLASS[(hue + 2) % 6]; g.beginPath(); g.moveTo(128, 190); g.quadraticCurveTo(58, 220, 48, 490); g.lineTo(208, 490); g.quadraticCurveTo(198, 220, 128, 190); g.fill(); g.stroke();
  g.fillStyle = GLASS[(hue + 3) % 6]; g.beginPath(); g.moveTo(128, 200); g.lineTo(100, 490); g.lineTo(156, 490); g.fill(); g.stroke();
  g.fillStyle = '#b98f3a'; g.beginPath(); g.arc(128, 150, 52, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#a88d70'; g.beginPath(); g.ellipse(128, 156, 25, 33, 0, 0, 7); g.fill(); g.stroke();
  age(g, w, h); g.lineWidth = 6; for (let y = 0; y < h; y += 73) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeRect(0, 0, w, h);
})); t.colorSpace = T3.SRGBColorSpace; return t; };
const roseTex = () => { const t = new T3.CanvasTexture(canvas(1024, 1024, (g, s) => {
  g.translate(s / 2, s / 2); g.fillStyle = '#050304'; g.beginPath(); g.arc(0, 0, 510, 0, 7); g.fill(); g.strokeStyle = '#080405'; g.lineWidth = 9;
  const petal = (w, r0, r1) => { g.beginPath(); g.moveTo(0, -r0); g.quadraticCurveTo(-w * 1.2, -(r0 + r1) / 2, -w * .72, -r1 * .94); g.quadraticCurveTo(0, -r1 * 1.07, w * .72, -r1 * .94); g.quadraticCurveTo(w * 1.2, -(r0 + r1) / 2, 0, -r0); };
  const ring = (n, r0, r1, cols, cell) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * 6.283); const w = Math.PI * r1 / n * .9; g.save(); petal(w, r0, r1); g.clip(); g.lineWidth = 2.4; for (let y = -r1 * 1.1; y < -r0 + cell; y += cell) for (let x = -w * 1.2; x < w * 1.3; x += cell) { const c = cols[(i + (Math.abs(x) < cell * .8 ? 1 : 0)) % cols.length]; shard(g, x + sr(-3, 3), y + sr(-3, 3), cell * .78, 5, c); g.fillStyle = `rgba(${sr() < .55 ? '0,0,0' : '255,240,210'},${sr(0, .3)})`; g.fill(); } g.restore(); g.strokeStyle = '#080506'; g.lineWidth = 13; petal(w, r0, r1); g.stroke(); g.restore(); } };
  ring(24, 330, 490, ['#1f3b6e', '#7c1a1c', '#2b4a78', '#8a6428'], 21); ring(12, 130, 345, ['#7c1a1c', '#1f3b6e'], 23); ring(8, 40, 140, ['#a5803a', '#1f3b6e'], 17);
  g.fillStyle = '#d9c48e'; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); g.stroke(); g.translate(-s / 2, -s / 2); age(g, s, s); g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; g.beginPath(); g.arc(s / 2, s / 2, 510, 0, 7); g.fill();
})); t.colorSpace = T3.SRGBColorSpace; return t; };

/* ---------- materials ---------- */
// Walls dissolve where they stand between the camera and the player.
function cutaway(m) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uPS: shared.uPS, uPD: shared.uPD, uRes: shared.uRes, uCut: shared.uCut });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vCD;varying float vCY;').replace('#include <project_vertex>', '#include <project_vertex>\nvCD=-mvPosition.z;vCY=(modelMatrix*vec4(transformed,1.)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCD;varying float vCY;uniform vec2 uPS,uRes;uniform float uPD,uCut;').replace('#include <clipping_planes_fragment>', `
      if(uCut>.5&&vCD<uPD-1.1&&vCY>.14){vec2 p=(gl_FragCoord.xy/uRes*2.-1.-uPS)*vec2(uRes.x/uRes.y,.85);
      float n=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));if(length(p)<2.1+.10*n)discard;}`);
  }; m.customProgramCacheKey = () => 'cut'; return m;
}
const stoneMat = (t, o = {}) => cutaway(new T3.MeshStandardMaterial({ ...t, vertexColors: true, roughness: .92, envMapIntensity: .5, ...o }));
const charUniforms = rim => ({ uFlash: { value: 0 }, uDis: { value: 0 }, uRK: { value: .1 }, uBl: { value: 0 }, uRim: { value: new T3.Color(rim) }, uTime: shared.uTime, uGhost: { value: 0 }, uPS: shared.uPS, uPD: shared.uPD, uRes: shared.uRes });
function living(m, u, skin) { // adds glow, cloth sway, hit flash, dissolve, and see-through for giants
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 fx;varying float vGl;varying vec3 vOP;uniform float uTime;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGl=fx.x;vOP=position;transformed.z+=(sin(uTime*1.7+position.y*3.+position.x*2.)+.4*sin(uTime*3.9+position.x*9.))*fx.y;transformed.x+=cos(uTime*1.3+position.y*2.5+position.z*4.)*fx.y*.6;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vGl;varying vec3 vOP;uniform float uFlash,uDis,uRK,uGhost,uPD,uBl;uniform vec3 uRim;uniform vec2 uPS,uRes;
      float h3(vec3 p){return fract(sin(dot(floor(p),vec3(12.99,78.23,37.72)))*43758.5);}
      float n3(vec3 p){vec3 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(p),h3(p+vec3(1,0,0)),f.x),mix(h3(p+vec3(0,1,0)),h3(p+vec3(1,1,0)),f.x),f.y),mix(mix(h3(p+vec3(0,0,1)),h3(p+vec3(1,0,1)),f.x),mix(h3(p+vec3(0,1,1)),h3(p+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(uBl>0.){float lu=dot(diffuseColor.rgb,vec3(.4,.45,.15));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.94,.82)*(.18+pow(lu,.55)*1.15),uBl);}
      float dn=1.;if(uDis>0.){dn=n3(vOP*26.)*.55+n3(vOP*9.)*.45;if(dn<uDis)discard;}
      if(uGhost>.5&&vViewPosition.z<uPD-.9){vec2 gp=(gl_FragCoord.xy/uRes*2.-1.-uPS)*vec2(uRes.x/uRes.y,1.);if(length(gp)<.75&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))<.8)discard;}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float rm=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      totalEmissiveRadiance+=vColor*vGl*3.2+uRim*rm*uRK+diffuseColor.rgb*uFlash*.5;
      ${skin ? 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(.10,.035,.02)*(1.-rm);' : ''}
      if(uDis>0.)totalEmissiveRadiance+=vec3(1.,.32,.08)*3.*(1.-smoothstep(uDis,uDis+.09,dn));`);
  }; m.customProgramCacheKey = () => 'living' + !!skin; m.u = u; return m;
}
const charMat = (rim, o = {}) => living(new T3.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .1, side: T3.DoubleSide, ...o }), charUniforms(rim));
const SLOT = {
  skin: k => ({ map: TX[k], bumpMap: TX[k], bumpScale: 1.4, roughness: .5, envMapIntensity: .7 }), plain: () => ({ roughness: .25 }), horn: () => ({ ...pbr('leather'), roughness: .45 }),
  cloth: () => ({ color: new T3.Color(2.5, 2.5, 2.5), ...pbr('cloth'), roughness: .93, envMapIntensity: .6, side: T3.DoubleSide }), leather: () => ({ color: new T3.Color(2.6, 2.6, 2.6), ...pbr('leather'), roughness: .62, side: T3.DoubleSide }), metal: () => ({ color: new T3.Color(1.75, 1.75, 1.75), ...pbr('metal'), roughness: 1, metalness: .92, envMapIntensity: 2.5, side: T3.DoubleSide }),
  gold: () => ({ color: new T3.Color(2, 2, 2), ...pbr('gold'), roughness: 1, metalness: .55, envMapIntensity: 1.4, side: T3.DoubleSide }), mail: () => ({ color: new T3.Color(1.6, 1.6, 1.6), ...pbr('mail'), roughness: .42, metalness: .9, envMapIntensity: 1.6 }), wood: () => ({ color: new T3.Color(1, 1, 1), ...pbr('wood'), roughness: .7 }),
  feather: () => ({ map: TX.feather, alphaTest: .42, roughness: .85, side: T3.DoubleSide, envMapIntensity: .6 }), hair: () => ({ color: new T3.Color(2.2, 2.2, 2.2), map: TX.hair, alphaTest: .45, roughness: .42, side: T3.DoubleSide }), hair2: () => ({ color: new T3.Color(1.5, 1.5, 1.5), map: TX.hair2, alphaTest: .4, roughness: .5, side: T3.DoubleSide })
};
// one set per creature: every surface shares the same uniforms, so a hit or a death touches all of it
class CharSet { constructor(rim, tint = {}) { this.u = charUniforms(rim); this.m = {}; this.t = tint; } get(slot, skin) { if (!this.m[slot]) { const m = this.m[slot] = living(new T3.MeshStandardMaterial({ vertexColors: true, ...SLOT[slot](skin) }), this.u, slot === 'skin'); if (this.t[slot]) m.color.multiply(Array.isArray(this.t[slot]) ? new T3.Color(...this.t[slot]) : new T3.Color(this.t[slot])); } return this.m[slot]; } free() { for (const k in this.m) this.m[k].dispose(); } }
const addShader = (vs, fs, u = {}, o = {}) => new T3.ShaderMaterial({ uniforms: { uTime: shared.uTime, uSin: shared.uSin, ...u }, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide, ...o });
const UVV = 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const NOISE = 'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.2;}';

/* ---------- post: bloom, tone curve, grade, grain ---------- */
class Post {
  constructor(r) {
    this.r = r; this.cam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T3.Mesh(new T3.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc = new T3.Scene(); this.sc.add(this.q);
    const M = (fs, u) => new T3.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vU;' + fs, depthTest: false, depthWrite: false });
    this.bright = M('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.)*px;c+=min(max(texture2D(t,vU+o).rgb,vec3(0.)),vec3(8.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.8,2.4,l),1.);}', { t: { value: null }, px: { value: new T3.Vector2() } });
    this.blur = M('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,vU).rgb*.227;c+=(texture2D(t,vU+d*1.385).rgb+texture2D(t,vU-d*1.385).rgb)*.316;c+=(texture2D(t,vU+d*3.23).rgb+texture2D(t,vU-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new T3.Vector2() } });
    this.ao = M(`uniform sampler2D d;uniform vec2 px,k;uniform float n,f;float z(vec2 u){float v=texture2D(d,u).r;return n*f/(f-v*(f-n));}vec3 P(vec2 u){float q=z(u);return vec3((u*2.-1.)*k*q,q);}
      void main(){vec3 p=P(vU);if(p.z>60.){gl_FragColor=vec4(1.);return;}vec3 a=P(vU+vec2(px.x,0.))-p,a2=p-P(vU-vec2(px.x,0.)),b=P(vU+vec2(0.,px.y))-p,b2=p-P(vU-vec2(0.,px.y));if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 N=normalize(cross(b,a));if(N.z>0.)N=-N;
      float r=.75/p.z/k.y*.5,o=0.,s=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<11;i++){float t=(float(i)+.5)/11.,g=s+float(i)*2.4;vec2 u=vU+vec2(cos(g)*k.y/k.x,sin(g))*r*t;vec3 v=P(u)-p;float l=length(v);o+=max(0.,dot(v/l,N)-.12)*smoothstep(1.3,.2,l);}
      gl_FragColor=vec4(clamp(1.-o/11.*2.6,0.,1.),p.z*.02,0.,1.);}`, { d: { value: null }, px: { value: new T3.Vector2() }, k: { value: new T3.Vector2() }, n: { value: .3 }, f: { value: 400 } });
    this.aob = M('uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,vU).rg;float s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 q=texture2D(t,vU+(vec2(float(x),float(y))+.5)*px).rg;float k=exp(-abs(q.g-c.g)*220.);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/max(w,.001),c.g,0.,1.);}', { t: { value: null }, px: { value: new T3.Vector2() } });
    this.comp = M(`uniform sampler2D t,b1,b2,ao;uniform float uTime,uSin,uHurt,uFade;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      vec3 film(vec3 x){return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
      void main(){vec2 q=vU-.5;vec3 c=texture2D(t,vU).rgb;float l0=dot(c,vec3(.3,.59,.11));c*=mix(texture2D(ao,vU).r,1.,smoothstep(.5,2.,l0));c+=texture2D(b1,vU).rgb*.16+texture2D(b2,vU).rgb*.30;c*=1.32;
      c=film(c);float l=dot(c,vec3(.3,.59,.11));vec3 sh=mix(vec3(.90,.98,1.10),vec3(1.05,.94,.92),uSin);c*=mix(sh,vec3(1.01,1.,.975),smoothstep(0.,.55,l));c=mix(vec3(l),c,.90);
      float v=dot(q,q);c*=1.-v*1.0;c=mix(c,vec3(.32,.01,.01)*(l+.25),clamp(v*2.4*uHurt,0.,.75));
      c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(vU*900.+fract(uTime))-.5)*.028*(1.-l*.6);gl_FragColor=vec4(c*uFade,1.);}`,
      { t: { value: null }, b1: { value: null }, b2: { value: null }, ao: { value: null }, uTime: shared.uTime, uSin: shared.uSin, uHurt: { value: 0 }, uFade: { value: 1 } });
    const RT = s => new T3.WebGLRenderTarget(4, 4, { type: T3.HalfFloatType, samples: s, depthBuffer: !!s });
    this.white = new T3.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); this.white.needsUpdate = true; this.main = RT(4); this.main.depthTexture = new T3.DepthTexture(4, 4, T3.UnsignedIntType); this.o = [0, 1].map(() => new T3.WebGLRenderTarget(4, 4, { depthBuffer: false })); this.a = [RT(0), RT(0)]; this.b = [RT(0), RT(0)];
  }
  size(w, h) { this.main.setSize(w, h); this.a.forEach(t => t.setSize(w >> 2, h >> 2)); this.b.forEach(t => t.setSize(w >> 4, h >> 4)); this.o.forEach(t => t.setSize(w >> 1, h >> 1)); this.ao.uniforms.px.value.set(2 / w, 2 / h); this.aob.uniforms.px.value.set(2 / w, 2 / h); this.bright.uniforms.px.value.set(1 / w, 1 / h); shared.uRes.value.set(w, h); }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  soft(src, p, n) { const u = this.blur.uniforms; let s = src; for (let i = 0; i < n; i++) { u.t.value = s.texture; u.d.value.set(1 / p[0].width, 0); this.pass(this.blur, p[0]); u.t.value = p[0].texture; u.d.value.set(0, 1 / p[0].height); this.pass(this.blur, p[1]); s = p[1]; } }
  render(scene, cam) {
    const r = this.r; r.setRenderTarget(this.main); r.render(scene, cam); if (!this.lite) { const a = this.ao.uniforms, t = Math.tan(cam.fov * Math.PI / 360); a.d.value = this.main.depthTexture; a.k.value.set(t * cam.aspect, t); this.pass(this.ao, this.o[0]); this.aob.uniforms.t.value = this.o[0].texture; this.pass(this.aob, this.o[1]); } this.bright.uniforms.t.value = this.main.texture; this.pass(this.bright, this.a[1]); this.soft(this.a[1], this.a, 1); this.soft(this.a[1], this.b, 2);
    const u = this.comp.uniforms; u.t.value = this.main.texture; u.ao.value = this.lite ? this.white : this.o[1].texture; u.b1.value = this.a[1].texture; u.b2.value = this.b[1].texture; this.pass(this.comp, null);
  }
}


// a dim room of candles and cold windows, baked once, for metal, wet stone and eyes to reflect
function reflections(r) {
  const s = new T3.Scene(), b = (w, h, d, x, y, z, c, k) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(k), side: T3.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  b(40, 24, 40, 0, 6, 0, '#1b1c22', .32); b(40, .5, 40, 0, -5, 0, '#241a14', .4); for (let i = 0; i < 6; i++) { const a = i * 1.047; b(1.6, 9, 1.6, Math.cos(a) * 17, 5, Math.sin(a) * 17, i % 2 ? '#8fa6d8' : '#b8a27c', 2.6); } for (let i = 0; i < 14; i++) { const a = i * 2.4; b(.7, .9, .7, Math.cos(a) * (6 + i % 5), 1 + i % 4, Math.sin(a) * (6 + i % 5), '#ffb468', 14); }
  const p = new T3.PMREMGenerator(r), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}
