"""Makes Bao's ten pictures (baov-*.webp) and the moving 3D Bao (bao3d-N.js) from src/bao3d.src.js.
Once:  npm i three@0.188 esbuild   Then, from the main folder:  python3 src/bao-stills.py N"""
import base64, io, os, subprocess, sys
from PIL import Image
from playwright.sync_api import sync_playwright
ES = os.environ.get('ESBUILD', 'npx esbuild'); env = dict(os.environ)
def build(src, out, *a): subprocess.run(f'{ES} {src} --bundle --outfile={out} --log-level=error {" ".join(a)}', shell=True, check=True, env=env)
build('src/bao-stills.js', '/tmp/bao-stills.js')
if len(sys.argv) > 1 and sys.argv[1]: build('src/worker.js', f'bao3d-{sys.argv[1]}.js', '--minify')
H = dict(cup=400, fix=400, go=520, hi=400, no2=400, ok=400, ride=520, think=400, win=520, yes=400, side0=360, side1=360, side2=360)
if len(sys.argv) > 2: H = {k: v for k, v in H.items() if k.startswith(sys.argv[2])}   # only some of them:  python3 src/bao-stills.py '' side
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); g = b.new_page()
    g.set_content('<body></body>'); g.add_script_tag(path='/tmp/bao-stills.js'); g.wait_for_function('window.READY', timeout=90000)
    for n, h in H.items():
        m = Image.open(io.BytesIO(base64.b64decode(g.evaluate(f"shot('{n}',2000,2000)").split(',')[1]))).convert('RGBA'); a = m.getchannel('A').point(lambda v: 255 if v > 9 else 0); x0, y0, x1, y1 = a.getbbox()
        if x0 < 2 or y0 < 2 or x1 > 1998 or y1 > 1998: print('CUT OFF', n)
        m.putalpha(m.getchannel('A').point(lambda v: max(0, round((v - 10) * 255 / 245)))); m = m.crop((x0 - 2, y0 - 2, x1 + 2, y1 + 2)); m = m.resize((round(m.width * h / m.height), h), Image.LANCZOS); m.save(f'baov-{n}.webp', quality=88, alpha_quality=92, method=6); print(n, m.size, os.path.getsize(f'baov-{n}.webp') // 1024, 'KB')
        if n == 'ride': m = m.crop((0, 0, m.width, int(m.height * .955))); m.resize((round(m.width * 108 / m.height), 108), Image.LANCZOS).save('baov-mini.webp', quality=86, method=6)   # the small one in the top bar
