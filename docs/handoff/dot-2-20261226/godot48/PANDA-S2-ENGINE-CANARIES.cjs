/* Dot#2 handoff archival test, 2026-12-26 Asia/Taipei.
 * v10.7.0 baseline: f8ece18d9e2deff994c58bfe020303ce2253d3f4.
 * Run from any directory: node path/to/PANDA-S2-ENGINE-CANARIES.cjs
 * Isolates engine output for a future presentation-only seven-afterimage experiment;
 * does not claim that the visual effect, a Godot export, or a mobile benchmark exists.
 */
'use strict';
const Roster = require('../../../../js/data/roster.js');
const Engine = require('../../../../js/core/engine.js');

const cases = [
  ['普通', [.10,.60,.50], false, 0, [true,false,36,0,92,0]],
  ['防禦', [.10,.60,.50], true, 0, [true,false,20,0,108,0]],
  ['暴擊', [.10,.10,.50], false, 0, [true,true,54,0,74,0]],
  ['未命中', [.98], false, 0, [false,false,0,0,128,0]],
  ['護盾全擋', [.10,.60,.50], false, 100, [true,false,0,36,128,64]],
  ['護盾部分吸收', [.10,.60,.50], false, 10, [true,false,26,10,102,0]]
];
const panda = Roster.CHARACTERS.find(x => x.id === 'panda');
const jelly = Roster.CHARACTERS.find(x => x.id === 'jelly');
const skill = panda.skills.find(x => x.id === 's2');
for (const [label,seq,guard,shield,want] of cases) {
  let draws = 0;
  const rng = () => {
    if(draws === seq.length) throw Error('額外 RNG：'+label);
    return seq[draws++];
  };
  const state = Engine.createBattle({characters:[panda,jelly], palettes:[0,0], rng});
  Object.assign(state.fighters[1],{guard,shield});
  const hit = Engine.resolveAction(state, 0, skill);
  const actual = [hit.hit,hit.crit,hit.damage,hit.absorbed,state.fighters[1].hp,state.fighters[1].shield];
  if (JSON.stringify(actual) !== JSON.stringify(want) || state.fighters[0].mp !== 71 ||
      state.stats[0].actions !== 1 || draws !== seq.length) throw Error('輸出不符：'+label+' '+JSON.stringify(actual));
}
console.log('PASS 6/6: one action, one debit and one outcome for panda/s2.');
