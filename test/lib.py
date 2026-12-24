"""What the test scripts share: the server, the browser, `ok`, and helpers inside the page."""
import contextlib, functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
bad = 0

def ok(what, cond, info=''):
    global bad; bad += not cond; print('ok  ' if cond else 'FAIL', what, '' if cond else info, flush=True)

def done(): raise SystemExit(min(bad, 99))

def serve(folder=root, hits=None): # hits: a list that collects the paths asked for
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if hits is not None: hits.append(self.path)
            super().do_GET()
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(folder)))
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s

def stop(s): s.shutdown(); s.server_close()

@contextlib.contextmanager
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS)
        try: yield b
        finally: b.close()

# Without a graphics card a frame can take seconds. Tests of the rules ask for no frames at all; `step` still runs the game.
STILL = "{ const raf = requestAnimationFrame; window.requestAnimationFrame = f => f.name === 'loop' ? 0 : raf.call(window, f); }" # `loop` in game.js

HELP = '''() => { const c = __c; c.hold(true);
  window.pick = n => { c.G.dlgAt = -1e9; document.querySelectorAll('#opts button')[n].click(); };          // choose in the open dialog
  window.title = () => document.getElementById('dlg').hidden ? '' : document.getElementById('dh').textContent;
  window.settle = (n = 60) => { for (let i = 0; i < n; i++) { if (title()) pick(0); c.tick(1 / 30); } };      // let time pass, taking the first choice
  window.until = (t, n = 300) => { for (let i = 0; i < n && title() !== t; i++) { if (title()) pick(0); c.tick(1 / 30); } return title() === t; };
  window.foes = () => c.G.ents.filter(e => e.side && !e.dead);
  window.clear = () => { for (const e of c.G.ents) if (e.side) e.dead = e.gone = true; c.tick(1 / 30); };     // nobody left to fight
  window.go = (x, z) => { c.P.x = x; c.P.z = z; c.step(1); };
  window.bare = (i, act) => { c.play(i); c.descend(act); c.G.packs.fill(true); clear(); c.P.inv = 1e9; };     // an act with nobody in it
  window.boss = () => { const B = { 1: -56, 2: -228, 3: -379, 4: -539, 5: -751, 6: -937, 7: -1018 }; c.P.x = 0; c.P.z = B[c.G.act]; c.step(120); return c.G.boss; }; // walk in; needs the way to be open
}'''

class Game:
    """One page with the game in it. `js` runs code there; script errors collect in `errs`."""
    def __init__(self, where, url, size=(300, 200), still=True, errs=None, plain=False): # plain: every act as heavy as the first (WEIGHT), for tests that count what the other tables say
        self.pg = where.new_page(); self.pg.set_viewport_size({'width': size[0], 'height': size[1]}); self.url, self.errs, self.js = url, [] if errs is None else errs, self.pg.evaluate
        self.plain = plain; self.pg.on('pageerror', lambda e: self.errs.append(str(e)))
        if still: self.pg.add_init_script(STILL)
        self.open()
    def open(self, query=None):
        self.pg.goto(self.url if query is None else self.url.split('?')[0] + query, wait_until='domcontentloaded'); self.ready()
    def reload(self): self.pg.reload(wait_until='domcontentloaded'); self.ready()
    def ready(self): self.pg.wait_for_function('window.__c', timeout=90000, polling=50); self.js(HELP); self.plain and self.js('Object.values(WEIGHT).forEach(l => l.fill(1))')
    def fresh(self): # the title screen with no saves
        self.js("() => { __c.G.mode = 'title'; localStorage.clear(); }"); self.reload()
    def no_errors(self, what='no script errors'): ok(what, not self.errs, self.errs)

def address(srv, path='index.html'): return f'http://127.0.0.1:{srv.server_port}/{path}'
def bot(): return (root / 'test/bot.js').read_text()
