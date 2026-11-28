(function () {
  'use strict';

  if (!window.requestAnimationFrame) return;
  const canPin = Boolean(window.CSS?.supports('overflow', 'clip'));
  const toggle = document.getElementById('motion-mode');
  const preferenceKey = 'portfolio-scroll-mode';
  let flat = false;
  try { flat = window.localStorage.getItem(preferenceKey) === 'flat'; } catch {}
  const header = document.querySelector('.site-header');
  const runs = [...document.querySelectorAll('[data-axis]')].map(root => {
    const rail = root.querySelector('.axis-rail');
    return { root, rail, items: [...rail.children], opening: root.dataset.axis === 'opening', start: 0 };
  });
  const clamp = value => Math.max(0, Math.min(1, value));
  const length = value => `${value.toFixed(2)}px`;
  const osMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let dirty = true;
  let queued = false;
  let cameraY;
  let lastFrame;

  function layout() {
    const top = Math.ceil(header.getBoundingClientRect().height) + 4;
    const height = window.innerHeight - top;
    for (const run of runs) {
      const { root, items, opening } = run;
      const width = root.clientWidth;
      run.enabled = false;
      const controls = root.querySelector('.gallery-controls');
      if (controls) controls.hidden = true;
      const enable = !flat && canPin && width > 0 && height >= (opening ? 400 : 240) && (!opening || width >= 750);
      root.classList.toggle('is-sideways', !flat && !opening);
      root.classList.toggle('is-flight', enable);
      root.classList.toggle('is-compact', enable && height < 620);
      if (!enable) continue;

      const gap = opening ? Math.max(40, width * .1) : width > 640 ? 46 : 25;
      const panel = opening ? width : Math.min(500, width * (width > 640 ? .67 : .81));
      root.style.setProperty('--axis-panel', length(panel));
      root.style.setProperty('--axis-gap', length(gap));
      root.style.setProperty('--axis-header', length(top));
      root.style.setProperty('--axis-window', length(height));
      if (items.some(item => item.offsetHeight > height - 40)) {
        root.classList.remove('is-flight');
        continue;
      }
      root.classList.remove('is-sideways');
      if (controls) controls.hidden = false;

      const distance = (panel + gap) * (items.length - 1);
      const lead = height * .08;
      const travel = distance * (opening ? .85 : .78);
      const tail = height * .18;
      root.style.setProperty('--axis-run', length(height + lead + travel + tail));
      Object.assign(run, { enabled: true, top, height, width, panel, gap, distance, lead, travel });
    }
    for (const run of runs) {
      if (run.enabled) run.start = run.root.getBoundingClientRect().top + window.scrollY - run.top;
    }
  }

  function paint(scroll) {
    for (const run of runs) {
      if (!run.enabled) continue;
      const { rail, items, opening, start, width, height, panel, gap, distance, lead, travel } = run;
      const fraction = clamp((scroll - start - lead) / travel);
      if (fraction === run.fraction && !dirty) continue;
      run.fraction = fraction;
      const beat = fraction * (items.length - 1);
      if (!opening) reflectGallery(run, Math.round(beat));
      const between = Math.sin(Math.PI * (beat % 1));
      const arc = Math.sin(fraction * Math.PI * (opening ? 1 : 3));
      rail.style.setProperty('--axis-x', length((width - panel) / 2 - fraction * distance));
      rail.style.setProperty('--axis-y', length(arc * Math.min(opening ? 58 : 43, height * .10)));
      rail.style.setProperty('--axis-dolly', length(-between * (opening ? 120 : 155)));
      rail.style.setProperty('--axis-bank', `${opening ? 0 : (arc * between * -4.5).toFixed(2)}deg`);
      run.root.style.setProperty('--axis-light-x', `${(50 - arc * between * 17).toFixed(2)}%`);
      items.forEach((item, index) => {
        const offset = index - beat;
        const depth = clamp(Math.abs(offset));
        const direction = Math.sign(offset);
        if (opening) item.style.setProperty('--opening-clarity', (1 - depth ** 3).toFixed(3));
        item.style.setProperty('--panel-z', length(-depth * (opening ? 510 : 435)));
        item.style.setProperty('--panel-y', length(direction * depth * Math.min(opening ? 127 : 116, height * .19)));
        item.style.setProperty('--panel-turn', `${opening ? 0 : direction * depth * -37}deg`);
        // Keep the incoming card above neighboring cards where perspectives overlap.
        item.style.setProperty('--panel-layer', String(Math.round(100 * (1 - depth))));
      });
    }
  }

  function update(timestamp) {
    queued = false;
    if (document.hidden) return;
    if (dirty) layout();
    const target = window.scrollY;
    const inPassage = runs.some(run => run.enabled && target >= run.start - 24 && target <= run.start + run.lead + run.travel + run.height * .18);
    if (dirty || !inPassage || osMotion?.matches || !Number.isFinite(timestamp) || !Number.isFinite(cameraY)) {
      cameraY = target;
    } else {
      const elapsed = Math.min(32, Math.max(8, timestamp - (lastFrame ?? timestamp - 16)));
      const delta = target - cameraY;
      cameraY = Math.abs(delta) < .5 || Math.abs(delta) > window.innerHeight ? target : cameraY + delta * (1 - Math.exp(-elapsed / 52));
    }
    lastFrame = timestamp;
    paint(cameraY);
    dirty = false;
    if (cameraY !== target) schedule();
  }

  function schedule() {
    if (queued || document.hidden) return;
    queued = true;
    window.requestAnimationFrame(update);
  }

  function invalidate() {
    dirty = true;
    schedule();
  }

  function refreshPreference() {
    toggle.hidden = false;
    toggle.textContent = flat ? 'Enable 3D scrolling' : 'Use simple scrolling';
    document.documentElement.dataset.axisMode = flat ? 'flat' : '3d';
    document.dispatchEvent(new Event('axis-mode-change'));
    dirty = true;
    update();
  }

  toggle.addEventListener('click', () => {
    flat = !flat;
    try { window.localStorage.setItem(preferenceKey, flat ? 'flat' : '3d'); } catch {}
    refreshPreference();
  });

  for (const run of runs) {
    run.root.addEventListener('wheel', event => {
      if (!run.enabled || event.ctrlKey || !event.cancelable || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      const first = run.start + run.lead;
      const last = first + run.travel;
      const y = window.scrollY;
      if (y < run.start || y > last + run.height * .18) return;
      const dx = event.deltaX * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? run.width : 1);
      const target = Math.max(run.start, Math.min(last + run.height * .18, Math.max(y, dx > 0 ? first : run.start) + dx));
      if (target === y) return;
      event.preventDefault();
      window.scrollTo({ top: target, behavior: 'instant' });
      paint(target);
    }, { passive: false });
    run.root.addEventListener('focusin', event => {
      if (!run.enabled || !event.target.matches(':focus-visible')) return;
      const index = run.items.findIndex(item => item.contains(event.target));
      if (index < 0) return;
      const item = event.target.getBoundingClientRect();
      const frame = run.root.querySelector('.axis-window').getBoundingClientRect();
      if (item.left >= frame.left && item.right <= frame.right && item.top >= run.top && item.bottom <= window.innerHeight) return;
      const target = run.start + run.lead + run.travel * index / (run.items.length - 1);
      window.scrollTo({ top: target, behavior: 'instant' });
      cameraY = target;
      paint(target);
    });
  }

  // A horizontal gesture drags the pinned gallery; a tap still opens the project.
  const gallery = runs.find(run => !run.opening);
  const galleryWindow = gallery.root.querySelector('.axis-window');
  const galleryCount = galleryWindow.querySelector('.gallery-count');
  const steps = [...galleryWindow.querySelectorAll('[data-gallery-step]')];
  function reflectGallery(run, index) {
    if (index === run.index) return;
    run.index = index;
    galleryCount.textContent = `${index + 1} / ${run.items.length}`;
    steps[0].setAttribute('aria-disabled', String(index === 0));
    steps[1].setAttribute('aria-disabled', String(index === run.items.length - 1));
  }
  steps.forEach(button => button.addEventListener('click', () => {
    if (!gallery.enabled || button.getAttribute('aria-disabled') === 'true') return;
    const index = gallery.index + Number(button.dataset.galleryStep);
    const target = gallery.start + gallery.lead + gallery.travel * index / (gallery.items.length - 1);
    window.scrollTo({ top: target, behavior: 'instant' });
    cameraY = target;
    paint(target);
  }));
  let drag;
  let ignoreClickUntil = 0;
  galleryWindow.addEventListener('pointerdown', event => {
    ignoreClickUntil = 0;
    if (!gallery.enabled || event.isPrimary === false || event.button !== 0 || event.target.closest('input, a, .gallery-controls')) return;
    const scroll = window.scrollY;
    if (scroll < gallery.start || scroll > gallery.start + gallery.lead + gallery.travel + gallery.height * .18) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, scroll, moving: false };
  });
  galleryWindow.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!gallery.enabled) { endGalleryDrag(event); return; }
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moving) {
      if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { drag = null; return; }
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
      drag.moving = true;
      gallery.root.classList.add('is-dragging');
      galleryWindow.setPointerCapture?.(event.pointerId);
    }
    if (event.cancelable) event.preventDefault();
    const first = gallery.start + gallery.lead;
    const last = first + gallery.travel;
    const baseline = Math.max(first, Math.min(last, drag.scroll));
    const target = Math.max(first, Math.min(last, baseline - dx * gallery.travel / gallery.distance));
    window.scrollTo({ top: target, behavior: 'instant' });
    cameraY = target;
    paint(target);
  });
  function endGalleryDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    if (drag.moving) ignoreClickUntil = window.performance.now() + 300;
    drag = null;
    gallery.root.classList.remove('is-dragging');
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => galleryWindow.addEventListener(type, endGalleryDrag));
  galleryWindow.addEventListener('pointerleave', event => { if (drag && !drag.moving) endGalleryDrag(event); });
  galleryWindow.addEventListener('click', event => {
    if (event.detail === 0 || window.performance.now() > ignoreClickUntil) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', invalidate);
  window.addEventListener('pageshow', invalidate);
  document.addEventListener('visibilitychange', invalidate);
  if ('ResizeObserver' in window) {
    const observer = new window.ResizeObserver(invalidate);
    observer.observe(header);
    runs.forEach(run => run.items.forEach(item => observer.observe(item)));
  }
  // Establish track heights before the browser can land on a deep link.
  refreshPreference();
})();
