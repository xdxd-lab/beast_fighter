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
  function reset(el) {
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

  // An opaque centre surrounded by translucent tongues of fire. The original
  // texture supplies the soft outer glow. Local +x points along the shot.
  const flame = '<path fill="#ec3913" opacity=".86" d="M-85-15Q-63-6-49-11L-61-24Q-43-22-28-17C-12-11-6-31 13-17C35-1 18 27-4 22Q-24 20-40 10L-62 10L-45 5Q-66 1-85-15Z"/>' +
    '<path fill="#ff8718" d="M-66-8Q-48 0-33-5L-42-14C-19-9-9-20 6-16C24-11 22 17 1 18Q-7 18-28 9L-21 6Q-42 5-66-8Z"/>' +
    '<path fill="#ffda38" d="M-40-4Q-25 0-9-11A14 14 0 1 1-5 13Q-20 8-40-4Z"/>' +
    '<path fill="#fffbd3" d="M-20 0L-3-8A9 9 0 1 1-3 8Z"/>';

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
    const shots = track.map((beat, slot) => {
      const vector = group(art, '');
      vector.dataset.beat = String(slot+1);
      const spark = group(art, contactRing);
      const core = fx === 'ember' || fx === 'fireball' ? group(art,flame) : null;
      return { beat, vector, spark, core };
    });
    const hitKeys = C.reactions[target.dataset.char].hit;
    actor.dataset.track = skill.id;
    layer.dataset.move = actor.dataset.char + '.' + skill.id;
    layer.dataset.phase = 'windup';
    layer.hidden = false;

    let box, goal, muzzle, reach, origin;
    function layout() {
      box = measure(stage, actor, side);
      goal = C.aim(measure(stage, target, 1-side), defended);
      muzzle = C.emitter(box, fx);
      reach = C.gap(box, goal, muzzle);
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
        Art.frame(fx, ms, hit, side, from, goal, beat, plan.duration);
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
        if (core) {
          const t = clamp((ms-beat.start)/(beat.end-beat.start));
          const dy = goal.y + beat.offset - (hit ? 0 : 97) - from.y - Math.PI*beat.rise*Math.cos(Math.PI*t);
          const dx = Math.max(1,Math.abs(goal.x-from.x));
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
      const show = hit && !support && !reduced && age >= 0 && age < 126 && (!main || defended);
      if (show) {
        const p = age/126;
        spark.style.color = defended ? '#a1efff' : 'inherit';
        place(spark, goal.x, fx === 'shockwave' ? goal.ground : goal.y+beat.offset, beat.size*(.55+1.15*p), 18+60*p, .94*(1-p));
      } else spark.style.display = 'none';
    }

    let lastBeat = 0;
    function draw(ms, reduced, high) {
      const pose = C.motion(plan.keys, ms, reach, reduced);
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
        place(cue, tip.x, tip.y, .45+t*.65, 130*t, Math.sin(t*Math.PI)*.93);
      } else cue.style.display = 'none';
      drawOrnaments?.(box, goal, ms, reduced);
      for (let i=0; i<shots.length; i++) drawShot(shots[i], i, ms, reduced, high);

      if (barrier && age >= 0 && !reduced) {
        const p = clamp(age/245);
        actor.style.setProperty('--ward-scale', String(.68+.32*p+.23*Math.sin(Math.PI*p)));
        actor.style.setProperty('--ward-opacity', String(.6+.4*p));
      }
      if (support || !hit || age < 0) return;
      if (absorbed) {
        const p = clamp(age/190);
        target.style.setProperty('--ward-scale', String(reduced ? 1 : 1-.13*Math.sin(Math.PI*p)));
        if (!target.classList.contains('has-shield')) target.style.setProperty('--ward-opacity', String(1-p));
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
  root.BeastBrawl.Sequence = Object.freeze({ create, transform, reset });
})(window);
