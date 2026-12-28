"""Tests the fourth act: paper that shuts the way, lanterns, fire, the creatures of the archive, the letter, the Recorder, and saves."""
from lib import *

with browser() as b:
    game = Game(b, address(serve()), plain=True); pg, js = game.pg, game.js
    HERE = """() => { const c = __c; window.north = (x, z, n = 45) => { go(x, z); c.G.yaw = 0; c.inp.jy = -1; c.step(n); c.inp.jy = 0; return c.P.z; };
        window.use = () => { const u = c.usable(); if (!u) return ''; u.f(); return u.t; }; window.hold = () => { c.G.lantern = 1; }; window.empty = i => { bare(i, 4); c.P.need = 1e9; until('A vow'); pick(1); c.step(1); /* no choice of sins comes between */ }; }"""
    def again(): game.reload(); js(HERE)
    js(HERE)
    js('() => { __c.play(1); __c.descend(4); __c.step(3); }'); ok('the act is populated and shown', js('() => foes().length === 20 && __c.W.archive.visible && !__c.W.church.visible && !__c.W.heaven.visible'), js('foes().length'))

    # the vow: asked once on the way in, and again if the game is closed before the answer
    js('__c.step(60)'); ok('a vow is asked for', js('title()') == 'A vow' and js('__c.G.vows.join()') == '0,0', js('title()')); js('__c.save()'); again(); js('() => { __c.play(1, __c.load(1)); }'); ok('and again after a reload', js("until('A vow')")); js('pick(1)'); js('__c.step(3)'); again(); js('() => { __c.play(1, __c.load(1)); }')
    ok('once answered it is kept', js("() => { const c = __c; c.P.inv = 1e9; for (let i = 0; i < 90; i++) { if (title()) return false; c.step(1); } return c.G.vows.join() === '2,0'; }"), js('[title(), __c.G.vows]')); js("() => { __c.step(1); dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); }"); ok('and told in the pause menu', 'Fed' in pg.inner_text('#got')); js("() => { __c.G.dlgAt = -1e9; document.querySelector('#opts button').click(); }")
    # what each vow does to the first rite, against the rite without one
    RITE = '''([i, v, d]) => { const c = __c; empty(i); for (const e of c.G.ents) e.dead = e.gone = true; c.G.vows = [v, 0]; c.P.crit = 0; c.P.leech = 0; c.P.max = 1e4; c.P.hp = 1000; const z = c.mk('scribe', c.P.x, c.P.z - d, 1, { awake: true, spd: 0, cd: 1e9, hp: 1e6 }); c.P.mal = 100; c.rite(0); c.step(9); const o = { one: z.max - z.hp, bats: c.G.shots.length, mine: c.G.ents.filter(e => !e.side && !e.dead).map(e => [e.type, Math.round(e.max), +(e.dmg / c.P.pow).toFixed(1)]) }; c.step(110); o.all = z.max - z.hp; o.healed = c.P.hp - 1000;
        for (let k = 0; k < 4; k++) { c.P.cds = [0, 0]; c.P.mal = 100; c.rite(0); c.step(25); } o.most = c.G.ents.filter(e => !e.side && !e.dead).length; clear(); return o; }'''
    js('() => { window.chance = Math.random; Math.random = () => .5; }') # every blow in the middle of its range: by chance a weaker one can equal a stronger
    a, n, f, w = [js(RITE, x) for x in ([0, 0, 4], [0, 1, 4], [0, 1, 7.4], [0, 2, 3])]; js('() => { Math.random = chance; }'); ok('Further: a longer reach, a weaker fire', 0 < n['one'] < a['one'] and f['one'] > 0 and js(RITE, [0, 0, 7.4])['one'] == 0, [a, n, f]); ok('Longer: it goes on burning', a['one'] == a['all'] and 50 < w['all'] - w['one'] < 100, w)
    a, n, f = [js(RITE, [1, v, 4]) for v in (0, 1, 2)]; ok('A cloud: thirteen bats', [a['bats'], n['bats']] == [9, 13], [a, n]); ok('Fed: they bring life back', a['healed'] == 0 and f['healed'] >= 9 and f['healed'] % 3 == 0, [a, f])
    a, n, f = [js(RITE, [2, v, 9]) for v in (0, 1, 2)]; ok('A third: three weaker, six at most', [len(a['mine']), len(n['mine'])] == [2, 3] and n['mine'][0] == ['thrall', 139, round(11 * 2.1 * .8, 1)] and [a['most'], n['most']] == [4, 6], [a, n]); ok('A captain: one, much stronger', f['mine'] == [['captain', 522, 46.2]] and f['most'] == 2, f)
    js("() => { __c.G.mode = 'title'; }"); game.fresh(); again()

    # three falls of paper, each a shut room; a lantern opens it
    js('empty(1)')
    for i, (room, x, z, end) in enumerate([('turnA', 22, -472, -474.1), ('turnB', -22, -496, -498.1), ('wicket', 0, -519.5, -522.1)]):
        ok(f'{room}: paper shuts the way', js(f'north({x}, {z})') >= end, js('__c.P.z')); js(f'go({x}, {z})'); ok(f'{room}: and does not burn by itself', js('use()') == '')
        js('hold()'); ok(f'{room}: with a lantern it does', js('use()') == 'Set fire to it' and js('__c.G.lantern') == 0); ok(f'{room}: but not at once', js(f'north({x}, {z}, 30)') >= end); js('__c.step(60)')
        ok(f'{room}: then it is open, and remembered from there', js(f'() => __c.W.falls[{i}].burnt && __c.G.cp.x === {x} && !__c.W.fallM[{i}].visible') and js(f'north({x}, {z})') < end - 1, js('[__c.P.z, __c.G.cp]'))

    js("() => { __c.G.mode = 'title'; }"); game.fresh(); again()
    r = js("""() => { const c = __c; empty(1); go(20, -468); const m = c.mk('proctor', 21, -467, 1, { awake: true, spd: 0, cd: 1e9 }); const none = use(); c.hurt(m, 1e6, null); c.step(2); const lies = c.G.lamps.length, a = use(), l = c.G.lantern, told = c.G.told.lamp, again = use();
        go(22, -472); const b = use(); c.step(90); return [none, lies, a, l, told, again, b, c.W.falls[0].burnt]; }"""); ok('a dead proctor leaves his lantern, and it opens the way', r == ['', 1, 'Take the lantern', 1, 'yes', '', 'Set fire to it', True], r)
    ok('left lying it goes out', js("() => { const c = __c, m = c.mk('proctor', 5, -468, 1, { awake: true, spd: 0, cd: 1e9 }); c.hurt(m, 1e6, null); go(12, -468); c.step(560); const a = c.G.lamps.length; c.step(60); return a === 1 && !c.G.lamps.length; }"))

    # nobody is left without a way on
    r = js("() => { const c = __c; empty(1); c.W.falls.forEach(f => f.burnt = f.id < 1); c.G.lantern = 0; go(-16, -493); c.step(200); const a = foes().length; c.step(70); return [a, foes().map(e => e.type)]; }"); ok('with no proctor and no lantern, one comes', r == [0, ['proctor']], r)
    ok('only one', js('() => { __c.step(400); return foes().length; }') == 1)
    r = js("() => { const c = __c; clear(); c.G.lamps = []; c.mk('proctor', 0, -514, 1, { cd: 1e9 }); go(-16, -493); c.step(270); return foes().length; }"); ok('one behind the paper is no help', r == 2, r)
    r = js("() => { const c = __c; clear(); c.G.lamps = []; c.mk('proctor', 20, -493, 1, { cd: 1e9 }); go(-16, -493); c.step(270); return foes().length; }"); ok('one on this side is', r == 1, r)

    # fire on the ground
    r = js("""() => { const c = __c, o = {}; empty(1); c.G.lantern = 1; c.step(1); o.icon = getComputedStyle(document.getElementById('carry')).display !== 'none'; const d = c.W.drifts[0]; go(d.x + 2, d.z); c.P.inv = 0; c.P.hp = c.P.max; const f = c.mk('folio', d.x, d.z + 1, 1, { awake: true, spd: 0, cd: 1e9 }), z = c.mk('scribe', d.x - 1.5, d.z, 1, { awake: true, spd: 0, cd: 1e9 }); o.t = use(); c.step(1); o.me = c.P.max - c.P.hp; c.step(40); o.folio = f.dead; o.scribe = z.dead; o.spent = c.G.lantern === 0 && d.burnt; c.step(200); o.gone = !c.W.driftM[0].visible; c.P.hp = c.P.max; c.P.inv = 1e9; c.G.lantern = 1; o.once = use(); return o; }""")
    ok('a pile of paper is a weapon', r['t'] == 'Set fire to it' and r['folio'] and not r['scribe'] and r['spent'], r); ok('the lantern shows beside the objective while it is held', r['icon'] and js('() => { __c.G.lantern = 0; __c.step(1); return getComputedStyle(document.getElementById("carry")).display === "none"; }'), r); ok('for both sides', abs(r['me'] - 14) < .01, r); ok('and only once', r['gone'] and r['once'] == '', r)
    r = js("() => { const c = __c; empty(0); c.W.falls.forEach(f => f.burnt = false); c.W.drifts.forEach(d => d.burnt = false); go(22, -470); c.P.mal = 100; c.rite(0); c.step(100); const a = c.W.falls[0].burnt; go(16, -468.5); c.P.dir = 0; c.P.mal = 100; c.step(200); c.rite(0); c.step(12); return [a, c.W.drifts[1].burnt, c.W.drifts[0].burnt]; }"); ok('the Fallen needs no lantern', r == [True, True, False], r)
    r = js("() => { const c = __c; c.W.falls.forEach(f => f.burnt = f.id < 1); c.step(200); go(-22, -492); c.mk('scribe', -22, -496.5, 1, { awake: true, spd: 0, cd: 1e9, hp: 1e6 }); c.P.dir = Math.PI; c.P.mal = 100; c.rite(1); c.step(110); return c.W.falls[1].burnt; }"); ok('nor for the wave', r, js('__c.P.dir'))
    r = js("() => { const c = __c; empty(2); c.W.falls.forEach(f => f.burnt = false); go(22, -470); for (const i of [0, 1]) { c.P.mal = 100; c.rite(i); c.step(100); } return c.W.falls[0].burnt; }"); ok('the others do', not r)

    # creatures
    r = js("() => { const c = __c; empty(1); go(10, -468); c.mk('scribe', 16, -468, 1, { awake: true, cd: 0 }); let n = 0; for (let i = 0; i < 90 && !n; i++) { c.step(1); n = c.G.shots.filter(s => s.side).length; } return [n, new Set(c.G.shots.map(s => Math.atan2(s.vx, s.vz).toFixed(2))).size, c.G.shots[0].dmg]; }"); ok('a scribe sends three at once', r[:2] == [3, 3] and abs(r[2] - 38 * .7) < .1, r)
    ok('a folio dives at the player', js("() => { const c = __c; clear(); c.G.shots.forEach(s => s.life = 0); c.P.max = c.P.hp = 1e5; c.P.inv = 0; c.mk('folio', 5, -468, 1, { awake: true, cd: 0 }); c.step(150); const hit = c.P.hp < 1e5; c.P.inv = 1e9; return hit; }"))
    ok('its sheets are few', js("() => { let n = 0; for (const e of foes()) e.rig.root.traverse(m => n += m.geometry ? m.geometry.attributes.position.count / 3 : 0); return n > 50 && n <= 600; }"))
    ok('servants are stronger here', js("() => { const c = __c; empty(2); c.G.vows = [0, 0]; for (const e of c.G.ents) e.dead = e.gone = true; c.P.mal = 100; c.rite(0); c.step(12); const e = c.G.ents.find(e => e.type === 'thrall'); return Math.abs(e.max - 60 * 2.9) < 1; }"))

    # the letter
    for i, (k, stat) in enumerate([('open', 'pow'), ('burn', 'rite'), ('keep', 'max')]):
        was = js(f"() => {{ empty({i}); __c.G.told = {{}}; go(-34, -492.3); return __c.P.{stat}; }}"); r = [js('use()'), js('title()')]; js(f'pick({i})'); js('__c.step(3)'); now = js(f'__c.P.{stat}')
        ok(f'the letter, {k}', r == ['Read the label', 'A letter, returned to nobody'] and abs(now - (was * [1.18, 1.25][i] if i < 2 else was + 45)) < 1e-6 and js('use()') == '', [r, was, now]); again(); js(f'() => {{ __c.play({i}, __c.load({i})); __c.step(1); }}'); ok(f'{k}: kept', js(f'() => __c.P.{stat} === {now} && __c.G.told.letter === "{k}" && __c.P.x < -30'), js('__c.G.told'))
    js("() => { __c.step(200); dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); }"); ok('the pause menu tells of it', 'You kept it sealed' in pg.inner_text('#got'), pg.inner_text('#got')); js("() => { __c.G.dlgAt = -1e9; document.querySelector('#opts button').click(); __c.G.mode = 'title'; }"); game.fresh(); again()

    # saves
    js("() => { const c = __c; empty(1); c.G.lantern = 1; go(22, -472); use(); c.step(100); c.G.lantern = 1; go(9, -469); use(); c.step(2); c.G.lantern = 1; go(-22, -496); use(); c.step(3); c.save(); }"); again(); js('() => { __c.play(1, __c.load(1)); __c.step(2); }')
    r = js('[__c.W.falls.map(f => f.burnt), __c.W.drifts.filter(d => d.burnt).length, __c.G.lantern, __c.G.act]'); ok('what burned is burned, what was burning is not', r == [[True, False, False], 1, 0, 4], r)
    ok('a save from the last act before this one still loads', js("() => { const s = JSON.parse(localStorage.getItem('nonserviam.save.strigoi')); for (const k of ['st', 'told']) delete s[k]; localStorage.setItem('nonserviam.save.strigoi', JSON.stringify(s)); return !!__c.load(1); }")); js("() => { __c.G.mode = 'title'; }"); game.fresh(); again()

    # the Recorder
    js("() => { const c = __c; empty(1); c.W.falls.forEach(f => f.burnt = true); boss(); window.kinds = {}; }"); ok('the Recorder', js('__c.G.boss.type') == 'recorder' and 'filed it' in pg.inner_text('#boss'))
    js("() => { const c = __c; for (let i = 0; i < 2600 || i < 12000 && Object.keys(Object.assign({}, ...Object.values(kinds))).length < 5; i++) { if (title()) pick(0); const b = c.G.boss; if (b.atk >= 0) (kinds[b.ph3] ||= {})[b.mvk] = 1; if (i === 700) b.hp = b.max * .6; if (i === 1600) b.hp = b.max * .3; if (i % 150 === 0) { for (const e of foes()) if (!e.boss) e.dead = e.gone = true; c.P.x = i % 300 ? 6 : 0; c.P.z = i % 300 ? -536 : -550; } c.tick(1 / 30); } }")
    r = js('Object.keys(Object.assign({}, ...Object.values(kinds)))'); ok('he uses everything he has', sorted(r) == ['file', 'recall', 'stamp', 'sweep', 'volley'], js('kinds')); ok('and calls his folios only later', 'recall' not in js('Object.keys(kinds[1])'), js('kinds'))
    ok('he is alive through it', js('() => !__c.G.boss.dead && __c.G.boss.ph3 === 3'))
    r = js("() => { const c = __c, b = c.G.boss; for (const e of foes()) if (!e.boss) e.dead = e.gone = true; const d = c.W.drifts[11]; d.burnt = false; b.x = d.x + 1; b.z = d.z; b.hp = b.max * .3; b.held = 0; b.atk = .2; b.mvk = 'sweep'; go(-9, -553.5); c.G.lantern = 1; const t = use(); c.step(1); const a = [t, b.atk, b.held > 1.8]; c.step(45); a.push(b.atk === -1, b.x === d.x + 1, b.hp < b.max * .3); c.step(20); a.push(b.held <= 0); return a; }"); ok('fire stops him, and holds him for two seconds', r == ['Set fire to it', -1, True, True, True, True, True], r)
    r = js("() => { const c = __c, o = []; go(-13, -536.5); c.G.lantern = 0; c.W.lamps[0].used = false; o.push(use(), c.G.lantern, use()); c.G.lantern = 0; o.push(use()); c.P.inv = 0; c.P.hp = 1; c.hurt(c.P, 1e6, null); c.step(100); o.push(c.W.lamps.some(l => l.used), c.W.drifts.slice(9).some(d => d.burnt), !!c.G.boss, c.P.z > -520); return o; }"); ok('the four lamps and piles are there again for the next attempt', r == ['Take the lantern', 1, '', '', False, False, False, True], r)
    js("() => { const c = __c; c.P.inv = 1e9; boss(); const x = c.P.xp, l = c.P.lvl; c.hurt(c.G.boss, 1e6, null); window.paid = c.P.lvl > l || c.P.xp > x; }"); ok('he dies and pays', js('paid && __c.G.mode === "won"')); ok('the chute is next', js("until('The chute', 400)") and js('__c.load(1).act') == 5, js('title()')); js("() => { __c.G.mode = 'title'; }"); game.fresh(); again()
    ok('a new night begins at the graveyard', js("() => { __c.play(1); __c.step(3); return __c.G.act === 1 && __c.W.falls.every(f => !f.burnt) && __c.W.drifts.every(d => !d.burnt) && !Object.keys(__c.G.told).length; }"))
    game.no_errors()
done()
