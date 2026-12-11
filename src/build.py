"""Build index.html: inlines Three.js, the shader and the app into one offline file.
Run from the repo root after `npm install`:  python3 src/build.py
"""
import re, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = lambda *p: os.path.join(ROOT, *p)
three = open(S('node_modules', 'three', 'build', 'three.module.min.js')).read()
m = re.search(r'export\{([^}]*)\};?\s*$', three)
pairs = []
for item in m.group(1).split(','):
    item = item.strip()
    if ' as ' in item:
        a, b = item.split(' as '); pairs.append(f'{b.strip()}:{a.strip()}')
    else:
        pairs.append(f'{item}:{item}')
three = '(function(){\n' + three[:m.start()] + 'window.THREE={' + ','.join(pairs) + '};\n})();'
js = open(S('src', 'app.js')).read().replace('/*SHADER_JSON*/', json.dumps(open(S('src', 'shader.glsl')).read()))
assert '</script' not in (three + js).lower()
html = open(S('src', 'template.html')).read().replace('/*THREE_SRC*/', three).replace('/*APP_SRC*/', js)
open(S('index.html'), 'w').write(html)
print('wrote index.html', len(html), 'bytes')
