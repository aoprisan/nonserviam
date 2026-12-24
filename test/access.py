"""Can it be read, heard and named? Contrast of the text on the panels and over the brightest scenes, how long words stay, a sound before every blow of a boss, and what a screen reader is told.
Parts: words, sound. Names as arguments limit it to those."""
import base64
from lib import *

def lum(c): v = [x / 255 for x in c[:3]]; v = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v]; return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]
def ratio(a, b): x, y = sorted((lum(a), lum(b)), reverse=True); return (x + .05) / (y + .05)

def words(b):
    srv = serve(); g = Game(b, address(srv), (390, 780)); pg, js = g.pg, g.js
    # on the panels: every text against the colours that lie under it
    PANEL = """sel => [...document.querySelectorAll(sel)].filter(e => e.offsetParent !== null && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())).map(e => { const rgb = s => (s.match(/[\\d.]+/g) || []).map(Number); let under = [0, 0, 0], stack = [];
        for (let q = e; q; q = q.parentElement) { const c = rgb(getComputedStyle(q).backgroundColor); if (c.length === 3 || c[3] > 0) { stack.push(c); if (c.length === 3) break; } } for (const c of stack.reverse()) { const a = c[3] ?? 1; under = under.map((v, i) => v * (1 - a) + c[i] * a); } return [e.textContent.slice(0, 30), rgb(getComputedStyle(e).color), under]; })"""
    def panel(what, sel): r = js(PANEL, sel); low = [(t, round(ratio(c, u), 1)) for t, c, u in r if ratio(c, u) < 4.5]; ok(f'{what}: contrast at least 4.5 to 1', r and not low, low or 'nothing found')
    js("localStorage.setItem('nonserviam.record', JSON.stringify({ v: 1, seen: { fallen: ['ring'] }, best: {} }))"); pg.click('#tabs button'); panel('the title', '#begin'); pg.hover('#begin'); pg.wait_for_timeout(50); panel('its button under the pointer', '#begin'); pg.click('#begin'); panel('a dialog', '#dlg *'); js('() => { pick(2); pick(1); }'); panel('with something chosen', '#dlg *'); js('() => pick(4)'); pg.click('#gear'); panel('the settings', '#set *'); pg.click('#done')

    # over the scene: the same picture without the letters, and the lightest of what is behind them
    LIGHT = """async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const g = document.createElement('canvas'), x = g.getContext('2d'); g.width = i.width; g.height = i.height; x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, g.width, g.height).data, l = []; for (let k = 0; k < d.length; k += 4) l.push([d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11, d[k], d[k + 1], d[k + 2]]); l.sort((a, b) => a[0] - b[0]); return l[l.length * .95 | 0].slice(1); }"""
    def over(what, sel, least):
        box = pg.locator(sel).bounding_box(); js("sel => { const e = document.querySelector(sel); e.dataset.c = getComputedStyle(e).color; e.style.setProperty('color', 'transparent', 'important'); }", sel); c = js("sel => document.querySelector(sel).dataset.c.match(/[\\d.]+/g).map(Number)", sel)
        shot = pg.screenshot(clip=box); js("sel => document.querySelector(sel).style.removeProperty('color')", sel); r = ratio(c, js(LIGHT, base64.b64encode(shot).decode())); ok(f'{what}: at least {least} to 1', r >= least, round(r, 2))
    for act, where, place in ((3, 'in heaven', (0, -343)), (4, 'in the archive', (0, -466)), (6, 'in the village', (0, -870)), (7, 'in the morning', (0, 30)), (7, 'in the belfry', (0, -1012)), (7, 'in the sun', (0, 3))):
        js("""([act, [x, z]]) => { const c = __c; bare(1, act); c.G.timers.length = 0; if (act === 7) { c.G.told.altars = { 0: 'left' }; dress(c.A); c.W.strokes = 4; c.W.sunT = 2; } go(x, z); c.snap(); c.step(12); c.A.say('The Cathedral of Saint Aurel', 'Two altars still burn in the transept.', 9); document.getElementById('say').style.transition = 'none'; c.draw(); }""", [act, place])
        over(f'the words said {where}', '#say p', 4.5); over(f'their heading {where}', '#say h2', 3); over(f'the goal {where}', '#ot', 4.5)

    # how long words stay
    r = js("""() => { const c = __c, o = []; for (const [h, p, t] of [['Kneel', '', 1.4], ['The ninth', 'The yoke goes. She looks at the rope in her hands, and picks up a smaller bell.', 3], ['The bell', 'rings', 5]]) { clear(); c.G.timers.length = 0; c.P.inv = 1e9; c.A.say(h, p, t); let n = 0; while (document.getElementById('say').style.opacity === '1' && n < 600) { c.tick(1 / 30); n++; } o.push(n / 30); } return o; }"""); ok('words stay as long as they take to read, and a short one as long as it was meant to', abs(r[0] - 1.4) < .1 and 6.7 < r[1] < 7.2 and abs(r[2] - 5) < .1, r)

    # what a screen reader is told
    NAMES = "() => [...document.querySelectorAll('button, input, [role]')].filter(e => e.offsetParent !== null || e.getClientRects().length).filter(e => !(e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.textContent.trim() || e.labels?.[0]?.textContent.trim())).map(e => e.outerHTML.slice(0, 80))"
    js("() => { const c = __c; bare(1, 7); c.G.timers.length = 0; c.G.told.altars = { 0: 'left', 1: 'out', 2: 'left' }; dress(c.A); climb(c.A); c.step(40); boss(); }"); ok('in the game everything has a name', js(NAMES) == [], js(NAMES))
    r = js("() => { const c = __c, now = i => +document.getElementById(i).getAttribute('aria-valuenow'); c.P.hp = c.P.max * .42; c.G.boss.hp = c.G.boss.max * .7; c.step(1); return [now('hp'), now('bb'), document.getElementById('bn').textContent]; }"); ok('the bars tell their value', 40 <= r[0] <= 44 and r[1] == 70 and r[2].startswith('Old Mercy'), r)
    pg.click('#snd'); a = pg.get_attribute('#snd', 'aria-pressed'); pg.click('#snd'); ok('the sound button says whether it is on', [a, pg.get_attribute('#snd', 'aria-pressed')] == ['false', 'true'])
    behind = lambda: js("() => ['hud', 'title'].map(i => document.getElementById(i).inert)"); pg.keyboard.press('Escape'); ok('behind the pause menu nothing can be reached', behind() == [True, True] and js(NAMES) == [], js(NAMES)); seen = set()
    for _ in range(8): pg.keyboard.press('Tab'); seen.add(js("() => document.activeElement.closest('#dlg') ? 'in' : document.activeElement === document.body ? 'out of the page' : document.activeElement.id"))
    ok('Tab stays in it', seen <= {'in', 'out of the page'}, seen); js('() => pick(1)'); ok('nor behind the settings', behind() == [True, True] and js(NAMES) == [], js(NAMES)); pg.click('#done'); js('() => pick(0)'); ok('afterwards everything can', behind() == [False, False])
    js('() => { document.getElementById("stop").click(); pick(3); }'); pg.click('#begin') if pg.inner_text('#begin') == 'Go to the cathedral' else pg.click('#anew'); pg.wait_for_timeout(480); pg.keyboard.press('Tab'); js("() => pick(document.querySelectorAll('#opts button').length > 2 ? document.querySelectorAll('#opts button').length - 1 : 0)"); ok('back on the title the keyboard is at its button', js('document.activeElement.id') == 'begin', js('document.activeElement.id'))
    g.no_errors(); stop(srv)

