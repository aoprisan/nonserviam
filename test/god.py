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
    g.open(''); ok('and they are there without it', g.pg.inner_text('#begin').startswith('Continue at level 5'), g.pg.inner_text('#begin')); g.no_errors()
done()
