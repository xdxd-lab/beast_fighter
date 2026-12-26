/**
 * Optional pre-rendered art. Owns playback and layers, never battle rules.
 * One instance per battle; aborting it makes all async completions inert.
 */
(function (root) {
  'use strict';
  const Art = root.BeastBrawl.ReleaseArt;
  const Arenas = root.BeastBrawl.Arenas;
  const Intros = root.BeastBrawl.Intros;
  const IDS = new Set(Art.fighterIds);
  const POSE_FILE = { idle: 'idle', ready: 'idle', charge: 'cast', release: 'cast', palm: 'cast',
    strike: 'cast', recover: 'idle', hit: 'hit', guard: 'defend', stagger: 'hit', fall1: 'hit', fall2: 'hit', ko: 'ko', victory: 'idle' };
  const MOTION_FILE = { charge: 'charge', recover: 'follow', palm: 'palm', stagger: 'stagger', fall1: 'fall1', fall2: 'fall2', ko: 'down', victory: 'victory' };
  const BARRIERS = ['shield', 'fortress', 'guard'];
  const PIVOTS = { shield: [52.42,97.75], fortress: [50,88.38], guard: [50.20,84.51] };
  function pivot(el, key) {
    const [x,y] = PIVOTS[key];
    el.style.setProperty('--pilot-pivot-x', x + '%');
    el.style.setProperty('--pilot-pivot-y', y + '%');
  }
  const FILES = {
    cast: ['polo-fireball-cast', 0.72], hit: ['polo-fireball-hit', 0.72],
    partial: ['polo-fireball-partial-block', 0.77], block: ['polo-fireball-full-block', 0.78],
    shield: ['lili-shield-deploy', 0.72], fortress: ['lili-fortress-deploy', 0.71],
    guard: ['shared-guard', 0.62],
  };
  const prefix = 'assets/pilot/';
  // Version the stage and both video sources together so older cached artwork
  // cannot reappear at the transition from the opening into a new arena.
  const arenaMedia = path => path + '?v=10.7.0';
  const ASSET_WAIT = 6500, INTRO_START_WAIT = 2400, INTRO_PLAY_WAIT = 3200, INTRO_FADE = 320;
  const fighterPath = (fighter, pose) =>
    'fighters/' + fighter.character.id + '-' + (fighter.paletteIndex ? 'b' : 'a') + '-' + pose;
  const skillBarrier = (skill) => skill.type === 'guard' ? 'guard' :
    skill.fx === 'bubble' ? (skill.id === 's2' ? 'fortress' : 'shield') : null;
  // Desktop on a fast link gets the 1920 masters; phones, Save-Data and slow links
  // (or browsers on a small viewport) the lighter still and 1280 movies.
  function mediaTier() {
    const forced = new URLSearchParams(root.location.search).get('media');
    if (forced === 'hi' || forced === 'lite') return forced;
    const link = root.navigator.connection;
    if (link?.saveData) return 'lite';
    // effectiveType already folds in round-trip time; downlink starts from a coarse
    // estimate on a fresh profile, so only a very low figure is trusted.
    if (link && (/(^|-)[23]g$/.test(link.effectiveType || '') || (link.downlink > 0 && link.downlink < 1))) return 'lite';
    // Without the Network Information API (Safari, iPadOS, Firefox) the link is unknown;
    // a touch-first device is most likely on cellular, so it takes the light cut.
    if (!link && root.matchMedia?.('(pointer: coarse)').matches) return 'lite';
    return Math.min(root.innerWidth, root.innerHeight) < 600 || root.innerWidth < 900 ? 'lite' : 'hi';
  }
  const enabled = (fighters) => fighters.length === 2 && fighters.every(f => IDS.has(f.character.id));
  function img(className) {
    const node = document.createElement('img');
    node.className = className;
    node.alt = '';
    node.draggable = false;
    node.decoding = 'async';
    node.setAttribute('aria-hidden', 'true');
    return node;
  }
  function activate(stage, fighterNodes, fighters, options) {
    const arena = Arenas.get(options.arena?.id);
    const tier = mediaTier();
    const images = new Map();
    const lifetime = new AbortController();
    const { signal } = lifetime;
    const shields = ['shield', 'shield'];
    const active = [null, null];
    const pose = ['idle', 'idle'];
    const displayedBarrier = [null, null];
    const layers = fighterNodes.map((element) => {
      const back = img('pilot-overlay pilot-overlay-back');
      const front = img('pilot-overlay pilot-overlay-front');
      const actor = img('pilot-fighter');
      [back, front, actor].forEach(x => { x.hidden = true; element.append(x); });
      return { back, front, actor };
    });
    const background = img('pilot-stage-image');
    // Slots are reused across actions and allocated only for an observed beat.
    const projectiles = [];
    const preparation = document.createElement('div');
    preparation.className = 'pilot-preparation';
    preparation.setAttribute('role', 'status');
    preparation.textContent = '準備擂台與角色…';
    background.hidden = true;
    stage.dataset.pilot = 'loading';
    stage.prepend(background);
    stage.append(preparation);
    let ready = false;

    function makeDisplayable(node, url) {
      if (typeof node.decode === 'function') {
        node.src = url;
        return node.decode().then(() => node.naturalWidth > 0, () => false);
      }
      return new Promise((resolve) => {
        const finish = (ok) => {
          node.onload = node.onerror = null;
          signal.removeEventListener('abort', abort);
          resolve(ok);
        };
        const abort = () => finish(false);
        node.onload = () => finish(node.naturalWidth > 0);
        node.onerror = abort;
        signal.addEventListener('abort', abort, { once: true });
        node.src = url;
      });
    }

    // Critical assets are decoded on the actual stage nodes. The cover stays
    // up until the complete scene (or an intentional fallback) can be shown.
    function prime(key, node = new Image()) {
      if (images.has(key)) return images.get(key).promise;
      node.decoding = 'async';
      const entry = { ok: false, url: '', promise: Promise.resolve(false) };
      images.set(key, entry);
      const source = key === 'stage' ? Promise.resolve(arenaMedia(tier === 'hi' ? arena.still : (arena.stillLite || arena.still))) : Art.asset(key);
      entry.promise = source.then(async (url) => {
        if (!url || signal.aborted) return false;
        entry.url = url;
        entry.ok = await makeDisplayable(node, url) && !signal.aborted;
        return entry.ok;
      }).catch(() => false);
      return entry.promise;
    }
    const has = (key) => ready && images.get(key)?.ok;
    const texture = key => images.get(key)?.url || '';
    function deadline(ms, operation, value) {
      return new Promise((resolve) => {
        let timer;
        const finish = (v) => { clearTimeout(timer); signal.removeEventListener('abort', cancel); resolve(v); };
        const cancel = () => finish(value);
        if (signal.aborted) return cancel();
        signal.addEventListener('abort', cancel, { once: true });
        timer = setTimeout(cancel, ms);
        Promise.resolve(operation).then(finish, cancel);
      });
    }
    function setPose(side, name) {
      pose[side] = name;
      if (!ready) return;
      const f = fighters[side];
      const motion = MOTION_FILE[name];
      const preferred = motion && fighterPath(f, motion);
      const fallback = fighterPath(f, POSE_FILE[name] || 'idle');
      const key = preferred && has(preferred) ? preferred : has(fallback) ? fallback : fighterPath(f, 'idle');
      const actor = layers[side].actor;
      if (actor.dataset.pose !== key) {
        actor.dataset.pose = key;
        actor.src = texture(key);
      }
    }
    // Take one readiness snapshot at KO start. Never insert a late frame
    // into a fall already in progress, or play just one half of the pair.
    function hasFall(side) {
      return ['stagger','fall1','fall2','down'].every(name => has(fighterPath(fighters[side],name)));
    }
    function warmPose(f, side, name) {
      void prime(fighterPath(f,name)).then(ok => {
        if (ok && !signal.aborted) setPose(side, pose[side]);
      });
    }
    function updateBarrier(side, fighter, ended = false) {
      const element = fighterNodes[side];
      const kind = !ended && fighter.shield > 0 ? shields[side] :
        !ended && fighter.guard ? 'guard' : null;
      // Capture the displayed state. An asynchronous decode must never read
      // a future, already resolved shield amount from the engine.
      displayedBarrier[side] = kind ? { shield: fighter.shield, guard: fighter.guard } : null;
      const { back, front } = layers[side];
      const visible = !!kind && has('fx/' + kind + '-front') && has('fx/' + kind + '-back');
      element.classList.toggle('pilot-has-barrier', visible);
      if (visible && active[side] !== kind) {
        back.src = texture('fx/' + kind + '-back');
        front.src = texture('fx/' + kind + '-front');
        pivot(back, kind); pivot(front, kind);
        element.dataset.pilotBarrier = kind;
      } else if (!visible) delete element.dataset.pilotBarrier;
      front.hidden = back.hidden = !visible;
      active[side] = visible ? kind : null;
    }
    function deploy(side, skill) {
      const barrier = skillBarrier(skill);
      if (barrier && barrier !== 'guard') shields[side] = barrier;
    }
    function drawShot(slot, fx, sample) {
      let node = projectiles[slot];
      if (!sample || !has('fx/' + fx)) {
        if (node) node.hidden = true;
        return false;
      }
      if (!node) {
        node = projectiles[slot] = img('pilot-projectile');
        node.dataset.beat = String(slot+1);
        stage.append(node);
      }
      const [x,y,scale,px,py,dir,opacity,angle] = sample;
      if (node.dataset.pilotFx !== fx) {
        node.src = texture('fx/' + fx);
        node.dataset.pilotFx = fx;
        node.style.setProperty('--pilot-pivot-x', px + '%');
        node.style.setProperty('--pilot-pivot-y', py + '%');
      }
      node.style.left = x / 10 + '%';
      node.style.top = y / 5.2 + '%';
      node.style.opacity = String(opacity);
      node.style.setProperty('--pilot-dir', String(dir));
      node.style.setProperty('--pilot-scale', String(scale));
      node.style.setProperty('--shot-angle', angle + 'deg');
      node.hidden = false;
      return true;
    }
    function clearSkill() {
      projectiles.forEach(node => { node.hidden = true; });
    }
    function sound(skill, phase, opts, outcome) {
      if (!ready) return false;
      let kind = null;
      if (skill.fx === 'fireball') kind = phase === 'cast' ? 'cast' :
        outcome?.absorbed ? (outcome.damage > 0 ? 'partial' : 'block') :
          outcome?.guarded ? 'partial' : 'hit';
      else if (phase === 'deploy') kind = skillBarrier(skill);
      else if (phase === 'cast' && skillBarrier(skill)) return true; // sound is tied to barrier appearing
      const entry = FILES[kind];
      return entry ? options.audio.playSample(prefix + 'sfx/' + entry[0] + '.mp3',
        { ...opts, gain: entry[1] }) : false;
    }
    // On a fast link the large 1920 master starts downloading with the critical
    // stills, so it is usually buffered by the time the stage can show it.
    let intro = null;
    function loadIntro() {
      if (intro || signal.aborted || options.skipIntro() || document.hidden) return intro;
      const video = document.createElement('video');
      // Keep the original angle for QA/share links only when explicitly chosen.
      const requested = new URLSearchParams(root.location.search).get('introStyle');
      const plan = Intros.choose(arena, requested);
      const setSources = (paths) => {
        video.replaceChildren(...[['video/webm; codecs="vp9"', paths.webm], ['video/mp4', paths.mp4]].map(([type, path]) => {
          const source = document.createElement('source');
          source.type = type; source.src = arenaMedia(path);
          return source;
        }));
      };
      setSources(tier === 'hi' ? plan : plan.lite || plan);
      video.muted = true; video.playsInline = true; video.preload = 'auto';
      video.load();
      intro = { video, plan, setSources, lite: tier !== 'hi' || !plan.lite };
      return intro;
    }
    // Stops a preloaded movie that will never be shown (fallback art or reset).
    function dropIntro() {
      if (!intro || intro.video.isConnected) return;
      const { video } = intro;
      video.pause(); video.replaceChildren(); video.load();
    }
    function playIntro() {
      return new Promise((resolve) => {
        if (signal.aborted || options.skipIntro() || document.hidden || !loadIntro()) return resolve();
        const { video, plan } = intro;
        stage.dataset.introStyle = plan.id;
        video.className = 'pilot-intro';
        video.setAttribute('aria-hidden', 'true');
        const skip = document.createElement('button');
        skip.type = 'button'; skip.className = 'pilot-skip'; skip.textContent = '跳過開場';
        const onKey = (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          done();
        };
        const onVisibility = () => { if (document.hidden) done(); };
        let completed = false;
        let timeout;
        const done = () => {
          if (completed) return;
          completed = true;
          signal.removeEventListener('abort', done);
          document.removeEventListener('keydown', onKey, true);
          document.removeEventListener('visibilitychange', onVisibility);
          clearTimeout(timeout);
          skip.remove();
          // A movie that showed frames fades over the ready stage instead of cutting away;
          // reset, a hidden tab or reduced motion still remove it at once.
          const fade = stage.classList.contains('pilot-video-playing') && !signal.aborted && !document.hidden &&
            document.documentElement.dataset.motion !== 'reduced';
          const drop = () => { video.pause(); video.replaceChildren(); video.load(); video.remove(); };
          stage.classList.remove('pilot-video-playing');
          if (fade) {
            // The movie fades to the empty arena first; only then do the fighters step
            // in and ROUND appear, so no half-transparent movie frame doubles them.
            video.pause();
            video.classList.add('pilot-intro-out');
            stage.classList.add('pilot-handoff');
            const finish = () => { clearTimeout(timer); drop(); stage.classList.remove('pilot-handoff'); resolve(); };
            const timer = setTimeout(finish, INTRO_FADE);
            signal.addEventListener('abort', finish, { once: true });
          } else { drop(); resolve(); }
        };
        const onPlaying = () => {
          if (completed) return;
          // Keep the neutral cover above the video until it can show a frame.
          stage.classList.add('pilot-video-playing');
          clearTimeout(timeout);
          timeout = setTimeout(done, INTRO_PLAY_WAIT);
        };
        const onError = () => {
          if (intro.lite) return done();
          fallBack();
        };
        const watchSources = () => video.lastElementChild?.addEventListener('error', onError, { once: true });
        const start = () => {
          if (completed) return;
          try { void Promise.resolve(video.play()).catch(done); }
          catch { done(); }
        };
        // The master only starts once it can play through, so it never stalls mid-move;
        // if it is not buffered in time, the lighter cut gets one fresh attempt.
        const startWhenBuffered = () => {
          if (intro.lite || video.readyState >= 4) return start();
          video.addEventListener('canplaythrough', start, { once: true });
        };
        function fallBack() {
          if (completed || intro.lite) return done();
          intro.lite = true;
          video.removeEventListener('canplaythrough', start);
          intro.setSources(plan.lite || plan);
          watchSources();
          video.load();
          clearTimeout(timeout);
          timeout = setTimeout(done, INTRO_START_WAIT);
          start();
        }
        timeout = setTimeout(() => (intro.lite ? done() : fallBack()), INTRO_START_WAIT);
        video.addEventListener('playing', onPlaying, { once: true });
        video.addEventListener('ended', done, { once: true });
        video.addEventListener('error', onError);
        watchSources();
        skip.onclick = done;
        signal.addEventListener('abort', done, { once: true });
        document.addEventListener('keydown', onKey, true);
        document.addEventListener('visibilitychange', onVisibility);
        stage.append(video, skip);
        startWhenBuffered();
      });
    }
    async function prepare() {
      const keys = fighters.map(f => fighterPath(f, 'idle'));
      // Only the fast-link master is fetched alongside the stills; on slow links the
      // light cut waits, as before, so it never delays the stage itself.
      if (tier === 'hi') loadIntro();
      const critical = Promise.all([prime('stage', background), ...keys.map((k, side) => prime(k, layers[side].actor))])
        .then(r => r.every(Boolean));
      if (!(await deadline(ASSET_WAIT, critical, false)) || signal.aborted) { dropIntro(); return false; }

      // The cast packs are already present. Decode poses while the movie can
      // play, but let the movie use the network before optional FX/audio.
      fighters.forEach((f,side) => ['cast','hit','defend','ko'].forEach(p => warmPose(f,side,p)));
      ready = true;
      background.hidden = false;
      fighterNodes.forEach((el, side) => {
        setPose(side, pose[side]); layers[side].actor.hidden = false; el.classList.add('pilot-model');
      });
      await playIntro();
      if (signal.aborted) return false;
      preparation.remove();
      stage.dataset.pilot = 'ready';
      stage.dataset.arena = arena.id;
      root.document.documentElement.dataset.art = '3d';

      // Optional packs: decode only these fighters' chosen palettes. A bad frame
      // falls back independently to the original cast or idle, never blocks play.
      fighters.forEach((f,side) => {
        const variants = ['charge','follow','stagger','fall1','fall2','down','victory'];
        if (f.character.id === 'panda') variants.push('palm');
        variants.forEach(name => warmPose(f,side,name));
      });

      // Shield overlays are useful even for bear mirrors (guard), but do not
      // download the unused jelly-specific shields or sound bundle.
      const jelly = fighters.some(f => f.character.id === 'jelly');
      const bear = fighters.some(f => f.character.id === 'bear');
      const barrierWarm = (jelly ? BARRIERS : ['guard']).flatMap(k => ['back', 'front'].map(v => 'fx/' + k + '-' + v));
      const audioKinds = ['guard', ...(bear ? ['cast','hit','partial','block'] : []), ...(jelly ? ['shield','fortress'] : [])];
      barrierWarm.forEach(k => void prime(k).then(ok => {
        if (!ok || signal.aborted) return;
        displayedBarrier.forEach((shown, side) => { if (shown) updateBarrier(side,shown); });
      }));
      Art.keysFor(fighters).forEach(k => void prime('fx/' + k));
      audioKinds.forEach(k => options.audio.preloadSample(prefix + 'sfx/' + FILES[k][0] + '.mp3'));
      return true;
    }
    function dispose() {
      if (signal.aborted) return;
      lifetime.abort();
      dropIntro();
      ready = false;
      background.remove(); projectiles.forEach(node => node.remove()); preparation.remove();
      layers.forEach(part => Object.values(part).forEach(node => node.remove()));
      fighterNodes.forEach(el => { el.classList.remove('pilot-model','pilot-has-barrier'); delete el.dataset.pilotBarrier; });
      delete stage.dataset.pilot;
      delete stage.dataset.arena;
      delete stage.dataset.introStyle;
      stage.classList.remove('pilot-video-playing', 'pilot-handoff');
      root.document.documentElement.dataset.art = 'classic';
      images.clear();
    }

    return { prepare, dispose, setPose, hasFall, updateBarrier, deploy, drawShot, clearSkill, sound };
  }
  (root.BeastBrawl = root.BeastBrawl || {}).PilotArt = Object.freeze({ enabled, activate, skillBarrier, mediaTier });
})(window);
