"""Regenerates the favicon PNG, the social preview and the README images from the live game.

    python3 scripts/qa/render_assets.py

Outputs
    assets/icon-180.png        180×180 apple-touch-icon, rendered from assets/icon.svg
    assets/og-image.png        1200×630 social preview (pre-rendered 3D art + title overlay)
    docs/images/banner.jpg     2560×1000 README banner (pre-rendered 3D art + title overlay)
    docs/images/gameplay.jpg   1920×1320 unedited in-game frame captured mid-skill

The game is served over a local HTTP server: the pre-rendered 3D art packs need HTTP(S)
(file:// falls back to the classic SVG art). Every capture pins the arena, the seed and
skips the opening video, so reruns produce the same scene.
"""
import os
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import Chrome  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ASSETS = os.path.join(ROOT, 'assets')
DOCS = os.path.join(ROOT, 'docs', 'images')

READY = ("document.documentElement.dataset.art === '3d' && "
         "document.querySelector('#stage').dataset.pilot === 'ready' && "
         "document.querySelector('#phaseLabel').textContent === 'COMMAND' && "
         "[...document.images].every(i => i.complete)")


class _QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass

    def handle_one_request(self):
        try:
            super().handle_one_request()
        except (BrokenPipeError, ConnectionResetError):
            pass


def start_battle(c, base, query, p1, p2):
    """Opens the game, picks two fighters by roster index and waits for the 3D stage."""
    c.goto(f'{base}?mute=1&intro=0&{query}', settle=1.2)
    c.eval(f"""(() => {{
      document.querySelectorAll('#p1Roster .char-card')[{p1}].click();
      document.querySelectorAll('#p2Roster .char-card')[{p2}].click();
      document.querySelector('#startBtn').click();
    }})()""")
    if not c.wait_for(READY, 25):
        raise RuntimeError('3D battle stage did not become ready: ' + repr(c.errors()))
    c.pump(1.6)  # let the ROUND / FIGHT banner clear


def title_card(c, title_px, sub_px, top='5%'):
    """Turns the battle stage into a full-bleed key visual with the product title on top.

    `top` places the title block; keep it clear of signboards painted into the arena."""
    c.eval(f"""(() => {{
      const s = document.getElementById('stage');
      for (const sel of ['.topbar', '.hud', '.battle-bottom', '.site-footer', '#frameCallout'])
        document.querySelectorAll(sel).forEach(n => n.style.display = 'none');
      document.querySelectorAll('.fighter-tag, .name-tag, .pilot-name').forEach(n => n.style.display = 'none');
      document.querySelector('main').style.padding = '0';
      document.body.style.overflow = 'hidden';
      s.style.cssText += ';position:fixed;left:0;top:0;height:100vh;width:100vw;border-radius:0;border:0;margin:0;z-index:30';
      const t = document.createElement('div');
      t.style.cssText = 'position:absolute;left:0;right:0;top:{top};z-index:40;text-align:center;' +
        'font:italic 1000 {title_px}px/0.95 "Arial Black",sans-serif;color:#f7f5ed;letter-spacing:-.02em;' +
        'text-shadow:0 5px 0 rgba(0,0,0,.35),0 0 28px rgba(8,12,24,.55)';
      t.innerHTML = 'BEAST <span style="color:#ffd45c">FIGHTER</span>' +
        '<div style="font:900 {sub_px}px/1.3 sans-serif;font-style:normal;letter-spacing:.18em;margin-top:12px;color:#fff">' +
        '萌獸鬥技場 · 回合制街機格鬥</div>';
      s.appendChild(t);
    }})()""")
    c.pump(0.4)


def main():
    httpd = ThreadingHTTPServer(('127.0.0.1', 0), partial(_QuietHandler, directory=ROOT))
    Thread(target=httpd.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{httpd.server_port}/index.html'
    os.makedirs(DOCS, exist_ok=True)
    try:
        with Chrome(180, 180) as c:
            c.goto('file://' + os.path.join(ASSETS, 'icon.svg'))
            c.eval("document.documentElement.setAttribute('width','180');document.documentElement.setAttribute('height','180');document.documentElement.style.cssText='display:block;margin:0'")
            c.screenshot(os.path.join(ASSETS, 'icon-180.png'))

        # Social preview: 1200×630 is what the og:image meta tags declare.
        with Chrome(1200, 630) as c:
            start_battle(c, base, 'seed=3&arena=snow', 0, 5)
            title_card(c, 78, 26)
            c.screenshot(os.path.join(ASSETS, 'og-image.png'))

        # README banner: 1280×500 CSS px at 2× DPR.
        with Chrome(1280, 500, dpr=2) as c:
            start_battle(c, base, 'seed=11&arena=bamboo-theater', 2, 3)
            # Below the 竹影臺 signboard, over the painted screen, above the fighters.
            title_card(c, 84, 24, top='25%')
            c.screenshot(os.path.join(DOCS, 'banner.jpg'), fmt='jpeg', quality=88)

        # README gameplay: the real UI, untouched, captured on frame 4/5 of a special move.
        with Chrome(1280, 880, dpr=1.5) as c:
            start_battle(c, base, 'seed=7&arena=thunder-terrace', 0, 5)
            c.eval("document.querySelector('#cmdGrid .cmd[data-key=\"2\"]').click()")
            if not c.wait_for("document.querySelector('#frameCallout').textContent.includes('4/5')", 15, 0.03):
                raise RuntimeError('skill animation did not reach frame 4/5')
            c.screenshot(os.path.join(DOCS, 'gameplay.jpg'), fmt='jpeg', quality=88)
            errors = c.errors()
            if errors:
                raise RuntimeError('console errors during capture: ' + repr(errors))
    finally:
        httpd.shutdown()
    print('assets and README images rendered')


if __name__ == '__main__':
    main()
