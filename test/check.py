"""Tests `just check`: it passes on the scripts as they are and fails if any one of them is broken. Does not need `just`."""
import re, shutil, subprocess, tempfile
from lib import *

lines = re.search(r'^check:\n((?:[ \t]+.*\n)+)', (root / 'justfile').read_text(), re.M)[1].splitlines()
def check(folder): # as just runs a recipe: each line in its own shell, stopping at the first that fails
    return next((r for r in (subprocess.run(['sh', '-cu', l.strip().lstrip('@')], cwd=folder, capture_output=True).returncode for l in lines) if r), 0)

with tempfile.TemporaryDirectory() as t:
    t = pathlib.Path(t); names = sorted(p.name for p in root.glob('*.js'))
    for n in names: shutil.copy(root / n, t / n)
    ok('the scripts pass', check(t) == 0)
    for n in names: (t / n).write_text('const = ;\n'); ok(f'a broken {n} is found', check(t) != 0); shutil.copy(root / n, t / n)
done()
