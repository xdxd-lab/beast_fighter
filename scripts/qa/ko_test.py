"""Check both palettes of every 3D fighter through a real KO and result screen.

Run with python3 scripts/qa/ko_test.py. Only the loser's starting HP is staged.
"""
from arena_picker_test import fight_turn
from cdp import Chrome
from pilot_view_test import check, server, visit


FIGHTERS = ('bear', 'elephant', 'panda', 'hummingbird', 'orca', 'jelly')

# Sample inside Chrome so a short stagger cannot fall between CDP polls.
# Compare currentSrc with the pack itself, independently of the renderer key.
WATCH = """
(async (id, loser) => {
  const packs = await Promise.all(['cast', 'motion'].map(async kind =>
    (await fetch('assets/pilot/packs/' + kind + '-' + id + '.json')).json()));
  const assets = Object.assign({}, ...packs);
  const fighters = [q('#fighter1'), q('#fighter2')];
  const fallen = fighters[loser];
  const winner = fighters[1-loser];
  BeastBrawl.Game.state.fighters[loser].hp = 1;
  window.koFrames = [];
  function shown(node, pose) {
    const actor = node.querySelector('.pilot-fighter');
    const key = id + (node === fighters[0] ? '-a-' : '-b-') + pose;
    return visible(actor) && actor.complete && actor.naturalWidth === 352 &&
      actor.naturalHeight === 352 && actor.dataset.pose === 'fighters/' + key &&
      actor.currentSrc === 'data:image/webp;base64,' + assets[key];
  }
  function sample(now) {
    if (q('#resultOverlay').classList.contains('show')) {
      koFrames.push({pose:'result', now});
      return;
    }
    if (fallen.dataset.track === 'ko') {
      const pose = ['hit','stagger','ko'].find(p => fallen.classList.contains('pose-' + p));
      if (koFrames.at(-1)?.pose !== pose || !koFrames.length)
        koFrames.push({pose, now, decoded:false});
      if (shown(fallen, pose === 'ko' ? 'down' : pose) &&
          winner.classList.contains('pose-victory') && shown(winner, 'victory'))
        koFrames.at(-1).decoded = true;
    }
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
})
"""


def knockout(c, url, index, fighter, loser):
    label = f'{fighter} P{loser+1} KO'
    visit(c, url + '?art=3d&mode=local&intro=0&seed=1&arena=snow&speed=1&mute=1')
    c.eval("BeastBrawl.Settings.set('reducedMotion','off')")
    for side in (1, 2):
        c.eval(f"""q('#p{side}Roster [data-index="{index}"]').click()""")
    c.eval("q('#startBtn').click()")
    check(c, "readyArt() && q('#phaseLabel').textContent==='COMMAND'", label + ' ready', 10)
    c.eval(f"{WATCH}('{fighter}', {loser})")
    left, right = (5, 1) if loser == 0 else (1, 5)
    fight_turn(c, left, right)
    check(c, "koFrames.at(-1)?.pose==='result'", label + ' reached result', 10)
    frames = c.eval('koFrames')
    assert [f.get('pose') for f in frames] == ['hit', 'stagger', 'ko', 'result'], (label, frames)
    assert all(a['now'] < b['now'] for a, b in zip(frames, frames[1:])), (label, frames)
    assert all(f['decoded'] for f in frames[:-1]), (label, frames)
    assert c.eval("q('#resultTitle').className") == f'p{2-loser}-win', label
    assert not c.errors(), c.errors()
    print('PASS', label, 'hit → stagger → down with victory → result', frames)


def main():
    with server() as (url, _, _), Chrome(1280, 900) as c:
        for index, fighter in enumerate(FIGHTERS):
            for loser in (0, 1):
                knockout(c, url, index, fighter, loser)


if __name__ == '__main__':
    main()
