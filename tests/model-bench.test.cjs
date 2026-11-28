const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

function load(t) {
  const dom = new JSDOM(read('index.html'), { url: 'https://portfolio.example/', runScripts: 'outside-only' });
  t.after(() => dom.window.close());
  const { window } = dom;
  window.eval(read('bench-meshes.js'));
  return window;
}

test('display meshes use bounded coordinates and valid triangle indexes', t => {
  const { BenchMeshes } = load(t);
  for (const { parts } of Object.values(BenchMeshes)) {
    assert.ok(parts.length >= 3);
    for (const { v, f, offset } of parts) {
      assert.equal(v.length % 3, 0);
      assert.equal(f.length % 3, 0);
      assert.ok(f.length > 100 && f.length < 6000);
      assert.equal(offset.length, 3);
      assert.ok(v.every(n => Number.isInteger(n) && Math.abs(n) <= 500));
      assert.ok(f.every(i => Number.isInteger(i) && i >= 0 && i < v.length / 3));
    }
  }
});

test('viewer draws on demand, rotates by keyboard, resets and switches projects', t => {
  const window = load(t);
  const { document } = window;
  const canvas = document.getElementById('bench-canvas');
  const queue = [];
  let trace;
  window.matchMedia = () => ({ matches: false });
  window.requestAnimationFrame = fn => queue.push(fn);
  canvas.getBoundingClientRect = () => ({ width: 720, height: 420 });
  canvas.getContext = () => ({ clearRect() { trace = []; }, moveTo(x, y) { trace.push(x, y); }, lineTo() {}, beginPath() {}, closePath() {}, fill() {}, stroke() {} });
  window.eval(read('model-bench.js'));
  const paint = (time = window.performance.now()) => { assert.equal(queue.length, 1); queue.shift()(time); return trace; };
  const original = paint();
  assert.equal(canvas.hidden, false);
  assert.ok(original.length > 100);
  canvas.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true }));
  assert.notDeepEqual(paint(), original);
  document.getElementById('bench-reset').click();
  assert.deepEqual(paint(), original);
  const explode = document.getElementById('bench-explode');
  explode.click();
  const start = window.performance.now();
  const midway = paint(start + 150);
  const end = paint(start + 500);
  assert.notDeepEqual(midway, original);
  assert.notDeepEqual(midway, end);
  assert.equal(explode.getAttribute('aria-pressed'), 'true');
  const lid = document.querySelector('#bench-parts button:last-child');
  lid.click();
  paint();
  assert.equal(lid.getAttribute('aria-pressed'), 'true');
  assert.match(document.getElementById('bench-description').textContent, /lid/);

  document.querySelector('[data-mesh="joint"]').click();
  assert.notDeepEqual(paint(), original);
  assert.equal(explode.getAttribute('aria-pressed'), 'false');
  assert.equal(document.querySelector('[data-mesh="joint"]').getAttribute('aria-pressed'), 'true');
  assert.equal(document.getElementById('bench-project').dataset.project, '4');
  assert.equal(queue.length, 0);
});

test('a no-canvas browser keeps the still preview and hides controls', t => {
  const window = load(t);
  window.HTMLCanvasElement.prototype.getContext = () => null;
  window.eval(read('model-bench.js'));
  assert.equal(window.document.getElementById('bench-poster').hidden, false);
  assert.equal(window.document.getElementById('bench-canvas').hidden, true);
  assert.equal(window.document.querySelector('.bench-options').hidden, true);
});

test('reduced motion snaps to the exploded pose without running an animation loop', t => {
  const window = load(t);
  const canvas = window.document.getElementById('bench-canvas');
  const queue = [];
  window.matchMedia = () => ({ matches: true });
  window.requestAnimationFrame = callback => queue.push(callback);
  canvas.getBoundingClientRect = () => ({ width: 360, height: 220 });
  canvas.getContext = () => ({ clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {}, stroke() {} });
  window.eval(read('model-bench.js'));
  queue.shift()(0);
  window.document.getElementById('bench-explode').click();
  queue.shift()(1);
  assert.equal(queue.length, 0);
  assert.equal(window.document.getElementById('bench-parts').hidden, false);
});
