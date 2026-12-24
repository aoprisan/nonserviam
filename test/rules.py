"""Rules the acts share: ranks, fire on the ground, those who get up for a bell, and what a pack may say about one enemy."""
from lib import *

with browser() as b:
    srv = serve(); g = Game(b, address(srv)); js = g.js
    # the rule as it was when three acts were all there was, name by name
    wrong = js('''() => { const c = __c, bad = []; c.play(0); for (const act of [1, 2, 3]) { c.G.act = act; for (const t in FOE) if (!(FOE[t].home > 3)) for (const side of [1, 0]) { const f = FOE[t], e = c.mk(t, 0, 0, side);
        const n = act > 1 && side && !f.boss ? act - (['hollow', 'elect', 'wheel'].includes(t) || t.startsWith('echo') ? 3 : ['buried', 'cantor', 'warden'].includes(t) ? 2 : 1) : 0, k = Math.max(0, n);
        const near = (a, b) => Math.abs(a - b) < 1e-9 * b + 1e-12; if (!near(e.hp, f.hp * (1 + .6 * k)) || e.max !== e.hp || !near(e.dmg, f.dmg * (1 + .45 * k)) || e.xp !== f.xp) bad.push([t, act, side, e.hp, e.dmg, e.xp]); } } c.G.act = 1; return bad; }''')
    ok('every enemy of the first three acts is as strong as before', not wrong, wrong)
    later = js("() => [rank(1, 4), rank(2, 7), rank(3, 4), rank(4, 4), rank(4, 7), rank(5, 6)].map(r => [r.hp, r.dmg, r.xp].map(v => +v.toFixed(3)))")
    ok('later ranks follow the table', later == [[2.9, 2.1, 2.9], [3.491, 2.213, 3.491], [1.318, 1.105, 1.318], [1, 1, 1], [1.655, 1.381, 1.655], [1.167, 1.106, 1.167]], later)

    r = js('''() => { const c = __c, o = []; for (const act of [1, 4, 5, 6, 7]) { c.G.act = act; const e = c.mk('templar', 0, 0, 1), b = c.mk('mercy', 0, 0, 1), w = [1, 4, 5, 6, 7].indexOf(act); const k = i => WEIGHT[i][act - 1]; c.P.inv = 0; c.P.ward = 1; c.P.max = c.P.hp = 1e6; c.hurt(c.P, 100, null); const d = 1e6 - c.P.hp, h = e.hp; c.hurt(e, 100, null, {}); o.push(Math.abs(e.max - FOE.templar.hp * rank(1, act).hp * k('hp')) < 1e-6 * e.max && Math.abs(b.max - FOE.mercy.hp * k('boss')) < 1e-6 * b.max && Math.abs(d - 100 * k('dmg')) < .01 && h - e.hp <= 111); } c.G.act = 1; return [o, Object.values(WEIGHT).every(l => l.length === 7 && l.slice(0, 3).every(v => v === 1))]; }'''); ok('later acts weigh more: what the player suffers and how long they live, not what they suffer; the first three as they were', r == [[True] * 5, True], r)

    START = "const c = __c; c.play(1); clear(); c.G.packs.fill(true); c.W.doorOpen = true; c.P.inv = 0; c.P.crit = 0; c.G.zones.length = 0; go(0, -10);"
    r = js('() => { ' + START + '''FOE.sheet = { ...FOE.zealot, model: 'zealot', hp: 1e5, paper: true }; const at = (t, x, o) => c.mk(t, x, -14, 1, { spd: 0, dmg: 0, ...o }), z = at('zealot', 0, { hp: 1e5 }), s = at('sheet', 1), far = at('zealot', 5, { hp: 1e5 });
        const hp = c.P.hp; c.A.blaze(0, -14, 3, 2.02); c.step(75); const o = { foe: z.max - z.hp, paper: s.max - s.hp, far: far.max - far.hp, safe: c.P.hp === hp, over: !c.G.zones.some(q => q.kind === 'blaze') };
        clear(); c.G.shots.length = 0; c.P.hp = hp; c.P.ward = .5; c.A.blaze(0, -10, 3, .4); c.step(20); o.me = hp - c.P.hp; c.A.blaze(0, -10, 3, .4, { me: 0 }); c.step(20); o.spared = hp - c.P.hp === o.me; return o; }''')
    ok('fire hurts everyone in it, five times in two seconds', 200 < r['foe'] < 250 and r['over'], r); ok('paper burns three times as fast', 600 < r['paper'] < 750, r); ok('and nobody outside', r['far'] == 0 and r['safe'], r)
    ok('the player loses 14, less what protects them, or nothing where it says so', abs(r['me'] - 7) < 1e-6 and r['spared'], r)
    r = js('() => { ' + START + '''const e = c.mk('buried', 0, -14, 1, { awake: true, rise: 1, hp: 10 }), xp = c.P.xp, k = c.G.kills; c.A.blaze(0, -14, 2, .5); c.step(3); return [e.dead, !!e.fell, c.P.xp - xp, c.G.kills - k]; }''')
    ok('who dies in fire stays down, and pays', r == [True, False, 13, 1], r)

    FALLEN = START + "FOE.risen = { ...FOE.zealot, model: 'zealot', rises: true, tolls: true }; c.P.inv = 1e9; const e = c.mk('risen', 0, -14, 1, { awake: true, spd: 0, dmg: 0 }), k = c.G.kills; c.hurt(e, 1e4, null); "
    r = js('() => { ' + FALLEN + 'const fell = e.fell && !e.dead; c.step(330); const lies = e.down > 0 && !e.dead; c.step(60); return [fell, lies, e.dead, c.G.kills - k, c.P.xp]; }')
    ok('one who waits for the bell lies for twelve seconds, then dies and pays', r == [True, True, True, 1, 12], r)
    r = js('() => { ' + FALLEN + 'c.step(200); c.A.toll(); c.step(3); const up = !(e.down > 0) && !e.dead && Math.abs(e.hp - e.max * .4) < 1; c.hurt(e, 1e4, null); return [up, e.dead]; }')
    ok('the bell gets it up, once', r == [True, True], r)
    r = js('() => { ' + FALLEN + "go(0, 40); c.A.toll(); c.step(3); const deaf = e.down > 1; go(0, -10); const s = c.mk('cantor', 3, -14, 1, { awake: true, spd: 0, dmg: 0, song: 0 }); c.step(5); return [deaf, !(e.down > 0) && !e.dead]; }")
    ok('not from too far away; a cantor can wake it too', r == [True, True], r)
    r = js('() => { ' + FALLEN + 'c.hurt(e, 1e4, null, { rite: 1 }); return e.dead; }'); ok('a rite ends it where it lies', r, r)

    r = js('''() => { const c = __c; bare(1, 2); go(24, -191); const list = [-.9, 0, .9].map(x => c.mk('cantor', 24 + x, -203.9, 1, { awake: true, spd: 0, dmg: 0, cd: 1e9, song: 1e9 })).concat(c.mk('buried', 24, -203, 1, { awake: true, spd: 0, dmg: 0, cd: 1e9 })); c.step(90); return list.map(e => [e.x, e.z, c.A.inRoom(e.x, e.z)]); }''')
    ok('a crowd never pushes one of its own through a wall', all(q[2] for q in r), r)

    r = js('''() => { const c = __c, n = PACKS.length; PACKS.push({ at: () => false, u: [['zealot', 0, 30], ['templar', 1, 30, { hp: 800, sc: 1.4, link: 3 }]] }); c.play(1); const [a, b] = c.G.ents.filter(e => e.pack === n);
        const plain = a.hp === 64 && a.link === undefined; c.hurt(a, 1e6, null); c.save(); c.G.ents.length = 0; c.play(1, c.load(1)); const back = c.G.ents.filter(e => e.pack === n).map(e => [e.type, e.hp, e.max, e.sc, e.link, e.slot === n + '.1']); PACKS.pop(); return [plain, [b.hp, b.max, b.sc, b.link], back]; }''')
    ok('a pack can change one enemy, and a save keeps it', r[0] and r[1] == [800, 800, 1.4, 3] and r[2] == [['templar', 800, 800, 1.4, 3, True]], r)
    g.no_errors(); stop(srv)
done()
