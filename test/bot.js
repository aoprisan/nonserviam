(cls, maxT, resume, diff, pen) => { // plays the whole game; used by play.py and balance.py. Acts are taught in ROUTE.
const c = __c, G = c.G, W = c.W, inp = c.inp, DT = 1 / 30;
if (G.mode !== 'title') location.reload();
c.play(cls, resume ? c.load(cls) : null, diff, pen); let plan; let hymn; // the choir being spoken over, as the frame began

/* Where to go in each act while nobody is near: the first rule whose test holds gives the point to walk to. In a rule, s is
   { P, x: how far from the middle, side: -1 or 1, ... what the act's `see` adds }. A rule without a test always holds. */
const stay = s => [s.P.x, s.P.z], close = (P, list) => list.sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
const off = ({ P, x, side }) => x > 35 ? (Math.abs(P.z + 343) < 2 ? [P.x, P.z < -343 ? -346 : -340] : [side * 32, P.z < -343 ? -346 : -340]) : x > 28 && Math.abs(P.z + 343) > 1.2 ? [side * 30, -343] : [side * 11, -343]; // act 3: from a side island back to the middle, round the book
const dark = (P, to) => { const s = sunny(c.A), d = Math.hypot(to[0] - P.x, to[1] - P.z) || 1, q = { x: P.x + (to[0] - P.x) / d * 1.2, z: P.z + (to[1] - P.z) / d * 1.2 }; return s && inBand(s, q, .3) !== undefined ? [P.x, P.z] : to; }; // act 7: not into the light
const ROUTE = {
  1: { rules: [
    [s => !W.doorOpen, s => [0, 17]],
    [s => !W.sealOpen && s.P.z > -36 && s.x < 13, s => [0, -41.5]],
    [s => !W.sealOpen, s => W.altars[1].on ? [-25, -42] : [25, -42]],
    [s => s.x > 4 && s.P.z > -49, s => [0, -42]],
    [null, s => [0, -66]] ] },
  2: { see: P => ({ tomb: close(P, W.coffins.filter(q => !q.state)) }), rules: [
    [s => s.P.z > -182, s => [0, -186]],
    [s => s.x > 27 && (W.gateOpen || s.tomb && Math.hypot(s.tomb.x - s.P.x, s.tomb.z - s.P.z) > 12), s => s.P.z < -194.4 ? [s.P.x, -193] : [s.side * 25, -194]], // out of a vault, round the founder's tomb
    [s => W.gateOpen && s.P.z < -213, s => [0, -232]],
    [s => W.gateOpen && s.x > 13.5, s => [0, -197]],
    [s => W.gateOpen && s.x > 2 && s.P.z > -210, s => [s.side * 3.5, -211]],
    [s => W.gateOpen, s => [0, -216]],
    [s => s.tomb && s.tomb.x * s.P.x < 0 && s.x > 4, s => [0, -197]],
    [s => s.tomb, s => [s.tomb.x, s.tomb.z]],
    [null, stay] ] },
  3: { see: P => ({ next: W.hymns.filter(h => !h.state).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0], now: hymn }), rules: [
    [s => s.P.z > -330, s => [0, -335]],
    [s => s.now, s => [s.now.x - Math.sign(s.now.x) * 2, s.now.z]],
    [s => W.bridge && s.P.z < -354, s => [0, -385]],
    [s => W.bridge && s.x > 13, off],
    [s => W.bridge, s => s.x > 1.2 ? [0, -352.5] : [0, -357]],
    [s => s.next && s.x < 13 && Math.abs(s.P.z + 343) > 1.2, s => [s.P.x, -343]],
    [s => s.next && s.next.x * s.P.x < 0 && s.x > 13, off],
    [s => s.next, s => [s.next.x, s.next.z]],
    [null, stay] ],
    must(P) { // even in a fight: stay in the circle, and out of the sun
      const h = hymn; let to = h && Math.hypot(P.x - h.x, P.z - h.z) > 4.6 ? [h.x, h.z] : null;
      if (c.gazing() && G.gz > c.GAZE - 2.4) { const s = close(P, W.shades.slice()); to = [s.x, s.z]; } return to; } },
  4: { see: P => { const f = W.falls.find(f => !f.burnt), near = l => close(P, l.filter(q => Math.hypot(q.x - P.x, q.z - P.z) < 20)); return { f, n: f ? f.id : 3, lamp: f && !G.lantern && near(G.lamps), man: f && !G.lantern && P.cls !== 'fallen' && near(G.ents.filter(e => e.lantern && !e.dead && e.z > f.z)) }; }, rules: [
    [s => s.P.z > -463, s => [0, -466]],
    [s => s.lamp, s => [s.lamp.x, s.lamp.z]],
    [s => s.man && Math.hypot(s.man.x - s.P.x, s.man.z - s.P.z) > 3, s => [s.man.x, s.man.z]],
    [s => s.P.z > -474, s => s.n && s.P.x > 19 && s.P.x < 25 ? [22, -480] : [22, -471]],
    [s => s.P.z > -487, s => [22, -491]],
    [s => s.P.z > -498 && !G.told.letter && (s.P.x < -15 || s.n > 1), s => [-34, -492.3]],
    [s => s.P.z > -498, s => s.n < 2 ? [-22, -494.8] : s.P.x > -24.5 && s.P.x < -19.5 ? [-22, -502] : [-22, -493]],
    [s => s.P.z > -511, s => [-22, -514]],
    [s => s.P.z > -522, s => s.n < 3 || s.x > 1.5 ? [0, -518.8] : [0, -526]],
    [null, s => [0, -545]] ],
    must: P => P.cls === 'fallen' && W.falls.some(f => !f.burnt && Math.hypot(f.x - P.x, f.z - P.z) < 4.5) && P.cds[0] <= 0 && P.mal >= 35 && c.rite(0) || null }, // his fire opens the way
  5: { rules: [
    [s => W.ride.state === 1, s => [0, -684]],
    [s => !W.ride.state && s.P.z > -659, s => [0, -661]],
    [s => !W.ride.state, s => s.x > 2.5 && s.P.z > -673 ? [0, -660] : [0, -688.8]],
    [s => s.P.z > -697 && s.P.z < -688 && s.x < 1.2, s => [2, -690]], // round the post
    [s => s.P.z > -703, s => [2, -706]],
    [s => !G.told.line && s.P.z > -736, s => s.x > 5 && s.P.z < -706.5 ? [s.P.x, s.x < 8 ? -705.5 : -705] : [0, -711]],
    [s => s.P.z > -746, s => s.x > 5 && s.P.z < -706.5 && s.P.z > -732 ? [s.P.x, -733] : s.x > 2 && s.P.z < -720 ? [0, -732.5] : [0, -748]],
    [null, s => [0, -756]] ],
    must(P) { // off the grates before they burn: to the nearest edge
      for (const f of W.fires) for (const [x0, x1, z0, z1] of BREATH[f.room][f.i]) if (P.x > x0 - .1 && P.x < x1 + .1 && P.z > z0 - .1 && P.z < z1 + .1) { const free = (x, z) => c.A.inRoom(x, z), o = [[x0 - .6, P.z], [x1 + .6, P.z], [P.x, z0 - .6], [P.x, z1 + .6]].filter(q => free(...q)).sort((a, b) => Math.hypot(a[0] - P.x, a[1] - P.z) - Math.hypot(b[0] - P.x, b[1] - P.z)); if (o.length) return o[0]; } return null; } },
  6: { see: P => { plan ??= Math.random() < .5 ? [0, 3] : [0, 2, 1]; const h = plan.find(i => !G.told.doors?.[i]), shut = !hillOpen(c.A); return { to: !shut ? null : h !== undefined ? HOUSES[h] : HOUSES[3] }; }, rules: [ // quietly by the widow and the miller, or loudly through three doors
    [s => s.to, s => { const q = c.A.way(s.P, { x: s.to.x - Math.sign(s.to.x) * (s.to.x === 26 ? 0 : .9), z: s.to.z + (s.to.x === 26 ? .9 : 0) }); return [q.x, q.z]; }],
    [null, s => { const q = c.A.way(s.P, { x: 0, z: -948 }); return [q.x, q.z]; }] ] },
  7: { see: () => ({ left: W.altars.filter(q => !G.told.altars?.[q.id]) }), rules: [
    [s => s.P.z < -1000, s => [0, -1021]],
    [s => !G.told.altars?.[0], s => [0, 19.4]],
    [s => s.P.z > 9 && s.x < 3.4 && s.P.z > 15, s => [3.2, 14]], // round the pilgrims' altar
    [s => s.P.z > 6, s => [0, 4]],
    [s => s.left.length && s.P.z > -36 && s.x < 13, s => dark(s.P, [0, -41.5])],
    [s => s.left.length, s => { const q = close(s.P, s.left); return [q.x - Math.sign(q.x) * 2, q.z]; }],
    [s => s.x > 4 && s.P.z > -49 && s.P.z < -34, s => [0, -42]],
    [s => s.P.z > -58, s => dark(s.P, [0, -60])],
    [null, s => dark(s.P, s.P.z > -67 ? [-7, -67.5] : [-8.4, -69.4])] ],
    must(P) { const s = sunny(c.A), z = inBand(s, P, .25); return z === undefined || !s ? null : [P.x, z + (P.z > z ? 1 : -1) * (SUN[s.room].w / 2 + .8)]; } }
};
const route = P => { const R = ROUTE[G.act], s = { P, x: Math.abs(P.x), side: Math.sign(P.x), ...R.see?.(P) }; return R.rules.find(([when]) => !when || when(s))[1](s); };

