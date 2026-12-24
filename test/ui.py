"""Tests the controls a player uses by hand: the attack key, pausing, leaving, and the ?perf panel."""
from lib import *

with browser() as b:
    game = Game(b, address(serve(), 'index.html?perf'), still=False); pg, js = game.pg, game.js; js('__c.hold(false)')
    pg.wait_for_function("document.getElementById('perf').textContent.includes('draw calls')", timeout=90000); ok('?perf shows frame costs', 'triangles' in pg.inner_text('#perf'))
    js('__c.hold(true)'); pg.set_viewport_size({'width': 900, 'height': 500}); pg.click('#begin') # small until here: the panel needs real frames, and a large one takes a second without a graphics card
    js('__c.step(3)')

    # an enemy to the west, the pointer resting to the east
    js("() => { const c = __c; c.G.ents.forEach(e => e.dead = e.gone = true); c.step(1); window.foe = c.mk('templar', c.P.x - 2, c.P.z, 1); c.P.inv = 99; }")
    pg.mouse.move(850, 250); pg.keyboard.down('j'); js('__c.step(12)'); pg.keyboard.up('j')
    ok('J strikes the nearest enemy, wherever the pointer is', js('foe.hp < foe.max'), js('[foe.hp, __c.P.dir]'))
    js('__c.step(40)'); pg.mouse.down(); js('__c.step(2)'); pg.mouse.up(); ok('a click still aims at the pointer', js('Math.sin(__c.P.dir) > .5'), js('__c.P.dir'))

    t = js('__c.G.t'); pg.keyboard.press('Escape'); js('__c.step(10)'); ok('Esc pauses', pg.is_visible('#dlg') and js('__c.G.t') == t)
    pg.keyboard.press('Escape'); js('__c.step(10)'); ok('Esc again goes on', pg.is_hidden('#dlg') and js('__c.G.t') > t)
    js("() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }"); ok('a hidden page pauses', js('__c.G.paused'))
    pg.wait_for_timeout(500); pg.click('#opts button:first-child'); ok('"Go on" goes on', not js('__c.G.paused'))

    # Esc must not answer a real choice
    js("() => { const c = __c, e = c.mk('zealot', c.P.x + 1.2, c.P.z, 1); e.hp = 1; c.P.xp = c.P.need; c.P.dir = 1.57; c.P.atk = -1; c.P.cool = 0; }")
    pg.keyboard.down('j'); js('__c.step(60)'); pg.keyboard.up('j'); ok('a level brings a choice', pg.inner_text('#dh') == 'Choose a sin', pg.inner_text('#dh'))
    pg.keyboard.press('Escape'); ok('Esc does not choose', pg.is_visible('#dlg') and js('Object.keys(__c.P.sins).length') == 0)
    pg.wait_for_timeout(500); pg.click('#opts button:first-child'); lvl = js('__c.P.lvl')

    pg.click('#stop'); pg.wait_for_timeout(500); pg.click('#opts button:last-child')
    ok('"Leave" goes to the title and keeps the save', pg.is_visible('#title') and pg.is_hidden('#hud') and pg.inner_text('#begin') == f'Continue at level {lvl}', pg.inner_text('#begin'))
    pg.click('#begin'); js('__c.step(5)'); ok('and the game can be continued', js('__c.G.mode') == 'play' and js('__c.P.lvl') == lvl and not js('__c.G.paused'))

    # ?seed: the same run twice, and another run with another seed
    srv = serve(); run = lambda n: Game(b, address(srv, f'index.html?seed={n}')).js(f'(() => {{ const r = ({bot()})(1, 60), P = __c.P; return [r.log, r.at, P.xp, P.pow, __c.G.kills]; }})()')
    one, two, three = run(5), run(5), run(6); ok('?seed repeats a run', one == two and one != three and one[4] > 0, (one, two, three))
    game.no_errors()
done()
