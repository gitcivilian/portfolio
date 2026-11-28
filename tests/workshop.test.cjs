const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const root = path.resolve(__dirname, '..');

function loadWorkshop({ reduced = false } = {}) {
  const dom = new JSDOM(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), { runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  const callbacks = new Map();
  let nextId = 0, clock = 0;
  let intersectionCallback, hidden = false;
  window.matchMedia = () => ({ matches: reduced, addEventListener() {} });
  window.requestAnimationFrame = callback => { callbacks.set(++nextId, callback); return nextId; };
  window.cancelAnimationFrame = id => callbacks.delete(id);
  window.IntersectionObserver = class { constructor(callback) { intersectionCallback = callback; } observe() {} };
  Object.defineProperty(window.document, 'hidden', { get: () => hidden });
  window.eval(fs.readFileSync(path.join(root, 'workshop-scene.js'), 'utf8'));
  window.eval(fs.readFileSync(path.join(root, 'workshop-motion.js'), 'utf8'));
  const get = id => window.document.getElementById(id);
  function advance() { clock += 20; const pending = [...callbacks.values()]; callbacks.clear(); pending.forEach(callback => callback(clock)); }
  return {
    dom, window, get, callbacks,
    settle() { for (let step = 0; step < 180 && callbacks.size; step++) advance(); },
    advance,
    activate(id) { get(id).dispatchEvent(new window.MouseEvent('click', { bubbles: true })); },
    key(id, key) { get(id).dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true })); },
    pointer(id, type, x, y) {
      const event = new window.Event(type, { bubbles: true, cancelable: true });
      Object.defineProperties(event, { pointerId: { value: 1 }, clientX: { value: x }, clientY: { value: y }, button: { value: 0 } });
      get(id).dispatchEvent(event);
    },
    visible(value) { intersectionCallback([{ isIntersecting: value }]); },
    hidden(value) { hidden = value; window.document.dispatchEvent(new window.Event('visibilitychange')); }
  };
}

test('the portfolio has no control bars or work-light switch and the scene starts still', t => {
  const site = loadWorkshop();
  t.after(() => site.dom.window.close());
  const document = site.window.document;
  assert.equal(document.querySelector('input[type="range"]'), null);
  for (const id of ['lamp-switch', 'lamp-label', 'run-workshop', 'workshop-controls', 'water-flow', 'sun-angle', 'robot-reach']) assert.equal(site.get(id), null);
  assert.equal(site.callbacks.size, 0);
  assert.equal(site.get('lab-water-wheel').getAttribute('role'), 'button');
  assert.equal(site.get('lab-sun-position').getAttribute('tabindex'), '0');
  assert.equal(site.get('lab-arm-upper').getAttribute('tabindex'), '0');
});

test('clicking the wheel produces one smooth turn, opposed gears, and then stops', t => {
  const site = loadWorkshop();
  t.after(() => site.dom.window.close());
  site.activate('lab-water-wheel');
  assert.equal(site.get('lab-water-wheel').getAttribute('transform'), 'rotate(0.00 0 0)');
  assert.equal(site.callbacks.size, 1);
  site.settle();
  assert.match(site.get('lab-water-wheel').getAttribute('transform'), /rotate\(60/);
  assert.match(site.get('lab-gear-large').getAttribute('transform'), /rotate\(-120/);
  assert.match(site.get('lab-gear-small').getAttribute('transform'), /rotate\(180/);
  assert.equal(site.callbacks.size, 0);
  site.key('lab-water-wheel', 'ArrowLeft');
  site.settle();
  assert.match(site.get('lab-water-wheel').getAttribute('transform'), /rotate\(45/);
});

test('dragging the wheel does not cause an extra click turn on release', t => {
  const site = loadWorkshop();
  t.after(() => site.dom.window.close());
  site.pointer('lab-water-wheel', 'pointerdown', 253, 327);
  site.pointer('lab-water-wheel', 'pointermove', 153, 427);
  site.pointer('lab-water-wheel', 'pointerup', 153, 427);
  site.activate('lab-water-wheel');
  site.settle();
  assert.match(site.get('lab-water-wheel').getAttribute('transform'), /rotate\(90/);
  assert.equal(site.get('lab-water-wheel').dataset.dragging, undefined);
});

test('sun and arm can be dragged directly, with keyboard equivalents and no bars', t => {
  const site = loadWorkshop();
  t.after(() => site.dom.window.close());
  const originalSun = site.get('lab-sun-position').getAttribute('transform');
  site.pointer('lab-sun-position', 'pointerdown', 475, 81);
  site.pointer('lab-sun-position', 'pointermove', 550, 81);
  site.pointer('lab-sun-position', 'pointerup', 550, 81);
  assert.equal(site.get('lab-sun-position').getAttribute('aria-valuenow'), '70');
  assert.equal(site.get('lab-sun-position').getAttribute('transform'), originalSun);
  site.settle();
  assert.notEqual(site.get('lab-sun-position').getAttribute('transform'), originalSun);
  site.key('lab-sun-position', 'Home');
  site.settle();
  assert.equal(site.get('lab-sun-position').getAttribute('aria-valuenow'), '-70');
  site.pointer('lab-arm-upper', 'pointerdown', 520, 340);
  site.pointer('lab-arm-upper', 'pointermove', 520, 300);
  site.pointer('lab-arm-upper', 'pointercancel', 520, 300);
  assert.equal(site.get('lab-arm-upper').getAttribute('aria-valuenow'), '67');
  assert.equal(site.get('lab-arm-upper').dataset.dragging, undefined);
  site.key('lab-arm-upper', 'End');
  assert.equal(site.get('lab-arm-upper').getAttribute('aria-valuenow'), '100');
});

test('clicking the robot tends the seedling in a finite movement', t => {
  const site = loadWorkshop();
  t.after(() => site.dom.window.close());
  site.activate('lab-arm-upper');
  assert.equal(site.callbacks.size, 1);
  site.settle();
  assert.equal(site.get('workshop-scene').classList.contains('is-tended'), true);
  assert.equal(site.get('lab-water-drop').getAttribute('opacity'), '0');
  assert.equal(site.callbacks.size, 0);
});

test('requested motion suspends offscreen and in hidden tabs, and returns without duplicate loops', t => {
  const site = loadWorkshop();
  t.after(() => site.dom.window.close());
  site.activate('lab-water-wheel');
  site.advance();
  site.visible(false);
  assert.equal(site.callbacks.size, 0);
  site.visible(true);
  assert.equal(site.callbacks.size, 1);
  site.hidden(true);
  assert.equal(site.callbacks.size, 0);
  site.hidden(false);
  assert.equal(site.callbacks.size, 1);
  site.settle();
  assert.equal(site.callbacks.size, 0);
});

test('reduced-motion preferences preserve direct interaction without continuous motion', t => {
  const site = loadWorkshop({ reduced: true });
  t.after(() => site.dom.window.close());
  site.key('lab-water-wheel', 'Enter');
  assert.match(site.get('lab-water-wheel').getAttribute('transform'), /rotate\(60/);
  site.key('lab-sun-position', 'Enter');
  assert.equal(site.get('lab-sun-position').getAttribute('aria-valuenow'), '55');
  site.key('lab-arm-upper', 'Enter');
  assert.equal(site.get('workshop-scene').classList.contains('is-tended'), true);
  assert.equal(site.callbacks.size, 0);
});