let t = 0, bt = 0, deaths = 0, was = 'play', stuck = 0, px = 0, pz = 0; const log = [], acts = [], reached = {}; let at = 0, ad = 0, ab = 0;
const mark = () => { const P = c.P, r = (v, n = 2) => +v.toFixed(n); acts.push({ act: G.act, t: Math.round(t - at), deaths: deaths - ad, boss: Math.round(bt - ab), lvl: P.lvl, max: Math.round(P.max), pow: r(P.pow), crit: r(P.crit) }); at = t; ad = deaths; ab = bt; };
while (t < maxT) {
  const P = c.P; if (!P) break;
  if (!document.getElementById('dlg').hidden) { // any choice will do
    const h = document.getElementById('dh').textContent; if (G.next) reached[G.next] ??= Math.round(t); log.push(Math.round(t) + ' ' + h + ' L' + P.lvl + ' hp' + Math.round(P.hp));
    if (G.mode === 'won' && acts.length < G.act) mark(); if (h === 'Compline is over') return { log, acts, deaths, reached, cell: G.cell, t: Math.round(t), bt, kills: G.kills, lvl: P.lvl };
    G.dlgAt = 0; const o = document.querySelectorAll('#opts button'), pick = Math.random() * o.length | 0; o[h === 'The empty chair' ? 2 : HOUSES.some(q => q.name === h) ? (plan?.length > 2 ? 1 : 0) : pick].click(); /* from the chair, always on */ c.tick(DT); t += DT; continue;
  }
  if (G.mode === 'dead' && was !== 'dead') { deaths++; log.push(Math.round(t) + ' DEATH z' + Math.round(P.z) + (G.boss ? ' boss ' + Math.round(G.boss.hp) : '')); } was = G.mode; if (G.boss) bt += DT;

  let b = null, bd = 1e9; for (const e of G.ents) if (e.side && !e.dead && e.awake && (Math.hypot(e.x - P.x, e.z - P.z) < 3 || c.inLine(P, e))) { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; b = e; } } // the nearest who can be reached
  hymn = W.hymns.find(h => h.state === 1); const u = c.usable(); if (u && u.f && (bd > 9 || u.t === 'Take the lantern' || u.t === 'Set fire to it' && G.boss) && !(u.waste && !G.boss)) u.f();
  let tx, tz, atk = false;
  if (b && bd < 16) { // fight: close in, or keep away; back off when nearly dead
    const s = bd > (P.ranged ? 8 : 2) ? 1 : P.ranged && bd < 5 ? -1 : 0; tx = (b.x - P.x) * s; tz = (b.z - P.z) * s; atk = bd < (P.ranged ? 12 : 3.2);
    if (P.hp / P.max < .35 && bd < 5 && !P.ranged) { tx = P.x - b.x; tz = P.z - b.z; }
    if (bd < 6 || P.ranged && bd < 12) { if (Math.random() < .05) c.rite(0); if (Math.random() < .05) c.rite(1); }
    if (b.atk > .25 && b.atk < .45 && bd < 4 && Math.random() < .10) c.dash();
  } else { const o = route(P); tx = o[0] - P.x; tz = o[1] - P.z; }
  const o = ROUTE[G.act].must?.(P); if (o) { tx = o[0] - P.x; tz = o[1] - P.z; }

  const l = Math.hypot(tx, tz) || 1; let x = tx / l, z = tz / l; if (tx === 0 && tz === 0) x = z = 0;
  if (Math.hypot(P.x - px, P.z - pz) < .02 && l > 1) stuck++; else stuck = Math.max(0, stuck - 1); // caught on something: try to one side, then the other
  if (stuck > 8) { const a = (Math.floor(t) % 2 ? 1 : -1) * 1.3; [x, z] = [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)]; if (stuck > 25) stuck = 0; } px = P.x; pz = P.z;
  inp.jx = x; inp.jy = z; inp.atkB = atk; c.tick(DT); t += DT;
}
const P = c.P; return { log, acts, deaths, t: 'TIMEOUT', reached, hymns: W.hymns.map(h => [h.state, h.p]), open: W.coffins.map(q => q.state), at: [P.x, P.z, P.hp], mode: G.mode, ents: G.ents.filter(e => e.side && !e.dead).map(e => [e.type, Math.round(e.x), Math.round(e.z), e.awake, e.altar]) };
}
