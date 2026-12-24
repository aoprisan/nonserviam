"""Tests the seventh act: the church by day, those who wait for the bell, the ray, the sun, the three altars, the stair, Old Mercy, the endings and the record, and saves."""
from lib import *

with browser() as b:
    game = Game(b, address(serve()), plain=True); pg, js = game.pg, game.js
    HERE = """() => { const c = __c; window.use = () => { const u = c.usable(); if (!u?.f) return ''; u.f(); return u.t; }; window.empty = (i, all) => { bare(i, 7); c.G.timers.length = 0; c.P.need = 1e9; if (all) { c.G.told.altars = { 0: all, 1: all, 2: all }; dress(c.A); } };
        window.me = () => { c.P.inv = 0; c.P.max = c.P.hp = 1e4; }; window.still = (t, x, z, o) => c.mk(t, x, z, 1, { awake: true, spd: 0, cd: 1e9, ...o }); window.at = i => { const q = c.W.altars[i]; go(q.x - Math.sign(q.x) * 2, q.z + (i ? 0 : 2)); };
        window.answer = (i, n) => { at(i); const t = use(); pick(n); return t; }; window.say = () => document.getElementById('say').textContent; window.up = i => { empty(i, 'left'); climb(c.A); c.P.inv = 1e9; c.step(40); return boss(); }; }"""
    def again(): game.reload(); js(HERE)
    def fresh(): js("() => { __c.G.mode = 'title'; }"); game.fresh(); js(HERE)
    js(HERE)
    r = js("() => { const c = __c; c.play(1); c.descend(7); c.step(3); const W = c.W; return [foes().length, W.church.visible, W.belfry.visible, W.sky.visible, W.sky.material.uniforms.uDay.value, W.altars.every(q => q.on), c.A.inRoom(0, 8), c.A.inRoom(0, -60), W.mist.visible]; }")
    ok('the church by day: 28 enemies, three lights, shut doors', r == [28, True, True, True, 1, True, False, False, False], r)
    ok('the first act is as it was', js("() => { __c.play(1); __c.step(3); return __c.W.sky.material.uniforms.uDay.value === 0 && __c.W.church.visible && !__c.W.belfry.visible && __c.W.sky.visible && __c.W.mist.visible; }"))

    # the bell, and those who wait for it
    r = js("() => { const c = __c; c.play(1); c.descend(7); c.P.inv = 1e9; const o = [c.W.strokes]; for (const e of foes()) e.spd = 0; c.step(190); o.push(c.W.strokes, say().includes('Somebody is ringing')); clear(); c.G.packs.fill(true); go(0, 23); c.step(2); o.push(c.W.strokes); return o; }"); ok('it rings on arrival, and again at the shrine', r == [0, 1, True, 2], r)
    DOWN = "const c = __c; empty(1); go(0, 30); const e = still('risen_zealot', 0, 27), k = c.G.kills, x = c.P.xp; c.hurt(e, 1e5, null); c.step(3); const lies = e.down > 0 && !e.dead;"
    r = js("() => { " + DOWN + " stroke(c.A, 5); c.step(5); const up = !(e.down > 0) && !e.dead && Math.abs(e.hp - e.max * .4) < 1; c.hurt(e, 1e5, null); return [lies, up, e.dead, c.G.kills - k]; }"); ok('one struck down gets up at a stroke, once', r == [True, True, True, 1], r)
    r = js("() => { " + DOWN + " c.step(330); const a = !!e.dead; c.step(40); return [lies, a, e.dead, c.P.xp - x]; }"); ok('with no stroke it dies after twelve seconds, and pays', r == [True, False, True, 60], r)
    r = js("() => { const c = __c; empty(1); go(0, 30); const e = still('risen_templar', 0, 27); c.hurt(e, 1e5, null, { rite: 1 }); return e.dead; }"); ok('a rite ends it at once', r)
    ok('a stroke is not struck twice', js("() => { const c = __c; empty(1); stroke(c.A, 5); stroke(c.A, 3); stroke(c.A, 5); return c.W.strokes; }") == 5)

    # the ray
    RAY = "how => { const c = __c; empty(1); go(0, 30); me(); const e = c.mk('monstrance', 0, 24, 1, { awake: true, spd: 0, cd: 0 }); let hits = 0, h = c.P.hp; for (let i = 0; i < 75; i++) { if (how === 'dash') c.P.inv = e.atk > .35 && e.atk < .95 ? 1 : 0; if (how === 'away' && e.atk > .1) c.P.z = 35; c.P.kx = c.P.kz = 0; c.step(1); if (e.atk < 0 && e.rayA !== undefined) e.cd = 1e9; if (c.P.hp < h) { hits++; h = c.P.hp; } } return [hits, 1e4 - h]; }"
    r = [js(RAY, h) for h in ('', 'dash', 'away')]; ok('the ray hits who stands still once, and nobody who dashes or is out of reach', r == [[1, 70], [0, 0], [0, 0]], r)

    # the sun
    BASK = "([left, x, z, inv]) => { const c = __c; empty(1); c.G.told.altars = Object.fromEntries([0, 1, 2].map(i => [i, i < left ? 'left' : 'out'])); dress(c.A); c.W.strokes = 7; go(x, z); me(); c.W.sunT = 0; const dark = []; for (let i = 0; i < 105; i++) { if (inv) c.P.inv = 1; c.step(1); if (i === 27) dark.push(1e4 - c.P.hp); } return [dark[0], +(1e4 - c.P.hp).toFixed(1), Math.round((1e4 - c.P.hp) / (14 * .75 ** left))]; }"
    r = js(BASK, [0, 3, -13.8, False]); ok('the light burns, after a second of warning', r[0] == 0 and r[2] in (6, 7), r); full = r[2]
    ok('not through a dash, nor beside the band', js(BASK, [0, 3, -13.8, True])[1] == 0 and js(BASK, [0, 3, -17.2, False])[1] == 0); r = [js(BASK, [n, 3, -13.8, False]) for n in (1, 2, 3)]; ok('every altar left burning makes it a quarter weaker', all(q[2] == full for q in r) and r[0][1] > r[1][1] > r[2][1], r)
    ok('the two sets take turns, in the sanctuary too', js("() => { const c = __c; empty(1, 'out'); c.W.strokes = 7; const o = []; for (const [z, t] of [[-13.8, 2], [-7.2, 5.5], [-13.8, 5.5], [-56.5, 2], [-63.5, 5.5]]) { go(3, z); c.W.sunT = t; o.push(inBand(sunny(c.A), c.P) !== undefined); } return o; }") == [True, True, False, True, True])
    r = js("() => { const c = __c; empty(1, 'out'); c.W.strokes = 7; go(3, -3.6); const e = still('risen_templar', 0, -13.8, { reach: 0 }), z = still('elect', 5, -13.8, { reach: 0 }); e.hp = z.hp = 100; const m = e.max; c.W.sunT = 1.01; c.step(60); return [(e.hp - 100) / m, z.hp]; }"); ok('it heals the risen, and nobody else', abs(r[0] - .06) < .004 and r[1] == 100, r)
    ok('there is none before the fourth stroke', js("() => { const c = __c; empty(1); c.G.told.altars = { 0: 'out' }; dress(c.A); c.W.strokes = 3; go(3, -3); c.W.sunT = 2; return sunny(c.A) === null; }"))

    # the altars
    ok('guarded first', js("() => { const c = __c; c.play(1); c.descend(7); c.P.inv = 1e9; at(0); return c.usable().no; }") == 1)
    GIVE = "([i, n, k]) => { const c = __c; empty(1); c.P.hp = 40; const p = { ...c.P }, t = answer(i, n); c.step(40); return [t, +(c.P[k] / p[k]).toFixed(3), +(c.P[k] - p[k]).toFixed(3), c.G.told.altars[i], c.W.altars[i].on, use()]; }"
    for i, n, k, want in [(0, 0, 'pow', 1.15), (0, 1, 'max', 40), (1, 0, 'rite', 1.25), (1, 1, 'ward', .88), (2, 0, 'crit', .12), (2, 1, 'leech', .05)]:
        r = js(GIVE, [i, n, k]); ok(f'altar {i}, {("put out", "left")[n]}: gives what it says, once', r[0] == 'Stand at the altar' and want in (r[1], r[2]) and r[3:] == [('out', 'left')[n], n == 1, ''], r)
    fresh(); r = js("() => { const c = __c, o = []; empty(1); const s = () => { c.step(40); o.push([c.W.strokes, c.A.inRoom(0, 8), c.A.inRoom(0, -60)]); }; answer(0, 1); s(); go(0, -14); s(); answer(2, 0); s(); answer(1, 1); s(); c.save(); return o; }"); ok('three answers open the way, each with its stroke', r == [[3, True, False], [4, True, False], [5, True, False], [6, True, True]], r)
    again(); js('() => { __c.play(1, __c.load(1)); __c.step(5); }'); r = js("() => [__c.G.told.altars, __c.W.strokes, __c.A.inRoom(0, -60), __c.W.altars.map(q => q.on), __c.W.sealOpen]"); ok('all of it survives a reload', r == [{'0': 'left', '1': 'left', '2': 'out'}, 6, True, [True, True, False], True], r)

    # the stair
    r = js("() => { const c = __c; empty(1, 'out'); go(-8.6, -69.5); const e = still('elect', 0, -60, { altar: 13 }); c.G.packs.fill(true); const b = c.usable()?.no; e.dead = e.gone = true; c.step(1); const t = use(); c.step(2); c.save(); return [b, t, c.P.z, c.W.strokes]; }"); ok('the stair opens when the last of them are dead', r == [1, 'Climb', -1008, 8], r)
    again(); js('() => { __c.play(1, __c.load(1)); __c.step(5); }'); r = js("() => [__c.P.z, __c.W.strokes, __c.W.belfry.visible, document.getElementById('ot').textContent]"); ok('a reload in the belfry begins in the belfry', r == [-1008, 8, True, 'Go up to the bell'], r)

    # Old Mercy
    USES = "([hp, all]) => { const c = __c, e = up(1), seen = {}; e.hp = e.max * hp; c.step(2); e.cd = 0; for (let i = 0; i < 2600 || i < 12000 && Object.keys(seen).length < all; i++) { c.P.x = 6 * Math.sin(i / 50); c.P.z = -1027 + 7 * Math.cos(i / 70); e.hp = e.max * hp; for (const q of foes()) if (q !== e && i % 200 === 0) q.dead = q.gone = true; if (e.atk >= 0) seen[e.mvk] = 1; c.tick(1 / 30); } return Object.keys(seen).sort().join(); }"
    r = [js(USES, [h, n]) for h, n in ((.9, 3), (.5, 4), (.2, 4))]; ok('she uses all she has in each phase', r == ['shafts,swing,toll', 'call,shafts,swing,toll', 'call,roll,shafts,toll'], r)
    DO = "([k, hp, x, z, move]) => { const c = __c, e = up(1); e.hp = e.max * hp; c.step(2); let n = 0; const P = c.P; do { me(); P.x = x; P.z = z; P.kx = P.kz = 0; c.G.zones.length = c.G.timers.length = 0; e.atk = -1; e.cd = 0; c.step(1); } while (e.mvk !== k && n++ < 900); me(); let hits = 0, h = P.hp, far = 0; c.G.sun = 0; for (let i = 0; i < 125; i++) { if (e.atk < 0) e.cd = 9; P.kx = P.kz = 0; if (move) { P.x = x + move; } else { P.x = x; P.z = z; } if (sunny(c.A)) c.W.sunT = 0; c.step(1); far = Math.max(far, Math.hypot(e.x, e.z + 1027)); if (P.hp < h) { hits++; h = P.hp; } } return [hits, Math.round(1e4 - P.hp), +far.toFixed(1), e.x, e.z]; }"
    r = js(DO, ['swing', .9, 0, -1020, 0]); ok('the bell swings out and back, and hits once on its way', r[1] == 72 and 11 < r[2] < 11.3 and abs(r[4] + 1027) < .5, r); r = js(DO, ['swing', .9, 0, -1020, 5]); ok('not who leaves the lane', r[1] == 0, r)
    r = js(DO, ['toll', .9, 0, -1020, 0]); ok('her ring is felt once', r[:2] == [1, 48], r)
    r = js("() => { const c = __c, e = up(1), s = c.W.ringer.rig.root, z = s.position.z, L = () => foes().filter(q => q.tolls).length; e.hp = e.max * .5; c.step(2); const a = [e.ph3, !!sunny(c.A) || c.P.z > -1014]; e.hp = e.max * .2; c.step(3); a.push(e.ph3, c.W.strokes, say().includes('The ninth')); const q = still('risen_zealot', 5, -1022, { reach: 0 }); c.hurt(q, 1e5, null); a.push(q.down > 0); e.hand = .05; c.step(5); a.push(q.down > 0, s.position.z === z, c.W.rope.visible); return a; }")
    ok('light at two thirds; at one third the ninth stroke, and then a small bell that wakes them', r == [2, True, 3, 9, True, True, False, True, False], r)
    r = js("() => { const c = __c, e = c.G.boss; c.P.inv = 0; c.P.hp = 1; c.hurt(c.P, 1e6, null); c.step(100); const a = [!!c.G.boss, c.P.z, c.W.strokes, foes().length]; c.P.inv = 1e9; const b = boss(); a.push(b.ph3, b.hp === b.max); return a; }"); ok('a death goes back to the stair, and she is whole', r == [False, -1008, 8, 0, 1, True], r)
    ok('the hush after the ninth stroke is only then', js("() => { const c = __c, e = up(1), a = ACT[7].hush(c.A); e.hp = e.max * .2; c.step(3); return [a, ACT[7].hush(c.A)]; }") == [False, True])

    # the end
    fresh(); js("() => { const c = __c; up(0); c.G.told.letter = 'keep'; c.hurt(c.G.boss, 1e6, null); c.save(); }"); ok('she cracks', js('__c.G.mode') == 'won'); again(); js('() => { __c.play(0, __c.load(0)); }')
    ok('closing the game there comes back to her, with the letter first', js("until('The ringer', 90)") and 'She breaks the seal' in pg.inner_text('#dp') and len(pg.query_selector_all('#opts button')) == 1, js('title()')); js('pick(0)'); js("until('The ringer', 30)"); ok('then the rope', js("[__c.G.told.letter, document.querySelectorAll('#opts button').length]") == ['read', 3])
    fresh(); TOLD = {'letter': 'read', 'line': 'stand', 'doors': {'0': 'break', '1': 'break', '2': 'break'}}
    for i, who in enumerate(['fallen', 'strigoi', 'apostate']):
        for n, k in enumerate(['ring', 'end', 'leave']):
            for full in (True, False):
                r = js("""([i, n, told]) => { const c = __c; empty(i); c.G.timers.length = 0; c.G.mercy = told ? 'spare' : ''; c.G.cell = told ? 'ask' : ''; c.G.told = told || {}; c.save(); const had = !!c.load(i); c.G.chair = 1; c.G.time = 100 + n; ACT[7].end(c.A); pick(n); c.step(20); const o = [had, title(), document.getElementById('dp').textContent, c.load(i), document.querySelectorAll('#opts button').length, n === 1 ? CL[i].end : ENDS[CL[i].id][['ring', '', 'leave'][n]]]; pick(0); return o; }""", [i, n, TOLD if full else None])
                lines = ['On the hill road a novice', 'weeps with relief.', 'answered, with a nod.', 'keeping your place.', 'mending doors.']; at = [r[2].find(q) for q in lines]
                if not (r[0] and r[1] == 'Compline is over' and r[2].startswith(r[5]) and r[3] is None and r[4] == 1 and (at == sorted(at) and at[0] > 0 if full else r[2].startswith(r[5] + ' You reached level') and max(at) < 0)): ok(f'{who}, {k}, {"all" if full else "nothing"} chosen', False, r)
    ok('three endings for each, with what was chosen and without; the save goes', True)
    r = js("() => JSON.parse(localStorage.getItem('nonserviam.record'))"); ok('the record holds them', all(sorted(r['seen'][w]) == ['cut', 'leave', 'ring'] and r['best'][w]['time'] == 100 for w in ('fallen', 'strigoi', 'apostate')), r)
    ok('a village that nobody woke, and one half broken', js("() => [{ 0: 'speak' }, { 0: 'speak', 1: 'break' }, {}].map(doors => REMEMBERED[2]({ doors }))") == ['In the village they say that somebody knocked.', '', ''])
    ok('a record that cannot be read counts as none', js("() => { localStorage.setItem('nonserviam.record', '{\"v\":1,\"seen\":3'); const c = __c; empty(0); c.A.finish('ring'); c.step(20); pick(0); const r = JSON.parse(localStorage.getItem('nonserviam.record')); return r.seen.fallen.join(); }") == 'ring')
    ok('the time played is saved', js("() => { const c = __c; empty(1); c.G.time = 500; c.step(30); c.save(); c.play(1, c.load(1)); return Math.round(c.G.time); }") == 501)
    ok('a new night begins in the dark', js("() => { __c.G.mode = 'title'; __c.play(1); __c.step(3); return __c.G.act === 1 && !__c.W.strokes && !__c.G.time < 1 && __c.W.altars.every(q => q.on); }"))
    game.no_errors()
done()
