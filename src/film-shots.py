"""Makes the app screens for the film "How the app works" (film/*.webp) from the real app, and prints where to tap.
Run from the main folder after the look of the app changes:  python3 src/film-shots.py"""
import os, json, io
from playwright.sync_api import sync_playwright
from PIL import Image
R = os.getcwd() + '/'; ID = '00000000-0000-4000-8000-000000000001'; W, H = 390, 760
bank = {q[0]: q for q in json.load(open(R + 'bank2026.json'))['q']}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
    def serve(rt):
        u = rt.request.url.split('?')[0]
        if 'supabase.co' in u: return rt.fulfill(json=[] if rt.request.method == 'GET' else {})
        f = R + (u.split('/scooter-test/')[-1] or 'index.html')
        rt.fulfill(path=f) if 'x.github.io' in u and os.path.isfile(f) else rt.abort()
    c = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, service_workers='block', color_scheme='light', reduced_motion='reduce'); c.route('**/*', serve)
    # signed in with a made-up account; nothing leaves this computer
    c.add_init_script("localStorage.scsb2=localStorage.scsb2||JSON.stringify({at:'a.e30.b',rt:'r',uid:'%s',em:'you@mail.com'});localStorage.scHz='1';localStorage.scSt='1'" % ID)
    g = c.new_page(); g.goto('https://x.github.io/scooter-test/', wait_until='domcontentloaded'); g.wait_for_timeout(2500); taps = {}
    def shot(n, *tap):
        g.wait_for_timeout(650); im = Image.open(io.BytesIO(g.screenshot())).convert('RGB'); im.save(f'{R}film/{n}.webp', quality=80, method=6)
        for s in tap:
            e = g.evaluate("s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]}", s); taps.setdefault(n, []).append(e)
    J = lambda s, w=250: (g.evaluate("s=>document.querySelector(s).click()", s), g.wait_for_timeout(w))
    def cur():
        return int(g.get_attribute('#ses .star', 'data-v'))
    close = lambda: g.evaluate("()=>{const c=document.querySelector('.mkc [data-act=shx]');c&&c.click()}")
    def play_step(wrong_first=False, shots=False):
        k = 0
        for _ in range(60):
            if not g.locator('#ses .ses').count(): return
            if g.locator('[data-act=cheergo]').count():
                if shots and 'fix' in g.inner_text('#ses'): shot('q-fix', '.fixb')
                J('[data-act=cheergo]', 200); continue
            if not g.locator('#ses .opt').count(): return
            q = first if g.locator('.tag.again').count() else cur(); k += 1; bad = wrong_first and k == 1
            if k == 1: first = q
            a = bank[q][1]; pick = (a % 3) + 1 if bad else a; again = g.locator('.tag.again').count()
            if shots and (bad or again): shot('q-again' if again else 'q1', f'.opt[data-v="{pick}"]')
            J(f'.opt[data-v="{pick}"]', 120)
            if shots and (bad or again): shot('q-again-sel' if again else 'q1-sel', '.foot .go')
            J('.foot .go', 450)
            if shots and (bad or again or k in (3, 6)): shot('q-fixed' if again else 'q1-bad' if bad else f'q-ok{k}', '.foot .go')
            J('.foot .go', 250)
    shot('home', '.lb[data-v="0"]'); J('.lb[data-v="0"]', 600); g.evaluate('scrollTo(0,0)'); shot('lesson', '#app .lgo')
    J('#app .lgo', 600); play_step(True, True)
    for n in ('lesson-p1', 'lesson-p2', ''):
        J('#ses [data-act=close], #ses .x, #ses [data-act=golesson]') if g.locator('#ses .ses').count() else None
        g.wait_for_timeout(500); close(); g.wait_for_timeout(300); g.evaluate("()=>{if(!document.querySelector('.lp'))document.querySelector('.lb[data-v=\"0\"]').click()}"); g.wait_for_timeout(300); g.evaluate('scrollTo(0,0)')
        if n: shot(n, '#app .lgo'); J('#app .lgo', 600); play_step()
    J('.lback', 700); close(); g.wait_for_timeout(2500); J('[data-act=tab][data-v=practice]', 300); J('[data-act=tab][data-v=learn]', 900); shot('home2', '.lb[data-v="1"]', '.stat.r')
    J('.stat.r', 700); shot('mistakes'); J('[data-act=listback]' if g.locator('[data-act=listback]').count() else '[data-act=tab][data-v=learn]', 500)
    # ten days in a row for the flame
    g.evaluate("()=>{const s=JSON.parse(localStorage.scooterTW),d=[];for(let i=9;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);d.push(x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'))}s.days=d;s.sc=d[0];s.ts=Date.now();localStorage.scooterTW=JSON.stringify(s)}")
    g.reload(wait_until='domcontentloaded'); g.wait_for_timeout(2500); close(); shot('home3', '.stat.f'); J('.stat.f', 900); shot('streak'); close(); g.wait_for_timeout(300)
    # the mock test opens after 43 lessons: 41 with questions and 2 with videos
    g.evaluate("()=>{const s=JSON.parse(localStorage.scooterTW);for(let i=0;i<41;i++)s.bank2026.best[i]=20;s.bank2026.best.h0=s.bank2026.best.h1=18;s.ts=Date.now()+2e3;localStorage.scooterTW=JSON.stringify(s)}")
    g.reload(wait_until='domcontentloaded'); g.wait_for_timeout(2500); close()
    J('[data-act=tab][data-v=practice]', 600); g.evaluate('scrollTo(0,0)'); shot('practice', '[data-act=pr][data-v=mock]')
    # a whole mock test with 47 of 50 right
    every = [q for f in ('bank2026', 'hazard2026', 'situ2026') for q in json.load(open(R + f + '.json'))['q']]; clean = lambda s: ''.join(ch for ch in s if ch.isalnum()).lower()
    J('[data-act=pr][data-v=mock]', 900)
    for k in range(50):
        if g.locator('.mkc .go1').count(): J('.mkc .go1', 500)
        if k == 0: shot('mock')
        ops, img = g.evaluate("()=>[[...document.querySelectorAll('#ses .opt')].map(e=>e.children[1].innerText),(document.querySelector('#ses .qimg')||{dataset:{}}).dataset.k||(document.querySelector('#ses .qimg')||{getAttribute(){}}).getAttribute('src')]"); stem = g.inner_text('#ses .qh'); key = [clean(x) for x in ops]
        m = [q for q in every if [clean(x) for x in q[3]] == key and (not q[2] or clean(q[2]) == clean(stem)) and (len(q) < 5 or not q[4] or img in (None, q[4]) or True)]
        m = [q for q in m if len(q) > 4 and q[4] and q[4] == img] or m; a = m[0][1]
        if k in (12, 25, 40): a = a % 3 + 1
        J(f'.opt[data-v="{a}"]', 90)
        if k == 5: shot('mock-mid')
        if k < 49: J(f'[data-act=mgo][data-v="{k + 1}"]', 120)
    J('[data-act=mfin]', 700); J('.mkc [data-act=mend]', 1500) if g.locator('.mkc [data-act=mend]').count() else None
    shot('mock-end'); print('mock end:', g.inner_text('#ses')[:200].replace('\n', ' | '))
    # three passed in a row
    g.evaluate("()=>{const s=JSON.parse(localStorage.scooterTW),m=s.bank2026.mock,l=m[m.length-1];m.push({...l},{...l});s.ts=Date.now()+5e3;localStorage.scooterTW=JSON.stringify(s)}")
    g.reload(wait_until='domcontentloaded'); g.wait_for_timeout(2500); close(); J('[data-act=tab][data-v=practice]', 600); g.evaluate('scrollTo(0,0)'); shot('practice3')
    # Hardest and Starred: a question with its star, then both boxes with something in them
    J('[data-act=tab][data-v=learn]', 600); J('[data-act=sec][data-v="0"]', 600); J('.lb[data-v="3"]', 600); J('#app .ls button', 800); shot('star-q', '#ses .star'); J('#ses .star', 300); shot('star-on'); J('#ses .x', 500)
    if g.locator('.mkc .no1').count(): J('.mkc .no1', 500)
    g.evaluate("()=>{const s=JSON.parse(localStorage.scooterTW),b=s.bank2026;for(const n of [24,57,133])b.w3[n]=[3,0];s.ts=Date.now()+9e3;localStorage.scooterTW=JSON.stringify(s)}")
    g.reload(wait_until='domcontentloaded'); g.wait_for_timeout(2500); close(); J('[data-act=tab][data-v=practice]', 600); g.evaluate('scrollTo(0,0)'); shot('practice4', '[data-act=list][data-v=focus]', '[data-act=list][data-v=starred]'); print(json.dumps(taps))
