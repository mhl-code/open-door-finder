#!/usr/bin/env python3
"""Build one self-contained HTML file (no network needed) for a country.
Usage: python3 tools/build-single.py jamaica > open-door-jamaica.html
Share the file by WhatsApp or USB; it opens in any phone browser offline."""
import json, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
country = sys.argv[1] if len(sys.argv) > 1 else 'jamaica'
ui = json.loads((root / 'data/ui.json').read_text())
c = json.loads((root / f'data/{country}.json').read_text())
data = json.dumps({'ui': ui, 'country': c}, ensure_ascii=False).replace('</', '<\\/')
html = (root / 'index.html').read_text()
js = (root / 'app.js').read_text().replace('</', '<\\/')
html = html.replace('<script src="app.js"></script>', f'<script>window.OD_DATA={data};</script>\n<script>\n{js}\n</script>')
sys.stdout.write(html)
