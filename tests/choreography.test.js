'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { CHARACTERS, UTILITY_SKILLS } = require('../js/data/roster.js');
const Art = require('../js/render/release-art.js');
const C = require('../js/render/choreography.js');

const lineup = CHARACTERS.flatMap(c => c.skills.map(skill => [c.id, skill]))
  .concat(UTILITY_SKILLS.map(skill => ['bear', skill]));
const shots = {
  bear: [3,3,6], elephant: [4,3,3], panda: [1,5,7],
  hummingbird: [1,1,1], orca: [3,3,1], jelly: [4,1,1],
};

test('the 32 clips use distinct tracks and ordered release/contact markers', () => {
  const tracks = new Set();
  for (const [id,skill] of lineup) {
    const plan = C.action(id,skill.id);
    const label = id + '.' + skill.id;
    assert.ok(plan, label);
    tracks.add(plan.keys);
    const i = ['basic','s1','s2'].indexOf(skill.id);
    assert.equal(plan.beats.length, i < 0 ? 1 : shots[id][i], label);
    assert.equal(plan.beats[0].start, plan.launch);
    assert.equal(plan.beats.at(-1).end, plan.contact);
    assert.equal(plan.beats.at(-1).size,1);
    for (const [n,beat] of plan.beats.entries()) {
      assert.ok(beat.start < beat.end && beat.end < plan.duration, label);
      if (n) {
        assert.ok(beat.start > plan.beats[n-1].start, label);
        assert.ok(beat.end > plan.beats[n-1].end, label);
      }
    }
    assert.equal(C.phase(plan,0),0);
    assert.equal(C.phase(plan,plan.launch-1),1);
    assert.equal(C.phase(plan,plan.launch),2);
    assert.equal(C.phase(plan,plan.contact),3);
    assert.equal(C.phase(plan,plan.duration),4);
    assert.deepEqual(C.motion(plan.keys,plan.duration,180),[0,0,0,1,1,0]);
  }
  for (const c of CHARACTERS) {
    for (const skill of UTILITY_SKILLS) assert.equal(C.action(c.id,skill.id), C.moves[skill.id]);
    tracks.add(C.reactions[c.id].hit);
    tracks.add(C.reactions[c.id].ko);
  }
  assert.equal(tracks.size,32);
  for (const keys of tracks) {
    assert.ok(keys.every(([ms],n) => n===0 ? ms===0 : ms > keys[n-1][0]));
    for (let ms=0; ms<=keys.at(-1)[0]; ms+=17) {
      assert.ok(C.motion(keys,ms,140).every(Number.isFinite));
      assert.deepEqual(C.motion(keys,ms,140,true),[0,0,0,1,1,0]);
    }
  }
});

test('hammer and shield layers remain secondary to one engine outcome', () => {
  assert.equal(C.moves['hummingbird.s1'].acceleration.length,3);
  assert.equal(C.moves['hummingbird.s2'].waves.length,3);
  assert.equal(C.moves['jelly.s1'].crystals,6);
  assert.equal(C.moves['jelly.s2'].tiers,3);
  assert.notEqual(C.action('panda','basic'),C.action('panda','s2'));
  assert.ok(C.action('panda','s2').contact <= 1000);
});

test('moving emitter, torso and ward mirror in non-square stage space', () => {
  for (const [id,skill] of lineup) {
    const left = { id, x:247, ground:436, w:244, h:276, dir:1 };
    const right = { ...left, x:753, dir:-1 };
    const plan = C.action(id,skill.id);
    const tip = C.emitter(left,skill.fx);
    const front = C.aim(right,true);
    assert.ok(front.x < C.aim(right,false).x);
    const reach = C.gap(left,front,tip);
    for (const { start } of plan.beats) {
      const motion = C.motion(plan.keys,start,reach);
      const a = C.point(left,tip,motion), b = C.point(right,tip,motion);
      assert.ok(Math.abs(a.x+b.x-1000) < 1e-8);
      assert.equal(a.y,b.y);
    }
  }
  assert.deepEqual(C.emitter({id:'panda'},'shadow','palm'),[.685,.545]);
});

test('all flights converge on their authored contact and disappear on a hit', () => {
  const from = { x:366, y:321, ground:439 }, to = { x:714, y:282, ground:444 };
  for (const [id,skill] of lineup) {
    if (!['travel','palm','drop','ground'].includes(Art.definition[skill.fx]?.[1])) continue;
    const plan = C.action(id,skill.id);
    for (const beat of plan.beats) {
      const sample = (t, hit) => Art.frame(skill.fx,t,hit,0,from,to,beat,plan.duration);
      assert.equal(sample(beat.start-1,true),null);
      assert.ok(sample(beat.start,true).every(Number.isFinite));
      const last = sample(beat.end-.001,true);
      assert.ok(Math.abs(last[0]-to.x)<.02,skill.fx);
      assert.ok(Math.abs(last[1]-(skill.fx==='shockwave'?to.ground:to.y+beat.offset))<.02);
      assert.equal(sample(beat.end,true),null);
      if (skill.fx !== 'shockwave') assert.ok(sample(beat.end,false)[0] > to.x);
      assert.equal(sample(plan.duration,false),null);
    }
  }
});

