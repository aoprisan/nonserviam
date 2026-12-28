"""The save a player makes, loading it, and starting over: an act, or the whole night."""
from lib import *

SEE = """() => { const c = __c, P = c.P; return { mode: c.G.mode, act: c.G.act, lvl: P.lvl, max: P.max, sins: { ...P.sins }, took: c.G.took.join(), diff: c.G.diff, pen: c.G.pen.join(), kills: c.G.kills, x: P.x, z: P.z, foes: foes().length, told: { ...c.G.told }, paused: c.G.paused }; }"""
KEYS = "() => Object.keys(localStorage).filter(k => /save|kept|start/.test(k)).sort()"
GROW = "([lvl, sin]) => { const c = __c; c.P.lvl = lvl; c.P.max += 30; c.P.sins[sin] = (c.P.sins[sin] || 0) + 1; c.G.kills += 7; c.G.took.push('boon.0.0'); for (const e of foes().slice(0, 5)) e.dead = e.gone = true; c.step(1); c.save(); }"

with browser() as b:
    game = Game(b, address(serve()), (411, 857)); pg, js = game.pg, game.js
    names = lambda: js("() => [...document.querySelectorAll('#opts b')].map(b => b.textContent)")
    pick = lambda name: js("n => { const i = [...document.querySelectorAll('#opts b')].findIndex(b => b.textContent === n); if (i < 0) throw Error('no choice ' + n); pick(i); }", name)
    menu = lambda: (js("() => { if (title()) throw Error(title()); document.getElementById('stop').click(); }"), pick('Save and load'))
    see = lambda: js(SEE); quiet = lambda: js("() => { __c.G.timers.length = 0; }") # no dialog of its own accord

    # the menu
    ok('a new player has nothing to load', pg.is_hidden('#load'))
    js("() => { __c.play(0, null, 'compline', ['fast']); __c.step(2); }"); first = see(); menu()
    ok('without a save there is nothing to load', names() == ['Back', 'Save', 'Start this act again', 'Start the night again'], names())
    pg.keyboard.press('Escape'); ok('Esc goes back a step', js('title()') == 'The night holds still'); pg.keyboard.press('Escape'); ok('and another', js('title()') == '' and not js('__c.G.paused'))
    js(GROW, [4, 'Wrath']); a = see(); menu(); pick('Save'); ok('saving says so, and what was saved', 'Saved.' in pg.inner_text('#dp') and 'Act I, level 4' in pg.inner_text('#opts') and 'Load' in names(), pg.inner_text('#dlg'))
    pick('Back'); pick('Go on'); js(GROW, [6, 'Envy']); js("() => { __c.P.max = 500; __c.save(); }")
    ok('what comes after does not touch it', js("() => [0].map(i => JSON.parse(localStorage.getItem('nonserviam.kept.fallen')).p.lvl)[0]") == 4 and js('__c.load(0).p.lvl') == 6)
    menu(); pick('Load'); ok('loading asks first', js('title()') == 'Load your save?' and names() == ['Go back', 'Load'], names()); pick('Go back'); ok('and can be left', js('title()') == 'Save and load' and see()['lvl'] == 6)
    pick('Load'); pick('Load'); z = see(); ok('loading brings back what was saved', {**z, 'x': 0, 'z': 0} == {**a, 'x': 0, 'z': 0} and z['z'] == 40.5, (a, z)); ok('and the game goes on from it', js("() => { __c.step(30); return __c.G.mode === 'play' && __c.load(0).p.lvl === 4; }"))

    # the first act again
    js(GROW, [7, 'Lust']); js("() => __c.A.G.told.x = 'y'"); menu(); pick('Start this act again'); pick('Start again'); z = see(); ok('the first act again is a new night, as dark as this one', z == first, (first, z)); ok('with the save still there', js("!!localStorage.getItem('nonserviam.kept.fallen')"))

    # a later act again
    js(GROW, [9, 'Pride']); js('() => { __c.descend(2); }'); quiet(); js('() => __c.step(2)'); a = see(); js(GROW, [11, 'Greed']); js("() => { __c.W.coffins[0].state = 2; __c.G.falls = 3; __c.save(); }")
    ok('a reload in between', js('__c.load(0).p.lvl') == 11); js("() => { __c.G.mode = 'title'; }"); game.reload(); js("() => { __c.play(0, __c.load(0)); __c.step(2); }"); ok('keeps where one was', see()['lvl'] == 11)
    menu(); ok('the act says how it began', 'Act II, at level 9' in pg.inner_text('#opts'), pg.inner_text('#opts')); pick('Start this act again'); pick('Start again'); js('() => __c.step(2)'); z = see()
    ok('act II again: the player as they came in, and everyone alive', z == a, (a, z)); ok('the coffins are shut, the defeats forgotten', js("() => __c.W.coffins.every(c => c.state !== 2) && __c.G.falls === 0")); ok('it is saved at once', js('__c.load(0).p.lvl') == 9)
    js("() => { document.getElementById('stop').click(); }"); pick('Lower to Vespers'); pick('Lower to Vespers'); js('() => __c.step(1)'); menu(); pick('Start this act again'); pick('Start again'); ok('a night that was lowered stays lowered', see()['diff'] == 'vespers' and see()['pen'] == 'fast', see())

    # a save brings along the start of its own act
    js(GROW, [12, 'Sloth']); menu(); pick('Save'); pick('Back'); pick('Go on'); js('() => { __c.descend(3); }'); quiet(); js('() => __c.step(1)'); ok('act III has a start of its own', js("JSON.parse(localStorage.getItem('nonserviam.start.fallen')).act") == 3)
    menu(); pick('Load'); pick('Load'); ok('a save from the act before', (see()['act'], see()['lvl']) == (2, 12), see()); menu(); ok('knows how that act began', 'Act II, at level 9' in pg.inner_text('#opts'), pg.inner_text('#opts')); pick('Back'); pick('Go on')

    # closed at the door, before the next act was entered
    js("() => { __c.G.next = 3; __c.P.lvl = 13; __c.save(); __c.G.mode = 'title'; }"); game.reload(); js("() => { __c.play(0, __c.load(0)); __c.step(1); }"); quiet(); js(GROW, [14, 'Wrath']); menu(); pick('Start this act again'); pick('Start again'); ok('an act begun after a reload at the door can be started again', (see()['act'], see()['lvl']) == (3, 13), see())

    # saves from before there was such a thing
    old = (root / 'test/saves/act2-strigoi.json').read_text(); js("s => { __c.G.mode = 'title'; localStorage.clear(); localStorage.setItem('nonserviam.save.strigoi', s); }", old); game.reload(); js("() => { __c.play(1, __c.load(1)); __c.step(1); }"); quiet(); menu()
    ok('an old save does not know how its act began, and does not offer it', names() == ['Back', 'Save', 'Start the night again'], names()); pick('Save'); pick('Load'); pick('Load'); ok('but it can be kept and loaded', (see()['act'], see()['lvl']) == (2, 9) and js(KEYS) == ['nonserviam.kept.strigoi', 'nonserviam.save.strigoi'], js(KEYS))

    # the night again
    menu(); pick('Start the night again'); pick('Start again'); ok('the night again asks how dark', js('title()') == 'How dark is the night?', js('title()')); pick('Not yet'); ok('changing your mind there loses nothing', pg.is_visible('#title') and pg.inner_text('#begin') == 'Continue at level 9', pg.inner_text('#begin'))
    pg.click('#begin'); quiet(); menu(); pick('Start the night again'); pick('Start again'); pick('Vespers'); z = see(); ok('a new night', (z['act'], z['lvl'], z['diff'], z['kills'], z['sins']) == (1, 1, 'vespers', 0, {}), z); js('() => __c.save()')

    # from the title
    js("() => { document.getElementById('stop').click(); }"); pick('Leave'); ok('the title offers the save', pg.is_visible('#load') and pg.inner_text('#load') == 'Load Act II, level 9', pg.inner_text('#load')); pg.click('#tabs button:nth-child(1)'); ok('only to the one who made it', pg.is_hidden('#load')); pg.click('#tabs button:nth-child(2)')
    pg.click('#load'); ok('and asks, if there is a night to lose', js('title()') == 'Load your save?'); pick('Go back'); ok('nothing happened', pg.is_visible('#title') and js('__c.load(1).p.lvl') == 1); pg.click('#load'); pick('Load'); ok('it is loaded', (see()['act'], see()['lvl'], js('__c.load(1).p.lvl')) == (2, 9, 9), see()); quiet()
    js("() => { __c.G.next = 0; __c.descend(7); __c.G.timers.length = 0; __c.A.finish('ring'); __c.step(20); pick(0); }"); ok('the end of the night leaves only the save the player made', js(KEYS) == ['nonserviam.kept.strigoi'] and pg.is_visible('#load') and pg.is_hidden('#anew') and pg.inner_text('#begin') == 'Go to the cathedral', js(KEYS))
    for large in (False, True): # in a low window, larger text has always run past the foot of the title when there is a record to show
        js("v => document.documentElement.classList.toggle('large', v)", large); js("() => { document.getElementById('anew').hidden = false; document.getElementById('begin').textContent = 'Continue at level 22, Tenebrae'; }")
        for w, h in ((360, 640), (740, 360), (640, 320), (1280, 720)):
            pg.set_viewport_size({'width': w, 'height': h}); r = js("() => ['begin', 'load', 'anew'].map(i => { const e = document.getElementById(i), r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, e.scrollWidth - e.clientWidth, r.height]; })")
            ok(f'{w}x{h}{", larger text" if large else ""}: the ways in fit and do not touch', all(q[0] >= 0 and q[2] <= w and (q[3] <= h or large and h < 400) and q[4] <= 1 and q[5] >= 43.9 for q in r) and r[1][2] <= r[2][0] and (r[0][2] <= r[1][0] or r[0][3] <= r[1][1]), r)
    pg.set_viewport_size({'width': 411, 'height': 857}); js("() => choose(1)" if js("typeof choose") == 'function' else "() => document.querySelectorAll('#tabs button')[1].click()"); pg.click('#load'); ok('with no night to lose it does not ask', js('title()') != 'Load your save?' and see()['lvl'] == 9)

    # a browser that will not write, and a save that is damaged
    quiet(); menu(); js("() => { Storage.prototype.setItem = () => { throw Error('full'); }; }"); pick('Save'); ok('a save that failed is not called saved', 'could not be saved' in pg.inner_text('#dp'), pg.inner_text('#dp'))
    js("() => { delete Storage.prototype.setItem; __c.G.mode = 'title'; }"); game.reload(); js("() => localStorage.setItem('nonserviam.kept.strigoi', '{\"v\":1}')"); game.reload(); pg.click('#tabs button:nth-child(2)'); ok('a damaged one is not offered', pg.is_hidden('#load'))
    game.no_errors()
done()
