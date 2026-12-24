"""Acts are built when they are needed and thrown away after: nothing is left behind, and an act looks the same however often it is built."""
from lib import *
LOOK = '''() => { const c = __c, o = c.W.own[c.G.act], box = c.W[{ 2: 'crypt', 3: 'heaven', 4: 'archive', 5: 'pit', 6: 'village', 7: 'belfry' }[c.G.act]]; let n = 0, h = 0; const add = v => { h = (h * 31 + Math.round(v * 1000)) | 0; n++; };
  const moves = new Set([c.W.sky3, c.W.dawn, ...c.W.drift || [], ...(c.W.lanterns || []).map(l => l.m)]); box.updateMatrixWorld(true); box.traverse(m => { if (!moves.has(m)) m.matrixWorld.elements.forEach(add); const p = m.geometry?.attributes.position; if (p) for (let i = 0; i < p.array.length; i++) add(p.array[i]); });
  for (const l of o.lights) [l.x, l.y, l.z, l.i].forEach(add); for (const b of o.obst) [b.x, b.z, b.hx, b.hz, b.r].forEach(add); return [n, h, o.lights.length, o.obst.length]; }''' # every place and shape in the act; of what drifts, only the shape
COUNT = '() => { __c.draw(); const m = __c.info().memory; return [m.geometries, m.textures]; }'

with browser() as b:
    srv = serve(); g = Game(b, address(srv)); js = g.js
    there = lambda: js("() => ['crypt', 'heaven'].map(k => __c.W[k].children.length > 0)")
    ok('the title needs only the church', there() == [False, False] and js('__c.W.church.visible'), there())
    js('bare(1, 2)'); ok('the undercroft is built on the way in', there() == [True, False], there()); crypt = js(LOOK); ok('with its own lights and obstacles', js('__c.W.lights === __c.W.own[2].lights && __c.W.obst === __c.W.own[2].obst') and min(crypt[2:]) > 8, crypt)
    js('__c.descend(3); clear()'); ok('and gone in the third act', there() == [False, True] and js('!__c.W.lids && !__c.W.gate && !__c.W.own[2] && !!__c.W.own[1]'), there()); isles = js(LOOK)
    counts = []
    for _ in range(3): js('__c.descend(2); clear()'); js(COUNT); again2 = js(LOOK); js('__c.descend(3); clear()'); counts.append(js(COUNT)); again3 = js(LOOK)
    ok('built again, both look the same', crypt == again2 and isles == again3, [crypt, again2, isles, again3])
    js('__c.descend(4); clear()'); one = js(LOOK); js('__c.descend(3); clear()'); js(COUNT); js('__c.descend(4); clear()'); ok('the archive too', one == js(LOOK) and one[3] > 7 and js('!__c.W.sky3'), [one, js(LOOK)]); first4 = js(COUNT); js('__c.descend(3); clear()'); js(COUNT); js('__c.descend(4); clear()'); again4 = js(COUNT); ok('and leaves nothing behind', first4 == again4, [first4, again4])
    js('__c.descend(5); clear()'); one = js(LOOK); first5 = js(COUNT); js('__c.descend(4); clear()'); js(COUNT); js('__c.descend(5); clear()'); ok('the furnace too', one == js(LOOK) and one[3] > 7 and js('!__c.W.falls || !__c.W.fallM'), [one, js(LOOK)]); again5 = js(COUNT); ok('and is thrown away whole', first5 == again5, [first5, again5])
    js('__c.descend(6); clear()'); one = js(LOOK); first6 = js(COUNT); js('__c.descend(5); clear()'); js(COUNT); js('__c.descend(6); clear()'); ok('the village too', one == js(LOOK) and one[3] > 7 and js('!__c.W.pitS'), [one, js(LOOK)]); again6 = js(COUNT); ok('and nothing of it stays', first6 == again6, [first6, again6])
    js('__c.descend(7); clear()'); one = js(LOOK); first7 = js(COUNT); js('__c.descend(6); clear()'); js(COUNT); js('__c.descend(7); clear()'); ok('the belfry too, with the church', one == js(LOOK) and js('__c.W.church.visible && __c.W.sky.visible && !__c.W.village.visible && __c.W.obst.length > __c.W.own[1].obst.length'), [one, js(LOOK)]); again7 = js(COUNT); ok('and the church does not grow', first7 == again7, [first7, again7])
    ok('nothing piles up on the graphics card', counts[1] == counts[2], counts)
    js('() => { const c = __c; c.play(1); c.W.doorOpen = c.W.sealOpen = true; clear(); c.G.packs.fill(true); c.P.inv = 1e9; c.hurt(boss(), 1e6, null); }'); ok('killing the seraph', there() == [False, False] and js('__c.G.mode') == 'won', there())
    js('__c.step(115)'); ok('builds the next act before the door opens', there() == [True, False] and js("title() === '' && __c.G.act === 1 && !__c.W.crypt.visible"), js('[title(), __c.G.act]'))
    js("() => { until('Nobody', 20); __c.save(); dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); }"); ok('he goes down', js('__c.G.act') == 2, js('[title(), __c.G.act]'))
    js('() => { pick([...document.querySelectorAll("#opts b")].findIndex(b => b.textContent === "Leave")); __c.step(1); }'); ok('leaving for the title throws it away', js('__c.G.mode') == 'title' and there() == [False, False], [js('__c.G.mode'), there()])
    js('() => { __c.play(1, __c.load(1)); __c.step(5); }'); ok('continuing there builds it', js('__c.G.act') == 2 and there() == [True, False], there())
    g.no_errors(); stop(srv)
done()
