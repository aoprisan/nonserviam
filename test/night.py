"""How dark the night is: chosen at the start, lowered in the pause menu and never raised, kept in the save."""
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
    q.click('#stop'); ok('there is nothing lower', names() == ['Go on', 'Settings', 'Leave'] and 'This is Vespers' in q.inner_text('#dp'), names()); pick(3); ok('the title says which night waits', q.inner_text('#begin') == 'Continue at level 1, Vespers', q.inner_text('#begin'))
    q.click('#begin'); ok('continuing does not ask, and keeps it', pg2.js("() => [__c.G.mode, __c.G.diff].join()") == 'play,vespers'); q.click('#stop'); pick(3)
    q.click('#anew'); pick(2); pick(3); ok('changing your mind keeps the save', pg2.js("() => !!__c.load(0) || !!__c.load(1) || !!__c.load(2)")); q.click('#anew'); pick(2); pick(1); ok('a new night may be darker', pg2.js("() => [__c.G.mode, __c.G.diff, __c.P.lvl].join()") == 'play,compline,1')

    # the pause menu
    q.click('#stop'); ok('the pause menu offers it', names() == ['Go on', 'Settings', 'Lower to Vespers', 'Leave'], names()); pick(3); ok('and asks again', q.inner_text('#dh') == 'Lower to Vespers?' and names() == ['Stay with Compline', 'Lower to Vespers'], names())
    q.keyboard.press('Escape'); ok('Esc changes nothing', pg2.js("() => [__c.G.diff, __c.G.paused].join()") == 'compline,false')
    before = pg2.js("() => { const e = __c.G.ents.find(e => e.side); e.hp = e.max / 2; e.awake = false; return [e.max, __c.G.ents.filter(e => e.side).length]; }"); q.click('#stop'); pick(3); pick(2)
    r = pg2.js("() => { const e = __c.G.ents.find(e => e.side); return [e.max, e.hp / e.max, __c.G.diff, __c.G.paused, __c.load(__c.G.sel) && (__c.save(), __c.load(__c.G.sel).diff)]; }"); ok('lowered: the living keep their share of life, and it is saved', abs(r[0] - before[0] * .85) < 1e-6 and abs(r[1] - .5) < 1e-6 and r[2:] == ['vespers', False, 'vespers'], (before, r))
    pg2.no_errors(); q.close()

    # saves
    r = js('''() => { start(0, null, 'vespers'); __c.save(); const k = 'nonserviam.save.fallen', s = JSON.parse(localStorage.getItem(k)), o = [s.diff]; for (const d of [undefined, 'tenebrae', 'toString', 3]) { localStorage.setItem(k, JSON.stringify({ ...s, diff: d })); start(0, __c.load(0)); o.push(__c.G.diff, lives()[0][1]); }
        localStorage.setItem(k, JSON.stringify(s)); start(0, __c.load(0)); o.push(__c.G.diff, lives()[0][1]); start(1); o.push(__c.G.diff); return o; }''')
    ok('an old save, or one with a name this game does not know, is compline', r[:1] == ['vespers'] and r[1:9] == ['compline', 64] * 4, r); ok('vespers is kept, and does not reach the next night', r[9:] == ['vespers', 54.4, 'compline'], r)
    r = js("() => { start(0, null, 'vespers'); __c.descend(2); return [__c.G.diff, __c.load(0).diff]; }"); ok('it lasts through the acts', r == ['vespers', 'vespers'], r)
    g.no_errors(); stop(srv)
done()
