"""Tests the published build: it installs, runs with the server gone, keeps progress, and updates.
Parts: offline, saves, old, story, update. Names as arguments limit it to those, so they can run at the same time."""
import json, tempfile
from lib import *
sys.path.insert(0, str(root / 'tools')); import build_site
tmp = tempfile.TemporaryDirectory(); out = build_site.build(pathlib.Path(tmp.name) / 'nonserviam'); hits = []
STATE = '''() => { const { G, P, W } = __c; return { lvl: P.lvl, max: P.max, pow: P.pow, xp: P.xp, sins: P.sins, picks: P.picks, kills: G.kills, altars: G.altars, cp: G.cp, door: W.doorOpen,
  foes: G.ents.filter(e => e.slot && !e.dead).map(e => e.slot) } }'''

def run(b, part):
    ctx = b.new_context(); ctx.set_default_timeout(90000); srv = serve(tmp.name, hits); url = address(srv, 'nonserviam/'); errs = []
    def open_page(): # the offline and update parts draw, as a player's browser would
        return Game(ctx, url, (390, 700), still=part not in ('offline', 'update'), errs=errs).pg
    def again(pg): pg.reload(wait_until='domcontentloaded'); pg.wait_for_function('window.__c', polling=50); pg.evaluate(HELP)
    pg = open_page(); pg.evaluate('navigator.serviceWorker.ready.then(() => 1)')
    if part == 'offline':
        r = ctx.new_cdp_session(pg).send('Page.getInstallabilityErrors')['installabilityErrors']; ok('browser finds nothing against installing', not [e for e in r if e['errorId'] != 'in-incognito'], r)
        m = ctx.new_cdp_session(pg).send('Page.getAppManifest'); ok('manifest has no errors', m['url'] and not m['errors'], m['errors'])
        ok('a new player sees no save', pg.inner_text('#begin') == 'Go to the cathedral' and pg.is_hidden('#anew'))
        n = pg.evaluate("caches.open('nonserviam').then(c => c.keys()).then(k => k.length)"); want = sum(f.is_file() for f in out.rglob('*')) - 1; ok('every file is stored', n == want, (n, want))

        stop(srv); again(pg); ok('opens with the server gone', True)
        ok('fonts are there offline', pg.evaluate("Promise.all(['17px Grenze', 'italic 17px Grenze', '700 17px \"Grenze Gotisch\"'].map(f => document.fonts.load(f))).then(a => a.every(x => x.length))"))
    if part == 'saves':
        # play a while, then leave without warning
        r = pg.evaluate(f'({bot()})(1,40)'); a = pg.evaluate(STATE); again(pg)
        ok('the test got far enough to matter', a['altars'] > 0 and a['lvl'] > 1 and a['kills'] > 0, a)
        ok('title offers to continue', pg.inner_text('#pn') == 'Lady Ruxandra' and pg.inner_text('#begin') == f"Continue at level {a['lvl']}" and pg.is_visible('#anew'), pg.inner_text('#begin'))
        pg.click('#begin'); z = pg.evaluate(STATE); ok('progress comes back whole', a == z, (a, z))
        ok('at the last altar', pg.evaluate('__c.P.x === __c.G.cp.x && __c.P.z === __c.G.cp.z && __c.P.hp === __c.P.max'))
        again(pg); r = pg.evaluate(f'({bot()})(1,2500,true)'); ok('a continued game can be finished', r['t'] != 'TIMEOUT', r)
        ok('finishing clears the save', pg.evaluate('__c.load(1)') is None)
    if part == 'old':
        # saves written by the game before phase 0, one from each act: test/saves/ is never regenerated
        for i, (f, lvl, act, seen) in enumerate([('act1-fallen', 7, 1, 1), ('act2-strigoi', 9, 2, 0), ('act3-apostate', 13, 3, 4)]):
            raw = (root / f'test/saves/{f}.json').read_text().strip(); old = json.loads(raw); key = 'nonserviam.save.' + f.split('-')[1]
            pg.evaluate("([k, v]) => { __c.G.mode = 'title'; localStorage.clear(); localStorage.setItem(k, v); }", [key, raw]); again(pg)
            ok(f'{f}: the title offers it', pg.inner_text('#begin') == f'Continue at level {lvl}', pg.inner_text('#begin')); pg.click('#begin')
            z = pg.evaluate(f'(() => {{ const g = ({STATE})(), c = __c; return {{ ...g, act: c.G.act, falls: c.G.falls, stats: Object.fromEntries(c.KEEP.map(k => [k, c.P[k]])) }}; }})()')
            ok(f'{f}: nothing is lost', z['act'] == act and z['stats'] == old['p'] and z['sins'] == old['sins'] and z['kills'] == old['kills'] and z['falls'] == 0 and z['cp'] == old['cp'] and sorted(z['foes']) == sorted(old['alive']) and len(z['foes']) == seen, z)
            ok(f'{f}: it can be played and saved', pg.evaluate(f'(() => {{ __c.step(30); __c.save(); return __c.G.mode === "play" && __c.load({i}).act === {act}; }})()'))
        # what a later version may do to them
        ok('a stat added later takes its default', pg.evaluate("() => { const c = __c; c.KEEP.push('luck'); const none = c.load(2); c.KEEP_DEF.luck = 2; const s = c.load(2); return none === null && s.p.luck === 2 && s.p.lvl === 13; }"))
        ok('and is kept once it is there', pg.evaluate("() => { const c = __c; c.P.luck = 5; c.save(); return c.load(2).p.luck === 5; }"))
        pg.evaluate("() => { const k = 'nonserviam.save.apostate', s = JSON.parse(localStorage.getItem(k)); s.act = 99; __c.G.mode = 'title'; localStorage.setItem(k, JSON.stringify(s)); }"); again(pg)
        ok('a save from a later game is ignored, not deleted', pg.inner_text('#begin') == 'Go to the cathedral' and pg.evaluate("JSON.parse(localStorage.getItem('nonserviam.save.apostate')).act") == 99)
    if part == 'story':
        # penitent, owed sins, seal: set up directly, since the bot reaches them only by chance
        again(pg)
        pg.evaluate('''() => { const c = __c; c.play(0); c.P.x = c.G.brother.x + 1; c.P.z = c.G.brother.z; for (const e of c.G.ents) if (e.slot) e.dead = e.gone = true; c.usable().f(); c.G.dlgAt = 0; document.querySelectorAll('#opts button')[1].click();
          c.P.picks = 1; for (const A of c.W.altars) A.on = false; c.G.altars = 3; c.G.cp = { x: 0, z: -46 }; c.save(); }'''); again(pg)
        r = pg.evaluate('''() => { const c = __c; c.play(0, c.load(0)); const b = c.G.brother, o = { serves: b.done && b.max === 260 && b.side === 0, seal: c.W.sealOpen, z: c.P.z }; c.step(60); o.owed = document.getElementById('dh').textContent; return o; }''')
        ok('the servant, the seal and an owed sin come back', r == {'serves': True, 'seal': True, 'z': -46, 'owed': 'Choose a sin'}, r)
        # the penitent set free leaves by the doors, and later helps against the seraph
        again(pg); r = pg.evaluate('''() => { const c = __c; c.play(0); c.W.doorOpen = true; clear(); c.G.packs.fill(true); go(-8, -17); c.usable().f(); pick(2); c.P.inv = 1e9; c.step(30); const o = { leaves: c.G.brother.z > -17 }; c.step(300); o.gone = !c.G.ents.includes(c.G.brother);
          c.W.doorOpen = c.W.sealOpen = true; const b = boss(); o.before = b.hp === b.max; c.step(150); o.after = Math.abs(b.hp / b.max - .85) < 1e-6; c.G.mode = 'title'; return o; }'''); ok('the freed penitent leaves, and the seraph falters', all(r.values()), r)
        pg.evaluate("localStorage.removeItem('nonserviam.save.strigoi')")
        again(pg); pg.click('#anew'); pg.wait_for_timeout(500); pg.click('#opts button:first-child'); ok('"Keep it" keeps the save', pg.evaluate('!!__c.load(0)'))
        pg.click('#anew'); pg.wait_for_timeout(500); pg.click('#opts button:last-child'); pg.wait_for_timeout(500); ok('and asks how dark the night is, with the save still there', pg.inner_text('#dh') == 'How dark is the night?' and pg.evaluate('!!__c.load(0)')); pg.click('#opts button:first-child'); ok('"Begin again" starts over', pg.evaluate('__c.P.lvl === 1 && !__c.W.sealOpen && __c.G.kills === 0'))
        pg.evaluate("localStorage.setItem('nonserviam.save.fallen', '{\"v\":1,\"p\":{}}'); __c.G.mode = 'title'"); again(pg); ok('a damaged save is ignored', pg.inner_text('#begin') == 'Go to the cathedral')
    if part == 'update':
        # update: only the changed file is fetched, and it takes over on the next launch
        again(pg) # now run by the installed worker, so a new one has to wait
        (out / 'credits.txt').write_text('new\n'); (out / 'index.html').write_text((out / 'index.html').read_text().replace('<title>Nonserviam', '<title>Nonserviam 2')); build_site.stamp(out); hits.clear()
        pg.evaluate('''navigator.serviceWorker.getRegistration().then(async r => { await r.update(); for (let i = 0; i < 400 && !r.waiting; i++) await new Promise(f => setTimeout(f, 50)); })''')
        ok('update fetches only what changed', sorted(set(hits)) == ['/nonserviam/', '/nonserviam/credits.txt', '/nonserviam/sw.js'], hits)
        again(pg); ok('no switch while the game is open', pg.title() == 'Nonserviam'); pg.close(); pg = open_page()
        for _ in range(20):
            if pg.title() == 'Nonserviam 2': break
            pg.close(); pg = open_page()
        ok('the update is in place on the next launch', pg.title() == 'Nonserviam 2'); stop(srv); again(pg); ok('and works offline', pg.title() == 'Nonserviam 2')
    ok(part + ': no script errors', not errs, errs); ctx.close()

with browser() as b:
    for part in sys.argv[1:] or ['offline', 'saves', 'old', 'story', 'update']: run(b, part)
tmp.cleanup(); done()
