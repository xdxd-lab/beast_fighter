#!/usr/bin/env python3
"""Regression pass over the select screen, dialogs and the 2P / CPU battle flow.

Purpose: catches regressions the focused QA scripts do not cover - mirror-pick
palettes, palette clash flipping, reference dialog Esc + focus return, 1P/2P
prompting, the stun-skip turn, tempo change mid-battle, result -> rematch reset,
and a CPU reply - in one headless Chrome run on file:// (classic SVG art).

Usage:   python3 scripts/qa/regression.py
Output:  one ('PASS'|'FAIL', label) line per check, then "<n> failures";
         exit status 1 when any check fails.
README:  「開發與測試」.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import Chrome
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'index.html'))
res = []
def ok(c, label): res.append(('PASS' if c else 'FAIL', label)); print(res[-1])
with Chrome(1280, 900) as c:
    c.goto(URL + '?mute=1&speed=4&seed=3')
    # mirror palettes
    c.eval("document.querySelectorAll('#p2Roster .char-card')[0].click()")
    pal = c.eval("[...document.querySelectorAll('.fighter-detail .palette.active')].map(b=>b.dataset.p)")
    ok(pal == ['0', '1'], f'mirror pick forces different palettes {pal}')
    c.eval("document.querySelector('#p2Detail .palette[data-p=\"0\"]').click()")
    pal = c.eval("[...document.querySelectorAll('.fighter-detail .palette.active')].map(b=>b.dataset.p)")
    ok(pal == ['1', '0'], f'palette clash flips the other side {pal}')
    # reference modal + Esc + focus return
    c.eval("document.querySelector('#btnRef').focus(); document.querySelector('#btnRef').click()")
    c.pump(0.2)
    ok(c.eval("document.querySelector('#refOverlay').classList.contains('show')"), 'reference opens')
    c.key('Escape')
    c.pump(0.2)
    ok(not c.eval("document.querySelector('#refOverlay').classList.contains('show')") and c.eval("document.activeElement.id") == 'btnRef', 'Esc closes reference and restores focus')
    # local 2P flow with forced stun on 2P
    c.eval("document.querySelector('.mode[data-mode=\"local\"]').click(); document.querySelector('#startBtn').click()")
    c.wait_for("!!document.querySelector('#cmdGrid .cmd:not(:disabled)')", 10)
    ok(c.eval("document.querySelector('#commandTitle').textContent").startswith('1P'), '1P prompted first')
    c.eval("BeastBrawl.Game.state.fighters[1].stun = true")
    c.key('4', 'Digit4')
    c.pump(0.3)
    ok(c.eval("!!document.querySelector('#stunSkip')") and c.eval("document.querySelector('#commandTitle').textContent").startswith('2P'), '2P sees stun skip')
    c.key('Enter')
    c.wait_for("!!document.querySelector('#cmdGrid .cmd:not(:disabled)')", 20)
    log = c.eval("[...document.querySelectorAll('#battleLog .log-entry')].map(e=>e.textContent).join('|')")
    ok('因失衡錯過行動' in log and c.eval("BeastBrawl.Game.state.fighters[1].stun") is False, 'stun skip consumed')
    # tempo change mid-battle
    c.eval("BeastBrawl.Settings.set('tempo', 2)")
    ok(c.eval("document.querySelector('#speedLabel').hidden") in (False, True), 'tempo change does not throw')
    # finish quickly and rematch
    c.eval("BeastBrawl.Game.state.fighters[1].hp = 1")
    c.key('1', 'Digit1'); c.pump(0.2); c.key('1', 'Digit1')
    ok(c.wait_for("document.documentElement.dataset.gameState === 'result'", 30), 'battle reaches result')
    c.pump(0.3)
    ok(c.eval("document.activeElement.id") == 'rematchBtn', 'rematch button focused on result')
    c.key('Enter')
    c.pump(0.5)
    ok(c.eval("document.documentElement.dataset.gameState") == 'battle' and c.eval("BeastBrawl.Game.state.round") == 1 and c.eval("BeastBrawl.Game.state.fighters[1].hp") == c.eval("BeastBrawl.Game.state.fighters[1].maxHp"), 'rematch resets the battle')
    # CPU mode quick check
    c.eval("document.querySelector('#btnReset').click(); document.querySelector('.mode[data-mode=\"cpu\"]').click(); document.querySelector('#startBtn').click()")
    c.wait_for("!!document.querySelector('#cmdGrid .cmd:not(:disabled)')", 10)
    c.key('1', 'Digit1')
    ok(c.wait_for("document.querySelectorAll('#battleLog .log-entry').length >= 3", 20), 'CPU answers in 1P vs CPU')
    errs = c.errors()
    ok(not errs, f'no errors {errs}')
print(sum(r[0] == 'FAIL' for r in res), 'failures')
sys.exit(1 if any(r[0] == 'FAIL' for r in res) else 0)
