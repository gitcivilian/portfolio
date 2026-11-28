const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const root = path.resolve(__dirname, '..');

function loadDepth(t, reduced = false) {
  const dom = new JSDOM(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), { runScripts: 'outside-only' });
  t.after(() => dom.window.close());
  const { window } = dom;
  const { document } = window;
  const frames = new Map();
  const bounds = { home: [100, 700], work: [1050, 2800], about: [2900, 3700], contact: [4400, 4850] };
  let next = 0;
  let preferenceChanged;
  let layoutChanged;
  let hidden = false;
  const preference = { matches: reduced, addEventListener: (_, listener) => { preferenceChanged = listener; } };
  window.matchMedia = () => preference;
  window.requestAnimationFrame = callback => { frames.set(++next, callback); return next; };
  window.cancelAnimationFrame = id => frames.delete(id);
  window.ResizeObserver = class { constructor(callback) { layoutChanged = callback; } observe() {} };
  Object.defineProperty(window, 'innerHeight', { value: 900 });
  Object.defineProperty(document, 'hidden', { get: () => hidden });
  Object.entries(bounds).forEach(([id, edges]) => {
    document.getElementById(id).getBoundingClientRect = () => ({ top: edges[0] - window.scrollY, bottom: edges[1] - window.scrollY });
  });
  document.querySelector('.site-header').getBoundingClientRect = () => ({ height: 100 });
  document.querySelector('.page-ending').getBoundingClientRect = () => ({ top: 4900 - window.scrollY, bottom: 5400 - window.scrollY });
  window.eval(fs.readFileSync(path.join(root, 'story-depth.js'), 'utf8'));
  return {
    document, bounds, frames, layoutChanged,
    flush() { for (const [id, callback] of frames) { frames.delete(id); callback(); } },
    scroll(y) { window.scrollY = y; window.dispatchEvent(new window.Event('scroll')); },
    reduce(value) { preference.matches = value; preferenceChanged(); },
    hide(value) { hidden = value; document.dispatchEvent(new window.Event('visibilitychange')); }
  };
}

test('scroll moves scenery through depth and reverses without changing the layout or anchors', t => {
  const scene = loadDepth(t);
  const { document } = scene;
  const stage = document.querySelector('.story-depth');
  const ribs = [...stage.querySelectorAll('.depth-frame')];
  const [far, , near] = ribs;
  const flight = document.getElementById('future-airspace');
  const water = document.getElementById('ocean-landscape');
  const z = rib => parseFloat(rib.style.getPropertyValue('--rib-z'));
  scene.flush();
  assert.equal(stage.getAttribute('aria-hidden'), 'true');
  assert.equal(stage.querySelector('a, button, [tabindex]'), null);
  assert.ok(z(far) < z(near));
  const start = z(far);
  const startHaze = stage.style.getPropertyValue('--depth-haze');
  scene.scroll(95);
  scene.scroll(190);
  assert.equal(scene.frames.size, 1);
  scene.flush();
  assert.ok(z(far) > start);
  assert.ok(parseFloat(flight.style.getPropertyValue('--flight-scale')) > 1);
  assert.equal(water.style.getPropertyValue('--dive-scale'), '1.000');
  scene.scroll(4500);
  scene.flush();
  assert.equal(water.style.getPropertyValue('--dive-scale'), '1.240');
  assert.notEqual(stage.style.getPropertyValue('--depth-haze'), startHaze);
  scene.scroll(0);
  scene.flush();
  assert.equal(z(far), start);
  assert.deepEqual([...document.querySelectorAll('#main [style]')], [flight]);
  assert.equal(document.querySelector('nav a[href="#work"]').hash, '#work');
});

test('depth adapts to shifted chapter boundaries and stops for hidden tabs and reduced motion', t => {
  const scene = loadDepth(t, true);
  const stage = scene.document.querySelector('.story-depth');
  const flight = scene.document.getElementById('future-airspace');
  assert.equal(scene.frames.size, 0);
  assert.equal(stage.classList.contains('is-ready'), false);
  scene.reduce(false);
  scene.scroll(1650);
  scene.flush();
  const color = stage.style.getPropertyValue('--depth-haze');
  scene.bounds.about[0] += 650;
  scene.layoutChanged();
  scene.flush();
  assert.notEqual(stage.style.getPropertyValue('--depth-haze'), color);
  scene.hide(true);
  scene.scroll(1700);
  assert.equal(scene.frames.size, 0);
  scene.hide(false);
  assert.equal(scene.frames.size, 1);
  scene.reduce(true);
  assert.equal(scene.frames.size, 0);
  assert.equal(stage.classList.contains('is-ready'), false);
  assert.equal(flight.style.getPropertyValue('--flight-scale'), '');
});
