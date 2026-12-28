"""The settings, one by one: that each does what it says, is kept for all characters, and cannot be broken by a bad value. Also the pause menu's list of the night so far."""
from lib import *
KEY = 'nonserviam.settings'
# sound without speakers: whatever the game plays is rendered at once and measured
EARS = '''() => { let a = 7; Math.random = () => (a = a * 16807 % 2147483647) / 2147483647; window.AudioContext = function () { const a = new OfflineAudioContext(2, 44100 * 4, 44100); Object.defineProperty(a, 'state', { get: () => 'running' }); a.resume = a.suspend = async () => {}; return a; }; }'''
LOUD = '''async which => { const s = __c.sound(); s[which] ? s[which]('boom') : 0; const b = await s.AC.startRendering(); let e = 0; for (const x of b.getChannelData(0)) e += x * x; return Math.sqrt(e / b.length); }'''

with browser() as b:
    srv = serve(); g = Game(b, address(srv), (900, 600)); pg, js = g.pg, g.js
    names = lambda: js("() => [...document.querySelectorAll('#opts b')].map(b => b.textContent)"); kept = lambda: js(f"JSON.parse(localStorage.getItem('{KEY}'))")
    pick = lambda name: (pg.wait_for_timeout(480), pg.locator('#opts button', has=pg.locator('b', has_text=name)).first.click())
    drag = lambda name, v: pg.locator(f'[name={name}]').fill(str(v)); look = lambda: js('__c.quality()'); start = look()
    DEF = {'music': 10, 'sfx': 10, 'shake': True, 'bright': False, 'large': False, 'left': False, 'picture': 'auto', 'camera': 5, 'iso': False, 'map': True, 'god': False, 'tips': []}

    # opened from the title and from the pause menu, closed back to where it came from
    ok('before anything is changed nothing is written', kept() is None and js('__c.SET') == DEF, js('__c.SET'))
    pg.click('#gear'); ok('the title opens the settings', pg.is_visible('#set')); pg.keyboard.press('Escape'); ok('Esc closes them', pg.is_hidden('#set') and pg.is_visible('#title') and not js('__c.G.paused'))
    js('() => { __c.play(0); __c.step(3); }'); pg.click('#stop'); ok('the pause menu', names() == ['Go on', 'Settings', 'Save and load', 'Difficulty', 'Leave'], names()); pick('Settings'); t = js('__c.G.t')
    js('__c.step(10)'); ok('the game waits behind the settings', pg.is_visible('#set') and pg.is_hidden('#dlg') and js('__c.G.t') == t); pg.click('#done'); ok('"Done" goes back to the pause menu', pg.is_hidden('#set') and pg.inner_text('#dh') == 'The night holds still')
    pg.keyboard.press('Escape'); js('__c.step(3)'); ok('and Esc from there to the game', js('__c.G.t') > t and pg.is_hidden('#dlg')); pg.click('#stop'); pick('Settings')

    # shake
    shaken = lambda: js("() => { const c = __c; c.snap(); c.G.shake = 0; c.step(1, 0); const a = c.A.cam.position.toArray(); let d = 0; for (let i = 0; i < 5; i++) { c.G.shake = 1; c.step(1, 0); d += c.A.cam.position.toArray().reduce((s, v, k) => s + Math.abs(v - a[k]), 0); } c.G.shake = 0; return d; }")
    on = shaken(); pg.uncheck('[name=shake]'); off = shaken(); ok('the shaking can be turned off', on > .1 and off < 1e-6, (on, off))

    # brighter warnings: rings, lanes and the seraph's wave, not the player's own marks
    MARKS = "() => { const o = {}; for (const [n, a] of Object.entries({ ring: { r: 2, dur: 1 }, lane: { k: 1, w: 2, l: 8, dur: 1 }, wave: { k: 2, r: 9, dur: 1, warn: true }, own: { k: 2, r: 9, dur: 1 }, pool: { k: 3, r: 3, dur: 1 } })) o[n] = __c.A.mark(0, 0, a).material.uniforms.uBr.value; __c.G.paused = false; __c.step(60); __c.G.paused = true; return o; }"
    r = js(MARKS); ok('warnings are plain at first', set(r.values()) == {0}, r); pg.check('[name=bright]'); r = js(MARKS); ok('brighter warnings: what will hurt, nothing else', r == {'ring': 1, 'lane': 1, 'wave': 1, 'own': 0, 'pool': 0}, r)
    # on the screen: the line is lighter and what lies beside it darker
    SEEN = """bright => { const c = __c; c.SET.bright = bright; c.G.paused = false; clear(); c.G.packs.fill(true); go(0, -10); c.G.zones.length = 0; c.snap(); c.step(2); c.look(0, 9, -9.9, 0, 0, -10); const m = c.A.mark(0, -10, { r: 3, dur: 1e6, c: '#ffb648' }); m.o.t = 0; c.draw();
        const g = document.createElement('canvas'), x = g.getContext('2d'), s = document.getElementById('gl'); g.width = s.width; g.height = s.height; x.drawImage(s, 0, 0); const d = x.getImageData(0, g.height >> 1, g.width, 1).data; m.visible = false; c.draw(); x.drawImage(s, 0, 0); const n = x.getImageData(0, g.height >> 1, g.width, 1).data; c.G.paused = true;
        let up = 0, down = 0; for (let i = 0; i < d.length; i += 4) { const k = d[i + 2] - n[i + 2]; up = Math.max(up, k); down = Math.min(down, k); } return [up, down]; }"""
    a, z = js(SEEN, False), js(SEEN, True); ok('on the screen: a whiter line on a darker edge', z[0] > a[0] + 30 and z[1] < a[1] - 8, (a, z))

    # larger text
    size = lambda q: js("q => parseFloat(getComputedStyle(document.querySelector(q)).fontSize)", q); T = ['body', '#obj', '#sins', '#say p', '#use', '#opts span', '#pick small', '.dn']; small = [size(q) for q in T]
    pg.check('[name=large]'); big = [size(q) for q in T]; ok('larger text is 120%', all(abs(y / x - 1.2) < .01 for x, y in zip(small, big)), (small, big))

    # nothing is pushed off a small screen by it
    pg.click('#done'); js('() => { document.getElementById("dlg").hidden = true; __c.G.paused = __c.G.resting = false; document.getElementById("title").hidden = false; }')
    for w, h in ((360, 640), (740, 360), (900, 600)):
        pg.set_viewport_size({'width': w, 'height': h}); r = js("() => ['#gear', '#begin', '#title h1'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })"); ok(f'{w}x{h}: larger text leaves the title whole', all(a[0] >= 0 and a[1] >= 0 and a[2] <= w and a[3] <= h for a in r), r)
    js('() => { document.getElementById("title").hidden = true; document.getElementById("stop").click(); }'); pick('Settings')

    # picture
    pg.check('[name=picture][value=fast]'); q = look(); ok('fast: little detail from the start', q['lite'] and q['scale'] <= 1 and q['shadows'], q)
    js('() => { for (let i = 0; i < 400; i++) __c.pace(.05); }'); ok('and it still gives up more', look()['scale'] < q['scale'], look())
    pg.check('[name=picture][value=sharp]'); js('() => { for (let i = 0; i < 400; i++) __c.pace(.05); }'); ok('sharp: nothing is given up', look() == start, look())
    pg.check('[name=picture][value=auto]'); js('() => { for (let i = 0; i < 400; i++) __c.pace(.05); }'); ok('automatic: given up when slow', look()['scale'] < start['scale'] and look()['lite'], look())
    pg.check('[name=picture][value=fast]')

    # kept for everyone, over a reload
    drag('music', 3); drag('sfx', 0); want = {'music': 3, 'sfx': 0, 'shake': False, 'bright': True, 'large': True, 'left': False, 'picture': 'fast', 'camera': 5, 'iso': False, 'map': True, 'god': False, 'tips': []}; ok('kept apart from the saves', kept() == {'v': 1, **want}, kept())
    g.reload(); ok('all are there after a reload', js('__c.SET') == want and look()['lite'] and look()['scale'] <= 1 and size('body') > 20, (js('__c.SET'), look()))
    pg.click('#gear'); r = js("() => ({ music: +document.querySelector('[name=music]').value, sfx: +document.querySelector('[name=sfx]').value, shake: document.querySelector('[name=shake]').checked, bright: document.querySelector('[name=bright]').checked, large: document.querySelector('[name=large]').checked, left: document.querySelector('[name=left]').checked, picture: document.querySelector('[name=picture]:checked').value, camera: +document.querySelector('[name=camera]').value, iso: document.querySelector('[name=iso]').checked, map: document.querySelector('[name=map]').checked })"); ok('and shown as they are', {**r, 'god': False, 'tips': []} == want, r); pg.click('#done')
    for bad_, good in (('{"v":1,"music":99,"sfx":4,"shake":"no","bright":1,"large":null,"camera":-3,"iso":1,"map":"yes","picture":"toString","tips":["strike",4]}', {**DEF, 'sfx': 4}), ('{"v":2,"music":1}', DEF), ('not json', DEF), ('null', DEF)):
        js("([k, v]) => localStorage.setItem(k, v)", [KEY, bad_]); g.reload(); ok(f'a bad value is left out: {bad_[:28]}', js('__c.SET') == good, js('__c.SET'))
    g.no_errors(); pg.close()
    c = b.new_context(reduced_motion='reduce'); q = Game(c, address(srv)); ok('who asked their device for less motion starts without shaking', q.js('__c.SET.shake') is False); c.close()

    # the two volumes: each sound is played alone and measured
    def heard(which, music=10, sfx=10):
        c = b.new_context(); s = Game(c, address(srv)); s.js(EARS); s.js("([m, x]) => { __c.SET.music = m; __c.SET.sfx = x; __c.sound().audio(); }", [music, sfx]); v = s.js(LOUD, which); s.no_errors(f'{which} at {music} and {sfx}: no script errors'); c.close(); return v
    m, x = heard('music'), heard('sfx'); ok('both are heard', m > .001 and x > .001, (m, x))
    r = heard('music', sfx=0), heard('sfx', music=0); ok('neither listens to the other volume', abs(r[0] / m - 1) < .1 and abs(r[1] / x - 1) < .1, (m, x, r))
    r = heard('music', music=0), heard('sfx', sfx=0), heard('music', music=5); ok('off is silent, half is a quarter', r[0] < 1e-6 and r[1] < 1e-6 and .15 < r[2] / m < .4, (m, r))

    # the night so far
    n = Game(b, address(srv), (900, 600)); js = n.js; rows = lambda: js("() => { document.getElementById('stop').click(); const o = document.getElementById('far').hidden ? null : [...document.querySelectorAll('#got li')].map(l => l.textContent); pick(0); return o; }")
    js('() => { __c.play(0); __c.step(3); }'); ok('nothing yet: no list', rows() is None)
    js('''() => { const c = __c; clear(); c.G.packs.fill(true); c.P.inv = 1e9; const q = c.W.altars[0]; go(q.x, q.z + 1.5); c.usable().f(); pick(1); c.step(60); c.P.x = c.G.brother.x + 1; c.P.z = c.G.brother.z; c.usable().f(); pick(1); }''')
    first = ['Let it drown in blood All damage +15%', 'The penitent You gave him a sword']; ok('a gift and a choice are listed', rows() == first, rows())
    js('() => { __c.save(); __c.play(0, __c.load(0)); __c.step(3); }'); ok('and after continuing', rows() == first, rows())
    js("() => { const c = __c; c.descend(2); c.step(2); clear(); c.G.packs.fill(true); const q = c.W.coffins[1]; q.state = 1; q.wait = 0; c.A.G.ents.length = 0; c.step(90); }"); ok('the undercroft asks', js('title()') == js('__c.W.coffins[1].name'), js('title()'))
    js('() => { pick(0); __c.step(5); }'); ok('a founder’s gift is added', js('__c.G.took') == ['boon.0.1', 'gift.1.0'] and 'Drink what is left Heal fully and gain 40 life' in rows(), (js('__c.G.took'), rows()))
    js("() => { __c.play(0); __c.G.mercy = ''; __c.G.cell = ''; __c.step(2); }"); ok('a new night starts with none', rows() is None and js('__c.G.took') == [])
    r = js("() => { __c.save(); const k = 'nonserviam.save.fallen', s = JSON.parse(localStorage.getItem(k)); delete s.took; localStorage.setItem(k, JSON.stringify(s)); const old = !!__c.load(0); __c.play(0, __c.load(0)); s.took = ['boon.9.9', 'x', 3, 'gift.0.0']; localStorage.setItem(k, JSON.stringify(s)); __c.play(0, __c.load(0)); return old; }"); ok('an old save loads, and what is not known is left out', r and rows() == ['Take the hammer All damage +18%'], rows())
    ok('every choice the game offers has its line', js("() => Object.entries(CHOSE).every(([k, o]) => Object.values(o).every(l => l.length === 2)) && Object.keys(CHOSE.mercy).length === 3 && Object.keys(CHOSE.cell).length === 3"))
    n.no_errors(); stop(srv)
done()
