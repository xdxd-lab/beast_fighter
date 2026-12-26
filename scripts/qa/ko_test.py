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
  window.landed = false;
  window.bottoms = [];
  // Measure the actual down silhouette independently of choreography anchors.
  // Keep only the bottom opaque pixel in each column of the decoded image.
  let edge;
  function sampleFloor(actor) {
    if (!edge) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 352;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(actor,0,0);
      const rgba = ctx.getImageData(0,0,352,352).data;
      edge = [];
      for (let x=0; x<352; x++) {
        for (let y=351; y>=0; y--) {
          if (rgba[(352*y+x)*4+3] <= 80) continue;
          edge.push([x+.5,y+1]);
          break;
        }
      }
    }
    const style = getComputedStyle(actor);
    const matrix = new DOMMatrix(style.transform);
    const [ox,oy] = style.transformOrigin.split(' ').map(parseFloat);
    const scale = 352/parseFloat(style.width);
    // The image is positioned by its sole. CSS includes the negative
    // origin translation, so add that origin back before projecting.
    bottoms.push(Math.max(...edge.map(([x,y]) =>
      (matrix.f+oy)*scale + matrix.b*(x-ox*scale) + matrix.d*(y-oy*scale) + oy*scale)));
  }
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
      const pose = ['hit','stagger','fall1','fall2','ko'].find(p => fallen.classList.contains('pose-' + p));
      if (Number(fallen.style.getPropertyValue('--landing-alpha')) > 0)
        window.landed = true;
      if (koFrames.at(-1)?.pose !== pose || !koFrames.length)
        koFrames.push({pose, now, decoded:false});
      if (shown(fallen, pose === 'ko' ? 'down' : pose) &&
          winner.classList.contains('pose-victory') && shown(winner, 'victory')) {
        koFrames.at(-1).decoded = true;
        if (pose === 'ko') sampleFloor(fallen.querySelector('.pilot-fighter'));
      }
    }
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
})
"""


# Replace just one entry in the browser's copy before the match loads.
# Missing and corrupt optional images must both leave the old sequence intact.
DROP_FRAME = """
((key, corrupt) => {
  const original = window.fetch.bind(window);
  window.fetch = async (...args) => {
    const response = await original(...args);
    if (!response.url.includes('/packs/motion-')) return response;
    const pack = await response.json();
    if (corrupt) pack[key] = 'AAAA';
    else delete pack[key];
    return new Response(JSON.stringify(pack), {headers:{'Content-Type':'application/json'}});
  };
})
"""


def knockout(c, url, index, fighter, loser, speed=1, missing=None, reduced=False):
    label = f'{fighter} P{loser+1} KO'
    visit(c, url + f'?art=3d&mode=local&intro=0&seed=1&arena=snow&speed={speed}&mute=1')
    if missing:
        key = f"{fighter}-{'ab'[loser]}-{missing}"
        c.eval(f"{DROP_FRAME}('{key}', {str(missing == 'fall2').lower()})")
    motion = 'on' if reduced else 'off'
    c.eval(f"BeastBrawl.Settings.set('reducedMotion','{motion}')")
    for side in (1, 2):
        c.eval(f"""q('#p{side}Roster [data-index="{index}"]').click()""")
    c.eval("q('#startBtn').click()")
    check(c, "readyArt() && q('#phaseLabel').textContent==='COMMAND'", label + ' ready', 10)
    c.eval(f"{WATCH}('{fighter}', {loser})")
    left, right = (5, 1) if loser == 0 else (1, 5)
    fight_turn(c, left, right)
    check(c, "koFrames.at(-1)?.pose==='result'", label + ' reached result', 10)
    frames = c.eval('koFrames')
    expected = ['ko', 'result']
    if not reduced:
        expected = ['hit', 'stagger'] + ([] if missing else ['fall1', 'fall2']) + expected
    assert [f.get('pose') for f in frames] == expected, (label, frames)
    assert c.eval('landed') == (not reduced), (label, frames)
    # Floor depth varies with the character's stance in the arena perspective.
    floor = dict(bear=307, elephant=311, panda=311, hummingbird=310, orca=304, jelly=314)[fighter]
    bottoms = c.eval('bottoms')
    assert bottoms and abs(bottoms[-1]-floor) <= 2, (label, bottoms)
    assert max(bottoms) <= floor+2 and min(bottoms) >= floor-17, (label, bottoms)
    if reduced:
        assert max(bottoms)-min(bottoms) < .1, (label, bottoms)
    assert all(a['now'] < b['now'] for a, b in zip(frames, frames[1:])), (label, frames)
    assert all(f['decoded'] for f in frames[:-1]), (label, frames)
    assert c.eval("q('#resultTitle').className") == f'p{2-loser}-win', label
    assert not c.errors(), c.errors()
    print('PASS', label, speed, 'x', missing, 'reduced' if reduced else 'full', frames)


def main():
    with server() as (url, _, _), Chrome(1280, 900) as c:
        for index, fighter in enumerate(FIGHTERS):
            for loser in (0, 1):
                knockout(c, url, index, fighter, loser, speed=1 if loser == 0 else 1.5)
        knockout(c, url, 0, 'bear', 0, missing='fall1')
        knockout(c, url, 1, 'elephant', 1, missing='fall2')
        knockout(c, url, 2, 'panda', 0, speed=4, reduced=True)


if __name__ == '__main__':
    main()
