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
  assert.deepEqual(Object.keys(BenchMeshes), ['robot']);
  const { parts } = BenchMeshes.robot;
  assert.deepEqual([...new Set(parts.map(part => part.group))], [0, 1, 2, 3, 4, 5]);
  assert.ok(parts.reduce((sum, part) => sum + part.f.length / 3, 0) < 18000);
  for (const { v, f, offset } of parts) {
    assert.equal(v.length % 3, 0);
    assert.equal(f.length % 3, 0);
    assert.ok(f.length >= 3);
    assert.equal(offset.length, 3);
    assert.ok(v.every(n => Number.isInteger(n) && Math.abs(n) <= 500));
    assert.ok(f.every(i => Number.isInteger(i) && i >= 0 && i < v.length / 3));
  }
});

test('baked Gazebo poses contain articulated limb motion and rotor hubs', t => {
  const { BenchMeshes } = load(t);
  const { frames, parts, hubs } = BenchMeshes.robot;
  assert.equal(hubs.length, 4);
  assert.ok(parts.every(part => frames[part.node]?.length === 101));
  assert.ok(frames.flat().every(frame => frame.length === 12 && frame.every(Number.isFinite)));
  for (const group of [2, 3, 4, 5]) {
    const limb = parts.filter(part => part.group === group);
    assert.ok(limb.some(part => part.rotor === group - 2));
    assert.ok(limb.some(({ node }) => JSON.stringify(frames[node][40]) !== JSON.stringify(frames[node][55])));
  }
});

test('viewer draws on demand, rotates by keyboard, separates the assembly and resets', t => {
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
  const frame = [...document.querySelectorAll('#bench-parts button')].find(button => button.textContent === 'Backpack frame');
  frame.click();
  paint();
  assert.equal(frame.getAttribute('aria-pressed'), 'true');
  assert.match(document.getElementById('bench-description').textContent, /crossbars/);

  document.getElementById('bench-reset').click();
  assert.notDeepEqual(paint(window.performance.now() + 150), original);
  assert.deepEqual(paint(window.performance.now() + 500), original);
  assert.equal(explode.getAttribute('aria-pressed'), 'false');
  assert.equal(frame.getAttribute('aria-pressed'), 'false');
  assert.match(document.getElementById('bench-description').textContent, /design study/);
  assert.equal(queue.length, 0);
});

test('a no-canvas browser keeps the still preview and hides controls', t => {
  const window = load(t);
  window.HTMLCanvasElement.prototype.getContext = () => null;
  window.eval(read('model-bench.js'));
  assert.equal(window.document.getElementById('bench-poster').hidden, false);
  assert.equal(window.document.getElementById('bench-canvas').hidden, true);
  assert.equal(window.document.getElementById('bench-explode').hidden, true);
  const poster = window.document.getElementById('bench-poster');
  assert.equal(poster.getAttribute('src'), 'robot-preview.png');
  assert.ok(fs.statSync(path.join(__dirname, '..', 'robot-preview.png')).size > 0);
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
