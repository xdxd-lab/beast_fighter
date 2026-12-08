'use strict';
/**
 * Locks seeded battle results to the v10.5.0 baseline (787ad69).
 * Polishing work must not change what a given seed plays out: any change to
 * rules, numbers, CPU choices or RNG draw order changes this digest.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const Engine = require('../js/core/engine.js');
const { CHARACTERS, UTILITY_SKILLS } = require('../js/data/roster.js');

const BASELINE = { battles: 720, actions: 12599, digest: 'dcc277536bfcc9c38d7918f2fff55565bb77b69076dccfe531afe8ff302b7444' };

function playAll() {
  const hash = createHash('sha256');
  let battles = 0, actions = 0;
  for (const a of CHARACTERS) {
    for (const b of CHARACTERS) {
      for (let k = 0; k < 20; k++) {
        const st = Engine.createBattle({ characters: [a, b], palettes: [0, 1], rng: Engine.createRng(5000 + k * 7919) });
        while (!st.ended && st.round < 400) {
          Engine.startRound(st);
          if (Engine.checkWinner(st) !== null) break;
          const acts = [0, 1].map((s) => Engine.cpuChooseAction(st, s, UTILITY_SKILLS));
          for (const side of Engine.resolveTurnOrder(st, acts)) {
            if (Engine.checkWinner(st) !== null) break;
            const o = Engine.resolveAction(st, side, acts[side]);
            actions++;
            const f = st.fighters.map((x) => [x.hp, x.mp, x.shield, x.weaken, x.slow, x.stun ? 1 : 0, x.guard ? 1 : 0]);
            hash.update(JSON.stringify([st.round, side, o.skill.id, o.hit, o.crit, o.damage, f]));
          }
          Engine.endRound(st);
        }
        hash.update(`end:${a.id}:${b.id}:${k}:${st.winner}:${st.round};`);
        battles++;
      }
    }
  }
  return { battles, actions, digest: hash.digest('hex') };
}

test('seeded CPU battles replay exactly as in v10.5.0 (720 battles)', () => {
  assert.deepEqual(playAll(), BASELINE);
});

if (require.main === module) console.log(playAll());