def sound(b):
    OPEN = {1: "c.W.doorOpen = c.W.sealOpen = true", 2: "c.W.gateOpen = true", 3: "c.W.bridge = true", 4: "c.W.falls.forEach(f => f.burnt = true)", 5: "c.W.ride.state = 2", 6: "c.G.told.key = 'yes'", 7: "c.G.told.altars = { 0: 'out', 1: 'out', 2: 'out' }; dress(c.A); climb(c.A)"}
    srv = serve(); g = Game(b, address(srv)); js = g.js
    # a sound card that only counts: when something first sounds after an attack has begun
    js("""() => { const node = () => new Proxy(function () { }, { get: (t, k) => k === 'state' ? 'running' : k === 'sampleRate' ? 100 : k === 'currentTime' ? 0 : k === 'getChannelData' ? () => [] : k === 'start' ? () => { window.heard++; } : k === Symbol.toPrimitive ? () => 0 : node(), apply: () => node(), set: () => true }); window.heard = 0; window.AudioContext = function () { return node(); }; __c.sound().audio(); }""")
    for act in OPEN:
        r = js("""([act, open]) => { const c = __c; c.G.mode = 'title'; if (act > 1) bare(1, act); else { c.play(1); c.G.packs.fill(true); clear(); } new Function('c', open)(c); c.P.inv = c.P.need = 1e9; boss(); const B = c.G.boss, es = B.group || [B], late = {}; let n = 0;
            for (let i = 0; i < 2400; i++) { if (title()) pick(0); for (const e of es) e.hp = e.max * (i < 900 ? .9 : i < 1700 ? .5 : .2); c.P.x = B.x + 5 * Math.sin(i / 40); c.P.z = B.z + 6 * Math.cos(i / 60); if (i % 200 === 0) for (const e of foes()) if (!es.includes(e)) e.dead = e.gone = true;
              const was = es.map(e => e.atk), h = window.heard; c.tick(1 / 30); es.forEach((e, k) => { if (e.atk >= 0 && (was[k] < 0 || e.atk < was[k])) { n++; if (window.heard === h) late[e.mvk] = 1; } }); } return [n, Object.keys(late)]; }""", [act, OPEN[act]])
        ok(f'act {act}: every attack of the boss is heard as it begins', r[0] > 8 and r[1] == [], r)
    r = js("""() => ['warden', 'hunter', 'monstrance', 'cinder'].filter(t => FOE[t]).map(t => { const c = __c; bare(1, 7); c.G.timers.length = 0; go(0, 30); c.W.strokes = 1; const e = c.mk(t, 0, FOE[t].aimed || FOE[t].ray ? 24 : 28, 1, { awake: true, cd: 0 }); for (let i = 0; i < 200; i++) { const h = window.heard, was = e.atk; c.step(1); if (e.atk >= 0 && was < 0) return [t, window.heard > h]; } return [t, 'did nothing']; })"""); ok('and the heavy ones of the others', len(r) > 2 and all(v is True for _, v in r), r)
    r = js("""() => { const c = __c; bare(1, 7); c.G.timers.length = 0; c.G.told.altars = { 0: 'out' }; dress(c.A); c.W.strokes = 4; go(3, -17.2); c.W.sunT = 3.4; c.W.beat = ''; let n = []; for (let i = 0; i < 40; i++) { const h = window.heard; c.step(1); const s = sunny(c.A); if (window.heard > h) n.push(s && !s.lit); } return n; }"""); ok('the sun too, before it burns', r and r[0] is True, r)
    r = js("""() => [false, true].map(v => { const c = __c; c.SET.bright = v; c.W.beat = ''; c.W.sunT = 3.45; const real = c.A.mark; let n = 0; c.A.mark = (...a) => { n++; return real(...a); }; c.step(4); c.A.mark = real; return n; })"""); ok('and brighter warnings show it in white', r[0] == 0 and r[1] > 0, r)
    g.no_errors(); stop(srv)

with browser() as b:
    for part in sys.argv[1:] or ['words', 'sound']: globals()[part](b)
done()