test('every volley mirrors its flight and miss path, including each meteor lane', () => {
  const from = { x:332, y:313, ground:439 }, to = { x:718, y:287, ground:444 };
  const mirror = p => ({ ...p, x:1000-p.x });
  for (const [id,skill] of lineup) {
    const plan = C.action(id,skill.id);
    for (const beat of plan.beats) {
      for (const hit of [true,false]) {
        for (const ms of [beat.start, (beat.start+beat.end)/2, beat.end-1, beat.end+48]) {
          const left = Art.frame(skill.fx,ms,hit,0,from,to,beat,plan.duration);
          const right = Art.frame(skill.fx,ms,hit,1,mirror(from),mirror(to),beat,plan.duration);
          const label = id + '.' + skill.id + ' at ' + ms;
          if (!left || !right) {
            assert.equal(left,right,label);
            continue;
          }
          assert.ok(Math.abs(left[0]+right[0]-1000) < 1e-8,label);
          assert.equal(left[1],right[1],label);
          assert.equal(left[6],right[6],label);
        }
      }
    }
  }
});

test('missed meteor fragments fade separately before the final pass', () => {
  const plan = C.action('bear','s2');
  const from = { x:332, y:313 }, to = { x:718, y:287 };
  const sample = (beat,ms) => Art.frame('meteor',ms,false,0,from,to,beat,plan.duration);
  for (const beat of plan.beats.slice(0,-1)) {
    const first = sample(beat,beat.end), later = sample(beat,beat.end+64);
    assert.ok(later[0] > first[0] && later[1] >= first[1]);
    assert.ok(later[6] < first[6]);
    assert.equal(sample(beat,plan.contact),null);
  }
  // At 640×288 the 462×162 stage needs ~55px of horizontal clearance
  // for the rock and the target's head, even before the fade begins.
  const main = sample(plan.beats.at(-1),plan.contact);
  assert.ok((main[0]-to.x)*462/1000 >= 55);
  assert.ok((to.y-main[1])*162/520 >= 40);
});

test('motion packs contain both palettes of transparent 352px WebPs', () => {
  for (const { id } of CHARACTERS) {
    const pack = require('../assets/pilot/packs/motion-' + id + '.json');
    const names = ['charge','follow','stagger','fall1','fall2','down','victory'];
    if (id === 'panda') names.push('palm');
    for (const palette of ['a','b']) {
      for (const name of names) {
        const key = [id,palette,name].join('-');
        const data = Buffer.from(pack[key],'base64');
        assert.equal(data.toString('ascii',8,16),'WEBPVP8X',key);
        assert.ok(data[20] & 16,key);
        assert.equal(data.readUIntLE(24,3)+1,352,key);
        assert.equal(data.readUIntLE(27,3)+1,352,key);
      }
    }
  }
});

test('seven palms stop at the near shoulder or shield without crowding the face', () => {
  const plan = C.moves['panda.s2'];
  for (const dir of [1, -1]) {
    const panda = { id:'panda', x:500-dir*245, ground:420, w:270, h:320, dir };
    const elephant = { ...panda, id:'elephant', x:500+dir*245, dir:-dir };
    const goal = C.aim(elephant,false,true);
    const shield = C.aim(elephant,true);
    assert.deepEqual(C.aim(elephant,true,true), shield);
    assert.ok((goal.x-shield.x)*dir > 0);
    assert.ok((C.aim(elephant,false).x-goal.x)*dir > 0);
    const tip = C.emitter(panda,'shadow');
    const reach = C.gap(panda,goal,tip);
    for (let ms=plan.launch; ms<=plan.contact; ms+=8) {
      const pose = C.motion(plan.keys,ms,reach);
      const face = C.point(panda,[.66,.36],pose);
      assert.ok((elephant.x-face.x)*dir > .32*elephant.w);
    }
    for (const beat of plan.beats) {
      const from = C.point(panda,tip,C.motion(plan.keys,beat.start,reach));
      const [x,y] = Art.frame('shadow',beat.end-1,true,dir===1 ? 0 : 1,from,goal,beat,plan.duration);
      assert.ok(Math.abs(x-goal.x)<3 && Math.abs(y-goal.y-beat.offset)<3);
    }
  }
});

