"""Seeded 640x288 combat matrix. Run from the repository root.

python3 scripts/qa/landscape_combat_test.py --shots .qa/combat
Review the release and outcome PNGs for silhouette and projectile overlap.
"""
import argparse
import json
from pathlib import Path

from arena_picker_test import fight_turn
from cdp import Chrome
from pilot_view_test import check, server, visit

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
  // With seed 1 the dive always stuns without a critical hit.
  // STUN starts 120 ms after damage. Compare the animated boxes while
  // both are legible, including the BREAK badge behind them.
  if (move === 'hummingbird.s2') {
    report.stunSamples = 0;
    const sample = () => {
      const damage = q('.fx-text.damage'), stun = labels().find(n=>n.textContent==='STUN!'), tag = q('.combo-tag');
      if (damage && stun && tag?.textContent==='BREAK' && [damage,stun,tag].every(n=>Number(getComputedStyle(n).opacity)>.35)) {
        const boxes = [damage,stun,tag].map(n=>n.getBoundingClientRect());
        const stage = q('#stage').getBoundingClientRect();
        report.stunSamples++;
        if (boxes.some((a,i)=>a.width<=0 || a.height<=0 || a.left<stage.left ||
            a.right>stage.right || a.top<stage.top || a.bottom>stage.bottom ||
            boxes.slice(i+1).some(b=>a.left<b.right && b.left<a.right &&
              a.top<b.bottom && b.top<a.bottom))) report.collision = boxes.map(b=>b.toJSON());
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
        if 'stunSamples' in report:
            assert report['stunSamples'] > 0 and 'collision' not in report
        assert outcome['hp'] < hp and label['text'].split()[0] == str(outcome['hp']-hp)


def scenario(c, url, move, count, remaining, opponent, side, seed, phase, shots):
    name = f'{move}-p{side+1}-vs-{opponent}-{seed}-{phase}'
    actor, skill = move.split('.')
    players = [actor, opponent] if side == 0 else [opponent, actor]
    visit(c, url + f'?arena=snow&art=3d&mode=local&seed={seed}&intro=0&mute=1&speed=1')
    for p, fighter in enumerate(players, 1):
        c.eval(f"""q('#p{p}Roster [data-index="{ROSTER.index(fighter)}"]').click()""")
    c.eval("BeastBrawl.Settings.set('reducedMotion','off'); q('#startBtn').click()")
    check(c, "readyArt() && q('#phaseLabel').textContent==='COMMAND'", name, 12)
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
    parser.add_argument('--move', choices=[m[0] for m in MOVES])
    parser.add_argument('--opponent', choices=ROSTER)
    args = parser.parse_args()
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    cases = 0
    with server() as (url, _, _), Chrome(640, 288) as c:
        c.viewport(640, 288, mobile=True)
        for move, count, remaining in MOVES:
            if args.move and args.move != move:
                continue
            for opponent in ROSTER:
                if args.opponent and args.opponent != opponent:
                    continue
                for side in (0, 1):
                    for seed, phase in ((73, 'miss'), (1, 'impact')):
                        scenario(c, url, move, count, remaining, opponent, side, seed, phase, args.shots)
                        cases += 1
    print(f'PASS {cases} combat cases')


if __name__ == '__main__':
    main()
