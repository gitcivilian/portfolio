(function (root) {
  'use strict';
  const clamp = (value, low, high) => Math.min(high, Math.max(low, Number(value) || 0));
  const ease = value => { const t = clamp(value, 0, 1); return t * t * (3 - 2 * t); };
  const follow = (value, target, elapsed) => value + (target - value) * (1 - Math.exp(-elapsed * 11));

  function init(document, window) {
    const container = document.getElementById('workshop-scene');
    if (!container || !window.WorkshopScene) return;
    container.innerHTML = window.WorkshopScene;
    const get = id => document.getElementById(id);
    const target = { angle: 0, sun: 20, reach: 45 };
    const visual = { ...target };
    const wheel = get('lab-water-wheel');
    const sun = get('lab-sun-position');
    const arm = get('lab-arm-upper');
    const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    let frame = null;
    let lastTime = null;
    let visible = true;
    let tending = false;
    let tendElapsed = 0;
    let gesture = null;
    const suppressedClicks = new WeakSet();

    function status(text) { if (get('workshop-status').textContent !== text) get('workshop-status').textContent = text; }
    function rotate(id, degrees, x = 0, y = 0) { get(id).setAttribute('transform', `rotate(${degrees.toFixed(2)} ${x} ${y})`); }
    function rotatePoint(point, degrees, origin) {
      const radians = degrees * Math.PI / 180;
      const x = point.x - origin.x, y = point.y - origin.y;
      return { x: origin.x + x * Math.cos(radians) - y * Math.sin(radians), y: origin.y + x * Math.sin(radians) + y * Math.cos(radians) };
    }
    function paint() {
      rotate('lab-water-wheel', visual.angle);
      rotate('lab-gear-large', -visual.angle * 2);
      rotate('lab-gear-small', visual.angle * 3);
      rotate('lab-solar-panel', visual.sun * .14, 606, 155);
      sun.setAttribute('transform', `translate(${(visual.sun * 1.1).toFixed(2)} ${(Math.abs(visual.sun) * .32).toFixed(2)})`);
      get('lab-water-stream').setAttribute('stroke-dashoffset', (-visual.angle * .18).toFixed(2));
      get('lab-river-flow').setAttribute('stroke-dashoffset', (-visual.angle * .18).toFixed(2));

      const progress = clamp(tendElapsed / 2200, 0, 1);
      const approach = !tending ? 0 : progress < .32 ? ease(progress / .32) : progress < .68 ? 1 : 1 - ease((progress - .68) / .32);
      const upper = -17 + visual.reach * .33 + approach * 18;
      const forearm = -upper * .8 + approach * 8;
      rotate('lab-arm-upper', upper, 515, 402);
      rotate('lab-arm-forearm', forearm, 470, 288);
      const tip = rotatePoint(rotatePoint({ x: 592, y: 265 }, forearm, { x: 470, y: 288 }), upper, { x: 515, y: 402 });
      const drop = clamp((progress - .34) / .34, 0, 1);
      const travel = ease(drop);
      const x = tip.x + (646 - tip.x) * travel, y = tip.y + (369 - tip.y) * travel;
      get('lab-water-drop').setAttribute('transform', `translate(${(x - 646).toFixed(2)} ${(y - 314).toFixed(2)})`);
      get('lab-water-drop').setAttribute('opacity', tending && drop > 0 && drop < 1 ? Math.sin(drop * Math.PI).toFixed(3) : '0');
    }
    function pending() { return ['angle', 'sun', 'reach'].some(key => Math.abs(visual[key] - target[key]) > .02); }
    function snap() { Object.assign(visual, target); paint(); }
    function stopFrames() { if (frame !== null) window.cancelAnimationFrame(frame); frame = null; lastTime = null; }
    function canAnimate() { return !reduced.matches && visible && !document.hidden && (tending || pending()); }
    function tick(now) {
      frame = null;
      if (!canAnimate()) { lastTime = null; return; }
      const elapsed = lastTime === null ? 0 : clamp((now - lastTime) / 1000, 0, .05);
      lastTime = now;
      for (const key of ['angle', 'sun', 'reach']) visual[key] = follow(visual[key], target[key], elapsed);
      if (tending) {
        tendElapsed += elapsed * 1000;
        if (tendElapsed >= 2200) { tending = false; tendElapsed = 0; finishWatering(); }
      }
      paint();
      if (canAnimate()) frame = window.requestAnimationFrame(tick);
      else { snap(); lastTime = null; }
    }
    function syncFrames() {
      if (reduced.matches) { stopFrames(); snap(); return; }
      if (!canAnimate()) { stopFrames(); return; }
      if (frame === null) { lastTime = null; frame = window.requestAnimationFrame(tick); }
    }
    function semantics() {
      sun.setAttribute('aria-valuenow', String(target.sun));
      sun.setAttribute('aria-valuetext', `${target.sun} degrees; drag or use arrow keys to move the sun`);
      arm.setAttribute('aria-valuenow', String(target.reach));
      arm.setAttribute('aria-valuetext', `${target.reach} percent reach; press Enter to tend the plant`);
      syncFrames();
    }
    const parts = { water: wheel, sun, robot: arm };
    function discover(part) {
      parts[part].dataset.discovered = 'true';
      if (container.classList.contains('is-blooming') || !Object.values(parts).every(node => node.dataset.discovered)) return;
      container.classList.add('is-blooming');
      get('workbench-instructions').textContent = 'The workshop is humming, and the plant has bloomed.';
      status('The plant has bloomed.');
    }
    function explore(part) {
      if (part !== 'robot') discover(part);
      container.dispatchEvent(new window.CustomEvent('workshop:explore', { detail: { part } }));
    }
    function finishWatering() {
      container.classList.add('is-tended');
      status('A little care. Something grows.');
      discover('robot');
    }
    function turn(amount = 60) { status('One turn sets the gears in motion.'); explore('water'); target.angle += amount; syncFrames(); }
    function moveSun() { status('A little shift in the sunlight.'); explore('sun'); target.sun = target.sun < -10 ? 20 : target.sun < 40 ? 55 : -40; semantics(); }
    function tend() {
      explore('robot');
      if (tending) return;
      if (reduced.matches) { finishWatering(); return; }
      tending = true;
      tendElapsed = 0;
      status('The robot lends the seedling a hand.');
      syncFrames();
    }
    function sliderSemantics(node, label, low, high) {
      node.setAttribute('role', 'slider'); node.setAttribute('tabindex', '0'); node.setAttribute('aria-label', label);
      node.setAttribute('aria-valuemin', String(low)); node.setAttribute('aria-valuemax', String(high));
    }
    wheel.setAttribute('aria-label', 'Water wheel: drag to turn, or press Enter to spin the gears');
    sliderSemantics(sun, 'Sun: drag or use arrow keys to move; Enter changes its position', -70, 70);
    sliderSemantics(arm, 'Robot arm: drag or use arrow keys to move; Enter tends the seedling', 0, 100);
    [wheel, sun, arm].forEach(node => node.setAttribute('aria-describedby', 'workbench-instructions'));
    wheel.addEventListener('click', () => { if (!suppressedClicks.has(wheel)) turn(); });
    sun.addEventListener('click', () => { if (!suppressedClicks.has(sun)) moveSun(); });
    arm.addEventListener('click', () => { if (!suppressedClicks.has(arm)) tend(); });
    wheel.addEventListener('keydown', event => {
      if (['Enter', ' ', 'ArrowRight', 'ArrowLeft'].includes(event.key)) { event.preventDefault(); turn(event.key === 'ArrowLeft' ? -15 : event.key === 'ArrowRight' ? 15 : 60); }
    });
    function keyboardSlider(node, key, part, low, high, activate) {
      node.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); return; }
        const delta = ['ArrowRight', 'ArrowUp'].includes(event.key) ? 3 : ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -3 : 0;
        if (!delta && event.key !== 'Home' && event.key !== 'End') return;
        event.preventDefault();
        explore(part);
        target[key] = event.key === 'Home' ? low : event.key === 'End' ? high : clamp(target[key] + delta, low, high);
        if (part === 'robot') { tending = false; tendElapsed = 0; }
        semantics();
      });
    }
    keyboardSlider(sun, 'sun', 'sun', -70, 70, moveSun);
    keyboardSlider(arm, 'reach', 'robot', 0, 100, tend);

    function scenePoint(event) {
      const svg = container.querySelector('svg');
      const rect = svg.getBoundingClientRect();
      const [x, y, width, height] = svg.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);
      return { x: x + (event.clientX - rect.left) * width / (rect.width || width), y: y + (event.clientY - rect.top) * height / (rect.height || height) };
    }
    function clearGesture() {
      const active = gesture; gesture = null;
      if (!active) return;
      delete active.node.dataset.dragging;
      if (active.node.hasPointerCapture?.(active.pointer)) active.node.releasePointerCapture(active.pointer);
    }
    function bindDrag(node, kind) {
      node.addEventListener('pointerdown', event => {
        if (gesture || event.isPrimary === false || (event.button && event.button !== 0)) return;
        event.preventDefault();
        const point = scenePoint(event);
        gesture = { node, kind, pointer: event.pointerId, point, value: kind === 'sun' ? target.sun : target.reach, bearing: Math.atan2(point.y - 327, point.x - 153), moved: false };
        if (kind === 'robot') { tending = false; tendElapsed = 0; }
        node.dataset.dragging = 'true'; node.focus({ preventScroll: true });
        if (node.setPointerCapture) node.setPointerCapture(event.pointerId);
        status({ water: 'Follow the wheel around its center.', sun: 'Move the sunlight across the sky.', robot: 'Move the arm gently up or down.' }[kind]);
        syncFrames();
      });
      node.addEventListener('pointermove', event => {
        if (!gesture || gesture.node !== node || event.pointerId !== gesture.pointer) return;
        const point = scenePoint(event);
        if (Math.hypot(point.x - gesture.point.x, point.y - gesture.point.y) > 3) gesture.moved = true;
        if (kind === 'water') {
          const bearing = Math.atan2(point.y - 327, point.x - 153);
          let delta = (bearing - gesture.bearing) * 180 / Math.PI;
          if (delta > 180) delta -= 360; if (delta < -180) delta += 360;
          gesture.bearing = bearing; target.angle += delta;
        } else {
          const delta = kind === 'sun' ? (point.x - gesture.point.x) / 1.1 : (gesture.point.y - point.y) * .55;
          target[kind === 'sun' ? 'sun' : 'reach'] = Math.round(clamp(gesture.value + delta, kind === 'sun' ? -70 : 0, kind === 'sun' ? 70 : 100));
        }
        semantics();
      });
      function release(event) {
        if (!gesture || gesture.node !== node || event.pointerId !== gesture.pointer) return;
        if (gesture.moved) { suppressedClicks.add(node); window.setTimeout(() => suppressedClicks.delete(node), 0); }
        if (gesture.moved && event.type === 'pointerup') explore(kind);
        clearGesture();
      }
      node.addEventListener('pointerup', release); node.addEventListener('pointercancel', release); node.addEventListener('lostpointercapture', release);
    }
    bindDrag(wheel, 'water'); bindDrag(sun, 'sun'); bindDrag(arm, 'robot');
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearGesture(); syncFrames(); });
    if (reduced.addEventListener) reduced.addEventListener('change', () => { tending = false; tendElapsed = 0; syncFrames(); });
    if ('IntersectionObserver' in window) {
      new window.IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        if (!visible) { clearGesture(); tending = false; tendElapsed = 0; paint(); }
        syncFrames();
      }, { threshold: .05 }).observe(container);
    }
    paint(); semantics();
  }
  root.WorkshopMotion = { init };
  if (typeof module !== 'undefined' && module.exports) module.exports = { init };
  if (typeof document !== 'undefined') init(document, root);
})(typeof window !== 'undefined' ? window : globalThis);