test('missed lunges stop short, and the dive fits the available headroom', () => {
  const short = { ground:437, h:411 };
  const lift = C.diveLift(short);
  assert.ok(lift > 0 && lift < 1);
  assert.ok(short.ground - short.h*(.36*lift + .89) >= -1e-8);
  assert.equal(C.diveLift({ ground:437, h:256 }),1);
  for (const [id,skill] of lineup) {
    const plan = C.action(id,skill.id);
    if (!plan.keys.some(key => key[6])) continue;
    for (const dir of [1,-1]) {
      const actor = { ...short, id, w:280, dir, x:500-dir*260 };
      const defender = { ...actor, id:'jelly', dir:-dir, x:500+dir*260 };
      const goal = C.aim(defender,false,skill.id==='s2' && id==='panda');
      const tip = C.emitter(actor,skill.fx);
      const hit = C.gap(actor,goal,tip), miss = C.gap(actor,goal,tip,false);
      assert.ok(miss < hit && miss >= 0);
      for (let ms=0; ms<plan.duration; ms+=8) {
        const body = C.motion(plan.keys,ms,miss);
        const front = C.point(actor,tip,body);
        assert.ok((defender.x-front.x)*dir > .32*defender.w, id + '.' + skill.id);
      }
    }
  }
});

test('missed palms dissolve locally and ranged volleys clear the head on both sides', () => {
  for (const [id,skill] of lineup) {
    const kind = Art.definition[skill.fx]?.[1];
    if (kind !== 'palm' && kind !== 'travel') continue;
    const plan = C.action(id,skill.id);
    for (const dir of [1,-1]) {
      const box = { id:'jelly', x:500+dir*260, w:280, h:411, ground:437, dir:-dir };
      const goal = C.aim(box,false,kind==='palm');
      const from = { x:500-dir*160, y:320 };
      for (const beat of plan.beats) {
        const sample = (ms,hit=false) => Art.frame(skill.fx,ms,hit,dir===1 ? 0 : 1,
          from,goal,beat,plan.duration,box);
        const before = sample(beat.end-1);
        assert.equal(sample(beat.end,true),null);
        assert.ok(Math.abs(sample(beat.end-.001,true)[0]-goal.x)<.01);
        if (kind==='palm') {
          assert.ok((box.x-before[0])*dir > box.w*.48);
          assert.ok(before[6] < .02);
          assert.equal(sample(beat.end),null);
        } else {
          assert.ok(before[1] < box.ground - .8*box.h);
          assert.ok((sample(beat.end)[0]-goal.x)*dir > 0);
          if (beat.size < 1) assert.equal(sample(plan.contact),null);
        }
      }
    }
  }
});

test('six falls land on compression and keep pose order at all tempos', () => {
  const landings = new Set();
  for (const { id } of CHARACTERS) {
    const reaction = C.reactions[id];
    const [first, second, down] = reaction.fall;
    landings.add(down);
    assert.ok(80 < first && first < second && second < down && down < 900);
    const atContact = C.motion(reaction.ko, down);
    assert.ok(atContact[3] > 1 && atContact[4] < 1, id);
    assert.deepEqual(C.motion(reaction.ko, 1220).slice(1), [0,0,1,1,0]);
    for (const tempo of [1,1.5,2,4]) {
      for (const extended of [true,false]) {
        const poses = new Set();
        for (let frame=0; frame*tempo*1000/60 < 1220; frame++) {
          const ms = frame*tempo*1000/60;
          poses.add(C.koPose(reaction, ms, extended, false));
          assert.equal(C.koPose(reaction, ms, extended, true), 'ko');
        }
        assert.deepEqual([...poses], extended ?
          ['hit','stagger','fall1','fall2','ko'] : ['hit','stagger','ko']);
      }
    }
  }
  assert.equal(landings.size, 6);
});

test('fall correction leaves airborne poses alone and follows the mirrored landing support', () => {
  for (const { id } of CHARACTERS) {
    const reaction = C.reactions[id];
    const airborne = C.motion(reaction.ko, reaction.fall[1]);
    const adjusted = C.grounded(id, airborne, 'fall2');
    assert.ok(adjusted[1] <= airborne[1], id);
    if (id === 'panda' || id === 'hummingbird') assert.deepEqual(adjusted, airborne);
    for (let ms = reaction.fall[2]; ms <= 1220; ms += 8) {
      const pose = C.motion(reaction.ko, ms);
      const landed = C.grounded(id, pose, 'down');
      assert.ok(landed.every(Number.isFinite));
      assert.deepEqual(landed.slice(2), pose.slice(2));
      assert.equal(landed[0], pose[0]);
      assert.ok(Math.abs(landed[1]) < 10);
    }
  }
  // The hammer and the feet sit at opposite ends of the sprite. Project
  // both through CSS space at impact, after the rebound, and at rest.
  for (const dir of [-1, 1]) {
    const box = { x:500, ground:400, w:352, h:352, dir };
    for (const ms of [462,680,840]) {
      const pose = C.grounded('hummingbird', C.motion(C.reactions.hummingbird.ko, ms), 'down');
      const feet = [86,324].map(x => C.point(box,[x/352,323/352],pose).y);
      assert.ok(Math.abs(Math.max(...feet) - (400 + 310 - 352*C.sole)) < .01);
    }
  }
});
