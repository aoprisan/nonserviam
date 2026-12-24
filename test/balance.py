"""How hard is each act? The bot plays the whole game a few times as each character; prints the middle run per act.
Not a pass or fail test. Runs are seeded, so the same code gives the same table: change one number and compare.
Usage: python3 test/balance.py [runs, default 5] [characters...] [vespers or tenebrae] [fast, vigil, haste]"""
import concurrent.futures, os, statistics
from lib import *
NAMES = ['fallen', 'strigoi', 'apostate']
DARK = next((d for d in ('vespers', 'tenebrae') if d in sys.argv), 'compline'); PEN = [p for p in ('fast', 'vigil', 'haste') if p in sys.argv]
COLS = [('t', 'time s'), ('deaths', 'deaths'), ('boss', 'boss s'), ('lvl', 'level'), ('max', 'life'), ('pow', 'pow'), ('crit', 'crit')]

def play(job):
    i, seed = job
    with browser() as b:
        srv = serve(); r = Game(b, address(srv, f'index.html?seed={seed}')).js(f'({bot()})({i},4000,false,{DARK!r},{PEN})'); stop(srv); return i, seed, r

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if a not in (DARK, *PEN)]; runs = int(args.pop(0)) if args and args[0].isdigit() else 5; who = [i for i, n in enumerate(NAMES) if not args or n in args]
    with concurrent.futures.ProcessPoolExecutor(max(1, min(4, (os.cpu_count() or 2) - 1))) as pool: got = list(pool.map(play, [(i, s) for i in who for s in range(1, runs + 1)]))
    print(f'Middle of {runs} runs of the bot (seeds 1 to {runs}); deaths are the total over all runs.\n')
    print('| Character | Act | ' + ' | '.join(h for _, h in COLS) + ' |\n' + '| --- ' * (len(COLS) + 2) + '|')
    for i in who:
        for act in range(1, 8):
            rows = [a for j, _, r in got if j == i for a in r['acts'] if a['act'] == act]
            if rows: print(f'| {NAMES[i]} | {act} | ' + ' | '.join(f"{(sum if k == 'deaths' else statistics.median)(a[k] for a in rows):g}" for k, _ in COLS) + ' |')
    for i, seed, r in got:
        if r['t'] == 'TIMEOUT': print(f'\nNot finished: {NAMES[i]}, seed {seed}, act {len(r["acts"]) + 1}, at {[round(v) for v in r["at"]]}')
