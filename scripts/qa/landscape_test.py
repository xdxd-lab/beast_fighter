#!/usr/bin/env python3
"""Short landscape battle layout and interaction regression checks.

Run: python3 scripts/qa/landscape_test.py [--shots qa-shots]
"""
import argparse
import os
import sys

from cdp import Chrome
from pilot_view_test import server, visit

READY = "q('#phaseLabel').textContent==='COMMAND' && !!q('#cmdGrid .cmd:not(:disabled)')"
READY_3D = READY + " && readyArt()"
failures = []


def check(condition, label):
    print(('PASS ' if condition else 'FAIL ') + label, flush=True)
    if not condition:
        failures.append(label)


def start(c, url, art='classic'):
    visit(c, url + f'?art={art}&mode=cpu&mute=1&intro=0&seed=17&speed=4')
    c.eval("BeastBrawl.Settings.set('reducedMotion','on'); q('#startBtn').click()")
    return c.wait_for(READY_3D if art == '3d' else READY, 18)


def safe_command_report(c):
    return c.eval("""(() => {
      const root=getComputedStyle(document.documentElement);
      const safe={left:parseFloat(root.getPropertyValue('--safe-left'))||0,
        right:innerWidth-(parseFloat(root.getPropertyValue('--safe-right'))||0),
        top:parseFloat(root.getPropertyValue('--safe-top'))||0,
        bottom:innerHeight-(parseFloat(root.getPropertyValue('--safe-bottom'))||0)};
      const selectors=['#p1Hud','#p2Hud','#stage',...Array.from({length:5},(_,i)=>`#cmdGrid .cmd:nth-child(${i+1})`)];
      const nodes=selectors.map(s=>{const e=document.querySelector(s); if(!e)return {s,missing:true};
        const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
        const hit=document.elementFromPoint(x,y);
        return {s,x:r.left,y:r.top,w:r.width,h:r.height,
          inside:r.left>=safe.left&&r.right<=safe.right&&r.top>=safe.top&&r.bottom<=safe.bottom,
          hittable:!!hit&&(hit===e||e.contains(hit)),size:r.height>=44&&r.width>=44};});
      return {safe,nodes,scrollY,scrollX,round:q('#roundLabel').textContent,
        hp:[q('#p1HpBar').getAttribute('aria-valuenow'),q('#p2HpBar').getAttribute('aria-valuenow')],
        motion:document.documentElement.dataset.motion};
    })()""")


