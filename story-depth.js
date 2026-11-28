(function () {
  'use strict';

  const stage = document.querySelector('.story-depth');
  if (!stage || !window.matchMedia || !window.requestAnimationFrame) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const staticMode = () => motion.matches || document.documentElement.dataset.axisMode === 'flat';
  const frames = [...stage.querySelectorAll('.depth-frame')];
  const chapters = ['home', 'work', 'about', 'contact'].map(id => document.getElementById(id));
  const end = document.querySelector('.page-ending');
  const header = document.querySelector('.site-header');
  const flight = document.getElementById('future-airspace');
  const water = document.getElementById('ocean-landscape');
  const viewpoints = [58, 49, 53, 46, 54];
  const hues = [31, 44, 74, 112, 158];
  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (from, to, amount) => from + (to - from) * amount;
  const smooth = value => value * value * (3 - 2 * value);
  let pending = null;
  let geometry;

  function measure() {
    const scroll = window.scrollY;
    const viewport = window.innerHeight;
    const home = chapters[0].getBoundingClientRect();
    const shore = end.getBoundingClientRect();
    const headerHeight = header.getBoundingClientRect().height;
    const shoreStart = scroll + shore.top - viewport;
    const shoreEnd = scroll + shore.bottom - viewport;
    const stops = [0, ...chapters.slice(1).map(chapter => scroll + chapter.getBoundingClientRect().top - headerHeight)];
    // Leave room for the final approach even when a tall viewport shows contact and shore together.
    stops[3] = Math.min(stops[3], Math.max(stops[2] + 1, shoreEnd - viewport * .24));
    stops.push(shoreEnd);
    geometry = { stops, shoreStart, shoreEnd, flightEnd: Math.max(viewport * .6, scroll + home.bottom - headerHeight) };
  }

  function paint() {
    pending = null;
    if (staticMode() || document.hidden) return;
    if (!geometry) measure();
    const { stops, shoreStart, shoreEnd, flightEnd } = geometry;
    const scroll = window.scrollY;
    const chapter = Math.min(stops.length - 2, stops.reduce((index, stop, i) => scroll >= stop ? i : index, 0));
    const progress = clamp((scroll - stops[chapter]) / Math.max(1, stops[chapter + 1] - stops[chapter]));
    const hue = mix(hues[chapter], hues[chapter + 1], smooth(progress));
    stage.style.setProperty('--depth-focus', `${mix(viewpoints[chapter], viewpoints[chapter + 1], smooth(progress)).toFixed(2)}%`);
    stage.style.setProperty('--depth-haze', `hsl(${hue.toFixed(1)} 30% 27%)`);
    stage.style.setProperty('--depth-rib-color', `hsl(${hue.toFixed(1)} 39% 59%)`);

    frames.forEach((frame, index) => {
      const phase = (chapter + progress + (index + .5) / frames.length) % 1;
      const visibility = smooth(clamp(phase / .28)) * smooth(clamp((1 - phase) / .23));
      frame.style.setProperty('--rib-z', `${mix(-1900, 490, phase).toFixed(1)}px`);
      frame.style.setProperty('--rib-opacity', (visibility * .53).toFixed(3));
    });

    const lift = smooth(clamp(scroll / flightEnd));
    flight.style.setProperty('--flight-scale', (1 + lift * .85).toFixed(3));
    flight.style.setProperty('--flight-x', `${(lift * 96).toFixed(1)}px`);
    flight.style.setProperty('--flight-y', `${(-lift * 64).toFixed(1)}px`);
    const dive = smooth(clamp((scroll - shoreStart) / Math.max(1, shoreEnd - shoreStart)));
    water.style.setProperty('--dive-scale', (1 + dive * .24).toFixed(3));
    water.style.setProperty('--dive-y', `${(-dive * 20).toFixed(1)}px`);
    stage.classList.add('is-ready');
  }

  function schedule() {
    if (pending === null && !staticMode() && !document.hidden) pending = window.requestAnimationFrame(paint);
  }

  function invalidate() {
    geometry = undefined;
    schedule();
  }

  function syncMotion() {
    if (staticMode()) {
      if (pending !== null) window.cancelAnimationFrame(pending);
      pending = null;
      stage.classList.remove('is-ready');
      for (const name of ['--flight-scale', '--flight-x', '--flight-y']) flight.style.removeProperty(name);
      for (const name of ['--dive-scale', '--dive-y']) water.style.removeProperty(name);
    } else invalidate();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', invalidate);
  window.addEventListener('pageshow', invalidate);
  document.addEventListener('visibilitychange', invalidate);
  document.addEventListener('axis-mode-change', syncMotion);
  if ('ResizeObserver' in window) {
    const observer = new window.ResizeObserver(invalidate);
    [header, end, ...document.querySelectorAll('main > *')].forEach(element => observer.observe(element));
  }
  if (motion.addEventListener) motion.addEventListener('change', syncMotion);
  else motion.addListener?.(syncMotion);
  syncMotion();
})();
