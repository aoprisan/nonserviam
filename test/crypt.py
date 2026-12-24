"""Tests the undercroft: going down, its saves, its creatures, the founders, the anchoress and the saint."""
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent; bad = 0
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
def ok(what, cond, info=''):
    global bad; bad += not cond; print('ok  ' if cond else 'FAIL', what, '' if cond else info, flush=True)
HELP = '''() => { const c = __c; c.hold(true); window.pick = n => { c.G.dlgAt = -1e9; document.querySelectorAll('#opts button')[n].click(); }; window.title = () => document.getElementById('dlg').hidden ? '' : document.getElementById('dh').textContent;
  window.settle = (n = 60) => { for (let i = 0; i < n; i++) { if (title()) pick(0); c.tick(1 / 30); } }; window.clear = () => { for (const e of c.G.ents) if (e.side) e.dead = e.gone = true; c.tick(1 / 30); }; window.foes = () => c.G.ents.filter(e => e.side && !e.dead); }'''

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 300, 'height': 200}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); js = pg.evaluate
    def again(): pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html', wait_until='domcontentloaded'); pg.wait_for_function('window.__c', timeout=90000); js(HELP)

    # the seraph dies with a servant at the player's side; the page closes before the stairs are taken
    again(); js('''() => { const c = __c; c.play(0); c.P.x = c.G.brother.x + 1; c.P.z = c.G.brother.z; c.usable().f(); pick(1); clear(); c.W.doorOpen = c.W.sealOpen = true; for (const A of c.W.altars) A.on = false; c.G.altars = 3; c.P.x = 0; c.P.z = -56; c.P.inv = 99; c.P.lvl = 6; c.step(110); c.hurt(c.G.boss, 1e6, null); c.step(20); }''')
    ok('the seraph dead, the next act is already saved', js('__c.load(0).act') == 2, js('__c.load(0)'))
    js('__c.step(130)'); ok('the stairs are offered', js('title()') == 'The door under the altar', js('title()'))
    again(); r = js('''() => { const c = __c; c.play(0, c.load(0)); c.step(5); return { act: c.G.act, z: c.P.z, lvl: c.P.lvl, servant: c.G.ents.some(e => e.neutral && e.done && !e.side), foes: foes().length, church: c.W.church.visible, crypt: c.W.crypt.visible }; }''')
    ok('continuing begins in the undercroft, servant and all', r == {'act': 2, 'z': -153, 'lvl': 6, 'servant': True, 'foes': 25, 'church': False, 'crypt': True}, r)

    # creatures
    js("() => { clear(); for (const e of __c.G.ents) e.dead = e.gone = true; __c.G.packs.fill(true); __c.P.z = -155; __c.step(2); window.f = __c.mk('buried', 0, -170, 1, { awake: true }); __c.step(40); f.spd = 0; __c.P.inv = 1e9; }")
    ok('a buried one falls, then gets up', js('() => { __c.hurt(f, 1e4, null); const a = f.down > 0 && !f.dead; __c.step(120); return a && !f.dead && f.down <= 0 && f.hp > 0; }'))
    ok('the second time it stays down', js('() => { __c.hurt(f, 1e4, null); return f.dead; }'))
    ok('a rite ends it at once', js("() => { const g = __c.mk('buried', 0, -170, 1, { awake: true }); __c.hurt(g, 1e4, null, { rite: 1 }); return g.dead; }"))
    ok('one still under the floor cannot be hit or seen', js("() => { const c = __c, g = c.mk('buried', 0, -157, 1); c.P.dir = Math.PI; c.attack(); c.step(20); const r = g.hp === g.max && !g.rig.root.visible; g.dead = g.gone = true; c.step(1); return r; }"))
    ok('one woken behind the camera gets up and comes', js("() => { const c = __c, g = c.mk('buried', 0, c.P.z + 16, 1, { awake: true }); c.G.yaw = 0; c.step(60); const r = !g.rig.root.visible && g.rise === 1 && g.mv > 0; g.dead = g.gone = true; c.step(1); return r; }"))
    ok('a cantor heals and wakes the fallen', js("() => { const c = __c, s = c.mk('cantor', 0, -178, 1, { awake: true, song: .5 }), t = c.mk('templar', 2, -178, 1, { awake: true }), g = c.mk('buried', -2, -178, 1, { awake: true }); c.step(8); t.hp = 10; c.hurt(g, 1e4, null); c.step(14); const r = t.hp > 10 && !(g.down > 0); clear(); return r; }"))

    # the anchoress
    js('() => { const c = __c; c.P.x = -3; c.P.z = -171; c.step(1); c.usable().f(); }'); ok('the anchoress answers', js('title()') == 'The anchoress'); js('pick(0)')

    # founders
    ok('the gate is shut', js('() => { const c = __c; c.P.x = 0; c.P.z = -213; c.inp.jy = -1; c.step(30); c.inp.jy = 0; return c.P.z > -214.1; }'), js('__c.P.z'))
    for i in range(3):
        js(f'() => {{ const c = __c, q = c.W.coffins[{i}]; c.P.x = q.x - (Math.sign(q.x) * 2.4); c.P.z = q.z + (q.x ? 0 : 2.6); c.step(1); c.usable().f(); c.step(45); }}'); n = js('foes().length')
        ok(f'coffin {i + 1}: its founder climbs out, and nothing is given yet', n > 3 and js('title()') == '', n)
        js('() => { for (const e of foes()) __c.hurt(e, 1e6, null, { rite: 1 }); __c.P.picks = 0; __c.step(2); }'); js("() => { let n = 0; while (title() !== __c.W.coffins[%d].name && n++ < 60) { if (title()) pick(0); __c.step(1); } }" % i)
        ok('then its gift', js('title()') == js(f'__c.W.coffins[{i}].name'), js('title()')); js('pick(0)'); js('settle(70)')
        if i == 0: again(); js('() => { const c = __c; c.play(0, c.load(0)); c.G.ents.forEach(e => e.dead = e.gone = true); c.G.packs.fill(true); c.P.inv = 1e9; settle(70); }'); ok('an opened coffin and the anchoress are remembered', js('__c.W.coffins.map(c => c.state).join()') == '2,0,0' and js('__c.G.cell') == 'ask', js('[__c.W.coffins.map(c => c.state), __c.G.cell]'))
    ok('the gate opens', js('__c.W.gateOpen'))

    # the saint
    js('() => { const c = __c; c.P.x = 0; c.P.z = -228; c.step(120); }'); ok('the saint wakes', js("__c.G.boss && __c.G.boss.type === 'saint'")); js('__c.step(80)'); ok('and her answer wounds him', js('__c.G.boss.hp <= __c.G.boss.max * .86'), js('__c.G.boss.hp'))
    js('() => { const c = __c; c.G.boss.hp = c.G.boss.max * .5; c.step(5); }'); ok('his chains break', not js('__c.W.chains.visible'))
    js("() => { const c = __c; c.P.inv = 0; c.hurt(c.P, 1e6, null); c.step(100); }"); ok('a death resets him and returns the player to the gate', js('!__c.G.boss && __c.W.chains.visible && __c.G.mode === "play" && __c.P.z > -212 && !foes().length'), js('[__c.P.z, foes().length]'))
    js("() => { const c = __c; c.P.x = 0; c.P.z = -228; c.P.inv = 1e9; c.step(110); let kinds = window.kinds = {}; for (let i = 0; i < 2400; i++) { if (title()) pick(0); if (c.G.boss.atk >= 0) kinds[c.G.boss.mvk] = 1; if (i === 900) c.G.boss.hp = c.G.boss.max * .6; if (i === 1700) c.G.boss.hp = c.G.boss.max * .3; if (i % 200 === 0) { c.P.x = i % 400 ? 0 : 8; c.P.z = i % 400 ? -235 : -228; } c.tick(1 / 30); } }")
    ok('he uses everything he has', sorted(js('Object.keys(kinds)')) == ['call', 'cross', 'slams', 'sweep', 'weigh'], js('kinds'))
    js("() => { const c = __c; c.hurt(c.G.boss, 1e6, null); for (let i = 0; i < 300 && title() !== 'The last door'; i++) { if (title()) pick(0); c.tick(1 / 30); } }"); ok('his death opens the last door', js('title()') == 'The last door' and js('__c.load(0).act') == 3, js('title()'))
    js('__c.G.mode = "title"'); again(); ok('a new night begins at the graveyard', js('() => { __c.play(1); __c.step(3); return __c.G.act === 1 && __c.W.church.visible && !__c.W.crypt.visible && !__c.W.gateOpen && __c.W.coffins.every(c => !c.state); }'))

    ok('a boss comes back weaker after the third defeat', js('() => { const c = __c, o = []; c.W.doorOpen = c.W.sealOpen = true; clear(); c.G.packs.fill(true); for (let i = 0; i < 4; i++) { c.P.x = 0; c.P.z = -56; c.step(110); o.push(Math.round(c.G.boss.max)); c.P.inv = 0; c.hurt(c.P, 1e6, null); c.step(100); } return o.join(); }') == '4000,4000,4000,3600'); js('() => { __c.G.mode = "title"; }'); again(); js('() => { __c.play(1); __c.step(3); }')

    # the easing after three defeats outlives closing the game, but not the boss
    js('() => { const c = __c; c.play(1); clear(); c.G.packs.fill(true); for (const A of c.W.altars) A.on = false; c.G.altars = 3; c.W.doorOpen = c.W.sealOpen = true; for (let i = 0; i < 3; i++) { c.P.x = 0; c.P.z = -56; c.step(110); c.P.inv = 0; c.hurt(c.P, 1e6, null); c.step(100); } }'); again()
    r = js('() => { const c = __c; c.play(1, c.load(1)); c.P.x = 0; c.P.z = -56; c.step(110); return [c.G.falls, Math.round(c.G.boss.max)]; }'); ok('defeats are remembered after the game is closed', r == [3, 3600], r)
    js('() => { const c = __c; c.hurt(c.G.boss, 1e6, null); c.step(20); }'); ok('and forgotten once the boss is dead', js('__c.load(1).act === 2 && !__c.load(1).falls'), js('__c.load(1)')); js('() => { __c.G.mode = "title"; localStorage.clear(); }'); again(); js('() => { __c.play(1); __c.step(3); }')

    # a save from before there was an undercroft
    js("() => { __c.save(); const k = 'nonserviam.save.strigoi', s = JSON.parse(localStorage.getItem(k)); for (const q of ['act', 'open', 'cell']) delete s[q]; localStorage.setItem(k, JSON.stringify(s)); }"); again(); ok('an older save still loads', js('() => { __c.play(1, __c.load(1)); __c.step(3); return __c.G.act === 1 && foes().length === 33; }'), js('foes().length'))
    ok('no script errors', not errs, errs); b.close()
raise SystemExit(bad)
