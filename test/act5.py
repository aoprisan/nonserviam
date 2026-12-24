"""Tests the fifth act: the floor that burns in time, those who are chained, hooked and lit, the ride, the line, the Stoker, and saves."""
from lib import *

with browser() as b:
    game = Game(b, address(serve()), plain=True); pg, js = game.pg, game.js
    HERE = """() => { const c = __c; window.use = () => { const u = c.usable(); if (!u?.f) return ''; u.f(); return u.t; }; window.empty = i => { bare(i, 5); c.P.need = 1e9; c.W.fires = []; };
        window.me = () => { c.P.inv = 0; c.P.max = c.P.hp = 1e4; c.P.kx = c.P.kz = 0; }; window.still = (t, x, z, o) => c.mk(t, x, z, 1, { awake: true, spd: 0, cd: 1e9, ...o }); /* one who only stands there */
        window.land = () => { Object.assign(c.W.ride, { state: 2, n: 9 }); }; }"""
    def again(): game.reload(); js(HERE)
    def fresh(): js("() => { __c.G.mode = 'title'; }"); game.fresh(); js(HERE)
    js(HERE)
    js('() => { __c.play(1); __c.descend(5); __c.step(3); }'); ok('the act is populated and shown', js('() => foes().length === 16 && __c.W.pit.visible && !__c.W.church.visible && !__c.W.archive.visible'), js('foes().length'))

    # the floor
    LANE = "([i, z, t]) => { const c = __c; empty(i); me(); go(0, z); me(); erupt(c.A, 'terrace', 0); c.P.ward = 1; c.step(t); return 1e4 - c.P.hp; }"
    r = [js(LANE, [1, -638, 40]), js(LANE, [1, -638, 70]), js(LANE, [1, -634, 70])]; ok('a lane warns first, burns for 40, once, and only where it is', r[0] == 0 and abs(r[1] - 40) < .01 and r[2] == 0, r)
    ok('not one who dashes through', js("() => { const c = __c; empty(1); go(0, -638); me(); erupt(c.A, 'terrace', 0); c.step(40); c.P.inv = .8; c.step(23); return c.P.hp === 1e4; }"))
    r = js("() => { const c = __c; empty(1); go(0, -634); const p = still('penitent', 2, -638), k = still('jailer', -3, -638); c.G.diff = 'compline'; erupt(c.A, 'terrace', 0); c.step(70); return [p.max - p.hp, k.max - k.hp]; }"); ok('and the others for 90', all(80 <= n <= 100 for n in r), r)
    r = js("() => { const c = __c, seen = []; empty(1); c.W.beat = { k: '', t: 0, i: 0 }; go(0, -634); let was = null; for (let i = 0; i < 420; i++) { c.step(1); const f = c.W.fires.at(-1); if (f && f !== was) { was = f; seen.push([f.i, i / 30]); } } return seen; }"); ok('the sets take turns, 3.2 seconds apart', [q[0] for q in r[:4]] == [0, 1, 0, 1] and all(abs(b2[1] - a[1] - 3.2) < .08 for a, b2 in zip(r, r[1:])), r)
    ok('in the mouth nothing burns by itself', js("() => { const c = __c; empty(1); land(); go(0, -748.5); c.W.fires = []; c.step(200); return !c.W.fires.length; }"))

    # chained together
    r = js("() => { const c = __c; empty(1); go(0, -632.6); const a = still('penitent', -2, -634, { link: 'z', spd: 3 }), b = still('penitent', 2, -634, { link: 'z', spd: 3 }), f = b.spd, w = b.wind; c.hurt(a, 100, null); const o = [a.max - a.hp, b.max - b.hp]; c.hurt(a, 1e3, null); o.push(a.dead, b.dead); empty(1); const d = still('penitent', -2, -634, { link: 'y' }), e = still('penitent', 2, -634, { link: 'y' }), v = e.wind; e.spd = 3; d.hp = 1; e.hp = e.max; c.hurt(d, 10, null); o.push(!!d.dead, !!e.dead, +(e.spd / 3).toFixed(2), +(e.wind / v).toFixed(2)); return o; }")
    ok('what hits one hits both, by half', all(44 <= n <= 56 for n in r[:2]) and r[0] == r[1], r); ok('both can die of it', r[2:4] == [True, True], r); ok('who is left is faster', r[4:] == [True, False, 1.3, .75], r)
    r = js("() => { const c = __c; empty(1); go(0, -632); const a = still('penitent', -6, -634, { link: 'z' }), b = still('penitent', 6, -634, { link: 'z' }); c.step(1); const far = b.x - a.x, n = c.A; c.step(60); return [far, b.x - a.x]; }"); ok('the chain is five metres and pulls', r[0] > 11.7 and 4.5 < r[1] < 5.6, r)

    # the hook
    HOOK = "d => { const c = __c; empty(1); go(0, -633); me(); const k = c.mk('jailer', 0, -640, 1, { awake: true, spd: 0, cd: 0 }); c.W.beat.t = 1e9; const o = { was: Math.hypot(c.P.x - k.x, c.P.z - k.z) }; for (let i = 0; i < 60; i++) { if (d && k.atk > .4 && k.atk < .55) c.P.inv = .2; c.step(1); if (!o.lane && k.throws) o.lane = true; if (k.atk < 0 && o.lane) break; } o.now = Math.hypot(c.P.x - k.x, c.P.z - k.z); o.hp = 1e4 - c.P.hp; return o; }"
    r = js(HOOK, False); ok('a hook pulls the player in', r.get('lane') and r['was'] > 6 and r['now'] < 2.6 and abs(r['hp'] - 62 * .4) < 1, r); r = js(HOOK, True); ok('unless they are dashing', r.get('lane') and r['now'] > 6 and r['hp'] == 0, r)

    # those who go off
    r = js("() => { const c = __c; empty(1); c.W.beat.t = 1e9; go(0, -634); me(); c.G.zones = []; const n = still('scribe', 1.6, -634.5), k = c.mk('cinder', 0, -635.6, 1, { awake: true, cd: 0 }), x = c.P.xp; c.step(60); return { dead: k.dead, me: 1e4 - c.P.hp, near: n.max - n.hp, xp: c.P.xp - x }; }"); ok('a cinder hurts both sides, the other one twice', r['dead'] and abs(r['me'] - 64) < .01 and 110 < r['near'] < 145 and r['xp'] == 0, r)
    r = js("() => { const c = __c; empty(1); c.W.beat.t = 1e9; go(0, -634); me(); const k = c.mk('cinder', 0, -635.6, 1, { awake: true, cd: 0 }), x = c.P.xp; c.step(10); c.hurt(k, 1e4, null); c.step(60); return [k.dead, 1e4 - c.P.hp, c.P.xp - x]; }"); ok('killed first it does not, and pays', r == [True, 0, 44], r)
    fresh()

    # the ride
    js('empty(1)'); ok('the far shore is shut', js("() => { const c = __c; go(0, -690); c.step(3); return !c.A.inRoom(0, -698) && c.A.inRoom(0, -668) && c.G.cp.z === -670; }"), js('__c.G.cp')); ok('nothing burns on the deck yet', js('() => { __c.W.fires = []; __c.step(120); return !__c.W.fires.length; }'))
    r = js("""() => { const c = __c, o = { waves: [], fires: new Set() }; o.t = use(); c.step(1); o.shut = !c.A.inRoom(0, -668); c.P.x = 0; c.P.z = -684; let n = 0; for (let i = 0; i < 2085; i++) { c.step(1); for (const f of c.W.fires) o.fires.add(f.room + f.i); if (c.W.ride.n > n) { n = c.W.ride.n; o.waves.push([Math.round(c.W.ride.t), foes().filter(e => e.ride).length]); if (n < 4) clear(); } }
        o.fires = [...o.fires].sort(); c.step(60); o.wait = [c.W.ride.state, c.W.ride.t, c.A.objective ? '' : document.getElementById('ot').textContent]; clear(); c.step(3); o.end = [c.W.ride.state, c.A.inRoom(0, -698), c.A.inRoom(0, -668), c.G.cp.z]; return o; }""")
    ok('cutting the chain starts it, and shuts the way back', r['t'] == 'Cut the chain' and r['shut'], r); ok('four waves', r['waves'] == [[4, 2], [20, 2], [38, 3], [54, 3]], r); ok('three lanes of the deck burn', r['fires'] == ['barge0', 'barge1', 'barge2'], r); ok('it lands only when the deck is clear', r['wait'] == [1, 70, 'Clear the deck'] and r['end'] == [2, True, False, -695], r)
    js('() => { __c.step(1); __c.save(); }'); again(); js('() => { __c.play(1, __c.load(1)); __c.step(2); }'); ok('after a reload the ride is done', js('[__c.W.ride.state, __c.G.cp.z, __c.P.z < -694]') == [2, -695, True], js('[__c.W.ride, __c.G.cp]'))
    fresh(); r = js("() => { const c = __c; empty(1); go(0, -668); go(0, -689); use(); c.step(150); const n = foes().length; c.save(); const s = c.load(1).st[5].ride; c.P.inv = 0; c.P.hp = 1; c.hurt(c.P, 1e6, null); c.step(100); return [n, s, c.W.ride.state, foes().length, Math.round(c.P.z), c.A.inRoom(0, -668), c.A.inRoom(0, -698), use()]; }"); ok('death on the river begins it again from the jetty', r == [2, 0, 0, 0, -670, True, False, ''], r)
    ok('servants come aboard', js("() => { const c = __c; empty(2); go(0, -671); c.P.mal = 100; c.rite(0); c.step(20); go(0, -689); for (const e of c.G.ents) if (!e.side) { e.x = 0; e.z = -668; } use(); return c.G.ents.filter(e => !e.side && !e.dead).every(e => e.z < -680); }"))

    # the line
    fresh(); r = js("() => { const c = __c; c.play(1); c.descend(5); c.P.inv = 1e9; land(); go(0, -711); const u = c.usable(), a = [u.t, !!u.no]; clear(); c.step(1); a.push(c.usable().t); return a; }"); ok('the line can be looked at once its keepers are dead', r == ['Clear the way first', True, 'Look at the line'], r)
    ok('as many stand there as were killed, up to forty', js("() => { const c = __c; c.G.kills = 7; c.step(1); const a = c.W.line.count; c.G.kills = 90; c.step(1); return a === 7 && c.W.line.count === 40; }"))
    for i, (k, stat) in enumerate([('open', 'ward'), ('burn', 'pow'), ('stand', 'leech')]):
        fresh(); was = js(f"() => {{ empty({i}); land(); __c.G.kills = 30; go(0, -711); return __c.P.{stat}; }}"); r = [js('use()'), js('title()')]; js(f'pick({i})'); js('__c.step(3)'); now = js(f'__c.P.{stat}')
        ok(f'the line, {k}', r == ['Look at the line', 'Everyone from tonight'] and abs(now - [was * .88, was * 1.18, was + .05][i]) < 1e-9 and js('use()') == '', [r, was, now]); ok(f'{k}: the way through them is {"shut" if i == 2 else "open"}', js('__c.W.lineOb.every(o => Math.abs(o.x) < 20)') == (i == 2))
        again(); js(f'() => {{ __c.play({i}, __c.load({i})); __c.step(2); }}'); ok(f'{k}: kept', js(f'() => __c.P.{stat} === {now} && __c.G.told.line === "{k}" && __c.P.z === -709'), js('[__c.G.told, __c.P.z]'))
    js("() => { __c.step(200); dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); }"); ok('the pause menu tells of it', 'You stood with them' in pg.inner_text('#got'), pg.inner_text('#got')); js("() => { __c.G.dlgAt = -1e9; document.querySelector('#opts button').click(); }")

    # the Stoker
    fresh(); js("() => { empty(1); land(); boss(); window.kinds = {}; }"); ok('the Stoker', js('__c.G.boss.type') == 'stoker' and 'who was first' in pg.inner_text('#boss'))
    js("() => { const c = __c; let i = 0; for (const [ph, least, all] of [[1, 1200, 3], [2, 1700, 4], [3, 1900, 5]]) for (let n = 0; n < least || n < 9000 && Object.keys(kinds[ph] || {}).length < all; n++, i++) { /* he picks by chance: wait until he has shown all he has in a phase */ const b = c.G.boss; if (!n && ph > 1) b.hp = b.max * (ph > 2 ? .3 : .6); if (b.atk >= 0) (kinds[b.ph3] ||= {})[b.mvk] = 1; if (i % 150 === 0) { for (const e of foes()) if (!e.boss) e.dead = e.gone = true; c.P.x = i % 450 ? 0 : 6; c.P.z = i % 450 ? b.z + 3 : -749; } c.tick(1 / 30); } }")
    r = js('Object.values(kinds).map(k => Object.keys(k).sort())'); ok('he uses everything he has, some of it later', r == [['coals', 'shovel', 'stoke'], ['cinders', 'coals', 'shovel', 'stoke'], ['cinders', 'coals', 'door', 'shovel', 'stoke']], r)
    r = js("""() => { const c = __c, b = c.G.boss, o = {}; clearFoes(); b.x = 0; b.z = -764; b.hp = b.max * .3; b.open = 0; b.atk = .2; b.mvk = 'shovel'; b.dur = 1.6; b.done = false; go(5, -764); const k = c.mk('cinder', 3, -764, 1, { awake: true, cd: 0 }); for (let i = 0; i < 60 && !k.dead; i++) { b.atk = .1; c.step(1); } o.dead = k.dead; o.open = b.open; const h = b.hp; c.hurt(b, 1000, null); o.more = h - b.hp; c.step(60); o.still = b.atk === -1 && b.x === 0; c.step(40); o.over = b.open <= 0; return o; }""".replace('clearFoes()', "foes().forEach(e => { if (!e.boss) e.dead = e.gone = true; })"))
    ok('a cinder beside him opens him for three seconds', r['dead'] and 2.8 < r['open'] <= 3 and 1250 < r['more'] < 1550 and r['still'] and r['over'], r)
    r = js("() => { const c = __c; c.P.inv = 0; c.P.hp = 1; c.hurt(c.P, 1e6, null); c.step(100); return [!!c.G.boss, c.W.fires.length, c.P.z, c.W.ride.state]; }"); ok('death there returns to the throat, not the river', r == [False, 0, -730, 2], r)
    js("() => { const c = __c; c.P.inv = 1e9; boss(); const x = c.P.xp, l = c.P.lvl; c.hurt(c.G.boss, 1e6, null); window.paid = c.P.lvl > l || c.P.xp > x; }"); ok('he dies and pays', js('paid && __c.G.mode === "won"')); ok('the shaft is next', js("until('The way up', 400)") and js('__c.load(1).act') == 6, js('title()')); js("() => { __c.G.mode = 'title'; }"); game.fresh(); again()
    ok('a new night begins at the graveyard', js("() => { __c.play(1); __c.step(3); return __c.G.act === 1 && !__c.W.ride.state && !__c.W.fires.length && !Object.keys(__c.G.told).length; }"))
    game.no_errors()
done()
