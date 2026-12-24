"""A bot plays the whole game, headless and without drawing, as each character. Names as arguments limit it to those."""
from lib import *

with browser() as b:
    url = address(serve())
    for i, name in enumerate(['fallen', 'strigoi', 'apostate']):
        if sys.argv[1:] and name not in sys.argv[1:]: continue
        game = Game(b, url); r = game.js(f'({bot()})({i},1500)')
        ok(f"{name} {({k: r.get(k) for k in ('act2', 'act3', 't', 'deaths', 'kills', 'lvl', 'bt')})}", r['t'] != 'TIMEOUT' and r['act2'] and r['act3'] and not game.errs, (game.errs, r)); game.pg.close()
done()
