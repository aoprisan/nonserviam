"""How dark the night is: chosen at the start, changed in the pause menu, kept in the save."""
from lib import *

with browser() as b:
    srv = serve(); g = Game(b, address(srv)); js = g.js; pg = g.pg
    js('''() => { const c = __c; window.start = (...a) => { c.G.timers.length = c.G.ents.length = 0; c.G.boss = null; c.play(...a); return c; };
        window.wound = (act, n) => { c.P.inv = 0; c.P.ward = 1; c.P.max = c.P.hp = 1000; c.hurt(c.P, n, null); return 1000 - c.P.hp; };
        window.lives = () => c.G.ents.filter(e => e.side && !e.dead).map(e => [e.type, e.max, e.hp]); }''')

    # what it does, in every act, to everyone
    r = js('''() => { const bad = []; let n = 0; for (const act of [1, 2, 3]) { const see = d => { start(0, null, d); if (act > 1) __c.descend(act); const m = lives(); clear(); __c.W.doorOpen = __c.W.sealOpen = __c.W.gateOpen = __c.W.bridge = true; __c.A.G.packs.fill(true); go(BOSS[act].x, BOSS[act].at); const B = boss(); return [...m, [B.type, B.max, B.hp]]; };
        const a = see('compline'), b = see('vespers'); n += a.length; a.forEach(([t, m, h], i) => { if (b[i][0] !== t || Math.abs(b[i][1] - m * .85) > 1e-6 || Math.abs(b[i][2] - h * .85) > 1e-6) bad.push([act, t, m, b[i]]); }); } return [n, bad]; }''')
    ok('vespers: every enemy and boss has 85% of its life', r[0] > 60 and not r[1], r)
    r = js("() => ['compline', 'vespers'].map(d => { start(0, null, d); const a = wound(1, 100), s = __c.mk('thrall', 0, 30, 0, { hp: 500 }); __c.hurt(s, 100, null); const e = __c.mk('templar', 0, 30, 1); __c.hurt(e, 100, null); return [a, 500 - s.hp, s.max, e.max - e.hp]; })")
    ok('vespers: 70% of the damage, to the player and to servants', abs(r[0][0] - 100) < 1e-9 and abs(r[1][0] - 70) < 1e-9 and 90 <= r[0][1] <= 110 and 63 <= r[1][1] <= 77, r); ok('what serves the player has its whole life, and the faithful feel every blow', r[1][2] == 500 and r[1][3] >= 90, r)
    ok('without a choice it is compline', js("() => { start(0); return __c.G.diff; }") == 'compline')

    # the title
    pg2 = Game(b, address(srv), (900, 500)); q = pg2.pg; pick = lambda n: (q.wait_for_timeout(480), q.click(f'#opts button:nth-child({n})'))
    names = lambda: pg2.js("() => [...document.querySelectorAll('#opts b')].map(b => b.textContent)")
    q.click('#begin'); ok('a new night asks, the usual one first', q.inner_text('#dh') == 'How dark is the night?' and names() == ['Compline', 'Vespers', 'Not yet'], names())
    pick(3); ok('"Not yet" goes back to the title', q.is_visible('#title') and pg2.js('__c.G.mode') == 'title' and q.is_hidden('#dlg'))
    q.click('#begin'); pick(2); ok('vespers begins', pg2.js("() => [__c.G.mode, __c.G.diff].join()") == 'play,vespers')
    q.click('#stop'); ok('the pause menu says which', names() == ['Go on', 'Settings', 'Save and load', 'Difficulty', 'Leave'] and 'This is Vespers' in q.inner_text('#dp'), names()); pick(5); ok('the title says which night waits', q.inner_text('#begin') == 'Continue at level 1, Vespers', q.inner_text('#begin'))
    q.click('#begin'); ok('continuing does not ask, and keeps it', pg2.js("() => [__c.G.mode, __c.G.diff].join()") == 'play,vespers'); q.click('#stop'); pick(5)
    q.click('#anew'); pick(2); pick(3); ok('changing your mind keeps the save', pg2.js("() => !!__c.load(0) || !!__c.load(1) || !!__c.load(2)")); q.click('#anew'); pick(2); pick(1); ok('a new night may be darker', pg2.js("() => [__c.G.mode, __c.G.diff, __c.P.lvl].join()") == 'play,compline,1')

    # the pause menu
    q.click('#stop'); ok('the pause menu offers it', names() == ['Go on', 'Settings', 'Save and load', 'Difficulty', 'Leave'], names()); pick(4); ok('with the nights that are open, this one marked', q.inner_text('#dh') == 'How dark is the night?' and names() == ['Back', 'Vespers', 'Compline: now'] and pg2.js("document.querySelector('#opts .on b').textContent") == 'Compline: now', names())
    q.keyboard.press('Escape'); ok('Esc goes back a step', q.inner_text('#dh') == 'The night holds still'); q.keyboard.press('Escape'); ok('Esc changes nothing', pg2.js("() => [__c.G.diff, __c.G.paused].join()") == 'compline,false')
    before = pg2.js("() => { const e = __c.G.ents.find(e => e.side); e.hp = e.max / 2; e.awake = false; return [e.max, __c.G.ents.filter(e => e.side).length]; }"); q.click('#stop'); pick(4); pick(2)
    r = pg2.js("() => { const e = __c.G.ents.find(e => e.side); return [e.max, e.hp / e.max, __c.G.diff, __c.G.paused, __c.load(__c.G.sel) && (__c.save(), __c.load(__c.G.sel).diff)]; }"); ok('lowered: the living keep their share of life, and it is saved', abs(r[0] - before[0] * .85) < 1e-6 and abs(r[1] - .5) < 1e-6 and r[2:] == ['vespers', False, 'vespers'], (before, r))
    q.click('#stop'); pick(4); pick(3); r = pg2.js("() => { const e = __c.G.ents.find(e => e.side); __c.save(); return [e.max, e.hp / e.max, __c.G.diff, __c.G.paused, __c.load(__c.G.sel).diff]; }"); ok('and raised again, as it was before', abs(r[0] - before[0]) < 1e-6 and abs(r[1] - .5) < 1e-6 and r[2:] == ['compline', False, 'compline'], (before, r))
    pg2.no_errors(); q.close()

    # saves
    r = js('''() => { start(0, null, 'vespers'); __c.save(); const k = 'nonserviam.save.fallen', s = JSON.parse(localStorage.getItem(k)), o = [s.diff]; for (const d of [undefined, 'matins', 'toString', 3]) { localStorage.setItem(k, JSON.stringify({ ...s, diff: d })); start(0, __c.load(0)); o.push(__c.G.diff, lives()[0][1]); }
        localStorage.setItem(k, JSON.stringify(s)); start(0, __c.load(0)); o.push(__c.G.diff, lives()[0][1]); start(1); o.push(__c.G.diff); return o; }''')
    ok('an old save, or one with a name this game does not know, is compline', r[:1] == ['vespers'] and r[1:9] == ['compline', 64] * 4, r); ok('vespers is kept, and does not reach the next night', r[9:] == ['vespers', 54.4, 'compline'], r)
    r = js("() => { start(0, null, 'vespers'); __c.descend(2); return [__c.G.diff, __c.load(0).diff]; }"); ok('it lasts through the acts', r == ['vespers', 'vespers'], r)

    # tenebrae and the penances
    r = js("() => ['compline', 'tenebrae'].map(d => { start(0, null, d); const a = wound(1, 100), m = __c.mk('templar', 0, 30, 1).max; clear(); __c.W.doorOpen = __c.W.sealOpen = true; __c.G.packs.fill(true); go(0, BOSS[1].at); return [a, m, boss().max]; })"); ok('tenebrae: 125% of the damage, 120% of the life, bosses too', all(abs(b / a - k) < 1e-6 for a, b, k in zip(r[0], r[1], (1.25, 1.2, 1.2))), r)
    PEN = "pen => { start(0, null, 'compline', pen); __c.P.need = 1e9; const e = __c.mk('templar', 0, 30, 1), b = [e.spd, e.wind]; let orbs = 0; for (let i = 0; i < 60; i++) { const q = __c.mk('zealot', 5, 30, 1); __c.hurt(q, 1e5, null); orbs += __c.G.zones.filter(z => z.kind === 'orb').length; __c.G.zones.length = 0; } clear(); __c.W.doorOpen = __c.W.sealOpen = true; __c.G.packs.fill(true); __c.G.falls = 5; go(0, BOSS[1].at); return [...b, orbs, boss().max]; }"
    no, fast, vigil, haste, every = (js(PEN, p) for p in ([], ['fast'], ['vigil'], ['haste'], ['fast', 'vigil', 'haste']))
    ok('fast: no blood, and nothing else', no[2] > 5 and fast[2] == 0 and fast[:2] == no[:2] and fast[3] == no[3], (no, fast)); ok('vigil: a boss is whole after five defeats', no[3] < vigil[3] == 4000 and vigil[:2] == no[:2] and vigil[2] > 0, (no, vigil))
    ok('haste: 15% faster, feet and arms', abs(haste[0] / no[0] - 1.15) < 1e-6 and abs(no[1] / haste[1] - 1.15) < 1e-6 and haste[3] == no[3] and haste[2] > 0, (no, haste)); ok('all three together', every[:2] == haste[:2] and every[2] == 0 and every[3] == 4000, every)
    r = js('''() => { start(0, null, 'tenebrae', ['haste', 'fast']); __c.save(); const k = 'nonserviam.save.fallen', s = JSON.parse(localStorage.getItem(k)), o = [s.pen.join()]; for (const pen of [s.pen, undefined, 'fast', { a: 1 }, ['fast', 'x', 'fast', 3]]) { localStorage.setItem(k, JSON.stringify({ ...s, pen })); start(0, __c.load(0)); o.push(__c.G.pen.join()); } start(0); return [...o, __c.G.pen.join()]; }'''); ok('they are saved; an old save has none, and the next night starts without', r == ['haste,fast', 'fast,haste', '', '', '', 'fast', ''], r)
    g.no_errors(); stop(srv)

    # what the title knows: endings, the best night, and what they open
    srv2 = serve(); t = Game(b, address(srv2), (390, 780)); q = t.pg; begin = lambda: q.click('#begin'); names = lambda: t.js("() => [...document.querySelectorAll('#opts b')].map(b => b.textContent)"); pick = lambda n: (q.wait_for_timeout(480), q.click(f'#opts button:nth-child({n})'))
    LIT = "() => [...document.querySelectorAll('#tabs button')].map(b => [...b.querySelectorAll('i')].map(x => x.classList.contains('red') ? 'r' : x.classList.contains('lit') ? 'l' : '.').join(''))"
    END = "([i, k, act, pen, time]) => { const c = __c; c.play(i, null, 'compline', pen); c.descend(act); c.G.timers.length = 0; c.G.time = time; c.A.finish(k); c.step(20); const s = document.getElementById('dp').textContent; window.pick(0); return s.includes('Tenebrae'); }"
    ok('five dark candles each, and no line, at first', t.js(LIT) == ['.....'] * 3 and q.is_hidden('#rec'))
    ok('an ending of the third act lights one, and opens nothing', t.js(END, [0, 'sit', 3, [], 60]) is False and t.js(LIT) == ['l....', '.....', '.....'], t.js(LIT)); begin(); ok('so the night is as dark as before', names() == ['Compline', 'Vespers', 'Not yet'], names()); pick(3)
    ok('the first ending of the last act says what it opens', t.js(END, [1, 'back', 7, [], 5400]) is True and t.js(END, [1, 'ring', 7, ['fast', 'vigil'], 4430]) is False and t.js(END, [1, 'leave', 7, ['fast', 'vigil', 'haste'], 9000]) is False)
    ok('red is only for all three penances', t.js(LIT) == ['l....', '..llr', '.....'], t.js(LIT)); q.click('#tabs button:nth-child(2)'); ok('the shortest night counts', q.inner_text('#rec') == '3 of 5 endings, best level 1, shortest night 1 h 14 min', q.inner_text('#rec')); ok('and is read out', q.get_attribute('#tabs button:nth-child(2)', 'aria-label') == 'The Strigoi, 3 of 5 endings seen')
    q.click('#tabs button:nth-child(1)'); ok('a night left in the middle has no time', q.inner_text('#rec') == '1 of 5 endings, best level 1', q.inner_text('#rec')); t.reload(); ok('it is all there after a reload', t.js(LIT) == ['l....', '..llr', '.....']); q.click('#tabs button:nth-child(1)')
    begin(); ok('now anyone may choose tenebrae', names() == ['Compline', 'Vespers', 'Tenebrae', 'Not yet'], names()); pick(3); ok('and is asked for a penance', names() == ['Begin without', 'Fast', 'Vigil', 'Haste', 'Not yet'], names())
    pick(4); pick(2); pick(3); ok('any mix', names() == ['Begin, with Fast, Vigil and Haste', 'Fast: taken', 'Vigil: taken', 'Haste: taken', 'Not yet'], names()); pick(3); ok('and one can be put back', names()[0] == 'Begin, with Fast and Haste', names()); pick(1); ok('the night begins with them', t.js("() => [__c.G.mode, __c.G.diff, __c.G.pen.join()]") == ['play', 'tenebrae', 'fast,haste'])
    q.click('#stop'); ok('the pause menu says so', 'This is Tenebrae, with Fast and Haste.' in q.inner_text('#dp') and 'Difficulty' in names(), q.inner_text('#dp')); pick(4); ok('tenebrae is on the list once it is open', names() == ['Back', 'Vespers', 'Compline', 'Tenebrae: now'], names()); pick(1); pick(5); ok('the title says which night waits', q.inner_text('#begin') == 'Continue at level 1, Tenebrae', q.inner_text('#begin'))
    ok('a broken record is as none', t.js("""() => ['{"v":1,"seen":{"fallen":5,"strigoi":["x",3]},"red":7,"best":{"fallen":"a"}}', '[]', 'null'].map(s => { localStorage.setItem('nonserviam.record', s); document.querySelector('#tabs button').click(); return document.getElementById('rec').hidden && !document.querySelector('.wicks .lit'); })""") == [True] * 3)
    for w, h, large in ((390, 780, 0), (320, 568, 0), (360, 640, 1), (780, 360, 0), (640, 320, 0)):
        q.set_viewport_size({'width': w, 'height': h}); r = t.js("""large => { localStorage.setItem('nonserviam.record', JSON.stringify({ v: 1, seen: { strigoi: ENDINGS }, best: { strigoi: { lvl: 24, time: 4430 } } })); localStorage.setItem('nonserviam.save.strigoi', localStorage.getItem('nonserviam.save.fallen')); document.documentElement.classList.toggle('large', !!large); document.querySelectorAll('#tabs button')[1].click(); const b = s => document.querySelector(s).getBoundingClientRect(); return [b('#title header').bottom <= b('#pick').top + 1, b('#pick').bottom <= innerHeight, b('#rec').height > 0]; }""", large); ok(f'the title fits {w}x{h}{", large text" if large else ""}', r == [True] * 3, r)
    t.no_errors(); stop(srv2)
done()
