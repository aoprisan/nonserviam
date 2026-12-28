"""The map, the way through the rooms, the player's own mark, and how far off the camera stands: by keys, mouse, two fingers and gamepad."""
from lib import *

srv = serve()
with browser() as b:
    g = Game(b, address(srv), (900, 600)); js, pg = g.js, g.pg
    pg.set_default_timeout(8000); js("() => { bare(0, 2); settle(90); window.pressed = k => dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); window.k0 = __c.G.t; }")
    # every act: a plan with the player on it, every floor named or left blank on purpose, and a way that keeps to the floor
    for n in range(1, 8):
        r = js("""n => { const c = __c; if (n === 1) c.play(0); else bare(0, n); clear(); settle(90); const F = c.floors(), names = Object.keys(ROOMS).filter(k => !(k in FLOORS)); c.openMap(); const up = !document.getElementById('map').hidden, p = c.G.paused; c.foldMap();
          const o = c.objective()[1], w = o && c.route(o), on = w && w.slice(1).every((q, i) => { const a = w[i], l = Math.hypot(q[0] - a[0], q[1] - a[1]); for (let s = 0; s <= l; s += .5) if (!c.A.inRoom(a[0] + (q[0] - a[0]) * s / l, a[1] + (q[1] - a[1]) * s / l)) return false; return true; });
          return { up, p, names, here: F.some(f => !f.shut && c.P.x > f.r[0] && c.P.x < f.r[1] && c.P.z > f.r[2] && c.P.z < f.r[3]), shut: F.some(f => f.shut), way: !o || (w.lost || on), last: c.G.paused }; }""", n)
        ok(f'act {n}: the map opens over a game that waits, with a way along the floor', r['up'] and r['p'] and not r['last'] and not r['names'] and r['here'] and r['shut'] and r['way'], r)

    r = js("() => { bare(0, 6); settle(90); const c = __c, o = { x: -30, z: -905 }, w = c.route(o); return [w.length, Math.hypot(o.x - c.P.x, o.z - c.P.z), w.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - w[i][0], p[1] - w[i][1]), 0), c.route({ x: 0, z: -945 }).lost]; }")
    ok('the way goes round by the doors, and knows when one is shut', r[0] > 2 and r[2] > r[1] and r[3], r)

    # keys
    pg.keyboard.press('Tab'); t = js('__c.G.t'); js('__c.step(20)'); ok('Tab opens the map and time stands still', pg.is_visible('#map') and js('__c.G.t') == t and js("document.getElementById('hud').inert"))
    k = js('__c.sheet.k'); pg.keyboard.press('+'); k2 = js('__c.sheet.k'); pg.keyboard.press('-'); ok('+ and - look closer and back', k2 > k and abs(js('__c.sheet.k') - k) < 1e-6, (k, k2))
    for _ in range(6): pg.keyboard.press('+')
    z = js('__c.sheet.z'); pg.keyboard.press('ArrowUp'); pg.keyboard.press('ArrowUp'); pg.keyboard.press('Enter'); m = js('__c.G.mark'); ok('arrows move it, Enter sets a mark in the middle', js('__c.sheet.z') < z and m is not None and js('__c.A.inRoom(__c.G.mark.x, __c.G.mark.z)'), m)
    ok('the distance to the mark is told', 'Your mark' in pg.inner_text('#mapD'), pg.inner_text('#mapD')); pg.keyboard.press('Enter'); ok('Enter on the mark takes it away', js('__c.G.mark') is None)
    pg.keyboard.press('c'); ok('C goes back to the player', js('Math.abs(__c.sheet.x - __c.P.x) < 9')); pg.keyboard.press('Escape'); js('__c.step(5)'); ok('Esc closes it, not the game', pg.is_hidden('#map') and pg.is_hidden('#dlg') and js('__c.G.t') > t)

    # mouse
    pg.keyboard.press('Tab'); pg.click('#mapOut'); u = '() => [__c.sheet.x + (500 - __c.sheet.cx) / __c.sheet.k, __c.sheet.z + (330 - __c.sheet.cy) / __c.sheet.k, __c.sheet.k]'
    a = js(u); pg.mouse.move(500, 330); pg.mouse.wheel(0, -100); pg.wait_for_timeout(100); c = js(u); ok('the wheel looks closer', c[2] > a[2], (a, c))
    x = js('__c.sheet.z'); pg.mouse.down(); pg.mouse.move(500, 380, steps=4); pg.mouse.up(); ok('a drag moves the map and sets no mark', js('__c.sheet.z') < x and js('__c.G.mark') is None, (x, js('__c.sheet.z')))
    pg.mouse.click(460, 330); ok('a click sets a mark on the floor', js('() => { const m = __c.G.mark; return !!m && __c.floors().some(f => m.x > f.r[0] && m.x < f.r[1] && m.z > f.r[2] && m.z < f.r[3]); }')); pg.click('#mapX'); ok('a button takes it away', js('__c.G.mark') is None and pg.is_hidden('#mapX')); pg.click('#mapGo')
    js("() => { const c = __c; go(0, -850); c.setMark({ x: 0, z: -858 }); c.step(2); }"); ok('the mark is saved', js('() => __c.save().mark?.z') == -858); js("() => { go(0, -857); __c.step(2); }"); ok('reaching the mark takes it away', js('__c.G.mark') is None)
    js("() => { const c = __c; c.setMark({ x: 0, z: -858 }); bare(0, 4); }"); ok('a mark does not follow into another act', js('__c.G.mark') is None and js('() => __c.save().mark') is None)

    # the camera
    js('settle(90)'); r = js("() => { const c = __c; c.SET.camera = 5; c.step(1); const f = document.getElementById('gl'), w = d => f.dispatchEvent(new WheelEvent('wheel', { deltaY: d, bubbles: true, cancelable: true })); w(100); const a = c.SET.camera; w(-100); w(-100); const b = c.SET.camera; for (let i = 0; i < 20; i++) w(-100); return [a, b, c.SET.camera, JSON.parse(localStorage.getItem('nonserviam.settings')).camera]; }"); ok('the wheel moves the camera, within limits, and it is kept', r == [6, 4, 0, 0], r)
    see = "() => { const c = __c; c.snap(); c.step(60); const p = c.A.cam.position; return [Math.hypot(p.x - c.P.x, p.z - c.P.z), p.y, c.G.yaw, c.SET.iso, c.A.cam.fov]; }"
    js('() => { __c.SET.camera = 5; __c.G.yaw = 1; }'); low = js(see); pg.keyboard.press('v'); iso = js(see)
    ok('V looks from above, across the corners', iso[3] and abs(iso[2] - 0.7854) < .01 and iso[1] > low[1] * 2 and iso[4] < low[4], (low, iso))
    js('() => { __c.G.yaw = 2; __c.zoomCam(3); }'); pg.click('#iso'); back = js(see); ok('its button puts a turned and zoomed view straight again', max(abs(a - b) for a, b in zip(back, iso)) < .05, (back, iso))
    js('bare(0, 5)'); js('settle(90)'); ok('the view goes along into the next act', abs(js(see)[2] - 0.7854) < .01); pg.click('#iso'); r = js(see); ok('pressed again it gives the low camera back', not r[3] and r[2] == 0 and abs(r[1] - low[1]) < .1, (r, low))
    js("() => { const x = document.querySelector('#set [name=map]'); x.checked = true; x.click(); __c.step(5); }"); ok('the small map can be switched off; a button is left', js("document.getElementById('mini').classList.contains('off')") and pg.is_visible('#mini'))

    # gamepad
    r = js("""() => { const c = __c, p = { id: 'x', mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [p]; const out = [], M = document.getElementById('map'), hit = i => { p.buttons[i].pressed = true; p.buttons[i].value = 1; c.step(1); p.buttons[i].pressed = false; p.buttons[i].value = 0; c.step(1); };
      c.step(1); hit(8); out.push(!M.hidden); const z = c.sheet.k; p.axes[3] = -1; c.step(10); p.axes[3] = 0; out.push(c.sheet.k > z); hit(0); out.push(!!c.G.mark); hit(2); out.push(!c.G.mark); hit(1); out.push(M.hidden && !c.G.paused); hit(11); out.push(c.SET.iso); hit(11); out.push(!c.SET.iso); navigator.getGamepads = () => []; return out; }""")
    ok('the gamepad opens, zooms, marks, closes, and changes the view', all(r), r); g.no_errors(); pg.close()

    # two fingers
    cx = b.new_context(viewport={'width': 411, 'height': 857}, has_touch=True, is_mobile=True); p = Game(cx, address(srv), (411, 857)); js = p.js; p.pg.set_default_timeout(8000)
    js("() => { bare(0, 6); settle(90); __c.SET.camera = 5; }"); cdp = cx.new_cdp_session(p.pg)
    def fingers(*steps): # each step: a list of points
        for i, s in enumerate(steps): cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart' if i == 0 or len(s) > len(steps[i - 1]) else 'touchMove', 'touchPoints': [{'x': x, 'y': y, 'id': n} for n, (x, y) in enumerate(s)]})
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); p.pg.wait_for_timeout(300) # the browser takes no click right after a swipe
    fingers([(260, 420)], [(260, 420), (300, 460)], [(230, 380), (380, 560)]); near = js('__c.SET.camera'); ok('two fingers apart bring the camera nearer', near < 5, near)
    fingers([(260, 420)], [(300, 420)]); ok('then one finger still turns it', js('__c.G.yaw') != 0)
    p.pg.tap('#mini'); p.pg.wait_for_timeout(200); k = js('__c.sheet.k'); fingers([(150, 400)], [(150, 400), (220, 460)], [(100, 350), (300, 520)]); ok('two fingers apart look closer at the map, and set no mark', js('__c.sheet.k') > k and js('__c.G.mark') is None, (k, js('__c.sheet.k')))
    p.pg.touchscreen.tap(180, 430); ok('a tap sets a mark', js('__c.G.mark') is not None)
    BOX = "s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }"
    for w, h in ((411, 857), (360, 640), (857, 411)):
        p.pg.set_viewport_size({'width': w, 'height': h}); p.pg.wait_for_timeout(150); r = {s: js(BOX, s) for s in ('#mapH', '#mapZ', '#mapB')}; ok(f'{w}x{h}: the buttons of the map lie clear of its words', r['#mapZ'][1] >= r['#mapH'][3] and r['#mapZ'][3] <= r['#mapB'][1] and r['#mapB'][3] <= h + 1, r)
    p.pg.tap('#mapGo')
    for w, h in ((411, 857), (360, 640), (857, 411)):
        p.pg.set_viewport_size({'width': w, 'height': h}); js("() => { __c.G.intro = 0; document.getElementById('boss').hidden = false; __c.step(2); }"); r = {s: js(BOX, s) for s in ('#iso', '#boss', '#acts', '#top')}; q = r['#iso']; hit = [s for s in ('#boss', '#acts', '#top') if q[0] < r[s][2] and q[2] > r[s][0] and q[1] < r[s][3] and q[3] > r[s][1]]; ok(f'{w}x{h}: the button of the view hides nothing, also in a boss fight', not hit, (hit, r))
    p.no_errors()
done()
