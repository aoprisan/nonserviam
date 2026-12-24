"""The tables fit the world: rooms join up, everybody stands on free ground, every name exists, and what is shipped keeps its place in PACKS."""
import hashlib, json
from lib import *

# Saves name enemies by their place in PACKS, so what is shipped never changes: add an act's hash here when it ships, leave the others alone.
SHIPPED = {1: 'e3c4b2abeac68b06', 2: 'fe0a454560977101', 3: '3358db07a38a123c', 4: '3e67aa75b9a6cba9', 5: 'f469a99e09fb70cd', 6: '1e02fbef67c16e56', 7: '661b48f9bc4d7088'}

with browser() as b:
    srv = serve(); g = Game(b, address(srv)); js = g.js
    acts = js('Object.keys(ACTS).map(Number)')
    ok('every act has rules, a way in, a start and a boss', js('() => Object.keys(ACTS).every(n => ACT[n] && BOSS[n] && (n == 1 || DOORS[n])) && Object.keys(ACT).length === Object.keys(ACTS).length'))
    ok('every act has something to say to each character', js('() => Object.values(DOORS).every(d => CL.every(c => d[c.id]) && d.h && d.go.length === 2 && d.say.length === 2)'))

    # from an act's start through rooms that share at least a metre of floor
    walks = {n: js('''n => { const B = BOSS[n].cp, has = (r, q) => q.x > r[0] && q.x < r[1] && q.z > r[2] && q.z < r[3], names = Object.keys(ROOMS), seen = new Set(names.filter(k => has(ROOMS[k], ACTS[n]) || has(ROOMS[k], B)));
        for (const k of seen) for (const j of names) { const a = ROOMS[k], b = ROOMS[j], w = Math.min(a[1], b[1]) - Math.max(a[0], b[0]), d = Math.min(a[3], b[3]) - Math.max(a[2], b[2]); if (w > 0 && d > 0 && Math.max(w, d) >= 1) seen.add(j); } return [...seen]; }''', n) for n in acts}
    ok('every start is in a room', all(walks.values()), walks); names = js('Object.keys(ROOMS)')
    ok('every room can be walked to, in one act only, but for the church, where the last is too', sorted(k for n, w in walks.items() for k in w if n != 7) + ['belfry', 'ladder'] == sorted(names, key=lambda k: (k in ('belfry', 'ladder'), k)) and set(walks[7]) == {*walks[1], 'belfry', 'ladder'}, {'reached': walks, 'all': names})

    for n in acts:
        r = js('''([n, rooms]) => { const c = __c, W = c.W, bad = [], boss = BOSS[n], A = c.A; c.play(0); /* some names depend on who plays */ W.raise(n);
            const stand = (what, x, z, r) => { if (!rooms.some(k => { const q = ROOMS[k]; return x > q[0] && x < q[1] && z > q[2] && z < q[3]; })) bad.push([what, x, z, 'outside']);
              for (const o of W.own[n].obst) { const dx = Math.max(0, Math.abs(x - o.x) - o.hx), dz = Math.max(0, Math.abs(z - o.z) - o.hz); if (Math.hypot(dx, dz) < r + o.r - .25) /* the first step frees whoever is less deep */ bad.push([what, x, z, 'in something', +(r + o.r - Math.hypot(dx, dz)).toFixed(2)]); } };
            const who = ([t, x, z, o], from) => { const f = FOE[t]; if (!f || !(f.wheel || f.pages || f.bell || MODELS[f.model || t])) return bad.push([t, from, 'unknown']); stand(from + ' ' + t, x, z, o?.r || f.r); };
            PACKS.forEach((p, i) => { if ((p.act || 1) === n) { p.u.forEach(u => who(u, 'pack ' + i)); if (typeof p.at({ x: 0, z: 0 }) !== 'boolean') bad.push(['pack ' + i, 'at']); } });
            if (n === 2) FOUNDERS.forEach((f, i) => f.u.forEach(u => who(u, 'coffin ' + i))); if (n === 3) CHORUS.flat().forEach(t => FOE[t] || bad.push([t, 'choir', 'unknown']));
            if (n === 6) { MOB.flat().forEach(t => FOE[t] || bad.push([t, 'mob', 'unknown'])); [...MOBAT, HILL].forEach(([x, z]) => stand('mob', x, z, .55)); HOUSES.forEach(h => stand('door ' + h.name, h.x - Math.sign(h.x) * .5 * (h.x === 26 ? 0 : 1), h.z + (h.x === 26 ? .5 : 0), .4)); } const now = v => typeof v === 'function' ? v(A) : v, who1 = boss.group || [[now(boss.type), boss.x, boss.z]]; for (const u of who1) { who(u, 'boss'); if (!(FOE[u[0]].boss || boss.group && FOE[u[0]].member) || !ACT[n].boss[u[0]]) bad.push([u[0], 'no attacks']); } stand('start', ACTS[n].x, ACTS[n].z, .45); stand('return', boss.cp.x, boss.cp.z, .45);
            if (!(boss.z < boss.at && boss.at < boss.back && boss.back < boss.cp.z)) bad.push(['boss', 'the arena is not in order']); return bad; }''', [n, walks[n]])
        ok(f'act {n}: everybody stands on free ground', not r, r)

    ok('a vow for each rite, two ways', js('() => CL.every(c => VOWS[c.id].length === 2 && VOWS[c.id].every(v => v.o.length === 2))')); first = js('() => PACKS.map(p => [p.act || 1, p.altar ?? -1, p.at.toString(), p.u])')
    ok('packs are in the order of their acts', [p[0] for p in first] == sorted(p[0] for p in first))
    got = {n: hashlib.sha256(json.dumps([p for p in first if p[0] == n]).encode()).hexdigest()[:16] for n in acts}
    ok('the packs that are shipped are untouched', {n: got.get(n) for n in SHIPPED} == SHIPPED and len(SHIPPED), got)
    g.no_errors(); stop(srv)
done()
