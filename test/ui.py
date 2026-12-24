"""Tests the controls a player uses by hand: the attack key, pausing, leaving, and the ?perf panel."""
from lib import *

with browser() as b:
    game = Game(b, address(serve(), 'index.html?perf'), still=False); pg, js = game.pg, game.js; js('__c.hold(false)')
    pg.wait_for_function("document.getElementById('perf').textContent.includes('draw calls')", timeout=90000); ok('?perf shows frame costs', 'triangles' in pg.inner_text('#perf'))
    js("() => __c.play(0)"); pg.wait_for_function("/\\nI: [\\d.]+ ms, [\\d.]+ ms, \\d+k/.test(document.getElementById('perf').textContent)", timeout=90000); kept = js("localStorage.getItem('nonserviam.perf')"); ok('and sums up each act that was played', '"1"' in (kept or ''), kept)
    js("() => __c.hold(true)"); game.open('?perf'); ok('which outlasts a reload', js("JSON.parse(localStorage.getItem('nonserviam.perf'))[1].n > 0")); game.open('?perf=new'); ok('until it is asked to forget', js("localStorage.getItem('nonserviam.perf')") in (None, '{}')); game.fresh(); js("() => { __c.hold(false); }")
    js('__c.hold(true)'); pg.set_viewport_size({'width': 900, 'height': 500}); pg.click('#begin'); pg.wait_for_timeout(500); pg.click('#opts button:first-child') # small until here: the panel needs real frames, and a large one takes a second without a graphics card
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

    # a phone with a camera in the screen: the scene goes under it, the controls stay clear of it
    ph = Game(b, address(serve()), (411, 857)); cdp = ph.pg.context.new_cdp_session(ph.pg); IN = {'top': 57, 'bottom': 24, 'left': 0, 'right': 0}
    def insets(**k): cdp.send('Emulation.setSafeAreaInsetsOverride', {'insets': {**k, **{n + 'Max': v for n, v in k.items()}}})
    ok('the page asks for the whole screen', 'viewport-fit=cover' in ph.js("document.querySelector('meta[name=viewport]').content"))
    BOX = "s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }"
    insets(**IN); r = {s: ph.js(BOX, s) for s in ('#gl', '#title h1', '#begin')}; ok('title: the scene fills the screen, the words stay clear', r['#gl'] == [0, 0, 411, 857] and r['#title h1'][1] >= 57 and r['#begin'][3] <= 857 - 24, r)
    ph.js("() => { const c = __c; c.play(1); c.W.doorOpen = c.W.sealOpen = true; clear(); c.G.packs.fill(true); boss(); for (const k of ['Wrath', 'Pride', 'Gluttony', 'Envy', 'Sloth', 'Greed', 'Lust']) c.P.sins[k] = 2; c.step(1); }")
    # the lowest ink of the name, which hangs below its line; and the foot of the list of sins
    INK = """name => { const h = document.querySelector('#boss h3'); if (name) h.textContent = name; const s = getComputedStyle(h), x = document.createElement('canvas').getContext('2d'); x.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = x.measureText(h.textContent), q = document.createRange(); q.selectNodeContents(h); const t = [...q.getClientRects()].pop();
      const ink = (t.top + t.bottom) / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.actualBoundingBoxDescent; return [ink, document.querySelector('#boss .bar').getBoundingClientRect().top, h.getBoundingClientRect().top, document.querySelector('#sins').getBoundingClientRect().bottom]; }"""
    ph.js("document.fonts.load('700 24px \"Grenze Gotisch\"')")
    for w, h, k in ((411, 857, IN), (360, 640, {'top': 0, 'bottom': 0, 'left': 0, 'right': 0}), (857, 411, {'top': 0, 'bottom': 0, 'left': 57, 'right': 0})):
        ph.pg.set_viewport_size({'width': w, 'height': h}); insets(**k)
        for name in ('', 'Saint Aurel, who holds the key', 'Osric, who was answered'):
            r = ph.js(INK, name); ok(f'{w}x{h}: {name or "the seraph"}: name, bar and sins do not touch', r[0] + 2 <= r[1] and (w > 800 or r[3] + 4 <= r[2]), r)
        r = {s: ph.js(BOX, s) for s in ('#stat', '#obj', '#top', '#boss', '#acts')}; ok(f'{w}x{h}: the controls stay clear of the camera', all(a[0] >= k['left'] and a[1] >= k['top'] and a[2] <= w - k['right'] and a[3] <= h - k['bottom'] for a in r.values()), r)
    insets(top=57, bottom=0, left=30, right=0); ph.pg.set_viewport_size({'width': 411, 'height': 857}); ph.js("() => { __c.G.intro = 0; document.getElementById('gl').dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', pointerId: 7, clientX: 100, clientY: 600, bubbles: true })); }")
    r = ph.js(BOX, '#joy'); ok('the stick appears under the finger', [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2] == [100, 600], r); ph.no_errors('phone: no script errors'); ph.pg.close()

    # the loop gives up quality when frames are slow, however slow, and not because of a single hitch
    PACE = "a => { for (const [n, s] of a) for (let i = 0; i < n; i++) __c.pace(s); return __c.quality(); }"
    q = Game(b, address(serve())); full = q.js('__c.quality()')
    ok('60 fps keeps full quality', q.js(PACE, [[600, 1 / 60]]) == full, q.js('__c.quality()'))
    ok('so does a hitch now and then, or a hidden page', q.js(PACE, [[30, 1 / 60], [1, 3], [80, 1 / 60], [3, .5], [200, 1 / 60], [1, 600], [100, 1 / 60]]) == full, q.js('__c.quality()'))
    one = q.js(PACE, [[8, .5]]); ok('2 fps lowers it within a few seconds', one['scale'] < full['scale'], one)
    low = q.js(PACE, [[80, 1.2]]); ok('and goes on down to the floor', low == {'scale': .7, 'lite': True, 'shadows': False}, low); q.pg.close()
    q = Game(b, address(serve())); r = q.js(PACE, [[200, .04]]); ok('25 fps lowers it as before', r['scale'] < full['scale'], r); q.pg.close()
    q = Game(b, address(serve())); r = q.js(PACE, [[1, .19], [1, .21]] * 50); ok('and so does hovering around 5 fps', r['scale'] < full['scale'], r); q.pg.close()
    q = Game(b, address(serve())); r = q.js(PACE, [[4, .3], [1, .15]] * 5); ok('and a slow device with a quick frame now and then', r['scale'] < full['scale'], r); q.pg.close()

    # and takes it back, a step at a time, when the slow moment is over; 1200 frames are 20 s
    OK, SLOW = 1 / 60, .04; q = Game(b, address(serve())); go = lambda *a: q.js(PACE, list(a)); shut = lambda: q.js('() => { __c.G.ents.length = 0; __c.G.packs.fill(true); }')
    q.js('() => { __c.play(0); __c.step(2); }'); shut(); low = go([120, SLOW]); ok('a slow moment costs two steps', low['scale'] < full['scale'] * .75 and low['lite'], (full, low))
    r = go([1100, OK]); ok('18 s at 60 fps change nothing', r == low, r); r = go([160, OK]); ok('20 s take back one step', low['scale'] < r['scale'] < full['scale'], r); r = go([1300, OK]); ok('20 more the next, and all that went with it', r == full, r); ok('and no further', go([3000, OK]) == full)
    one = go([60, SLOW], [100, OK]); r = go([4000, OK]); ok('slow again after that: this act has had enough', r == one and one['scale'] < full['scale'], (one, r))
    q.js('() => { __c.descend(2); __c.step(2); }'); shut(); r = go([1300, OK]); ok('the next act may try again', r == full, r)
    q.js('() => { __c.play(0); __c.step(2); }'); shut(); low = go([60, SLOW]); r = go([1100, OK], [50, .021], [1100, OK]); ok('the 20 s are without a break', r == low, r); q.js('() => { window.foe = __c.mk("templar", __c.P.x, __c.P.z - 5, 1, { awake: true }); }'); r = go([2500, OK]); ok('not in the middle of a fight', r == low, r)
    q.js('() => { foe.dead = true; __c.A.dialog("a", "b", [["c", "d", () => {}]]); }'); q.js("() => __c.play(0)"); shut(); r = go([2500, OK]); ok('a dialog does not count', r == low, r)
    q.js("() => { window.pick(0); }"); r = go([1300, 1 / 120]); ok('a fast screen needs its 20 s too', r == low, r); r = go([1300, 1 / 120]); ok('and gets its step', r == full, r); q.no_errors('quality: no script errors'); q.pg.close()

    # ?seed: the same run twice, and another run with another seed
    srv = serve(); run = lambda n: Game(b, address(srv, f'index.html?seed={n}')).js(f'(() => {{ const r = ({bot()})(1, 60), P = __c.P; return [r.log, r.at, P.xp, P.pow, __c.G.kills]; }})()')
    one, two, three = run(5), run(5), run(6); ok('?seed repeats a run', one == two and one != three and one[4] > 0, (one, two, three))
    game.no_errors()
done()
