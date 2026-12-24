"""A bot plays the whole game, headless and without drawing, as each character. Names as arguments limit it to those.
Each run has a random seed, printed first. A number as argument uses that seed, to repeat a run that failed."""
import random
from lib import *

with browser() as b:
    srv = serve(); who = [a for a in sys.argv[1:] if not a.isdigit()]; seeds = [int(a) for a in sys.argv[1:] if a.isdigit()]
    for i, name in enumerate(['fallen', 'strigoi', 'apostate']):
        if who and name not in who: continue
        seed = seeds[0] if seeds else random.randrange(1, 10**6); print(f'     {name}, seed {seed}', flush=True); game = Game(b, address(srv, f'index.html?seed={seed}')); r = game.js(f'({bot()})({i},4000)')
        ok(f"{name} {({k: r.get(k) for k in ('reached', 't', 'deaths', 'kills', 'lvl', 'bt')})}", r['t'] != 'TIMEOUT' and len(r['reached']) == game.js('Object.keys(ACTS).length') - 1 and not game.errs, (game.errs, r)); game.pg.close()
done()
