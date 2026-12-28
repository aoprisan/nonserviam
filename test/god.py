"""God mode (?god): no blow takes life, rites are free, and real saves and records are left alone."""
from lib import *

KEYS = "() => Object.fromEntries(Object.keys(localStorage).filter(k => /save|kept|start|record/.test(k)).map(k => [k, localStorage.getItem(k)]))"
HIT = "() => { const c = __c, P = c.P; c.G.timers.length = 0; P.inv = 0; P.hp = 50; c.hurt(P, 1e6, null); const o = [P.hp, c.G.mode, P.hitT > 0]; P.mal = 0; P.cds = [0, 0]; P.atk = -1; c.rite(0); o.push(P.cds[0] > 0, P.mal); return o; }"

with browser() as b:
    g = Game(b, address(serve())); js = g.js
    js("() => { __c.play(0); __c.P.lvl = 5; __c.descend(2); }"); r = js(HIT); ok('without it a blow kills, and a rite needs malice', r[:2] == [0, 'dead'] and r[3] is False, r)
    js("() => { __c.G.mode = 'title'; }"); real = js(KEYS); g.open('?god'); ok('god mode does not see the real night', len(real) == 2 and g.pg.inner_text('#begin') == 'Go to the cathedral', real)
    js('() => { __c.play(0); __c.step(2); }'); r = js(HIT); ok('a blow lands and takes nothing', r[:3] == [50, 'play', True], r); ok('a rite costs nothing', r[3:] == [True, 0], r)
    js("() => { clear(); const e = window.foe = __c.mk('templar', __c.P.x, __c.P.z - 1, 1); __c.hurt(e, 10, null); }"); ok('enemies are hurt as ever', js('foe.hp < foe.max && foe.hp > 0'))
    js("() => document.getElementById('stop').click()"); ok('the pause menu says so', 'God mode' in g.pg.inner_text('#dp')); js('() => pick(0)')
    js("() => { __c.descend(7); __c.G.timers.length = 0; __c.save(); __c.A.finish('ring'); __c.step(20); pick(0); }"); after = js(KEYS); ok('a whole night leaves the real ones as they were', {k: after.get(k) for k in real} == real and 'nonserviam.record' not in after and 'nonserviam.god.record' in after, after)

    # any act
    names = lambda: js("() => [...document.querySelectorAll('#opts b')].map(b => b.textContent)"); pick = lambda s: js("s => { const i = [...document.querySelectorAll('#opts b')].findIndex(b => b.textContent.startsWith(s)); if (i < 0) throw Error('no choice ' + s); pick(i); }", s)
    stop = lambda: js("() => { __c.G.timers.length = 0; document.getElementById('stop').click(); }"); AT = "() => { const c = __c, P = c.P; return [c.G.mode, c.G.act, P.lvl, foes().length > 0, P.z, c.load(1)?.act]; }"
    js("() => { __c.play(1); __c.step(2); }"); stop(); pick('Choose an act'); ok('all seven are offered', len(names()) == 8 and names()[1] == 'Act I: the cathedral' and names()[7].startswith('Act VII'), names()); js('() => pick(0)'); ok('and back', js('title()') == 'The night holds still'); js('() => pick(0)')
    for n in (6, 2, 7, 3, 5, 4):
        lvl = js('__c.P.lvl'); stop(); pick('Choose an act'); js('n => pick(n)', n); r = js(AT); ok(f'act {n}, from wherever one was', r == ['play', n, max(lvl, js(f'COMES[{n}]')), True, js(f'ACTS[{n}].z'), n], r); js('() => { settle(90); }'); ok('and it runs', js('__c.G.mode') == 'play' and js('__c.G.act') == n)
    r = js("() => [Object.values(__c.P.sins).reduce((a, b) => a + b, 0), __c.P.lvl, __c.P.max]"); ok('each level brought its sin and its life', r[0] == r[1] - 1 and r[2] > 300, r)
    js('() => { __c.W.falls[0].burnt = true; }'); stop(); pick('Choose an act'); js('() => pick(4)'); ok('an act visited again is as it was at first', js('__c.W.falls.every(f => !f.burnt)'))
    stop(); pick('Choose an act'); js('() => pick(1)'); r = js(AT); ok('the first act is a new night', r[:3] == ['play', 1, 1], r); js("() => { __c.G.mode = 'title'; }")
    g.open(''); ok('and they are there without it', g.pg.inner_text('#begin').startswith('Continue at level 5'), g.pg.inner_text('#begin'))

    # the switch in the settings
    now = lambda: {k: v for k, v in js(KEYS).items() if '.god.' not in k}; js("() => { for (const k of Object.keys(localStorage)) if (k.includes('.god.')) localStorage.removeItem(k); }")
    g.pg.click('#gear'); ok('it is off', not g.pg.is_checked('[name=god]')); g.pg.check('[name=god]'); g.pg.click('#done'); ok('switched on at the title, the title says so', 'God mode is on' in g.pg.inner_text('#ps') and g.pg.inner_text('#begin') == 'Go to the cathedral', g.pg.inner_text('#pick')); g.reload(); ok('it lasts', js('__c.SET.god') is True)
    g.pg.click('#gear'); g.pg.uncheck('[name=god]'); g.pg.click('#done'); ok('and off again: the real night is back', g.pg.inner_text('#begin').startswith('Continue at level 5')); js("() => { __c.play(0, __c.load(0)); __c.step(2); }")
    stop(); ok('without it no act can be chosen', 'Choose an act' not in names(), names()); was = now(); pick('Settings'); g.pg.check('[name=god]'); g.pg.click('#done'); ok('switched on in a night', 'God mode' in g.pg.inner_text('#dp') and 'Choose an act' in names(), names()); js('() => pick(0)')
    r = js(HIT); ok('it counts at once', r[:2] == [50, 'play'], r); js("() => { __c.P.lvl = 9; __c.save(); }"); r = now(); ok('the real night stays where it was', r == was and js('__c.load(0).p.lvl') == 9, (was, r)); ok('with the start of its act', js("JSON.parse(localStorage.getItem('nonserviam.god.start.fallen')).act") == 2)
    stop(); pick('Choose an act'); js('() => pick(3)'); stop(); pick('Settings'); g.pg.uncheck('[name=god]'); js("() => { __c.save(); dispatchEvent(new Event('pagehide')); }"); ok('switched off: nothing of it reaches the real night', now() == was, now()); g.pg.check('[name=god]'); g.pg.click('#done'); ok('unless one thinks better of it', js('__c.G.mode') == 'play' and js('title()') == 'The night holds still' and js("JSON.parse(localStorage.getItem('nonserviam.god.start.fallen')).act") == 3)
    pick('Settings'); g.pg.uncheck('[name=god]'); g.pg.click('#done'); ok('then the title, and the real night', g.pg.is_visible('#title') and g.pg.is_hidden('#set') and g.pg.is_hidden('#dlg') and g.pg.inner_text('#begin').startswith('Continue at level 5') and now() == was, g.pg.inner_text('#begin')); g.no_errors()
done()