def landscape(c, url, width, height, shots):
    c.viewport(width, height, mobile=True, dpr=1)
    if not start(c, url, art='3d' if width == 800 else 'classic'):
        check(False, f'{width}x{height}: single-player battle reaches COMMAND')
        return
    # Capture the unmodified viewport before simulating a notch and home indicator.
    c.pump(.85)  # Let the 760ms round banner clear before screenshots.
    if shots:
        c.screenshot(os.path.join(shots, f'battle-{width}x{height}.png'))
    c.eval("document.documentElement.style.setProperty('--safe-left','18px'); document.documentElement.style.setProperty('--safe-right','18px'); document.documentElement.style.setProperty('--safe-top','12px'); document.documentElement.style.setProperty('--safe-bottom','16px')")
    m = safe_command_report(c)
    check(m['hp'][0] is not None and m['hp'][1] is not None,
          f'{width}x{height}: both HP meters expose live values')
    check(m['motion'] == 'reduced', f'{width}x{height}: reduced-motion setting applies')
    check(m['safe'] == {'left': 18, 'right': width-18, 'top': 12, 'bottom': height-16},
          f'{width}x{height}: nonzero safe-area values are applied and measured')
    check(m['scrollY'] == 0 and m['scrollX'] == 0,
          f'{width}x{height}: battle starts at scroll origin')
    check(all(not n.get('missing') and n['inside'] for n in m['nodes']),
          f'{width}x{height}: both HP panels, stage and five commands fit inside simulated safe area')
    buttons = m['nodes'][3:]
    check(len(buttons) == 5 and all(b['size'] and b['hittable'] for b in buttons),
          f'{width}x{height}: five 44px command targets receive elementFromPoint hits')
    check(c.eval("q('#commandTitle').scrollWidth<=q('#commandTitle').clientWidth+2 && [...document.querySelectorAll('#cmdGrid .cmd b')].every(e=>e.scrollWidth<=e.clientWidth+2)"),
          f'{width}x{height}: Chinese command labels wrap or fit without clipping')

    c.eval("q('#cmdGrid .cmd:not(:disabled)').focus()")
    c.key('Tab')
    check(c.eval("document.activeElement.matches('#cmdGrid .cmd') && document.activeElement.matches(':focus-visible') && getComputedStyle(document.activeElement).outlineStyle!=='none'"),
          f'{width}x{height}: keyboard focus-visible command outline is present')
    # Verify a real orientation change in the same running battle and restore it.
    c.viewport(390, 844, mobile=True, dpr=1)
    c.viewport(width, height, mobile=True, dpr=1)
    check(c.eval("q('#phaseLabel').textContent==='COMMAND' && !!q('#cmdGrid .cmd:not(:disabled)') && scrollY===0"),
          f'{width}x{height}: rotating portrait to landscape keeps commands at scroll origin')

    before = c.eval("q('#roundLabel').textContent")
    button = safe_command_report(c)['nodes'][3]
    point = {'x': button['x'] + button['w']/2, 'y': button['y'] + button['h']/2}
    c.call('Input.dispatchTouchEvent', type='touchStart', touchPoints=[point])
    c.call('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])
    advanced = c.wait_for(f"q('#roundLabel').textContent!=={before!r} && {READY}", 12)
    check(advanced, f'{width}x{height}: tapping a command advances the round')

    c.eval("q('#btnSettings').click()")
    opened = c.wait_for("q('#settingsOverlay').classList.contains('show')", 3)
    check(opened, f'{width}x{height}: settings dialog opens')
    if opened:
        c.pump(.35)
        box = c.eval("""(() => {const e=q('#settingsOverlay .modal'),r=e.getBoundingClientRect(),b=q('#closeSettings').getBoundingClientRect();
          return {focus:document.activeElement.closest('#settingsOverlay')!==null,box:[r.left,r.top,r.right,r.bottom],button:[b.left,b.top,b.right,b.bottom]};})()""")
        check(box['focus'] and box['button'][1]>=0 and box['button'][3]<=height,
              f'{width}x{height}: settings receives focus and its action fits')
        check(box['button'][0]>=box['box'][0] and box['button'][1]>=box['box'][1] and box['button'][2]<=box['box'][2] and box['button'][3]<=box['box'][3],
              f'{width}x{height}: settings action stays inside the dialog bounds')
        if shots:
            c.screenshot(os.path.join(shots, f'settings-{width}x{height}.png'))
        c.eval("q('#closeSettings').click()")

    # Set low P2 HP and resolve through the real command button to exercise the
    # result modal, its Chinese copy and its keyboard-focus destination.
    c.eval("BeastBrawl.Game.state.fighters[1].hp=1; q('#cmdGrid .cmd:not(:disabled)').click()")
    result = c.wait_for("q('#resultOverlay').classList.contains('show')", 16)
    check(result, f'{width}x{height}: a resolved battle opens the result dialog')
    if result:
        c.pump(.35)
        box = c.eval("""(() => {const e=q('#resultOverlay .modal'),r=e.getBoundingClientRect(),b=q('#rematchBtn').getBoundingClientRect();
          return {focus:document.activeElement.closest('#resultOverlay')!==null,box:[r.left,r.top,r.right,r.bottom],button:[b.left,b.top,b.right,b.bottom],
            viewport:[innerWidth,innerHeight],overflow:e.scrollHeight>e.clientHeight};})()""")
        check(box['focus'] and box['button'][1]>=0 and box['button'][3]<=height,
              f'{width}x{height}: result receives focus and rematch action fits')
        check(box['button'][0]>=box['box'][0] and box['button'][1]>=box['box'][1] and box['button'][2]<=box['box'][2] and box['button'][3]<=box['box'][3] and not box['overflow'],
              f'{width}x{height}: result controls remain inside the dialog without overflow')
        check(c.eval("[...document.querySelectorAll('#resultOverlay h2,#resultOverlay p,#resultOverlay .result-stats')].every(e=>e.scrollWidth<=e.clientWidth+2)"),
              f'{width}x{height}: Chinese result copy wraps without horizontal clipping')
        if shots:
            c.screenshot(os.path.join(shots, f'result-{width}x{height}.png'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--shots', help='optional screenshot output directory')
    args = ap.parse_args()
    if args.shots:
        os.makedirs(args.shots, exist_ok=True)

    with server() as (url, _gates, _missing), Chrome(1280, 900) as c:
        c.call('Emulation.setTouchEmulationEnabled', enabled=True, maxTouchPoints=1)
        c.call('Emulation.setEmulatedMedia', features=[{'name': 'prefers-reduced-motion', 'value': 'reduce'}])
        for width, height in ((800, 360), (667, 375)):
            landscape(c, url, width, height, args.shots)

        # Portrait and desktop battle regressions.
        for width, height, mobile, label in ((390, 844, True, 'portrait'), (1280, 900, False, 'desktop')):
            c.call('Emulation.setTouchEmulationEnabled', enabled=mobile)
            c.viewport(width, height, mobile=mobile, dpr=1)
            if start(c, url):
                check(c.eval("!!q('#p1HpBar') && !!q('#p2HpBar') && !!q('#stage') && !!q('#cmdGrid .cmd:not(:disabled)')"),
                      f'{label} {width}x{height}: battle HUD, stage and commands render')
                check(c.eval('document.documentElement.scrollWidth<=innerWidth'),
                      f'{label} {width}x{height}: no horizontal overflow')
                if args.shots:
                    c.screenshot(os.path.join(args.shots, f'battle-{label}-{width}x{height}.png'))
            else:
                check(False, f'{label} {width}x{height}: single-player battle reaches COMMAND')

        # Browser zoom at 125% is represented by the reduced 640x288 CSS
        # viewport used by desktop browsers after zooming.
        c.call('Emulation.setTouchEmulationEnabled', enabled=True, maxTouchPoints=1)
        c.viewport(640, 288, mobile=True, dpr=1)
        if start(c, url, art='3d'):
            m = safe_command_report(c)
            check(m['scrollY'] == 0 and all(n.get('hittable') and n['size'] for n in m['nodes'][3:]),
                  '640x288 CSS viewport (125% zoom): commands remain hittable at scroll origin')
            check(all(n['inside'] for n in m['nodes']),
                  '640x288 CSS viewport (125% zoom): play controls stay inside the safe area')
            check(c.eval("""[['guard','-45%'],['focus','14 MP']].every(([kind,effect]) => {
              const button=q('.cmd.t-'+kind), text=button.querySelector('small');
              const label=text.getBoundingClientRect(), box=button.getBoundingClientRect();
              return visible(text) && text.innerText.includes(effect) && label.width>0 &&
                label.left>=box.left && label.right<=box.right && label.bottom<=box.bottom &&
                label.top>=button.querySelector('b').getBoundingClientRect().bottom;
            })"""), '640x288 3D: guard reduction and MP recovery fit inside touch targets')
            if args.shots:
                c.wait_for("!q('.stage-banner')", 2)
                c.screenshot(os.path.join(args.shots, 'battle-640x288-zoom125.png'))
        else:
            check(False, '640x288 CSS viewport (125% zoom): battle reaches COMMAND')

        check(not c.errors(), f'no browser errors ({c.errors()})')

    print(f'\n{len(failures)} failure(s)')
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
