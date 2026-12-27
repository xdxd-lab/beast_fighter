"""Seeded 640x288 combat matrix. Run from the repository root.

python3 scripts/qa/landscape_combat_test.py --shots .qa/combat
Review the release and outcome PNGs for silhouette and projectile overlap.
"""
import argparse
import json
from pathlib import Path

from arena_picker_test import IDS, fight_turn
from cdp import Chrome
from pilot_view_test import check, server, visit

ARENAS = [arena for arena in IDS if arena != "random"]
CRIT_STUN_SEED = 13
ROSTER = ('bear', 'elephant', 'panda', 'hummingbird', 'orca', 'jelly')
# Move, number of launches, projectile slots remaining at first miss.
# Direct hammer strikes have no flying sprite. Missed palms stop in the gap.
MOVES = (
    ('panda.basic', 1, []), ('panda.s2', 7, []),
    ('hummingbird.basic', 1, []), ('hummingbird.s1', 1, [1]),
    ('hummingbird.s2', 1, []), ('bear.s1', 3, [3]), ('bear.s2', 6, [6]),
    ('elephant.basic', 4, [4]), ('orca.basic', 3, [3]), ('jelly.basic', 4, [4]),
)

# The engine has already resolved the action. Observe the presented HP and
# reactions at each launch instead of reading the engine's future HP.
WATCH = """
(move, defender) => {
  const layer = q('#sequenceLayer'), target = q('#fighter'+defender);
  const hp = () => Number(q('#p'+defender+'HpBar').getAttribute('aria-valuenow'));
  const labels = () => [...document.querySelectorAll('.fx-text.miss,.fx-text.damage,.fx-text.crit')]
      .filter(visible);
  window.report = {initial:hp(), frames:[]};
  const observer = new MutationObserver(() => {
    if (layer.hidden || layer.dataset.move !== move) return;
    const {phase, beat} = layer.dataset;
    report.frames.push({phase, beat:Number(beat), hp:hp(),
      hit:target.classList.contains('pose-hit'), recoil:target.dataset.track==='hit',
      burst:!!q('.impact-burst'), text:labels().map(n=>n.textContent),
      shots:[...document.querySelectorAll('.pilot-projectile')].filter(visible)
        .map(n=>Number(n.dataset.beat))});
  });
  observer.observe(layer,{attributes:true});
  observer.observe(target,{attributes:true,attributeFilter:['class','data-track']});
  observer.observe(q('#p'+defender+'HpBar'),{attributes:true,attributeFilter:['aria-valuenow']});
  observer.observe(q('#stage'),{childList:true});
  // STUN starts 120 ms after damage. Check each visible pair even before
  // STUN arrives, and keep one frame with all three cues for review.
  if (move === 'hummingbird.s2') {
    report.stunSamples = 0;
    const sample = () => {
      const damage = q('.fx-text.damage,.fx-text.crit:not(.stun)');
      const nodes = [damage, q('.fx-text.stun'), q('.combo-tag')]
        .filter(n=>n && Number(getComputedStyle(n).opacity)>.35);
      if (nodes.length >= 2) {
        const boxes = nodes.map(n=>n.getBoundingClientRect());
        const stage = q('#stage').getBoundingClientRect();
        const cues = nodes.map((n,i)=>({text:n.textContent, box:boxes[i].toJSON()}));
        if (nodes.length === 3) {
          report.stunSamples++;
          report.cues ??= cues;
        }
        if (boxes.some((a,i)=>a.width<=0 || a.height<=0 || a.left<stage.left ||
            a.right>stage.right || a.top<stage.top || a.bottom>stage.bottom ||
            boxes.slice(i+1).some(b=>a.left<b.right && b.left<a.right &&
              a.top<b.bottom && b.top<a.bottom))) report.collision ??= cues;
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }
  // The floating text starts at opacity zero. Measure it during the fade-in.
  window.readLabel = () => {
    const el = labels()[0];
    if (!el || Number(getComputedStyle(el).opacity)<.75) return false;
    const r = el.getBoundingClientRect(), stage = q('#stage').getBoundingClientRect();
    report.label = {text:el.textContent, x:r.x, y:r.y, width:r.width, height:r.height,
      inside:r.width>0 && r.height>0 && r.left>=Math.max(0,stage.left) &&
        r.right<=Math.min(innerWidth,stage.right) && r.top>=Math.max(0,stage.top) &&
        r.bottom<=Math.min(innerHeight,stage.bottom),
      targetSide:((r.left+r.right)<(stage.left+stage.right)) === (defender===1)};
    return true;
  };
}
"""


