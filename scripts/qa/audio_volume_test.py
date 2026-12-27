"""Verify live Web Audio gains and offline output in an isolated Chrome profile.

python3 -Bu scripts/qa/audio_volume_test.py
"""
from cdp import Chrome
from pilot_view_test import ROOT, server

# Observe real connections before the first gesture. No replacement audio nodes.
OBSERVE = """
window.edges = [];
const connect = AudioNode.prototype.connect;
AudioNode.prototype.connect = function(dest, ...args) {
  edges.push([this, dest]);
  return connect.call(this, dest, ...args);
};
window.mix = () => {
  const master = edges.find(([a,b])=>a instanceof GainNode && b instanceof DynamicsCompressorNode)[0];
  const inputs = node => edges.filter(([a,b])=>b===node && a instanceof GainNode).map(([a])=>a);
  const buses = inputs(master);
  const returns = edges.filter(([n])=>n instanceof ConvolverNode).map(([,wet])=>wet);
  const sfx = buses.find(n=>inputs(n).some(b=>returns.includes(b)));
  const fade = buses.find(n=>n!==sfx);
  const music = inputs(fade)[0];
  return {master, music, sfx, fade};
};
window.near = (a,b) => Math.abs(a-b)<0.001;
window.levels = (m,b,s) => {
  const {master,music,sfx,fade} = mix();
  return near(master.gain.value,m) && near(music.gain.value,3.6*.8*b) &&
         near(sfx.gain.value,5.2*1.1*s) && near(fade.gain.value,1);
};
"""

OFFLINE = """
(async () => {
  const peaks = {};
  for (const mode of ['musicZero','sfxZero','masterZero','default','maximum']) {
    const buffer = await BeastBrawl.Audio.renderOffline(4, (e,trim) => {
      if (!near(e.master.gain.value,.5) || !near(e.musicBus.gain.value,1.44) ||
          !near(e.sfxBus.gain.value,2.86)) throw Error('offline defaults');
      if (mode==='musicZero') e.musicBus.gain.value=0;
      if (mode==='sfxZero') e.sfxBus.gain.value=0;
      if (mode==='masterZero') e.master.gain.value=0;
      if (mode==='maximum') {
        e.master.gain.value=1;
        e.musicBus.gain.value=trim.MUSIC_TRIM;
        e.sfxBus.gain.value=trim.SFX_TRIM;
      }
      if (mode!=='sfxZero') { e.startTrack('battle',.05); e.scheduleUntil(3); }
      if (mode!=='musicZero') {
        e.playSfx('heal',{t:.1});
        e.playSfx('crit',{t:.7});
        e.playSfx('stun',{t:.82});
        e.playSfx('heavy',{t:1.3});
      }
    });
    let peak=0;
    for (let ch=0;ch<2;ch++) for (const x of buffer.getChannelData(ch)) peak=Math.max(peak,Math.abs(x));
    peaks[mode]=peak;
  }
  return peaks;
})()
"""


def main():
    with server() as (url, _, _), Chrome() as c:
        c.call('Page.addScriptToEvaluateOnNewDocument', source=OBSERVE)
        c.goto(url)
        sliders = """[...document.querySelectorAll('input[data-setting][type=range]')]
                     .map(n=>[n.value,n.nextElementSibling.textContent])"""
        assert c.eval(sliders) == [['50', '50%']]*3
        c.key('s', 'KeyS')
        assert c.wait_for('BeastBrawl.Audio.ready && levels(.5,.5,.5)', 5)
        c.eval("""BeastBrawl.Audio.music('battle');
          const slider = document.querySelector('[data-setting=musicVolume]');
          slider.value=0; slider.dispatchEvent(new Event('input',{bubbles:true}));
          BeastBrawl.Settings.set('masterVolume',.8);
          BeastBrawl.Settings.set('sfxVolume',1)""")
        assert c.wait_for('levels(.8,0,1)', 4), 'fade restored stale music level'
        print('PASS first play, live slider change during fade, master and SFX gains')
        samples = sorted((ROOT / 'assets/pilot/sfx').glob('*.mp3'))
        assert len(samples) == 7
        for path in samples:
            sample = repr(path.relative_to(ROOT).as_posix())
            c.eval(f'BeastBrawl.Audio.preloadSample({sample})')
            assert c.wait_for(f'BeastBrawl.Audio.playSample({sample},{{gain:.72}})', 5), path
            assert c.eval("""(() => {
              const [,level]=edges.filter(([n])=>n instanceof AudioBufferSourceNode && !n.loop).at(-1);
              const next=n=>edges.find(([a])=>a===n)[1];
              const output=next(level);
              return (output===mix().sfx || next(output)===mix().sfx) &&
                     near(level.gain.value*mix().sfx.gain.value,.72*1.1);
            })()"""), path
            print('PASS decoded sample', path.name)
        c.eval("BeastBrawl.Settings.set('muted',true)")
        assert c.wait_for('!BeastBrawl.Audio.ready', 3)
        c.goto(url)
        assert c.eval(sliders) == [['80', '80%'], ['0', '0%'], ['100', '100%']]
        c.key('s', 'KeyS')
        assert c.wait_for("BeastBrawl.Settings.get('muted') && !BeastBrawl.Audio.ready", 3)
        c.eval("BeastBrawl.Settings.set('muted',false)")
        assert c.wait_for('BeastBrawl.Audio.ready && levels(.8,0,1)', 5)
        peaks = c.eval(OFFLINE)
        print('Offline sample peaks', peaks)
        assert all(peaks[k] == 0 for k in ('musicZero', 'sfxZero', 'masterZero'))
        assert all(0 < peaks[k] < 1 for k in ('default', 'maximum'))
        c.eval("document.querySelector('#resetSettings').click()")
        assert c.wait_for('levels(.5,.5,.5)', 4)
        assert not c.errors(), c.errors()
        c.goto(url + '?mute=1')
        c.key('s', 'KeyS')
        assert c.eval('!BeastBrawl.Audio.ready && !edges.length')
        print('PASS saved mute/zero, resume, offline mix, reset and forced mute')


if __name__ == '__main__':
    main()
