"""Builds the published site: copies what the game needs and lists it, with hashes, in the service worker.
Usage: python3 tools/build_site.py [output folder, default _site]"""
import base64, hashlib, json, pathlib, shutil, sys
root = pathlib.Path(__file__).resolve().parent.parent
SHIP = ['index.html', 'manifest.json', 'models.json', 'credits.txt', *sorted(p.name for p in root.glob('*.js')), 'icons', 'tex', 'vendor']
MARK = 'const FILES = {};'

def build(out):
    out = pathlib.Path(out)
    if out.exists() and any(out.iterdir()) and not (out / 'sw.js').exists(): sys.exit(f'{out} holds something else; not replacing it')
    shutil.rmtree(out, ignore_errors=True); out.mkdir(parents=True)
    for n in SHIP: (shutil.copytree if (root / n).is_dir() else shutil.copy)(root / n, out / n)
    stamp(out); return out

def stamp(out):
    files = {}
    for p in sorted(out.rglob('*')):
        n = p.relative_to(out).as_posix()
        if p.is_file() and n != 'sw.js': files['' if n == 'index.html' else n] = base64.b64encode(hashlib.sha256(p.read_bytes()).digest()).decode()
    sw = (root / 'sw.js').read_text()
    if sw.count(MARK) != 1: sys.exit(f'sw.js must contain "{MARK}" once')
    (out / 'sw.js').write_text(sw.replace(MARK, f'const FILES = {json.dumps(files, indent=1)};'))

if __name__ == '__main__':
    out = build(sys.argv[1] if len(sys.argv) > 1 else root / '_site')
    print(f'{out}: {sum(p.stat().st_size for p in out.rglob("*") if p.is_file()) / 1e6:.1f} MB')
