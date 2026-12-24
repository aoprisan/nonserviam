"""The three teaching lines: each comes when it first matters, names the buttons in the player's hand, and is never said again in this browser."""
from lib import *

with browser() as b:
    srv = serve(); g = Game(b, address(srv), (900, 600)); js, pg = g.js, g.pg
    HELP2 = '''() => { const c = __c; window.said = () => { const s = document.getElementById('say'); return +s.style.opacity ? [...s.children].map(x => x.textContent) : null; }; window.quiet = () => { for (let i = 0; i < 900 && said(); i++) c.step(1); };
        window.alone = (act = 1) => { c.G.timers.length = c.G.ents.length = 0; c.G.boss = null; c.play(0); if (act > 1) c.descend(act); clear(); c.G.packs.fill(true); c.W.doorOpen = true; if (act === 1) go(0, -10); c.P.inv = 1e9; c.P.mal = 0; quiet(); };
        window.put = (d, o = {}, a = 0) => { const e = c.mk('zealot', c.P.x + Math.sin(a) * d, c.P.z - Math.cos(a) * d, 1, { spd: 0, dmg: 0, cd: 1e9, ...o }); return e; }; }'''
    told = lambda: js('__c.SET.tips.join()'); js(HELP2); js('alone()')

    r = js('() => { __c.step(30); const none = said(); const e = put(6.6); __c.step(10); const far = said(); e.z = __c.P.z - 6.3; __c.step(2); return [none, far, said()]; }')
    ok('the first enemy near: how to strike', r == [None, None, ['Hold to strike', 'J, or click.']], r); ok('it stays long enough to read', js('() => { __c.step(120); const a = said(); __c.step(30); return !!a && !said(); }')); ok('and is noted at once', told() == 'strike' and js("JSON.parse(localStorage.getItem('nonserviam.settings')).tips.join()") == 'strike', told())
    r = js('() => { const P = __c.P, o = []; put(3, {}, 1); put(3, {}, 2); P.mal = 30; __c.step(1); o.push(said()); P.mal = 100; __c.step(1); o.push(said()); return o; }')
    ok('three of them and enough malice: a rite', r == [None, ['A rite', 'Q or E. It costs malice.']], r)
    r = js('() => { quiet(); clear(); const e = put(4.8, { awake: true, atk: 0, wind: 9 }); __c.step(1); const far = said(); e.z = __c.P.z - 3; __c.step(1); return [far, said()]; }'); ok('a blow on its way: the dash', r == [None, ['Get out of the ring', 'Space. Nothing can touch you while you move.']], r); ok('all are told', told() == 'strike,rite,dash')
    AGAIN = '() => { alone(); put(3); put(3, {}, 1); put(3, { awake: true, atk: 0, wind: 9 }, 2); __c.P.mal = 100; const o = []; for (let i = 0; i < 40; i++) { __c.step(1); if (said()) o.push(said()[0]); } return o; }'
    ok('never again', js(AGAIN) == [], js(AGAIN)); js("() => { __c.G.mode = 'title'; }"); g.reload(); js(HELP2); ok('nor after a reload', js(AGAIN) == [], js(AGAIN))

    # manners
    forget = "() => { __c.SET.tips = []; }"
    js(forget); r = js("() => { alone(); __c.SET.tips = []; __c.A.say('A story', 'It goes on.', 2); put(3); __c.step(30); const a = said()[0]; __c.step(35); return [a, said()?.[0]]; }"); ok('it waits until the story has spoken', r == ['A story', 'Hold to strike'], r)
    r = js("() => { alone(); __c.SET.tips = ['strike', 'rite']; const e = put(3, { awake: true, atk: 0, wind: 9, done: true }); __c.step(3); const late = said(); e.atk = -1; e.done = false; __c.step(3); return [late, said()]; }"); ok('nothing about a blow that has fallen', r == [None, None], r)
    r = js("() => { alone(); __c.SET.tips = []; put(3); __c.P.inv = 0; __c.hurt(__c.P, 1e6, null); __c.step(5); return [__c.G.mode, said()[0]]; }"); ok('nor to the dead', r == ['dead', 'Cast out'], r)
    r = js("() => { alone(2); __c.SET.tips = []; put(3, { grave: true }); __c.step(5); return said(); }"); ok('nor about those still under the floor', r is None, r)

    # with a gamepad, and by touch; the words fit on a small phone, also when larger
    r = js("() => { alone(); __c.SET.tips = []; const p = { id: 'DualSense', mapping: 'standard', connected: true, axes: [1, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [p]; __c.step(1); p.axes = [0, 0, 0, 0]; const o = []; put(3); put(3, {}, 1); put(3, { awake: true, atk: 0, wind: 20 }, 2); __c.P.mal = 100; for (let i = 0; i < 3; i++) { __c.step(1); o.push(said()[1]); quiet0(); } return o; }".replace('quiet0()', 'for (let k = 0; k < 900 && said()?.[1] === o[i]; k++) __c.step(1)'))
    ok('with a gamepad: its own buttons', r == ['✕, or the right trigger.', '□ or △. It costs malice.', '○. Nothing can touch you while you move.'], r); g.no_errors(); pg.close()
    c = b.new_context(viewport={'width': 360, 'height': 640}, has_touch=True, is_mobile=True); p = Game(c, address(srv), (360, 640)); js = p.js; js(HELP2)
    r = js("() => { document.documentElement.classList.add('large'); alone(); __c.SET.tips = []; const o = []; put(3); put(3, {}, 1); put(3, { awake: true, atk: 0, wind: 20 }, 2); __c.P.mal = 100; for (let i = 0; i < 3; i++) { __c.step(1); const q = document.getElementById('say').getBoundingClientRect(), a = document.getElementById('bD').getBoundingClientRect(); o.push([said()[1], q.right <= 360 && q.bottom < a.top && q.top > document.getElementById('obj').getBoundingClientRect().bottom]); for (let k = 0; k < 900 && said()?.[1] === o[i][0]; k++) __c.step(1); } return o; }")
    ok('by touch, clear of the buttons on a small phone', r == [['The red button.', True], ['The two small buttons beside it. It costs malice.', True], ['The arrow button. Nothing can touch you while you move.', True]], r); p.no_errors('phone: no script errors'); stop(srv)
done()
