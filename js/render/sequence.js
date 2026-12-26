/** Presentation only. Reuse SVG groups for a whole action, even when a WebP is late. */
(function (root) {
  'use strict';
  const { Choreography: C, ReleaseArt: Art, Sprites } = root.BeastBrawl;
  const clamp = n => Math.max(0, Math.min(1,n));
  const svgNS = 'http://www.w3.org/2000/svg';

  // Layout coordinates exclude the entrance, active pose and camera transforms.
  function measure(stage, el, side) {
    const classic = !el.classList.contains('pilot-model');
    const size = classic ? el.querySelector('.fighter-figure').offsetWidth : el.offsetWidth;
    const foot = el.offsetTop + el.offsetHeight - (classic ? size*(1-C.sole) : size*.05);
    const sx = 1000 / Math.max(stage.clientWidth,1), sy = 520 / Math.max(stage.clientHeight,1);
    return { x: (el.offsetLeft+el.offsetWidth/2)*sx, ground: foot*sy,
      w: size*sx, h: size*sy, id: el.dataset.char, dir: side ? -1 : 1, classic };
  }

  function transform(el, side, pose) {
    const [x,y,angle,sx,sy] = pose;
    const dir = side ? -1 : 1;
    el.style.setProperty('--body-motion',
      `translate(${dir*x}%,${y}%) rotate(${dir*angle}deg) scale(${sx},${sy})`);
  }
  // A low, ground-locked pressure ring. Its origin follows the body's
  // horizontal slide but never the vertical bounce or rotation.
  function landing(el, side, body, age, reduced) {
    if (reduced || age < 0 || age >= 245) {
      el.style.removeProperty('--landing-ring');
      el.style.removeProperty('--landing-alpha');
      return;
    }
    const t = age/245;
    const x = (side ? -1 : 1)*body[0];
    el.style.setProperty('--landing-ring', `translateX(${x}%) scale(${.28+.74*t*(2-t)})`);
    el.style.setProperty('--landing-alpha', String(.78*(1-t)*(1-t)));
  }
  function reset(el) {
    el.style.removeProperty('--landing-ring');
    el.style.removeProperty('--landing-alpha');
    el.style.removeProperty('--body-motion');
    el.style.removeProperty('--ward-scale');
    el.style.removeProperty('--ward-opacity');
    el.classList.remove('shield-hit');
    delete el.dataset.track;
  }

  function group(parent, markup) {
    const node = document.createElementNS(svgNS, 'g');
    node.innerHTML = markup;
    node.style.display = 'none';
    parent.append(node);
    return node;
  }
  function place(node, x, y, size, angle, opacity) {
    node.style.display = '';
    node.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${size})`);
    node.setAttribute('opacity', opacity);
  }

  // A small anticipation cue at the moving emitter. The two larger barriers
  // grow up from the floor instead of covering the caster with another sprite.
  const focusRing = '<circle r="29" fill="currentColor" opacity=".17"/>' +
    '<circle r="28" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="34 10"/>' +
    '<path d="M-42 0H-21M21 0H42M0 -42V-21M0 21V42" stroke="white" stroke-width="2"/>' +
    '<circle r="10" fill="white" opacity=".68"/>';
  const contactRing = '<circle r="26" fill="none" stroke="currentColor" stroke-width="4"/>' +
    '<path d="M0 -43V-21M0 21V43M-43 0H-21M21 0H43" stroke="white" stroke-width="5" stroke-linecap="round"/>';

  // Mirror the asymmetric thumb and wrist on alternate strikes.
  const paw = `<g stroke="#235747" stroke-opacity=".77" stroke-width="2.1" fill="#ceff96" fill-opacity=".59">
    <path d="M-35-9Q-17-7-13-15C-3-27 13-16 10-5Q7 0 11 7C14 20 2 24-9 17Q-19 10-36 14L-21 2Z"/>
    <ellipse cx="10" cy="-21" rx="7" ry="6"/>
    <ellipse cx="21" cy="-9" rx="8" ry="7"/>
    <ellipse cx="22" cy="8" rx="8" ry="7"/>
    <ellipse cx="10" cy="22" rx="7" ry="6"/>
    <ellipse cx="-19" cy="20" rx="9" ry="6" transform="rotate(28 -19 20)"/>
    </g><path d="M-18 1Q-4-14 3-7Q-4-8-10 1Z" fill="white"/>`;
  const palmFlash = '<path fill="#fffbd7" d="M-48 0L-10-6L-20-30L1-12L21-39L11-8L42-4L12 4L28 28L3 12L-12 35L-9 10Z"/>';
  // Share the paint servers across the volley. Only the outer fire fades,
  // keeping the core visible against the light snow and theater backdrops.
  const firePaint = `<defs>
    <linearGradient id="flameTail">
      <stop stop-color="#ff5720" stop-opacity="0"/>
      <stop offset=".54" stop-color="#ff5010" stop-opacity=".66"/>
      <stop offset="1" stop-color="#ffac19" stop-opacity=".34"/>
    </linearGradient>
    <radialGradient id="flameHead">
      <stop stop-color="#fffde4"/><stop offset=".32" stop-color="#fff6a1"/>
      <stop offset=".54" stop-color="#ffbe26"/><stop offset=".76" stop-color="#ff6212" stop-opacity=".88"/>
      <stop offset="1" stop-color="#f1370a" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
  const flame = `<path fill="url(#flameTail)" d="M-98-19Q-60-1-42-10L-62-26C-28-10-15-31 6-19C33-6 19 26-7 21Q-48 7-74 17L-46 4Q-72 1-98-19Z"/>
    <ellipse rx="32" ry="28" fill="url(#flameHead)"/>
    <path fill="#ffdc49" opacity=".8" d="M-66-6Q-32 4-8-10L0 11Q-34 9-66-6Z"/>
    <path fill="#fffbd3" d="M-24 1L-3-8A9 9 0 1 1-3 8Z"/>`;

  // Draw in units of the fighter's width, so a narrow stage cannot
  // stretch the arc or move the leading edge away from the hand.
  function chargeTrail(art, fiery) {
    const tail = group(art, `<path fill="currentColor" opacity=".52"
      d="M-70-23Q-48-2-23-11C-5-18 9-12 9 0C9 17-9 15-24 6Q-37-1-55 5L-40-3Q-60-6-70-23Z"/>
      <path fill="#fffadd" opacity=".86" d="M-43-7Q-24 1-9-5C7-11 10 10-7 7Z"/>
      <circle cx="-43" cy="10" r="2.5" fill="currentColor"/>
      <circle cx="-57" cy="-4" r="1.7" fill="#fff"/>`);
    tail.dataset.ornament = 'charge-tail';
    if (fiery) tail.style.color = '#ff771c';
    return (box, tip, ms, progress) => {
      if (!tip) {
        if (!tail.style.display) tail.style.display = 'none';
        return;
      }
      const t = clamp((progress-.27)/.73);
      const size = (.18+.82*t)/310;
      const tilt = (fiery ? 73 : 26)+10*Math.sin(ms*.035);
      tail.style.display = t > 0 ? '' : 'none';
      tail.setAttribute('transform', `translate(${tip.x} ${tip.y}) scale(${box.dir*box.w*size} ${box.h*size}) rotate(${tilt})`);
      tail.setAttribute('opacity', clamp(t*3));
    };
  }

  // Only build these layers once the HUD has revealed contact. A surviving
  // shield ripples. Exhaustion adds a fissure and fragments, even on an
  // exact block where the last shield point also prevents all HP damage.
  function wardImpact(art, broken) {
    const root = group(art,'');
    root.dataset.ornament = 'ripple';
    const rings = [0,1].map(() => group(root,
      '<ellipse rx="14" ry="33" stroke="#95eeff" stroke-width="2.2" fill="#67d9ff" fill-opacity=".08"/>' +
      '<path d="M-10-21Q-20 0-10 21" stroke="white" stroke-width="2.5" fill="none"/>'));
    const cracks = broken && group(root,
      '<path d="M-9-60L3-41L-4-28L2-14L0 0L-8 15L1 29L-4 42L3 56M0 0L13 7L23 3M-4-28L-17-32L-24-46M-8 15L-22 23L-28 38M1 29L15 38" fill="none" stroke="#efffff" stroke-linejoin="round" stroke-width="2"/>');
    if (cracks) cracks.dataset.ornament = 'fracture';
    const shards = broken ? Array.from({length:6}, () => group(root,
      '<path d="M-4 0L1-10L5 4L-2 7Z" fill="#9aeaff" fill-opacity=".73" stroke="#f0ffff"/><path d="M1-10L-2 7L-4 0Z" fill="white"/>')) : [];
    return (box, goal, age, reduced) => {
      root.style.display = reduced || age >= 230 ? 'none' : '';
      if (root.style.display) return;
      root.setAttribute('transform', `translate(${goal.x} ${goal.y}) scale(${box.dir*box.w/230} ${box.h/230})`);
      rings.forEach((ring,i) => {
        const t = clamp((age-i*42)/175);
        place(ring, 4*t, 0, .32+1.92*t, 0, age < i*42 ? 0 : 1-t);
      });
      if (!broken) return;
      place(cracks, 0, 0, .38+.75*clamp(age/54), 0, 1-clamp((age-80)/115));
      shards.forEach((shard,i) => {
        const t = clamp((age-36-i*4)/170);
        const angle = (i+.5)*Math.PI/3;
        place(shard, Math.cos(angle)*(23+39*t)-14*t, Math.sin(angle)*(30+52*t)+28*t*t,
          .86+.35*t, i*63+130*t, t ? 1-t*t : 0);
      });
    };
  }

  // Geometry in sprite percentages stays circular even on a narrow stage.
  function ornaments(art, plan, barrier, hit) {
    const count = plan.crystals || plan.tiers || (plan.waves ? (hit ? plan.waves.length : 0) : barrier ? 1 : 0);
    if (!count) return null;
    const markup = plan.crystals ?
      '<path d="M0 -9L5 0L0 9L-5 0Z" fill="#7eeaff" fill-opacity=".56" stroke="#e4fcff"/><path d="M0-8V8L4 0Z" fill="white" opacity=".75"/>' :
      plan.waves ?
      '<ellipse rx="48" ry="10" fill="none" stroke="#ffdb7b" stroke-width="2.5"/><ellipse rx="44" ry="8" fill="none" stroke="#fff6cc" stroke-dasharray="10 4"/>' :
      plan.tiers ?
      '<path d="M-48 0Q-46-41 0-41Q46-41 48 0Q0 16-48 0Z" fill="#7eeaff" fill-opacity=".08" stroke="#bdecff"/><ellipse rx="48" ry="9" fill="none" stroke="#f4ffff" stroke-dasharray="15 4"/>' :
      '<path d="M0 -34L28-22Q26 15 0 33Q-26 15-28-22Z" fill="#8acbff" fill-opacity=".19" stroke="#d3f8ff" stroke-width="1.8"/>';
    const parent = group(art,'');
    parent.dataset.ornament = plan.crystals ? 'crystal' : plan.waves ? 'wave' : plan.tiers ? 'dome' : 'guard';
    const pieces = Array.from({ length: count }, () => group(parent,markup));
    return (box, goal, ms, reduced) => {
      if (reduced || ms < plan.launch) { parent.style.display = 'none'; return; }
      const age = ms-plan.contact;
      const t = clamp((ms-plan.launch)/(plan.contact-plan.launch));
      const fade = 1-clamp(age/255);
      const x = plan.waves ? goal.x : box.x;
      const y = plan.waves ? goal.ground : box.ground;
      parent.style.display = '';
      parent.setAttribute('transform', `translate(${x} ${y}) scale(${box.w/100} ${box.h/100})`);
      pieces.forEach((piece,i) => {
        if (plan.crystals) {
          const a = Math.PI*2*i/count + (1-t)*.85*box.dir;
          const r = 49-15*t+5*(1-fade);
          place(piece, Math.cos(a)*r, -36+Math.sin(a)*r*.92, .4+.64*t, a*180/Math.PI+90, fade*clamp(t*3));
        } else if (plan.waves) {
          const p = clamp((age-plan.waves[i])/218);
          place(piece, 0, 0, .33+p*1.45, 0, p > 0 ? 1-p : 0);
        } else if (plan.tiers) {
          const p = clamp(t*2-i*.5);
          place(piece, 0, -6-i*14*p, (.56+.66*p)*(1-.14*i), 0, p*fade*.85);
        } else {
          place(piece, box.dir*26, -34, .45+.55*t, 0, t*fade);
        }
      });
    };
  }

  function create(dom, pilot, side, outcome, plan, particles) {
    const { stage, fighters } = dom;
    const { layer, art, callout } = dom.sequence;
    const actor = fighters[side], target = fighters[1-side];
    const { skill, hit, absorbed, damage } = outcome;
    const support = outcome.kind !== 'attack';
    const defended = absorbed > 0 || target.classList.contains('guarding');
    const fullBlock = absorbed > 0 && damage === 0;
    const barrier = skill.type === 'shield' || skill.type === 'guard';
    const fx = skill.fx;
    const track = barrier ? [] : plan.beats;
    const drawOrnaments = ornaments(art, plan, barrier, hit);
    const cue = group(art, focusRing);
    const drawTail = !support && chargeTrail(art, actor.dataset.char === 'bear');
    let drawWard;
    const palms = fx === 'shadow' && skill.id === 's2';
    const fire = fx === 'ember' || fx === 'fireball';
    if (fire) art.insertAdjacentHTML('beforeend', firePaint);
    const shots = track.map((beat, slot) => {
      const vector = group(art, '');
      vector.dataset.beat = String(slot+1);
      const spark = group(art, palms && !defended ? palmFlash : contactRing);
      const core = fire || palms ? group(art, fire ? flame : paw) : null;
      return { beat, vector, spark, core };
    });
    const hitKeys = C.reactions[target.dataset.char].hit;
    actor.dataset.track = skill.id;
    layer.dataset.move = actor.dataset.char + '.' + skill.id;
    layer.dataset.phase = 'windup';
    layer.hidden = false;

    let box, opponent, goal, muzzle, reach, origin;
    function layout() {
      box = measure(stage, actor, side);
      opponent = measure(stage, target, 1-side);
      goal = C.aim(opponent, defended, palms);
      muzzle = C.emitter(box, fx);
      reach = C.gap(box, goal, muzzle, hit);
      origin = C.aim(box, false);
      shots.forEach((shot,i) => {
        const pose = C.motion(plan.keys, shot.beat.start, reach);
        const tip = fx === 'shadow' && i%2 ? C.emitter(box,fx,'palm') : muzzle;
        shot.from = support ? origin : C.point(box, tip, pose);
      });
    }
    layout();
    const observer = root.ResizeObserver && new ResizeObserver(layout);
    observer?.observe(stage);

    // Draw the same flight in both renderers. The optional image may finish
    // decoding at any point, without re-starting the clip or revealing its result.
    function drawShot(shot, slot, ms, reduced, high) {
      const { beat, vector, spark, from, core } = shot;
      const main = slot === shots.length-1;
      const point = reduced && !main ? null :
        Art.frame(fx, ms, hit, side, from, goal, beat, plan.duration, reduced ? null : opponent);
      if (point && reduced) {
        // Give a static skill cue instead of sweeping across the viewport.
        point[0] = support ? origin.x : (origin.x + goal.x)/2;
        point[1] = origin.y;
        point[6] = .68;
        point[7] = 0;
      }
      const rendered = pilot?.drawShot(slot, fx, point);
      if (core) core.style.display = 'none';
      if (point) {
        const [x,y,scale,,,,opacity,angle] = point;
        if (!rendered) {
          if (!vector.firstChild) vector.innerHTML = Sprites.localEffect(side, skill);
          place(vector, x, y, scale, angle, opacity);
        } else vector.style.display = 'none';
        if (palms && !reduced) {
          const hand = slot % 2 ? -1 : 1;
          const r = scale / 215;
          core.style.display = '';
          core.setAttribute('transform', `translate(${x} ${y}) scale(${box.dir*box.w*r} ${hand*box.h*r}) rotate(-17)`);
          core.setAttribute('opacity', Math.min(.96, opacity*1.23));
        } else if (fire) {
          const t = clamp((ms-beat.start)/(beat.end-beat.start));
          const dy = hit ? goal.y + beat.offset - from.y - Math.PI*beat.rise*Math.cos(Math.PI*t)
            : Art.missSlope(from, opponent, beat, t);
          const dx = Math.max(1,Math.abs(goal.x-from.x) + (hit ? 0 : 36));
          const slope = reduced ? 0 : Math.atan2(dy*box.w,dx*box.h)*180/Math.PI;
          const pulse = reduced ? 0 : .045*Math.sin((ms-beat.start)*.043);
          const r = scale*(1+pulse)/250;
          core.style.display = '';
          core.setAttribute('transform', `translate(${x} ${y}) scale(${box.dir*box.w*r} ${box.h*r}) rotate(${slope})`);
          core.setAttribute('opacity', Math.min(1, opacity*1.2 + pulse));
        }
        if (!reduced && high && !support && ms < beat.end) particles.trail(fx, x, y);
      } else vector.style.display = 'none';

      // Preliminary contacts never invoke the engine, HUD, stats or hit-stop.
      const age = ms-beat.end;
      const flash = palms && !defended;
      const lifetime = flash ? 76 : 126;
      const show = hit && !support && !reduced && age >= 0 && age < lifetime && (!main || (defended && !absorbed));
      if (show) {
        const p = age/lifetime;
        spark.style.color = defended ? '#a1efff' : 'inherit';
        place(spark, goal.x, fx === 'shockwave' ? goal.ground : goal.y+beat.offset, beat.size*(.55+1.15*p), 18+60*p, .94*(1-p));
      } else spark.style.display = 'none';
    }

    let lastBeat = 0;
    function draw(ms, reduced, high) {
      const pose = C.motion(plan.keys, ms, reach, reduced);
      if (fx === 'hammerquake' && pose[1] < 0) pose[1] *= C.diveLift(box);
      transform(actor, side, pose);
      const age = ms-plan.contact;
      const launches = plan.beats.filter(b => b.start <= ms).length;
      if (lastBeat !== launches) {
        lastBeat = launches;
        layer.dataset.beat = String(launches);
      }
      if (!support && !reduced && ms < plan.launch) {
        const tip = C.point(box, C.emitter(box,fx,'charge'), pose);
        const t = ms/plan.launch;
        drawTail(box, tip, ms, t);
        place(cue, tip.x, tip.y, .45+t*.65, 130*t, Math.sin(t*Math.PI)*.93);
      } else {
        cue.style.display = 'none';
        if (drawTail) drawTail(box);
      }
      drawOrnaments?.(box, goal, ms, reduced);
      for (let i=0; i<shots.length; i++) drawShot(shots[i], i, ms, reduced, high);

      if (barrier && age >= 0 && !reduced) {
        const p = clamp(age/245);
        actor.style.setProperty('--ward-scale', String(.68+.32*p+.23*Math.sin(Math.PI*p)));
        actor.style.setProperty('--ward-opacity', String(.6+.4*p));
      }
      if (support || !hit || age < 0) return;
      if (absorbed) {
        const broken = !target.classList.contains('has-shield');
        if (!drawWard && !reduced) drawWard = wardImpact(art, broken);
        drawWard?.(box, goal, age, reduced);
        const p = clamp(age/190);
        target.style.setProperty('--ward-scale', String(reduced ? 1 : 1-.13*Math.sin(Math.PI*p)));
        if (broken) target.style.setProperty('--ward-opacity', String(reduced ? 0 : 1-p));
      }
      if (!fullBlock) transform(target, 1-side, C.motion(hitKeys, age, 0, reduced));
    }
    function clear() {
      observer?.disconnect();
      reset(actor);
      reset(target);
      pilot?.clearSkill();
      art.replaceChildren();
      art.style.removeProperty('color');
      layer.hidden = true;
      delete layer.dataset.move;
      delete layer.dataset.beat;
      delete layer.dataset.phase;
      callout.textContent = '';
    }
    return { draw, clear, get goal() { return goal; } };
  }
  root.BeastBrawl.Sequence = Object.freeze({ create, transform, landing, reset });
})(window);
