"""How the player grows: the curve, the caps, what each sin gains the third time, and how it is offered and shown."""
from lib import *

with browser() as b:
    srv = serve(); g = Game(b, address(srv)); js = g.js
    # a player with given sins, alone in the nave; `foe` is a target that does nothing. Chance is off (`roll` is what it gives)
    js('''() => { const c = __c; window.roll = .5; const real = Math.random; window.alone = (cls, sins = {}, p = {}) => { Math.random = real; c.G.timers.length = c.G.ents.length = 0; c.G.paused = false; document.getElementById('dlg').hidden = true; c.play(cls); clear(); c.G.packs.fill(true); c.W.doorOpen = true; c.G.zones.length = c.G.shots.length = 0; go(0, -10); window.roll = .5; Math.random = () => window.roll;
          Object.assign(c.P, { crit: 0, leech: 0, inv: 0, dir: Math.PI }, p); c.P.sins = { ...sins }; return c.P; };
        window.foe = (z = -11.5, o = {}, x = 0) => c.mk('zealot', x, z, 1, { spd: 0, dmg: 0, hp: 1e6, ...o }); window.lost = e => e.max - e.hp;
        window.blow = () => { c.P.atk = -1; c.P.cool = 0; c.P.combo = 0; c.P.comT = 0; c.attack(); c.step(20); }; }''')

    r = js('''() => { const P = alone(0), out = [], need = []; P.xp = 0; for (let i = 0; i < 17; i++) { need.push(P.need); __c.A.gainXP(P.need); P.picks = 0; } return [need, P.lvl, P.sins]; }''')
    ok('below level 10 each level takes 32% more', r[0][:10] == [45, 69, 101, 143, 199, 273, 370, 498, 667, 890], r[0]); ok('from there 120 more', r[0][10:] == [890 + 120 * i for i in range(1, 8)] and r[1] == 18, r)
    ok('so the acts give the levels that were planned', js('() => [2756, 4661, 7222, 10112, 13076].map(xp => { let l = 1, n = 45; while (xp >= n) { xp -= n; n = NEED(l++, n); } return l; })') == [10, 12, 14, 16, 18])

    # caps: beyond them nothing changes, and what was gathered is kept
    r = js('''() => { const o = {}; let P = alone(0, {}, { crit: 2 }), e = foe(); window.roll = .74; __c.hurt(e, 100, P, { pl: 1 }); const a = lost(e); window.roll = .76; __c.hurt(e, 100, P, { pl: 1 }); o.crit = [a > 150, lost(e) - a < 150, P.crit];
        P = alone(0, {}, { leech: 3, hp: 10, max: 1000 }); e = foe(); __c.hurt(e, 100, P, { pl: 1 }); o.leech = [P.hp - 10, lost(e), P.leech];
        P = alone(0, {}, { ward: .1, max: 1000, hp: 1000 }); __c.hurt(P, 100, null); o.ward = [1000 - P.hp, P.ward]; P = alone(0, {}, { cdr: .01, mal: 100 }); __c.rite(0); o.cdr = [P.cds[0], P.cd[0], P.cdr]; return o; }''')
    ok('critical hits at most 75%', r['crit'] == [True, True, 2], r); ok('at most a quarter of the damage comes back as life', r['leech'][0] == r['leech'][1] / 4 and r['leech'][2] == 3, r); ok('at least 40% of a blow is felt', abs(r['ward'][0] - 40) < 1e-9 and r['ward'][1] == .1, r); ok('a rite takes at least 40% of its time to come back', abs(r['cdr'][0] - r['cdr'][1] * .4) < 1e-9 and r['cdr'][2] == .01, r)

    # each mortal sin, against the same sin taken twice
    W = "(cls, n) => { alone(cls, { Wrath: n }); const e = foe(cls === 2 ? -14 : -11.5), o = []; for (let i = 0; i < 6; i++) { const a = lost(e); blow(); __c.step(15); e.x = 0; e.kx = e.kz = 0; o.push(lost(e) - a); } return o; }"
    for cls, name in enumerate(('fallen', 'strigoi', 'apostate')):
        two, three = js(f'() => ({W})({cls}, 2)'), js(f'() => ({W})({cls}, 3)'); ok(f'wrath, {name}: every third strike hits half as hard again', min(two) > 0 and [round(b / a, 1) for a, b in zip(two, three)] == [1, 1, 1.5] * 2, (two, three))
    r = js('''() => { alone(0, { Wrath: 3 }); blow(); blow(); const far = foe(-11.5), near = foe(-11.8, {}, .8); blow(); const a = [lost(far), lost(near)]; blow(); blow(); const b = [lost(far) - a[0], lost(near) - a[1]]; blow(); return [a, b]; }''')
    ok('wrath: strikes at nothing do not count, and one strike counts once', 0 < r[0][0] == r[0][1] and r[1][0] == 2.5 * r[0][0], r)
    r = js("() => [2, 3].map(n => [.79, .81].map(k => { const P = alone(0, { Pride: n }), e = foe(); P.hp = P.max * k; __c.hurt(e, 100, P, { pl: 1 }); return lost(e); }))"); ok('pride: +20% while above 80% life', r == [[100, 100], [100, 120]], r)
    r = js('''() => [2, 3].map(n => { const P = alone(0, { Gluttony: n }, { max: 1000, hp: 100 }), o = []; for (const q of [.27, .3, .39, .41]) { __c.G.zones.length = 0; window.roll = q; __c.A.kill(foe(-30)); o.push(__c.G.zones.some(z => z.kind === 'orb')); }
        __c.G.zones.length = 0; __c.G.zones.push({ kind: 'orb', x: P.x, z: P.z, t: 5 }); P.hp = 100; __c.step(1); return [o, P.hp - 100]; })'''); ok('gluttony: more blood, worth twice as much', [a[0] for a in r] == [[True, False, False, False], [True, True, True, False]] and r[0][1] > 70 and abs(r[1][1] / r[0][1] - 2) < 1e-9, r)
    r = js("() => [2, 3].map(n => { const P = alone(0, { Envy: n }, { crit: 1, mal: 50 }), e = foe(); window.roll = .1; __c.hurt(e, 10, P, { pl: 1 }); const a = P.mal; window.roll = .9; __c.hurt(e, 10, P, { pl: 1 }); return [a, P.mal]; })"); ok('envy: a critical hit gives 4 malice', r == [[50, 50], [54, 54]], r)
    r = js("() => [2, 3].map(n => { const P = alone(0, { Sloth: n }, { inv: 1e9 }); return [-13.9, -14.1].map(z => { const e = foe(z, { awake: true, atk: 0, done: true, wind: 10 }); const a = e.atk; __c.step(10); e.dead = e.gone = true; return e.atk - a; }); })"); ok('sloth: a further 20% slower within 4 m', abs(r[1][0] / r[0][0] - .8) < 1e-6 and abs(r[1][1] / r[0][1] - 1) < 1e-6, r)
    r = js("() => [2, 3].map(n => { const P = alone(0, { Greed: n }, { mal: 27 }); __c.rite(0); const a = P.mal; P.cds = [0, 0]; P.atk = -1; P.mal = 26; __c.rite(0); return [a, P.mal]; })"); ok('greed: rites cost a quarter less', r == [[27, 26], [.75, 26]], r)
    r = js('''() => [2, 3].map(n => { let P = alone(0, { Lust: n }, { lust: 1 }); const mine = () => __c.G.ents.filter(e => !e.side && !e.dead && e.type === 'thrall'), o = []; for (let i = 0; i < 9; i++) __c.A.kill(foe(-30)); o.push(__c.G.ents.filter(e => !e.side && !e.dead).length, mine()[0].life);
        P = alone(2, { Lust: n }); __c.G.ents = __c.G.ents.filter(e => e.side); for (let i = 0; i < 5; i++) { P.mal = 100; P.cds = [0, 0]; P.atk = -1; __c.rite(0); __c.step(9); } o.push(mine().length); return o; })'''); ok('lust: two more may serve, for ten seconds longer', r == [[5, 14, 4], [7, 24, 6]], r)

    # the choice
    r = js('''() => { const P = alone(0, { Lust: 2, Wrath: 1, Pride: 3 }), seen = new Set(); let all = true; const real = (a => () => (a = a * 16807 % 2147483647) / 2147483647)(7); Math.random = real;
        for (let i = 0; i < 40; i++) { __c.A.gainXP(P.need); __c.step(20); const o = [...document.querySelectorAll('#opts button')]; const t = o.map(b => b.textContent); all &&= t.length === 3 && t.some(s => s.startsWith('Lust, and make it mortal') && s.includes('two more may serve you')); t.forEach(s => seen.add(s)); document.getElementById('dlg').hidden = true; __c.G.paused = false; }
        const t = [...seen]; return [all, t.length, t.some(s => s.startsWith('Wrath againAll')), t.some(s => s.startsWith('Pride againGain')), t.filter(s => s.includes('mortal')).length]; }'''); ok('a sin that stands at two is always offered, and says what it will do', r == [True, 7, True, True, 1], r)
    r = js('''() => { const P = alone(0, { Envy: 1 }); P.picks = 2; __c.save(); __c.play(0, __c.load(0)); clear(); __c.P.sins = { Envy: 1 }; const real = (a => () => (a = a * 16807 % 2147483647) / 2147483647)(9); Math.random = real; let n = 0;
        for (let i = 0; i < 60; i++) __c.step(1); __c.P.sins.Envy = 2; const first = title(); pick(0); __c.P.sins.Envy = 2; __c.step(10); return [first, title(), [...document.querySelectorAll('#opts b')].some(b => b.textContent === 'Envy, and make it mortal')]; }'''); ok('two owed at once: the second knows what the first was', r == ['Choose a sin', 'Choose a sin', True], r)
    r = js("() => { alone(0, { Wrath: 1, Envy: 2, Lust: 3, Sloth: 5 }); __c.step(1); return [...document.querySelectorAll('#sins span')].map(s => [s.textContent, s.children.length, s.className, s.getAttribute('aria-label')]); }")
    ok('pips count to three, and a mortal sin glows', r == [['Wrath', 1, '', 'Wrath, 1 of 3'], ['Envy', 2, '', 'Envy, 2 of 3'], ['Lust', 3, 'mortal', 'Lust, mortal'], ['Sloth', 3, 'mortal', 'Sloth, mortal']], r)
    ok('a new night starts with none', js("() => { alone(1); __c.step(1); return document.querySelectorAll('#sins span').length; }") == 0)
    g.no_errors(); stop(srv)
done()
