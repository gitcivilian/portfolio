const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

function testSite(t, { width = 1100, height = 900, reduced = false } = {}) {
  const dom = new JSDOM(read('index.html'), { url: 'https://portfolio.example/', pretendToBeVisual: true, runScripts: 'outside-only' });
  t.after(() => dom.window.close());
  const { window } = dom;
  const { document } = window;
  const [opening, projects] = document.querySelectorAll('[data-axis]');
  const queued = [];
  window.CSS = { supports: () => true };
  window.matchMedia = () => ({ matches: reduced });
  window.innerHeight = height;
  window.requestAnimationFrame = callback => queued.push(callback);
  window.scrollTo = ({ top }) => { window.scrollY = top; };
  document.querySelector('.site-header').getBoundingClientRect = () => ({ height: 100 });
  for (const [run, top] of [[opening, 104], [projects, 2000]]) {
    Object.defineProperty(run, 'clientWidth', { value: width });
    run.getBoundingClientRect = () => ({ top: top - window.scrollY });
    run.querySelector('.axis-window').getBoundingClientRect = () => ({ left: 0, right: width });
  }
  window.eval(read('story-axis.js'));
  const flush = () => { while (queued.length) queued.shift()(); };
  return {
    opening, projects, document, window,
    scroll(y) { window.scrollY = y; window.dispatchEvent(new window.Event('scroll')); flush(); }
  };
}

test('the hero, approach and real featured project cards move on three axes and reverse with scroll', t => {
  const { opening, projects, scroll, document } = testSite(t);
  assert.equal(opening.id, 'home');
  assert.ok(opening.classList.contains('is-flight'));
  assert.ok(projects.classList.contains('is-flight'));
  assert.equal(projects.querySelectorAll('button.project').length, 5);
  assert.equal(projects.contains(document.getElementById('archive')), false);
  const rail = opening.querySelector('.axis-rail');
  const map = rail.querySelector('.work-map');
  const x = () => parseFloat(rail.style.getPropertyValue('--axis-x'));
  const y = () => parseFloat(rail.style.getPropertyValue('--axis-y'));
  const z = () => parseFloat(map.style.getPropertyValue('--panel-z'));
  assert.deepEqual([x(), y(), z()], [0, 0, -510]);
  scroll(680);
  assert.ok(x() < -400 && y() > 20 && z() > -350);
  assert.ok(parseFloat(rail.style.getPropertyValue('--axis-dolly')) < -80);
  scroll(1400);
  assert.equal(z(), 0);
  scroll(0);
  assert.deepEqual([x(), y(), z()], [0, 0, -510]);
});

test('the mobile gallery reveals clipped keyboard focus', t => {
  const site = testSite(t, { width: 370 });
  assert.equal(site.opening.classList.contains('is-flight'), false);
  assert.equal(site.projects.classList.contains('is-flight'), true);
  const last = site.projects.querySelector('button.project:last-child');
  last.matches = selector => selector === ':focus-visible';
  last.getBoundingClientRect = () => ({ left: 600, right: 900, top: 150, bottom: 450 });
  last.focus();
  assert.ok(site.window.scrollY > 2000);
  assert.equal(site.projects.querySelector('.gallery-count').textContent, '5 / 5');
  assert.equal(last.style.getPropertyValue('--panel-z'), '0.00px');
  assert.equal(site.document.activeElement, last);
});

test('short windows use 3D even when OS animations are off, with an explicit simple mode', t => {
  const site = testSite(t, { width: 370, height: 540, reduced: true });
  const button = site.document.getElementById('motion-mode');
  assert.equal(button.hidden, false);
  assert.equal(site.projects.classList.contains('is-flight'), true);
  assert.equal(site.projects.classList.contains('is-compact'), true);
  button.click();
  assert.equal(site.projects.classList.contains('is-flight'), false);
  assert.equal(site.window.localStorage.getItem('portfolio-scroll-mode'), 'flat');
  assert.equal(button.textContent, 'Enable 3D scrolling');
  button.click();
  assert.equal(site.projects.classList.contains('is-flight'), true);
});

test('horizontal wheel gestures on the pinned gallery move the track without intercepting vertical input', t => {
  const site = testSite(t);
  site.scroll(1920);
  const gesture = (deltaX, deltaY) => site.projects.dispatchEvent(new site.window.WheelEvent('wheel', { deltaX, deltaY, cancelable: true }));
  assert.equal(gesture(0, 150), true);
  assert.equal(site.window.scrollY, 1920);
  assert.equal(gesture(150, 0), false);
  assert.ok(site.window.scrollY > 2070);
  const rail = site.projects.querySelector('.axis-rail');
  assert.notEqual(parseFloat(rail.style.getPropertyValue('--axis-bank')), 0);
});

test('extremely short windows retain a native horizontal gallery', t => {
  const site = testSite(t, { width: 370, height: 320 });
  assert.equal(site.projects.classList.contains('is-flight'), false);
  assert.equal(site.projects.classList.contains('is-sideways'), true);
});

test('gallery controls move one project at a time and stay in sync with scrolling', t => {
  const { projects, scroll, window, document } = testSite(t);
  const controls = projects.querySelector('.gallery-controls');
  const previous = controls.querySelector('[data-gallery-step="-1"]');
  const next = controls.querySelector('[data-gallery-step="1"]');
  const count = controls.querySelector('.gallery-count');
  assert.equal(controls.hidden, false);
  assert.equal(count.textContent, '1 / 5');
  assert.equal(previous.getAttribute('aria-disabled'), 'true');
  next.focus();
  next.click();
  assert.equal(count.textContent, '2 / 5');
  assert.equal(document.activeElement, next);
  assert.ok(window.scrollY > 2100);
  previous.click();
  assert.equal(count.textContent, '1 / 5');
  scroll(4800);
  assert.equal(count.textContent, '5 / 5');
  assert.equal(next.getAttribute('aria-disabled'), 'true');
  document.getElementById('motion-mode').click();
  assert.equal(controls.hidden, true);
});

test('a horizontal drag moves projects without opening the card, but tap and keyboard still work', t => {
  const { projects, window, scroll } = testSite(t);
  scroll(2050);
  const card = projects.querySelector('button.project');
  const pointer = (type, x, y) => card.dispatchEvent(Object.assign(new window.MouseEvent(type, {
    clientX: x, clientY: y, bubbles: true, cancelable: true
  }), { pointerId: 1, isPrimary: true }));
  const click = detail => card.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail }));
  let opened = 0;
  card.addEventListener('click', () => opened++);
  pointer('pointerdown', 500, 400);
  assert.equal(pointer('pointermove', 495, 430), true);
  assert.equal(window.scrollY, 2050);
  pointer('pointerdown', 500, 400);
  assert.equal(pointer('pointermove', 330, 403), false);
  assert.ok(window.scrollY > 2100);
  assert.ok(projects.classList.contains('is-dragging'));
  pointer('pointerup', 330, 403);
  assert.equal(projects.classList.contains('is-dragging'), false);
  assert.equal(click(1), false);
  click(0);
  pointer('pointerdown', 500, 400);
  pointer('pointerup', 500, 400);
  click(1);
  assert.equal(opened, 2);
});
