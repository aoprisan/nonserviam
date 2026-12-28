"""A gamepad: walking, turning, fighting, every dialog and the settings without a hand on anything else. And the touch controls for the left hand."""
from lib import *
# a gamepad that does what the test says: held(...) buttons by number, sticks(x, y, x, y)
FAKE = '''([id, mapping]) => { const p = window.gp = { id, mapping, connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  navigator.getGamepads = () => [null, window.gp]; window.held = (...b) => p.buttons.forEach((x, i) => { x.pressed = b.includes(i); x.value = +x.pressed; }); window.sticks = (...a) => p.axes = [0, 1, 2, 3].map(i => a[i] || 0);
  window.press = (b, n = 1) => { __c.G.dlgAt = -1e9; held(b); __c.step(n); held(); __c.step(1); }; window.at = () => document.activeElement.querySelector?.('b')?.textContent || document.activeElement.id || document.activeElement.name; }'''
XBOX, SONY = 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)', 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'
A, B, X, Y, RB, RT, START, UP, DOWN, LEFT, RIGHT = 0, 1, 2, 3, 5, 7, 9, 12, 13, 14, 15

with browser() as b:
    srv = serve(); g = Game(b, address(srv), (900, 600)); pg, js = g.pg, g.js; press = lambda k, n=1: js('([b, n]) => press(b, n)', [k, n]); at = lambda: js('at()')
    js("() => __c.step(2)"); ok('without one nothing is different', js('!document.body.classList.contains("pad")')); js(FAKE, [XBOX, 'standard']); js('__c.step(3)'); ok('one that only lies there changes nothing', js('!document.body.classList.contains("pad")'))
    js('() => { sticks(.15, -.1); __c.step(3); }'); ok('nor does a worn stick', js('!document.body.classList.contains("pad")')); js('sticks()')

    # the title
    press(DOWN); ok('the title answers', at() == 'begin' or at() == 'gear', at()); press(RIGHT); ok('left and right choose who you are', js('__c.G.sel') == 1); press(LEFT); press(LEFT); ok('and go round', js('__c.G.sel') == 2); press(RIGHT)
    js('document.getElementById("begin").focus()'); press(DOWN); ok('down to the settings', at() == 'gear', at()); press(A); ok('A opens them', pg.is_visible('#set')); press(B); ok('B closes them', pg.is_hidden('#set') and pg.is_visible('#title')); press(UP)
    press(A); ok('A begins', pg.inner_text('#dh') == 'How dark is the night?' and at() == 'Compline', at()); press(DOWN); ok('the D-pad moves', at() == 'Vespers', at()); js('() => { sticks(0, .9); __c.step(1); sticks(); __c.step(1); }'); ok('so does the stick', at() == 'Not yet', at()); press(DOWN); ok('it stops at the end', at() == 'Not yet')
    press(B); ok('B does not answer a choice', pg.is_visible('#dlg')); press(UP); press(UP); js('() => { __c.G.dlgAt = -1e9; held(0); __c.step(30); }')
    ok('A chooses', js('__c.G.mode') == 'play' and js('__c.G.diff') == 'compline'); ok('and does not strike before it is let go', js('__c.P.atk') < 0 and js('__c.P.cool') <= 0, js('[__c.P.atk, __c.P.cool]')); js('() => { held(); __c.step(1); }')
    ok('the names of the buttons are shown', js("() => ['bA', 'b1', 'b2', 'bD'].map(k => document.querySelector('#' + k + ' kbd').textContent).join()") == 'A,X,Y,B' and 'A to strike' in pg.inner_text('#say p'), pg.inner_text('#say p'))

    # in the game
    js("() => { const c = __c; clear(); c.G.packs.fill(true); c.W.doorOpen = true; go(0, -10); c.P.inv = 1e9; c.G.yaw = 0; }")
    r = js("() => { const c = __c, o = []; for (const [x, y] of [[0, -1], [0, -.5], [1, 0], [0, .15]]) { go(0, -10); c.P.mv = 0; sticks(x, y); c.step(15); sticks(); o.push([c.P.x, c.P.z + 10]); c.step(5); } return o; }")
    ok('the left stick walks', r[0][1] < -1 and abs(r[0][0]) < .01 and r[2][0] > 1, r); ok('half a push is a slower walk, a tremble none', -.7 * abs(r[0][1]) < r[1][1] < -.1 and r[3] == [0, 0], r)
    r = js("() => { const c = __c; c.G.yaw = 0; sticks(0, 0, 1, 0); c.step(15); sticks(); const a = c.G.yaw; c.step(15); return [a, c.G.yaw]; }"); ok('the right stick turns', abs(r[0] + 1.3) < .01 and r[1] == r[0], r)
    js("() => { const c = __c; c.G.yaw = 0; go(0, -10); window.foe = c.mk('templar', -2, -10, 1, { spd: 0, dmg: 0 }); c.inp.mouse = true; c.inp.keyAim = false; c.inp.mx = .8; c.inp.my = 0; c.P.crit = 0; }")
    js('() => { held(0); __c.step(12); held(); __c.step(30); }'); ok('A strikes the nearest, wherever the pointer rests', js('foe.hp < foe.max')); h = js('foe.hp'); js('() => { foe.x = __c.P.x - 2; foe.z = __c.P.z; held(7); __c.step(60); held(); }'); ok('the right trigger too, and again while held', js('foe.max') - js('foe.hp') > 1.5 * (js('foe.max') - h), js('[foe.hp, foe.max]'))
    r = js("() => { const c = __c, o = []; c.step(40); c.P.mal = 100; c.P.cds = [0, 0]; for (const [b, i] of [[2, 0], [3, 1]]) { c.P.atk = -1; c.P.mal = 100; press(b); o.push(c.P.cds[i] > 1); c.step(30); } c.P.dcd = 0; c.P.dash = 0; press(1); o.push(c.P.dcd > .5); return o; }"); ok('X and Y are the rites, B the dash', r == [True] * 3, r)
    r = js("() => { const c = __c; c.P.dcd = 0; held(1); c.step(60); const a = c.P.dcd; held(); return a; }"); ok('held, they answer once', r < 0, r)
    js("() => { const c = __c; foe.dead = foe.gone = true; const q = c.G.brother; go(q.x + 1, q.z); }"); ok('the prompt names the button', pg.inner_text('#use').endswith('(RB)'), pg.inner_text('#use')); press(RB); ok('and it answers', js('title()') == 'The penitent'); press(DOWN); press(DOWN); press(A); ok('a choice in the story', js('__c.G.mercy') == 'spare', js('__c.G.mercy'))

    # pause and settings
    press(START); ok('Start pauses', js('title()') == 'The night holds still' and at() == 'Go on', at()); press(START); ok('Start goes on', js('title()') == ''); press(START); press(B); ok('so does B, without a dash', js('title()') == '' and js('__c.P.dash') <= 0)
    press(START); press(DOWN); press(A); ok('the settings open on "Done"', pg.is_visible('#set') and at() == 'done', at()); js('() => { held(12); __c.step(90); held(); __c.step(1); }'); ok('held, it runs through the list', at() == 'music', at())
    press(LEFT); press(LEFT); ok('left turns the music down', js('__c.SET.music') == 8, js('__c.SET.music')); press(RIGHT); press(DOWN); press(DOWN); press(A); ok('A sets a mark', js('__c.SET.music') == 9 and js('__c.SET.shake') is False and at() == 'shake', at())
    for _ in range(4): press(DOWN)
    press(DOWN); press(DOWN); press(DOWN) # the camera, the view from above, the small map
    ok('the picture is one stop', at() == 'picture', at()); press(RIGHT); press(RIGHT); press(RIGHT); ok('right goes through it', js('__c.SET.picture') == 'fast', js('__c.SET.picture')); press(DOWN); press(DOWN); press(A); ok('"Done" leads back', js('title()') == 'The night holds still')
    pg.set_viewport_size({'width': 740, 'height': 300}); r = js("() => { const x = document.querySelector('#dlg>div'); x.scrollTop = 0; sticks(0, 0, 0, 1); __c.step(20); sticks(); return x.scrollTop; }"); ok('the right stick scrolls what is too long', r > 50, r); pg.set_viewport_size({'width': 900, 'height': 600}); press(B)

    # changing hands
    pg.keyboard.press('w'); js('__c.step(2)'); ok('a key brings the keys back', js("document.querySelector('#bA kbd').textContent") == 'J or click' and js('!document.body.classList.contains("pad")')); press(DOWN); ok('and the gamepad its own', js("document.querySelector('#bA kbd').textContent") == 'A')
    js("() => { gp.connected = false; sticks(1, 0); window.dispatchEvent(new Event('gamepaddisconnected')); }"); x = js('__c.P.x'); ok('pulling it out pauses', js('title()') == 'The night holds still'); js('() => { pick(0); __c.step(10); }'); ok('and nobody walks on', abs(js('__c.P.x') - x) < .01)
    js(FAKE, [SONY, 'standard']); pg.keyboard.press('w'); press(DOWN); ok('a PlayStation pad has its signs', js("() => ['bA', 'b1', 'b2', 'bD'].map(k => document.querySelector('#' + k + ' kbd').textContent).join()") == '✕,□,△,○')
    js(FAKE, [XBOX, '']); pg.keyboard.press('w'); press(A); ok('one whose buttons are not known is left alone', js('!document.body.classList.contains("pad")')); g.no_errors(); pg.close()

    # the left hand, on a phone
    c = b.new_context(viewport={'width': 411, 'height': 857}, has_touch=True, is_mobile=True); p = Game(c, address(srv), (411, 857)); js = p.js
    BOX = "() => Object.fromEntries(['bA', 'b1', 'b2', 'bD'].map(k => { const r = document.getElementById(k).getBoundingClientRect(); return [k, [r.left, r.top, r.right, r.bottom]]; }))"
    DOWN_ = "x => { const o = { pointerType: 'touch', pointerId: 7, clientX: x, clientY: 600, bubbles: true }, g = document.getElementById('gl'); g.dispatchEvent(new PointerEvent('pointerdown', o)); const j = document.getElementById('joy').style.display === 'block', y = __c.G.yaw; g.dispatchEvent(new PointerEvent('pointermove', { ...o, clientX: x + 30 })); const r = [j, __c.G.yaw !== y]; g.dispatchEvent(new PointerEvent('pointerup', o)); return r; }"
    js('() => { __c.play(0); __c.step(3); }'); a = js(BOX); ok('as it was: walk on the left, turn on the right', [js(DOWN_, 80), js(DOWN_, 300)] == [[True, False], [False, True]] and 'Drag on the left' in p.pg.inner_text('#say p'))
    js("() => { document.getElementById('stop').click(); pick(1); document.querySelector('[name=left]').click(); document.getElementById('done').click(); pick(0); }"); z = js(BOX)
    ok('the left hand: the buttons are mirrored', all(abs(z[k][0] - (411 - a[k][2])) < 1 and z[k][1] == a[k][1] and abs(z[k][2] - z[k][0] - (a[k][2] - a[k][0])) < .01 for k in a), (a, z)); ok('and so is the stick', [js(DOWN_, 80), js(DOWN_, 300)] == [[False, True], [True, False]], [js(DOWN_, 80), js(DOWN_, 300)])
    p.reload(); js('() => { __c.play(0); __c.step(3); }'); ok('it is kept, and the first words know it', js(BOX) == z and 'Drag on the right' in p.pg.inner_text('#say p'), p.pg.inner_text('#say p')); ok('no names of keys on a phone', js("!document.body.classList.contains('keys')")); p.no_errors('phone: no script errors'); stop(srv)
done()
