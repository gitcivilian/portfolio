const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const { sky, ocean, airspace } = require('../ambient-worlds.js');
const root = path.resolve(__dirname, '..');

function loadWorlds({ reduced = false, observer = true, joined = false } = {}) {
  const dom = new JSDOM(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), { runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  let hidden = false, onPreferenceChange;
  const preference = { matches: reduced, addEventListener(type, callback) { onPreferenceChange = callback; } };
  window.matchMedia = () => preference;
  Object.defineProperty(window.document, 'hidden', { get: () => hidden });
  const observed = [];
  let onIntersection;
  if (observer) window.IntersectionObserver = class {
    constructor(callback) { onIntersection = callback; }
    observe(element) { observed.push(element); }
  };
  if (joined) {
    window.eval(fs.readFileSync(path.join(root, 'workshop-scene.js'), 'utf8'));
    window.eval(fs.readFileSync(path.join(root, 'workshop-motion.js'), 'utf8'));
  }
  window.eval(fs.readFileSync(path.join(root, 'ambient-worlds.js'), 'utf8'));
  return {
    dom, window, observed,
    visible(element, value) { onIntersection([{ target: element, isIntersecting: value }]); },
    hidden(value) { hidden = value; window.document.dispatchEvent(new window.Event('visibilitychange')); },
    reduced(value) { preference.matches = value; onPreferenceChange(); }
  };
}

test('sky and ocean artwork are valid SVG with resolvable local definitions', t => {
  const dom = new JSDOM();
  t.after(() => dom.window.close());
  const ids = new Set();
  for (const source of [sky, ocean, airspace]) {
    const document = new dom.window.DOMParser().parseFromString(source, 'image/svg+xml');
    assert.equal(document.querySelector('parsererror'), null);
    assert.equal(document.documentElement.localName, 'svg');
    for (const node of document.querySelectorAll('[id]')) {
      assert.equal(ids.has(node.id), false, `duplicate definition ${node.id}`);
      ids.add(node.id);
    }
    for (const node of document.querySelectorAll('use[href^="#"]')) {
      assert.ok(document.getElementById(node.getAttribute('href').slice(1)));
    }
    for (const match of source.matchAll(/url\(#([^)]*)\)/g)) assert.ok(document.getElementById(match[1]), match[1]);
  }
});

test('ambient art starts paused and responds independently to visibility, hidden tabs, and motion preferences', t => {
  const site = loadWorlds();
  t.after(() => site.dom.window.close());
  const [skyElement, oceanElement] = site.observed;
  assert.equal(site.observed.length, 3);
  assert.equal(skyElement.dataset.ambientRunning, 'false');
  assert.equal(oceanElement.dataset.ambientRunning, 'false');
  site.visible(skyElement, true);
  assert.equal(skyElement.dataset.ambientRunning, 'true');
  assert.equal(oceanElement.dataset.ambientRunning, 'false');
  site.hidden(true);
  assert.equal(skyElement.dataset.ambientRunning, 'false');
  site.hidden(false);
  assert.equal(skyElement.dataset.ambientRunning, 'true');
  site.reduced(true);
  assert.equal(skyElement.dataset.ambientRunning, 'false');
  site.visible(oceanElement, true);
  assert.equal(oceanElement.dataset.ambientRunning, 'false');
  site.reduced(false);
  assert.equal(oceanElement.dataset.ambientRunning, 'true');
  site.visible(skyElement, false);
  assert.equal(skyElement.dataset.ambientRunning, 'false');
  assert.equal(oceanElement.dataset.ambientRunning, 'true');
});

test('decorative skies and marine life do not add focusable controls or control bars', t => {
  const site = loadWorlds();
  t.after(() => site.dom.window.close());
  const document = site.window.document;
  for (const id of ['sky-canopy', 'ocean-landscape', 'future-airspace']) {
    const element = document.getElementById(id);
    assert.equal(element.getAttribute('aria-hidden'), 'true');
    assert.equal(element.querySelector('button, input, a, [tabindex]'), null);
  }
  assert.ok(document.querySelector('.sky-airship-one'));
  assert.ok(document.querySelector('.sky-satellite-orbit'));
  assert.ok(document.querySelector('.ocean-whale-glide'));
  assert.ok(document.querySelector('.ocean-turtle-glide'));
  assert.ok(document.querySelector('.ocean-turbine'));
  assert.ok(document.querySelector('.ocean-rov-hover'));
  assert.ok(document.querySelector('.future-balloon-near'));
  assert.ok(document.querySelector('.future-balloon-far'));
  assert.ok(document.querySelector('.ocean-jellyfish'));
  assert.equal(document.querySelector('input[type="range"]'), null);
  assert.equal(document.querySelectorAll('.ocean-notes details').length, 0);
  assert.equal(document.getElementById('ocean-title'), null);
});

test('without visibility observers, hidden tabs and reduced motion still pause ambient art', t => {
  const site = loadWorlds({ observer: false });
  t.after(() => site.dom.window.close());
  const skyElement = site.window.document.getElementById('sky-canopy');
  assert.equal(skyElement.dataset.ambientRunning, 'true');
  site.hidden(true);
  assert.equal(skyElement.dataset.ambientRunning, 'false');
  site.hidden(false);
  site.reduced(true);
  assert.equal(skyElement.dataset.ambientRunning, 'false');
});

test('the sky joins the workshop canvas and pointer mapping includes its extended viewBox', t => {
  const site = loadWorlds({ joined: true, reduced: true });
  t.after(() => site.dom.window.close());
  const { document } = site.window;
  const canvas = document.querySelector('#workshop-scene > svg');
  const skyElement = document.getElementById('sky-canopy');
  assert.equal(canvas.getAttribute('viewBox'), '0 -105 760 665');
  assert.equal(skyElement.namespaceURI, 'http://www.w3.org/2000/svg');
  assert.equal(skyElement.parentElement, canvas);
  assert.ok(canvas.querySelector('#joined-sky-wash'));
  assert.equal(document.querySelector('.hero-art > .sky-canopy'), null);
  assert.ok(document.querySelector('.site-header').compareDocumentPosition(skyElement) & site.window.Node.DOCUMENT_POSITION_FOLLOWING);
  const wheel = document.getElementById('lab-water-wheel');
  function pointer(type, x, y) {
    const event = new site.window.Event(type, { bubbles: true, cancelable: true });
    Object.defineProperties(event, { pointerId: { value: 1 }, clientX: { value: x }, clientY: { value: y }, button: { value: 0 } });
    wheel.dispatchEvent(event);
  }
  pointer('pointerdown', 253, 432);
  pointer('pointermove', 153, 532);
  pointer('pointerup', 153, 532);
  assert.match(wheel.getAttribute('transform'), /rotate\(90/);
});

test('marine scenery and footer form one page ending outside the portfolio main content', t => {
  const site = loadWorlds();
  t.after(() => site.dom.window.close());
  const document = site.window.document;
  const ending = document.querySelector('.page-ending');
  assert.ok(ending.querySelector('.ocean-landscape'));
  assert.ok(ending.querySelector('footer'));
  assert.equal(document.querySelector('main').contains(ending), false);
  const svg = document.querySelector('#ocean-landscape > svg');
  assert.equal(svg.getAttribute('viewBox'), '0 0 1600 660');
  assert.equal(svg.hasAttribute('width'), false);
  assert.equal(svg.hasAttribute('height'), false);
});

test('foreground airspace and garden motion stay in their scene and pause independently', t => {
  const site = loadWorlds({ joined: true });
  t.after(() => site.dom.window.close());
  const document = site.window.document;
  const garden = document.querySelector('#workshop-scene > svg');
  const nearSky = document.getElementById('future-airspace');
  assert.equal(nearSky.closest('.hero-art'), document.querySelector('.hero-art'));
  assert.equal(document.querySelector('.hero-copy').contains(nearSky), false);
  assert.ok(garden.querySelector('.garden-current'));
  assert.ok(garden.querySelector('.garden-sprig'));
  assert.equal(garden.dataset.gardenRunning, 'false');
  assert.equal(nearSky.dataset.ambientRunning, 'false');
  site.visible(garden, true);
  assert.equal(garden.dataset.gardenRunning, 'true');
  assert.equal(nearSky.dataset.ambientRunning, 'false');
  site.visible(nearSky, true);
  assert.equal(nearSky.dataset.ambientRunning, 'true');
  site.hidden(true);
  assert.equal(garden.dataset.gardenRunning, 'false');
  assert.equal(nearSky.dataset.ambientRunning, 'false');
  site.hidden(false);
  site.reduced(true);
  assert.equal(garden.dataset.gardenRunning, 'false');
  assert.equal(nearSky.dataset.ambientRunning, 'false');
});
