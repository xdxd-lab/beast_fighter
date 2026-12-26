"""Browser regression for attack cues, HUD timing, layered shields and fallback.

Run with python3 scripts/qa/choreography_test.py. Uses a local server and
real keyboard commands. A MutationObserver records complete presentation frames
without making test timing depend on polling individual short-lived beats.
"""
from arena_picker_test import fight_turn
from cdp import Chrome
from pilot_view_test import check, server, visit


WATCH = """
window.samples = [];
const layer = q('#sequenceLayer');
const sample = () => {
  if (layer.hidden) return;
  const {move,phase,beat} = layer.dataset;
  const active = [...document.querySelectorAll('.pilot-projectile:not([hidden]),#sequenceArt [data-beat]')]
    .filter(visible);
  samples.push({
    move,phase,beat, slots:active.map(n=>Number(n.dataset.beat)),
    hit:q('#fighter2').classList.contains('pose-hit'),
    guard:q('#fighter2').classList.contains('shield-hit'),
    recoil:q('#fighter2').dataset.track === 'hit',
    ripple:visible(q('[data-ornament=ripple]')),
    fracture:visible(q('[data-ornament=fracture]')),
    retained:q('#fighter2').classList.contains('has-shield'),
    hp:q('#p2HpTxt').textContent, status:q('#p2Status').textContent,
    pose:q('#fighter1 .pilot-fighter')?.dataset.pose,
    text:[...document.querySelectorAll('.fx-text')].map(n=>n.textContent),
    crystals:document.querySelectorAll('[data-ornament=crystal] > g').length,
    reducedFX:!!q('.afterimage,.speed-sweep,.impact-burst,.cinematic-cutin')
  });
};
new MutationObserver(sample).observe(layer,{attributes:true});
window.tailSeen = false;
new MutationObserver(() => {
  if (visible(q('[data-ornament=charge-tail]'))) window.tailSeen = true;
}).observe(q('#sequenceArt'), {subtree:true, attributes:true, attributeFilter:['style']});
"""


def scenario(c, url, seed, expected, hp, shield=0, panda=False, classic=False, reduced=False, speed=1.5):
    art = 'classic' if classic else '3d'
    visit(c, url + f'?art={art}&mode=local&intro=0&seed={seed}&arena=snow&speed={speed}&mute=1')
    if classic:
        c.eval("q('#p2Roster [data-index=\"5\"]').click()")
    if panda:
        c.eval("q('#p1Roster [data-index=\"2\"]').click()")
    motion = 'on' if reduced else 'off'
    c.eval(f"BeastBrawl.Settings.set('reducedMotion','{motion}')")
    c.eval("q('#startBtn').click()")
    check(c, "q('#cmdGrid .cmd') && q('#phaseLabel').textContent==='COMMAND'", 'Match ready', 8)
    c.eval(WATCH)
    if shield:
        fight_turn(c, 5, 3 if shield == 52 else 2)
        check(c, "BeastBrawl.Game.state.round===2 && q('#phaseLabel').textContent==='COMMAND'",
              'Shield setup finished', 8)
        if shield == 32 and not reduced:
            assert c.eval("samples.some(s=>s.move==='jelly.s1' && s.crystals===6)")
    fight_turn(c, 3 if panda else 2, 5)
    move = 'panda.s2' if panda else 'bear.s1'
    check(c, f"samples.some(s=>s.move==='{move}' && s.phase==='{expected}')",
          f'{art} seed {seed} {move} {expected}', 8)
    frames = c.eval(f"samples.filter(s=>s.move==='{move}')")
    before = [s for s in frames if s['phase'] in ('windup', 'release')]
    assert before and all('HP 128 / 128' in s['hp'] and not s['hit'] for s in before), before
    if shield:
        assert all(str(shield) in s['status'] for s in before), before
    contact = next(s for s in frames if s['phase'] == expected)
    assert f'HP {hp} / 128' in contact['hp'], contact
    assert contact['hit'] == (expected == 'impact'), contact
    assert contact['guard'] == bool(shield), contact
    assert contact['recoil'] == (expected == 'impact'), contact
    assert not any(s['ripple'] or s['fracture'] for s in before), before
    assert contact['ripple'] == (bool(shield) and not reduced), contact
    assert contact['fracture'] == (shield == 32 and not reduced), contact
    assert contact['retained'] == (shield == 52), contact
    assert c.eval('tailSeen') == (not reduced), move
    if shield:
        assert str(shield) not in contact['status'] and any('32' in t for t in contact['text']), contact
    if expected == 'miss':
        assert 'MISS' in contact['text'], contact
        # A missed palm ends in the gap. Only the main fireball flies past.
        if not reduced:
            assert contact['slots'] == ([] if panda else [3]), contact
    if hp < 128:
        assert any(t.startswith(f'-{128-hp}') for t in contact['text']), contact
    seen = {slot for s in before for slot in s['slots']}
    count = 7 if panda else 3
    assert seen == ({count} if reduced else set(range(1, count+1))), (seen, frames)
    if panda and not classic and not reduced:
        assert any((s.get('pose') or '').endswith('-palm') for s in before)
    if reduced:
        assert not any(s['reducedFX'] for s in frames)
    c.eval("q('#btnReset').click()")
    check(c, "q('#sequenceLayer').hidden && !q('.pilot-projectile,[data-track],.afterimage,[data-ornament]')",
          'Reset clears the active timeline and its layers', 3)
    assert not c.errors(), c.errors()


def main():
    with server() as (url, _, _), Chrome(1280, 900) as c:
        scenario(c, url, 4, 'block', 128, shield=32)
        scenario(c, url, 2, 'impact', 126, shield=32)
        scenario(c, url, 4, 'block', 128, shield=52, speed=1)
        scenario(c, url, 4, 'block', 128, shield=32, speed=4, reduced=True)
        scenario(c, url, 7, 'miss', 128)
        scenario(c, url, 1, 'impact', 90, panda=True)
        c.viewport(640, 288)
        scenario(c, url, 73, 'miss', 128, panda=True, speed=1)
        scenario(c, url, 73, 'miss', 128, panda=True, classic=True, speed=1)
        c.viewport(390, 844, mobile=True)
        scenario(c, url, 1, 'impact', 91, classic=True)
        scenario(c, url, 1, 'impact', 91, reduced=True)


if __name__ == '__main__':
    main()
