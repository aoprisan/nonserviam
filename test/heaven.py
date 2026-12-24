"""Tests the third act: the choirs, the gaze, its creatures, the player's double, the endings and saves."""
from lib import *

with browser() as b:
    game = Game(b, address(serve())); pg, js, again = game.pg, game.js, game.reload
    js('() => { __c.play(0); __c.descend(3); __c.step(3); }'); ok('the act is populated and shown', js('() => foes().length === 16 && __c.W.heaven.visible && !__c.W.church.visible && !__c.W.crypt.visible'), js('foes().length'))

    # the gaze
    js('() => { const c = __c; bare(0, 3); go(0, -343); c.G.gz = c.GAZE - .2; c.P.inv = 0; c.P.hp = c.P.max; c.step(12); }'); ok('the sun burns whoever stands in the open', js('__c.P.hp < __c.P.max'))
    js('() => { const c = __c, s = c.W.shades[0]; go(s.x, s.z); c.P.hp = c.P.max; c.G.gz = c.GAZE - .2; c.P.inv = 0; c.step(12); }'); ok('and not whoever stands behind a stone', js('__c.P.hp === __c.P.max'))
    ok('every shade can be stood in', js('() => __c.W.shades.every(s => { go(s.x, s.z + .3); __c.W.bridge = true; __c.step(2); __c.W.bridge = false; return __c.shaded(__c.P); })'))

    # creatures
    ok('a hollow goes off after it dies', js("() => { const c = __c; c.P.inv = 0; go(0, -310); c.P.hp = c.P.max; const h = c.mk('hollow', 1, -310, 1, { awake: true }); c.hurt(h, 1e5, null); c.P.xp = 0; const a = c.P.hp; c.step(50); return h.dead && a === c.P.max && c.P.hp < a; }"))
    ok('a wheel runs the player down', js("() => { const c = __c; clear(); go(0, -310); c.P.hp = c.P.max = 1e5; const w = c.mk('wheel', 0, -316, 1, { awake: true, cd: .1 }); let hit = 0; for (let i = 0; i < 500 && !hit; i++) { c.tick(1 / 30); if (c.P.hp < 1e5 - 30) hit = 1; } clear(); c.P.inv = 1e9; return hit === 1; }"))

    # the choirs
    ok('there is no way to the chair yet', js('() => { const c = __c; go(0, -355); c.G.yaw = 0; c.inp.jy = -1; c.step(60); c.inp.jy = 0; return c.P.z > -357.1; }'), js('__c.P.z'))
    js('() => { const c = __c; go(-33.5, -343); c.usable().f(); c.step(150); }'); r = js('[__c.W.hymns[0].p, foes().length]'); ok('speaking makes progress and brings company', r[0] > .15 and r[1] > 0, r)
    js('() => { go(-28, -343); __c.step(60); }'); ok('leaving the circle loses it', js('__c.W.hymns[0].p') < r[0], js('__c.W.hymns[0].p'))
    js('() => { const c = __c; go(-33.5, -343); c.P.inv = 0; c.P.max = 100; c.hurt(c.P, 1e6, null); c.step(100); }'); ok('dying starts it over', js('() => { const h = __c.W.hymns[0]; return h.state === 0 && h.p === 0 && !foes().length; }'))
    for i in range(2):
        js(f'() => {{ const c = __c, h = c.W.hymns[{i}]; c.P.inv = 1e9; go(h.x - Math.sign(h.x) * 2, h.z); c.usable().f(); }}'); ok(f'choir {i + 1} falls silent and gives its gift', js(f'() => until(__c.W.hymns[{i}].name, 900) && !foes().length'), js('title()')); js('pick(0)'); js('__c.step(60)')
        if i == 0: again(); js('() => { const c = __c; c.play(0, c.load(0)); c.step(2); clear(); c.G.packs.fill(true); }'); ok('it is remembered', js('__c.G.act === 3 && __c.W.hymns.map(h => h.state).join()') == '2,0' and not js('__c.W.bridge'), js('__c.W.hymns.map(h => h.state)'))
    ok('the bridge is there', js('() => { const c = __c; go(0, -355); c.G.yaw = 0; c.inp.jy = -1; c.step(80); c.inp.jy = 0; return c.W.bridge && c.P.z < -362; }'), js('__c.P.z'))

    # the double, as each character, through every phase
    for i, k in enumerate(['fallen', 'strigoi', 'apostate']):
        js(f'() => {{ const c = __c; bare({i}, 3); c.W.bridge = true; go(0, -379); c.step(120); window.kinds = {{}}; }}'); ok(f'{k}: the double is the player', js('__c.G.boss.type') == 'mirror_' + k)
        js("() => { const c = __c; for (let i = 0; i < 2600 || i < 12000 && Object.keys(kinds).length < 4; i++) { if (title()) pick(0); const b = c.G.boss; if (b.atk >= 0) kinds[b.mvk] = 1; if (i === 900) b.hp = b.max * .6; if (i === 1700) b.hp = b.max * .3; if (i % 150 === 0) { c.P.x = i % 300 ? 6 : 0; c.P.z = i % 300 ? -378 : -392; } c.tick(1 / 30); } }")
        ok(f'{k}: it uses everything it has', sorted(js('Object.keys(kinds)')) == ['fan', 'flurry', 'lunge', 'rite'], js('kinds'))
        js('() => { __c.hurt(__c.G.boss, 1e6, null); }'); ok(f'{k}: the chair is offered', js("until('The empty chair')")); js(f'pick({i % 2})'); js("until('Compline is over', 60)")
        ok(f'{k}: an ending, with the save still there', js('title()') == 'Compline is over' and ['It fits him', 'pulls it apart', 'He sits'][i] in pg.inner_text('#dp') and js(f'__c.load({i}).chair') == 1, pg.inner_text('#dp')); js('pick(0)'); ok(f'{k}: rising again clears it', js('__c.G.mode') == 'title' and js(f'__c.load({i})') is None)
    # the player dies first, and a servant finishes the double
    js('() => { const c = __c; bare(2, 3); c.W.bridge = true; go(0, -379); c.step(120); c.P.inv = 0; c.hurt(c.P, 1e6, null); c.step(10); c.hurt(c.G.boss, 1e6, null); c.step(100); }')
    ok('a boss killed while the player is dead stays beaten', js('__c.G.mode === "won" && !__c.P.dead && __c.P.hp === __c.P.max'), js('[__c.G.mode, __c.P.dead]'))
    ok('and the end is still offered', js("until('The empty chair')")); js('pick(0)'); js("until('Compline is over', 60)"); js('() => { __c.save(); dispatchEvent(new Event("pagehide")); __c.G.dirty = true; __c.step(3); pick(0); __c.step(3); dispatchEvent(new Event("pagehide")); }')
    ok('and a night given up is not written again', js('__c.load(2)') is None, js('[title(), __c.load(2)]'))
    # the chair is not the end for those who get up
    for i, (way, picks) in enumerate([('sit', [0, 1]), ('smash', [1, 1]), ('back', [2])]):
        js(f"() => {{ const c = __c; bare({i}, 3); Object.assign(c.P, {{ pow: 3, max: 321, sins: {{ Wrath: 2 }} }}); c.G.mercy = 'turn'; c.G.brother = c.mk('zealot', 0, -376, 0, {{ neutral: true }}); c.A.arm(c.G.brother); c.W.hymns.forEach(h => h.state = 2); c.W.bridge = true; go(0, -379); c.step(120); c.hurt(c.G.boss, 1e6, null); until('The empty chair'); dispatchEvent(new Event('pagehide')); }}"); again()
        js(f'() => {{ __c.play({i}, __c.load({i})); __c.step(20); }}'); ok(f'{way}: closed at the chair, there is nobody to fight', js('() => __c.G.act === 3 && !foes().length && !__c.G.boss && __c.P.z < -390'), js('[__c.G.act, foes().length, __c.P.z]')); ok(f'{way}: and the choice is still there', js("until('The empty chair', 60)") and not js('__c.G.boss'))
        for n in picks: js(f'pick({n})'); js('__c.step(15)')
        ok(f'{way}: the way behind the chair', js('title()') == 'Behind the chair' and js(f'(s => [s.act, s.told.chair, s.chair].join())(__c.load({i}))') == f'4,{way},0', js(f'[title(), __c.load({i})]')); js('pick(0)'); js('__c.step(2)')
        ok(f'{way}: act 4, with everything the player had', js("() => { const { G, P, W } = __c, n = G.ents.filter(e => !e.side); return G.act === 4 && G.mode === 'play' && W.archive.visible && P.pow === 3 && P.max === 321 && P.sins.Wrath === 2 && n.length === 1 && n[0].max === 754; }"), js('[__c.G.act, __c.P.max, __c.G.ents.filter(e => !e.side).map(e => e.max)]')); js("() => { __c.G.mode = 'title'; }"); game.fresh()
    ok('the next night can be saved', js('() => { __c.play(2); __c.step(1); __c.save(); return !!__c.load(2); }')); game.fresh()
    ok('a new night begins at the graveyard', js('() => { __c.play(1); __c.step(3); return __c.G.act === 1 && __c.W.church.visible && !__c.W.heaven.visible && !__c.W.bridge && __c.W.hymns.every(h => !h.state); }'))
    game.no_errors()
done()
