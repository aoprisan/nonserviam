"""Draws the app icons in icons/ with the game's own lettering and colours."""
import base64, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent; out = root / 'icons'; out.mkdir(exist_ok=True)
font = base64.b64encode((root / 'vendor/fonts/grenze-gotisch.woff2').read_bytes()).decode()
# k: size of the drawing. A maskable icon may be cropped to a circle 80% wide, so its drawing is smaller.
PAGE = '''<style>@font-face{font-family:G;font-weight:500 700;src:url(data:font/woff2;base64,%s)}
body{margin:0;width:512px;height:512px;overflow:hidden;background:radial-gradient(circle at 50%% 46%%,#3a1213,#0b0708 72%%)}
svg{position:absolute;inset:0;transform:scale(%s)}</style>
<svg viewBox="0 0 512 512"><g fill="none" stroke-linejoin="miter"><path d="M256 22 490 256 256 490 22 256z" fill="#1a0c0c" stroke="#c3201b" stroke-width="14"/><path d="M256 58 454 256 256 454 58 256z" stroke="#5b3a30" stroke-width="5"/></g>
<text x="256" y="348" text-anchor="middle" font-family="G" font-weight="700" font-size="300" fill="#eadfce">N</text></svg>'''
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, size, k in [('icon-192', 192, .96), ('icon-512', 512, .96), ('maskable-512', 512, .76), ('apple-touch-icon', 180, .9)]:
        pg = b.new_page(viewport={'width': 512, 'height': 512}, device_scale_factor=size / 512)
        pg.set_content(PAGE % (font, k)); pg.evaluate('document.fonts.load("700 300px G").then(() => 1)'); pg.screenshot(path=out / f'{name}.png'); pg.close()
    b.close()
