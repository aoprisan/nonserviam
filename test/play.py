"""A bot plays the whole game, headless and without drawing, as each character. Names as arguments limit it to those."""
import functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
bot, bad = (root / 'test/bot.js').read_text(), 0
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for i, name in enumerate(['fallen', 'strigoi', 'apostate']):
        if sys.argv[1:] and name not in sys.argv[1:]: continue
        pg = b.new_page(viewport={'width': 300, 'height': 200}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html', wait_until='domcontentloaded')
        pg.wait_for_function('window.__c', timeout=90000); pg.evaluate('__c.hold(true)')
        r = pg.evaluate(f'({bot})({i},1500)'); ok = r['t'] != 'TIMEOUT' and r['act2'] and r['act3'] and not errs; bad += not ok
        print('ok  ' if ok else 'FAIL', name, {k: r.get(k) for k in ('act2', 'act3', 't', 'deaths', 'kills', 'lvl', 'bt')}, errs or '', r if not ok else ''); pg.close()
    b.close()
raise SystemExit(bad)
