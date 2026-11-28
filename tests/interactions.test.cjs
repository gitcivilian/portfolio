const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const root = path.resolve(__dirname, '..');

function loadSite() {
  const dom = new JSDOM(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), {
    url: 'https://portfolio.example/', runScripts: 'outside-only', pretendToBeVisual: true
  });
  const { window } = dom;
  const dialog = window.document.getElementById('project-dialog');
  // jsdom does not implement the native dialog API. Test application lifecycle
  // and navigation; browser focus trapping/painting remain outside this suite.
  dialog.showModal = function () { this.open = true; };
  dialog.close = function () { this.open = false; this.dispatchEvent(new window.Event('close')); };
  window.HTMLElement.prototype.scrollIntoView = function () {};
  window.eval(fs.readFileSync(path.join(root, 'projects.js'), 'utf8'));
  window.eval(fs.readFileSync(path.join(root, 'script.js'), 'utf8'));
  return { dom, window, document: window.document, dialog };
}

test('archive expands to all additional entries, and the AI filter matches the dataset', t => {
  const site = loadSite();
  t.after(() => site.dom.window.close());
  const { document, window } = site;
  assert.equal(document.querySelectorAll('.project-card-details').length, 5);
  assert.equal(document.querySelectorAll('.card-stage, .archive-stage, .archive-domain, .project-tags').length, 0);
  assert.equal(document.querySelectorAll('.archive-row').length, 8);
  document.getElementById('archive-expand').click();
  assert.equal(document.querySelectorAll('.archive-row').length, 15);
  assert.equal(document.getElementById('archive-expand').getAttribute('aria-expanded'), 'true');
  const filter = document.querySelector('[data-filter="ai"]');
  filter.click();
  const expected = window.Portfolio.projects.filter(project => !window.Portfolio.featuredIds.includes(project.id) && project.tags.includes('ai'));
  assert.equal(document.querySelectorAll('.archive-row').length, expected.length);
  assert.equal(filter.getAttribute('aria-pressed'), 'true');
  assert.equal(document.getElementById('archive-expand').hidden, true);
});

test('search has an accessible empty state and reset restores results and focus', async t => {
  const site = loadSite();
  t.after(() => site.dom.window.close());
  const { document, window } = site;
  const search = document.getElementById('project-search');
  search.value = 'zzzz-no-such-project';
  search.dispatchEvent(new window.Event('input', { bubbles: true }));
  await new Promise(resolve => setTimeout(resolve, 160));
  assert.equal(document.querySelectorAll('.archive-row').length, 0);
  assert.equal(document.getElementById('archive-empty').hidden, false);
  document.getElementById('reset-filters').click();
  assert.equal(search.value, '');
  assert.equal(document.getElementById('archive-empty').hidden, true);
  assert.equal(document.querySelectorAll('.archive-row').length, 8);
  assert.equal(document.activeElement, search);
});

test('project navigation clears obsolete external links and closes with focus restored', t => {
  const site = loadSite();
  t.after(() => site.dom.window.close());
  const { document, dialog } = site;
  const trigger = document.querySelector('.project[data-project="5"]');
  trigger.click();
  assert.equal(dialog.open, true);
  assert.equal(document.getElementById('project-title').textContent, 'PhysioAI');
  assert.equal(document.getElementById('project-prev').disabled, true);
  assert.match(document.getElementById('project-external').href, /Physio_ai/);
  assert.equal(document.body.classList.contains('dialog-open'), true);
  const implementation = document.getElementById('project-implementation');
  assert.equal(implementation.open, false);
  implementation.open = true;
  document.getElementById('project-next').click();
  assert.equal(implementation.open, false);
  assert.equal(document.getElementById('project-title').textContent, 'Anomaly detection, in hardware');
  assert.equal(document.getElementById('project-external').hidden, true);
  assert.equal(document.getElementById('project-external').hasAttribute('href'), false);
  assert.equal(document.getElementById('project-position').textContent, '2 / 5');
  dialog.querySelector('.dialog-close').click();
  assert.equal(dialog.open, false);
  assert.equal(document.body.classList.contains('dialog-open'), false);
  assert.equal(document.activeElement, trigger);
});

