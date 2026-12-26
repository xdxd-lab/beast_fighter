/**
 * 3D-derived 2D rendering contract. Shared by renderer and test fixtures.
 * Each effect retains its approved asset and resolves with the engine's clock.
 */
(function (root) {
  'use strict';
  const fighterIds = Object.freeze(['bear','elephant','panda','hummingbird','orca','jelly']);
  const definition = Object.freeze({
    ember:        ['bear','travel', 0.65, 20.82,72.45, -1],
    fireball:     ['bear','travel', 1.00, 24.11,62.95, -1],
    meteor:       ['bear','drop',   1.11, 37.44,69.76, -1],
    water:        ['elephant','travel', 1.00, 43.85,56.09, 0],
    wind:         ['elephant','travel', 1.18, 50.0,91.92, 0],
    shockwave:    ['elephant','ground', 1.32, 50.0,60.68, 0],
    shadow:       ['panda','palm', 1.00, 62.57,58.1, 1],
    leaf:         ['panda','travel', 0.86, 68.85,60.15, 1],
    hammer:       ['hummingbird','strike', 0.90, 48.59,82.4, 0],
    airhammer:    ['hummingbird','travel', 1.02, 69.29,53.32, 1],
    hammerquake:  ['hummingbird','strike', 1.28, 49.57,82.17, 0],
    note:         ['orca','travel', 0.77, 56.14,51.88, 0],
    bass:         ['orca','travel', 1.10, 50.2,57.05, 0],
    heal:         ['orca','support', 1.02, 47.49,53.36, 0],
    electric:     ['jelly','travel', 0.97, 49.76,53.9, 0],
    focus:        ['shared','aura', 1.18, 50.72,85.5, 0],
  });
  const groups = new Map();
  const texture = 'data:image/webp;base64,';
  function load(group) {
    if (groups.has(group)) return groups.get(group);
    // Revision 2 adds fall1/fall2. Bump only when motion packs change.
    const suffix = group.startsWith('motion-') ? '?v=2' : '';
    const promise = fetch('assets/pilot/packs/' + group + '.json' + suffix, { credentials: 'same-origin' })
      .then(async r => {
        if (!r.ok) throw new Error('Local art pack unavailable');
        const entries = await r.json();
        if (!entries || typeof entries !== 'object' || Array.isArray(entries)) throw new Error('Bad art pack');
        return entries;
      })
      .catch(() => { groups.delete(group); return null; });
    groups.set(group, promise);
    return promise;
  }
  const readyPortraits = { entries: null };
  async function loadPortraits() { readyPortraits.entries = await load('portraits'); return !!readyPortraits.entries; }
  function portrait(character, palette) {
    const color = palette ? 'b' : 'a';
    const encoded = readyPortraits.entries?.[character.id + '-' + color];
    return safeImage(encoded);
  }
  function safeImage(value) {
    // Only an inline WebP is accepted; malformed data falls back to classic,
    // and no arbitrary URL or HTML hits the DOM.
    return typeof value === 'string' && /^[\w+/]+=*$/.test(value) ? texture + value : '';
  }
  async function asset(path) {
    if (path === 'stage') return 'assets/pilot/stage.webp';
    const [type,key] = path.split('/');
    if (!key || !['fighters','fx'].includes(type)) return '';
    const owner = type === 'fighters' ? key.split('-')[0] : definition[key]?.[0] ??
      (/^(shield|fortress)-/.test(key) ? 'jelly' : /^guard-/.test(key) ? 'shared' : null);
    if (!owner) return '';
    const group = type === 'fx' ? 'fx-' + owner :
      (/-(charge|follow|palm|stagger|fall1|fall2|down|victory)$/.test(key) ? 'motion-' : 'cast-') + owner;
    return safeImage((await load(group))?.[key]);
  }
  function keysFor(fighters) {
    const have = new Set(fighters.map(f => f.character.id).concat('shared'));
    return Object.keys(definition).filter(key => have.has(definition[key][0]));
  }
  // Both WebP and SVG consume the same positions. Standalone previews use a
  // normalised clock, live battles supply authored millisecond markers per beat.
  const preview = { start: .12, end: .69, rise: 13, size: 1, offset: 0 };
  const unit = n => Math.max(0, Math.min(1,n));
  function frame(key, time, hit, side, from, to, beat = preview, duration = 1) {
    if (!definition[key] || time < beat.start || time >= duration) return null;
    const [,kind,scale,px,py,natural] = definition[key];
    const dir = side === 0 ? 1 : -1;
    const { start, end, rise, size, offset } = beat;
    const flight = unit((time-start)/(end-start));
    const drop = kind === 'drop';
    // Missed fragments clear within two launch intervals instead of stacking
    // all five translucent rocks over the final meteor during recovery.
    const fade = drop && size < 1 ? Math.min(130, duration-end) : duration-end;
    if (time-end >= fade) return null;
    const tail = unit((time-end)/fade);
    const result = (x,y,alpha,zoom = 1,angle = 0) =>
      [x, y, scale*size*zoom, px, py, natural ? dir*natural : 1, alpha, dir*angle];

    if (kind === 'support' || kind === 'aura') {
      return result(from.x, kind === 'aura' ? from.ground : from.y-26,
        Math.min(.88, flight*2, (1-tail)*2), .6 + .4*flight + .14*tail);
    }
    if (kind === 'strike') {
      if (!hit || time < end) return null;
      return result(to.x, to.ground, (1-tail)*.93, .84 + .41*tail);
    }
    const ground = kind === 'ground';
    if (time >= end && (hit || ground)) return null;
    const startX = drop ? to.x-dir*(135-offset*3) : from.x;
    const startY = drop ? 16 : ground ? from.ground : from.y;
    // On short stages the meteor is nearly as wide as a fighter's head.
    // Clear the silhouette before MISS, then let the rock drift offstage.
    const clearance = drop ? 140 : 97;
    const targetY = ground ? to.ground : to.y + offset - (hit ? 0 : clearance);
    // Misses fly above and past the target. No terminal burst or stopped frame.
    const missX = hit ? 0 : dir*(drop ? 128*flight + 76*tail : 36*flight + 155*tail);
    const u = drop ? flight*flight : flight;
    const x = startX + (to.x-startX)*u + missX;
    const bolt = key === 'electric' ? Math.sin(u*6*Math.PI)*Math.sin(u*Math.PI)*17 : 0;
    const y = startY + (targetY-startY)*u - rise*Math.sin(Math.PI*u) + bolt + tail*(drop ? 32 : -46);
    const angle = key === 'leaf' ? 300*flight : kind === 'palm' ? offset*.65 : 0;
    return result(x,y, (size < 1 ? .73 : .95)*(1-tail), .76+.24*Math.min(1,flight*3), angle);
  }
  const api=Object.freeze({fighterIds,definition,loadPortraits,portrait,asset,keysFor,frame});
  if (typeof module === 'object' && module.exports) module.exports=api;
  else (root.BeastBrawl=root.BeastBrawl||{}).ReleaseArt=api;
})(globalThis);
