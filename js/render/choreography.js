/**
 * Battle choreography, in authored milliseconds. Motion is sampled from the session
 * clock (including hit-stop), never from the engine or a second animation clock.
 */
(function (root) {
  'use strict';

  // Source textures are right-facing squares. Muzzle and idle torso are independent.
  const anchors = {
    bear:        { charge: [.73,.32], cast: [.90,.68], torso: [.55,.60] },
    elephant:    { charge: [.72,.40], cast: [.91,.50], torso: [.53,.59] },
    panda:       { charge: [.78,.48], cast: [.84,.61], torso: [.53,.59] },
    hummingbird: { charge: [.55,.23], cast: [.82,.39], torso: [.44,.56] },
    orca:        { charge: [.66,.60], cast: [.76,.61], torso: [.57,.61] },
    jelly:       { charge: [.69,.50], cast: [.75,.58], torso: [.51,.43] },
  };
  const sole = .8532;
  const rest = [0, 0, 0, 1, 1, 0];

  // Keys: time, forward and down (% of sprite), tilt, scale X/Y, fraction of melee gap.
  // Extra beats: launch, arrival, arc height, scale, vertical offset at the target.
  // Only the final arrival reveals the precomputed outcome.
  function move(launch, contact, duration, keys, arc = 0, extras = []) {
    const beats = [...extras, [launch, contact, arc, 1, 0]].map(
      ([start, end, rise, size, offset]) => ({ start, end, rise, size, offset }));
    return { launch: beats[0].start, contact, duration, keys: [[0], ...keys, [duration]], beats };
  }

  const moves = {
    // A flick, two scouting sparks followed by a compressed fireball, a skyward lift.
    'bear.basic': move(291, 572, 842, [
      [90,-4,2,-6], [130,5,-2,6], [177,-1,0,-2], [213,4,-1,4], [250,-1,0,-3], [291,6,-2,7], [408,-2,0,-3],
    ], 16, [[130,404,29,.8,-16], [213,488,-15,.88,14]]),
    'bear.s1': move(435, 805, 1110, [
      [72,-2,1,-2,1.02,.98], [135,-7,2,-10,1.06,.94], [195,3,-1,4], [260,-5,1,-5], [310,4,-1,5],
      [390,-8,3,-11,1.08,.91], [435,8,-2,8,1.04,1.04], [524,-5,0,-6], [760,2,0,2],
    ], 12, [[195,510,68,.51,-24], [310,635,-31,.62,21]]),
    'bear.s2': move(685, 1038, 1374, [
      [150,-4,3,-7,1.09,.90], [235,-6,-2,-15,.98,1.04], [330,-6,-9,-24,.98,1.06], [620,-3,-6,-17],
      [770,7,3,14,1.08,.93], [990,3,1,6],
    ], 0, [[310,595,0,.42,-23], [380,658,0,.48,18], [449,727,0,.45,-10],
      [518,792,0,.56,24], [587,861,0,.55,-15]]),
    // Pressure recoil, alternating ear beats and a foot plant before the ground wave.
    'elephant.basic': move(411, 735, 1025, [
      [84,-2,2,-3,1.05,.94], [120,-5,1,-8,1.06,.96], [175,5,-2,4], [224,-3,1,-4], [256,3,-1,4], [332,-3,0,-4],
      [411,6,-2,8], [504,-5,1,-5], [698,1],
    ], 31, [[175,495,56,.7,-21], [256,575,7,.74,17], [332,652,48,.81,-8]]),
    'elephant.s1': move(511, 835, 1135, [
      [165,-4,1,-6,.93,1.04], [230,5,-3,5,1.12,.98], [314,-5,1,-8,.92,1.04],
      [390,8,-2,9,1.14,.98], [530,-1,1,-2],
    ], 22, [[230,548,42,.62,-31], [390,692,-18,.77,15]]),
    'elephant.s2': move(626, 1004, 1324, [
      [110,-2,2,-3], [275,-4,-13,-13,.99,1.06], [320,-4,-13,-12],
      [370,4,3,8,1.15,.85], [480,2,-1,2,.98,1.04], [610,1,1,1],
    ], 0, [[370,760,0,.53,0], [497,882,0,.74,0]]),
    // The basic and super share a texture, but never share their rhythm.
    'panda.basic': move(115, 300, 650, [
      [90,-5,2,-8,1.08,.92], [225,0,-3,12,1.08,.95,.86], [296,0,-2,8,1,1,.93],
      [365,0,2,-3,1.04,.95,.8], [507,-3,-5,-9],
    ], 13),
    'panda.s1': move(462, 789, 1080, [
      [82,-2,3,-5,1.07,.92], [130,-5,1,-13], [185,3,-2,6], [247,-1,-3,-5], [356,8,-2,12], [470,-1,0,-6],
    ], 10, [[185,490,62,.59,-27], [253,559,-34,.63,23],
      [318,627,36,.67,-13], [385,695,-8,.72,16]]),
    'panda.s2': move(744, 928, 1210, [
      [94,-4,3,-8,1.09,.9], [165,0,-3,6,1,1,.46],
      ...Array.from({ length: 6 }, (_, i) => [225+i*82,0,i%2 ? 1 : -3,i%2 ? 9 : -7,1.03,.97,i%2 ? .74 : .59]),
      [703,0,3,-13,1.1,.89,.48], [804,0,-2,8,1.04,1,.82],
      [928,0,0,7,1,1,.86], [1040,0,-6,-8,1,1,.46],
    ], 0, Array.from({ length: 6 }, (_, i) =>
      [175+i*82,341+i*82,i%2 ? -25 : 34,.56+i*.035,i%2 ? 21 : -23])),
    // A slow hammer arc, level charge and suspended dive.
    'hummingbird.basic': move(170, 435, 765, [
      [165,-4,-6,-24], [342,0,-7,-12,1,1,.66], [435,0,4,26,1.08,.91,.88],
      [526,0,0,8,1,1,.76], [675,-2,-3,-3],
    ]),
    'hummingbird.s1': move(230, 551, 913, [
      [100,-4,-4,-8], [155,-5,-1,-11], [214,-7,-5,-8], [340,0,-5,2,1.01,.99,.12], [448,0,-5,9,1.06,.96,.41],
      [551,0,-2,17,1.05,.95,.91], [660,0,-7,-10,1,1,.69],
    ], 5),
    'hummingbird.s2': move(322, 722, 1100, [
      [126,-3,4,-5,1.08,.9], [322,0,-35,-20,.96,1.06,.38], [515,0,-36,-18,1,1,.5],
      [652,0,-22,12,1,1,.75], [722,0,4,30,1.12,.85,.9], [849,0,-6,-8,1,1,.76],
    ]),
    // Three plucks, three swelling chords, sustained self-heal.
    'orca.basic': move(372, 690, 985, [
      [97,-3,-3,-9,.97,1.04], [149,4,-2,6], [210,0,1,0], [261,4,-3,5], [316,-1,-2,-2], [372,4,-3,6], [520,0,1,1],
    ], 38, [[149,468,56,.65,-27], [261,580,-16,.81,15]]),
    'orca.s1': move(457, 806, 1080, [
      [64,-1,1,-3,1.03,.96], [130,-4,-4,-10,.98,1.04], [196,4,0,6], [260,-3,-4,-5], [324,5,-1,6], [391,-4,-5,-8],
      [457,8,-2,10,1.06,1], [700,2,-3,3],
    ], 26, [[196,542,52,.58,-30], [324,677,-18,.76,23]]),
    'orca.s2': move(305, 632, 1070, [
      [145,0,3,5,1.05,.94], [305,-4,-7,-11], [530,2,-10,4,.99,1.05],
      [730,-1,-8,-5], [930,0,1,3],
    ]),
    // Four arcs, a contracting membrane and a three-tier dome.
    'jelly.basic': move(378, 609, 905, [
      [95,-2,3,-5,1.16,.81], [135,5,-4,7,.89,1.1], [233,-1,-2,-5], [326,-2,1,-3,1.08,.93], [378,5,-3,7,.93,1.07], [511,0,1,2],
    ], 9, [[135,354,37,.52,-19], [215,438,-17,.61,15], [294,523,26,.7,-9]]),
    'jelly.s1': move(203, 399, 777, [[72,0,-1,2,1.05,.97], [141,0,4,-3,.86,.92], [264,0,-4,3,.94,1.09], [399,0,-1,0,1.12,.94], [552,0,-3,0,.98,1.03]]),
    'jelly.s2': move(326, 659, 1150, [[95,0,-2,0,.97,1.04], [185,0,3,0,1.14,.82], [326,0,-9,0,.85,1.12], [520,0,-7,0,1.07,.97], [659,0,2,0,1.16,.86], [850,0,-3,0,.97,1.04]]),
    guard: move(104, 247, 605, [[86,-4,2,-8], [184,2,1,4,1.07,.92], [247,1,1,3,1.05,.96], [425,0,0,1]]),
    focus: move(212, 458, 866, [[162,0,3,0,1.05,.93], [385,0,-5,-3,.97,1.04], [522,0,-7,0,1.01,1.05], [712,0,0,2]]),
  };

  // Timing of the secondary geometry, independent of damage and projectile count.
  moves['hummingbird.s1'].acceleration = [230,340,448];
  moves['hummingbird.s2'].waves = [0,76,153];
  moves['jelly.s1'].crystals = 6;
  moves['jelly.s2'].tiers = 3;

  // fall marks the two in-between images and ground contact in authored ms.
  // Each body compresses on landing, then settles at its own rate. Recoil
  // returns to rest before the next turn, regardless of the action's tempo.
  const reactions = {
    bear: {
      hit: [[0],[36,-3,1,-3,1.08,.90],[90,-10,-4,-14],[175,-6,2,5,1.06,.93],[234,-2,-1,-2],[278]],
      fall: [202,312,440],
      ko: [[0],[144,-9,-6,-12],[312,-12,-3,-7],[440,-13,2,4,1.1,.87],[534,-13,-2,-3,.97,1.04],[662,-13,1,1,1.03,.97],[800,-13]],
    },
    elephant: {
      hit: [[0],[64,-2,1,-2,1.08,.90],[134,-5,0,-5,1.06,.96],[213,-3,0,3],[290]],
      fall: [250,385,495],
      ko: [[0],[210,-4,-1,-7],[385,-6,-1,-4],[495,-7,3,2,1.14,.84],[620,-7,0,-2],[748,-7,1,1,1.03,.96],[900,-7]],
    },
    panda: {
      hit: [[0],[32,-8,-2,-11,1.04,.96],[54,-13,-6,-18,.98,1.03],[101,-10,-3,-9],[151,-5,1,7,1.06,.92],[220]],
      fall: [176,282,385],
      ko: [[0],[118,-10,-10,-22],[282,-15,-6,-12],[385,-17,2,8,1.1,.9],[476,-15,-3,-6],[583,-14,1,2],[700,-14]],
    },
    hummingbird: {
      hit: [[0],[65,-12,-10,-22,.98,1.03],[134,-9,-6,-8],[192,-5,-1,8],[250]],
      fall: [207,348,462],
      ko: [[0],[104,-7,-14,-21],[207,-12,-14,-14],[348,-15,-9,4],[462,-16,0,1,1.08,.9],[555,-14,-2,-2],[680,-14,0,1],[840,-14]],
    },
    orca: {
      hit: [[0],[45,-3,1,-4,1.05,.93],[110,-8,-6,-12,.98,1.04],[202,-5,1,6,1.04,.96],[278]],
      fall: [224,352,484],
      ko: [[0],[164,-8,-7,-16],[352,-11,-4,-6],[484,-13,1,7,1.12,.88],[610,-15,-3,-5,.96,1.05],[738,-16,1,2],[880,-16]],
    },
    jelly: {
      hit: [[0],[70,-7,1,-6,1.20,.76],[144,-4,-5,4,.87,1.14],[207,-2,1,-2,1.06,.93],[263]],
      fall: [240,402,550],
      ko: [[0],[180,-4,-8,-4,.91,1.1],[402,-6,-5,-2,.96,1.07],[550,-7,2,3,1.18,.76],[687,-7,-4,-2,.92,1.09],[828,-7,1,1,1.05,.94],[1000,-7]],
    },
  };

  // Ground line and support points in the 352px fall2 and down renders. Keep
  // the near edge at the same depth as the standing feet. A resting hammer
  // and the bird's feet can trade support as the body rocks on impact.
  const contact = {
    bear:        { floor: 307, fall2: [[160,305]], down: [[164,306],[182,306],[293,300]] },
    elephant:    { floor: 311, fall2: [[159,313],[168,313]], down: [[168,314]] },
    panda:       { floor: 311, fall2: [[190,300],[254,298]], down: [[200,313],[215,312]] },
    hummingbird: { floor: 310, fall2: [[124,324]], down: [[86,323],[324,323]] },
    orca:        { floor: 304, fall2: [[138,301],[184,300]], down: [[205,304]] },
    jelly:       { floor: 314, fall2: [[160,308]], down: [[120,319],[239,324]] },
  };

  // The actor is mirrored after sampling, so both sides share local points.
  // Limit the descent without pulling an airborne pose toward the ground.
  // On contact, compression replaces downward travel. Keep the rebound.
  function grounded(id, body, pose) {
    const { floor, fall2, down } = contact[id];
    const points = pose === 'fall2' ? fall2 : down;
    const [x,y,angle,sx,sy] = body;
    const a = angle * Math.PI / 180;
    const dx = Math.sin(a)*sx, dy = Math.cos(a)*sy;
    const bottom = Math.max(...points.map(([u,v]) => (u-176)*dx + (v-352*sole)*dy));
    const limit = 100*((floor-bottom)/352-sole);
    const height = pose === 'fall2' ? Math.min(y, limit) : limit + Math.min(0, y);
    return [x, height, angle, sx, sy, 0];
  }

  function koPose(reaction, ms, extended, reduced) {
    const [first, second, down] = reaction.fall;
    if (reduced || ms >= down) return 'ko';
    if (extended && ms >= second) return 'fall2';
    if (extended && ms >= first) return 'fall1';
    return ms >= 80 ? 'stagger' : 'hit';
  }

  function action(id, skill) {
    return moves[id + '.' + skill] || moves[skill];
  }
  function phase(plan, ms) {
    if (ms < plan.launch * .3) return 0;
    if (ms < plan.launch) return 1;
    if (ms < plan.contact) return 2;
    return ms < plan.contact + (plan.duration - plan.contact) * .52 ? 3 : 4;
  }
  function motion(keys, ms, gap = 0, reduced = false) {
    if (reduced) return rest;
    let i = 1;
    while (i < keys.length - 1 && ms > keys[i][0]) i++;
    const a = keys[i-1], b = keys[i];
    const t = Math.max(0, Math.min(1, (ms-a[0]) / (b[0]-a[0])));
    const p = t*t*(3-2*t);
    const out = rest.map((base,j) => (a[j+1] ?? base)*(1-p) + (b[j+1] ?? base)*p);
    out[0] += gap * out[5];
    return out;
  }

  // Project a local point through the exact translate / rotate / scale used by CSS.
  // box.w/h are the same square expressed in the stage's two different units.
  function point(box, uv, pose = rest) {
    const [x,y,tilt,sx,sy] = pose;
    const a = tilt * Math.PI / 180;
    const u = (uv[0]-.5)*sx, v = (uv[1]-sole)*sy;
    return {
      x: box.x + box.dir*box.w*(x/100 + u*Math.cos(a) - v*Math.sin(a)),
      y: box.ground + box.h*(y/100 + u*Math.sin(a) + v*Math.cos(a)),
      ground: box.ground,
    };
  }
  function aim(box, defended, palms = false) {
    const uv = anchors[box.id].torso;
    // The paw lands on the near shoulder, leaving the two faces apart.
    if (defended) return point(box, [.79, .54]);
    return point(box, palms ? [.67, uv[1]] : uv);
  }
  function emitter(box, fx, pose = 'cast') {
    if (pose === 'charge' && !box.classic) return anchors[box.id].charge;
    if (pose === 'palm' && !box.classic) return [.685,.545];
    if (fx === 'shockwave') return [.63, sole];
    if (fx === 'shadow') return [.74,.61];
    if (fx === 'wind') return [.65,.36];
    if (fx === 'meteor') return [.79,.27];
    if (box.classic) return [.72,.55];
    return anchors[box.id].cast;
  }
  function gap(box, target, uv, hit = true) {
    // Leave room for the outstretched hammer or bamboo on a whiff.
    // Only keys with a melee advance consume this distance.
    const margin = hit ? .05 : .52;
    return Math.max(0, (target.x-box.x)*box.dir / box.w - (uv[0]-.5) - margin) * 100;
  }

  // Reserve space above the pivot for the raised hammer and move label.
  // Scale the whole ascent so the bird keeps moving through the apex.
  function diveLift(box) {
    return Math.max(0, Math.min(1, (box.ground / box.h - .89) / .36));
  }

  const api = Object.freeze({ diveLift, moves, reactions, action, phase, koPose, grounded, motion, point, aim, emitter, gap, sole });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.BeastBrawl = root.BeastBrawl || {}).Choreography = api;
})(globalThis);