test('the system explorer follows AI projects and opens details within that context', t => {
  const site = loadSite();
  t.after(() => site.dom.window.close());
  const { document } = site;
  document.querySelector('[data-map="think"]').click();
  assert.equal(document.querySelector('[data-map="think"]').getAttribute('aria-pressed'), 'true');
  assert.match(document.getElementById('map-panel-description').textContent, /models/);
  document.querySelector('#map-projects button').click();
  assert.equal(document.getElementById('project-title').textContent, 'Watch SLM');
  assert.equal(document.getElementById('project-position').textContent, '1 / 3');
});

test('workshop objects surface related projects without repeating their stage on the caption', t => {
  const { dom, window, document, dialog } = loadSite();
  t.after(() => dom.window.close());
  window.eval(fs.readFileSync(path.join(root, 'workshop-scene.js'), 'utf8'));
  window.eval(fs.readFileSync(path.join(root, 'workshop-motion.js'), 'utf8'));
  const card = document.getElementById('workbench-project');
  assert.equal(document.getElementById('workbench-name').textContent, 'Smart bike-sharing');
  document.getElementById('lab-sun-position').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
  assert.match(card.textContent, /Skyloon CAD studies/);
  assert.doesNotMatch(card.textContent, /CAD exploration/);
  card.click();
  assert.ok(dialog.open);
  assert.equal(document.getElementById('project-title').textContent, 'Skyloon CAD studies');
  dialog.close();
  assert.equal(document.activeElement, card);
});

test('the workshop blooms after the wheel, sunlight and watering are all used', t => {
  const { dom, window, document } = loadSite();
  t.after(() => dom.window.close());
  window.matchMedia = () => ({ matches: true });
  window.eval(fs.readFileSync(path.join(root, 'workshop-scene.js'), 'utf8'));
  window.eval(fs.readFileSync(path.join(root, 'workshop-motion.js'), 'utf8'));
  const scene = document.getElementById('workshop-scene');
  const press = id => document.getElementById(id).dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  press('lab-arm-upper');
  press('lab-water-wheel');
  assert.equal(scene.classList.contains('is-blooming'), false);
  press('lab-sun-position');
  assert.equal(scene.classList.contains('is-blooming'), true);
  assert.match(document.getElementById('workbench-instructions').textContent, /plant has bloomed/i);
});

test('the robot project and 3D bench link to each other', t => {
  const { dom, document, dialog } = loadSite();
  t.after(() => dom.window.close());
  document.querySelector('.project[data-project="4"]').click();
  assert.equal(document.getElementById('project-model').hidden, false);
  document.getElementById('project-model').click();
  assert.equal(dialog.open, false);
  assert.equal(document.activeElement.id, 'bench-title');
  document.getElementById('bench-project').click();
  assert.equal(dialog.open, true);
  assert.equal(document.getElementById('project-title').textContent, 'Walking, then flying');
  assert.equal(document.getElementById('project-model').hidden, true);
  dialog.close();
  document.querySelector('.project[data-project="5"]').click();
  assert.equal(document.getElementById('project-model').hidden, true);
});

test('copy-email failure selects readable text', async t => {
  const site = loadSite();
  t.after(() => site.dom.window.close());
  const { document, window } = site;
  document.getElementById('copy-email').click();
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal(window.getSelection().toString(), 'dilukshan.mailing@gmail.com');
  assert.match(document.getElementById('copy-status').textContent, /selected/);
});

test('copy-email success uses the actual contact address', async t => {
  const site = loadSite();
  t.after(() => site.dom.window.close());
  let copied;
  Object.defineProperty(site.window.navigator, 'clipboard', { value: { writeText: async text => { copied = text; } } });
  site.document.getElementById('copy-email').click();
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal(copied, 'dilukshan.mailing@gmail.com');
  assert.match(site.document.getElementById('copy-status').textContent, /copied/);
});

test('contact topics update the invitation and email subject with one selected option', t => {
  const site = loadSite();
  t.after(() => site.dom.window.close());
  const { document } = site;
  const ideaButton = document.querySelector('[data-contact-topic="ideas"]');
  ideaButton.click();
  assert.equal(document.getElementById('contact').dataset.topic, 'ideas');
  assert.equal(ideaButton.getAttribute('aria-pressed'), 'true');
  assert.equal(document.querySelectorAll('[data-contact-topic][aria-pressed="true"]').length, 1);
  assert.match(document.getElementById('contact-prompt').textContent, /robot/);
  const email = new URL(document.getElementById('contact-link').href);
  assert.equal(email.protocol, 'mailto:');
  assert.equal(email.pathname, 'dilukshan.mailing@gmail.com');
  assert.equal(email.searchParams.get('subject'), 'A conversation about AI, robotics, and connected systems');
  document.querySelector('[data-contact-topic="hello"]').click();
  assert.equal(document.getElementById('contact-subject').textContent, 'Hello, Dilukshan');
  assert.match(document.getElementById('connection-caption').textContent, /No grand plan/);
});