def validate(report, phase, count, remaining):
    frames = report['frames']
    contact = next(i for i, f in enumerate(frames) if f['phase'] in ('miss', 'impact'))
    before, outcome = frames[:contact], frames[contact]
    hp = report['initial']
    assert hp > 0 and any(f['phase'] == 'release' for f in before)
    assert all(f['hp'] == hp and not any(f[k] for k in ('hit', 'recoil', 'burst', 'text')) for f in before)
    if count > 1:
        assert {s for f in before for s in f['shots']} == set(range(1, count+1))
    assert outcome['phase'] == phase and outcome['beat'] == count
    label = report['label']
    assert label['inside'] and label['targetSide'] and outcome['text'] == [label['text']]
    if phase == 'miss':
        assert label['text'] == 'MISS' and outcome['shots'] == remaining
        assert all(f['hp'] == hp and not any(f[k] for k in ('hit', 'recoil', 'burst'))
                   and f['text'] in ([], ['MISS']) for f in frames[contact:])
    else:
        assert outcome['hit'] and outcome['recoil'] and outcome['burst']
        critical = report['seed'] == CRIT_STUN_SEED
        expected = str(outcome['hp']-hp) + (' CRIT!' if critical else '')
        assert outcome['hp'] < hp and label['text'] == expected
        if 'stunSamples' in report:
            assert report['stunSamples'] > 0 and 'collision' not in report
            assert [cue['text'] for cue in report['cues']] == [
                expected, 'STUN!', 'CRIT' if critical else 'BREAK']


def scenario(c, url, arena, move, count, remaining, opponent, side, seed, phase, shots):
    name = f'{arena}-{move}-p{side+1}-vs-{opponent}-{seed}-{phase}'
    actor, skill = move.split('.')
    players = [actor, opponent] if side == 0 else [opponent, actor]
    visit(c, url + f'?arena={arena}&art=3d&mode=local&seed={seed}&intro=0&mute=1&speed=1')
    for p, fighter in enumerate(players, 1):
        c.eval(f"""q('#p{p}Roster [data-index="{ROSTER.index(fighter)}"]').click()""")
    c.eval("BeastBrawl.Settings.set('reducedMotion','off'); q('#startBtn').click()")
    check(c, "readyArt() && q('#phaseLabel').textContent==='COMMAND'", name, 12)
    assert c.eval("q('#stage').dataset.arena") == arena, name
    assert c.eval('[innerWidth,innerHeight]') == [640, 288]
    assert c.eval("[q('#fighter1').dataset.char,q('#fighter2').dataset.char]") == players
    c.eval(f"({WATCH})('{move}',{2-side})")
    # Focus consumes no random draws, even when the defender acts first.
    keys = [5, 5]
    keys[side] = ('basic', 's1', 's2').index(skill)+1
    fight_turn(c, *keys)
    if shots:
        assert c.wait_for("report.frames.some(f=>f.phase==='release' && f.beat>="
                          f"{max(1, count-1)})", 8, .015), name
        c.screenshot(shots / f'{name}-release.png')
        assert c.eval("q('#sequenceLayer').dataset.phase==='release'"), (name, 'late release shot')
    visible = 'readLabel()'
    if move == 'hummingbird.s2' and phase == 'impact':
        visible += ' && report.stunSamples>0'
    assert c.wait_for(visible, 8, .02), (name, 'no visible result')
    if shots:
        c.screenshot(shots / f'{name}-result.png')
        assert c.eval("readLabel()"), (name, 'late result shot')
    assert c.wait_for("q('#sequenceLayer').hidden", 3, .03), name
    report = c.eval('report')
    report.update(arena=arena, move=move, opponent=opponent, attacker=side+1, seed=seed)
    if shots:
        (shots / f'{name}.json').write_text(json.dumps(report, indent=2))
    try:
        validate(report, phase, count, remaining)
    except (AssertionError, StopIteration) as exc:
        raise AssertionError((name, report)) from exc
    assert not c.errors(), c.errors()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--shots', type=Path)
    parser.add_argument('--arena', choices=[*ARENAS, 'all'], default='snow')
    parser.add_argument('--move', choices=[m[0] for m in MOVES])
    parser.add_argument('--opponent', choices=ROSTER)
    parser.add_argument('--crit-stun', action='store_true',
                        help='Only run the seeded critical hit with stun (hummingbird.s2)')
    args = parser.parse_args()
    outcomes = ((73, 'miss'), (1, 'impact'))
    if args.crit_stun:
        if args.move and args.move != 'hummingbird.s2':
            parser.error('--crit-stun requires hummingbird.s2')
        args.move = 'hummingbird.s2'
        outcomes = ((CRIT_STUN_SEED, 'impact'),)
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    cases = 0
    with server() as (url, _, _), Chrome(640, 288) as c:
        c.viewport(640, 288, mobile=True)
        for arena in (ARENAS if args.arena == 'all' else [args.arena]):
            for move, count, remaining in MOVES:
                if args.move and args.move != move:
                    continue
                for opponent in ROSTER:
                    if args.opponent and args.opponent != opponent:
                        continue
                    for side in (0, 1):
                        for seed, phase in outcomes:
                            scenario(c, url, arena, move, count, remaining, opponent, side, seed, phase, args.shots)
                            cases += 1
    print(f'PASS {cases} combat cases')


if __name__ == '__main__':
    main()