test('section anchors and local script/image references resolve', t => {
  const site = loadSite();
  t.after(() => site.dom.window.close());
  const { document } = site;
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    assert.ok(document.getElementById(link.getAttribute('href').slice(1)));
  }
  for (const node of document.querySelectorAll('script[src], img[src], link[href]')) {
    const reference = node.getAttribute('src') || node.getAttribute('href');
    if (reference && !/^(https?:|#)/.test(reference)) assert.ok(fs.existsSync(path.join(root, reference.split(/[?#]/)[0])), reference);
  }
});

test('the portfolio is an ordered personal story with an archive inside its work chapter', t => {
  const site = loadSite();
  t.after(() => site.dom.window.close());
  const { document, window } = site;
  const chapters = ['home', 'work', 'about', 'contact'];
  const links = [...document.querySelectorAll('nav[aria-label="My story"] a')];
  assert.deepEqual(links.map(link => link.getAttribute('href')), chapters.map(id => `#${id}`));
  for (let index = 0; index < chapters.length - 1; index++) {
    assert.ok(document.getElementById(chapters[index]).compareDocumentPosition(document.getElementById(chapters[index + 1])) & window.Node.DOCUMENT_POSITION_FOLLOWING);
  }
  assert.equal(document.getElementById('archive').closest('#work'), document.getElementById('work'));
  assert.deepEqual([...document.querySelectorAll('.chapter-link')].map(link => link.getAttribute('href')), ['#about', '#contact']);
  assert.equal(document.getElementById('ocean-title'), null);
  assert.equal(document.querySelector('.ocean-notes'), null);
  assert.ok(document.getElementById('workshop-status').classList.contains('visually-hidden'));
});

test('story navigation tracks chapter selections and sticky-header size', t => {
  const site = loadSite();
  t.after(() => site.dom.window.close());
  const { document, window } = site;
  assert.equal(document.querySelector('nav a[aria-current]').getAttribute('href'), '#home');
  document.querySelector('nav a[href="#about"]').click();
  assert.equal(document.querySelector('nav a[aria-current]').getAttribute('href'), '#about');
  assert.equal(document.querySelectorAll('nav a[aria-current]').length, 1);
  document.querySelector('.site-header').getBoundingClientRect = () => ({ height: 180 });
  window.dispatchEvent(new window.Event('resize'));
  assert.equal(document.documentElement.style.getPropertyValue('--story-header-space'), '200px');
  window.history.replaceState(null, '', '#archive');
  window.dispatchEvent(new window.Event('hashchange'));
  assert.equal(document.querySelector('nav a[aria-current]').getAttribute('href'), '#work');
});

test('navigation follows the personal story and the archive stays inside the work chapter', t => {
  const site = loadSite();
  t.after(() => site.dom.window.close());
  const { document } = site;
  const links = [...document.querySelectorAll('nav[aria-label="My story"] a')];
  assert.deepEqual(links.map(link => link.getAttribute('href')), ['#home', '#work', '#about', '#contact']);
  assert.match(links[0].textContent, /How I think/);
  assert.match(links[1].textContent, /What I build/);
  assert.match(links[2].textContent, /What I’m learning/);
  assert.ok(document.getElementById('work').contains(document.getElementById('archive')));
  assert.equal(document.getElementById('hero-title').textContent, 'Dilukshan Subramaniyam');
  assert.match(document.querySelector('.hero-deck').textContent, /I like getting the whole thing to work/);
  const timeline = [...document.querySelectorAll('.milestones li > span')].map(node => node.textContent);
  assert.deepEqual(timeline.slice(0, 4), ['2022–2023', '2023–2027', '2024–2025', '2025–NOW']);
  assert.equal(document.getElementById('ocean-title'), null);
  assert.equal(document.querySelector('.ocean-notes'), null);
});
