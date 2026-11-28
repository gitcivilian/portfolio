const test = require('node:test');
const assert = require('node:assert/strict');
const { projects, featuredIds, labels, filterProjects } = require('../projects.js');

test('the collection has four selected projects and fifteen unique additional entries', () => {
  assert.equal(projects.length, 19);
  assert.equal(featuredIds.length, 4);
  const ids = new Set(projects.map(project => project.id));
  assert.equal(ids.size, 19);
  assert.ok(featuredIds.every(id => ids.has(id)));
  assert.ok([0, 7, 12, 17].every(id => !ids.has(id)));
  assert.equal(projects.filter(project => !featuredIds.includes(project.id)).length, 15);
  for (const project of projects) {
    for (const field of ['title', 'summary', 'question', 'description', 'role', 'tech', 'stage', 'status']) {
      assert.ok(typeof project[field] === 'string' && project[field].trim(), `${project.title}: ${field}`);
    }
    assert.ok(project.tags.length);
    assert.ok(project.tags.every(tag => labels[tag]));
    if (project.url) assert.equal(new URL(project.url).protocol, 'https:');
  }
});

test('search finds technologies and requires all words, regardless of casing or whitespace', () => {
  assert.equal(filterProjects(projects, { query: '  SMOLLM2   gguf  ' })[0].title, 'Watch SLM');
  assert.equal(filterProjects(projects, { query: 'verilog sliding' })[0].title, 'Anomaly detection, in hardware');
  assert.equal(filterProjects(projects, { query: 'smollm2 verilog' }).length, 0);
});

test('category and query filters combine while retaining multi-disciplinary projects', () => {
  const ai = filterProjects(projects, { category: 'ai' });
  assert.ok(ai.some(project => project.title === 'WincyRobo'));
  assert.ok(ai.some(project => project.title === 'Watch SLM'));
  assert.ok(ai.every(project => project.tags.includes('ai')));
  assert.equal(filterProjects(projects, { category: 'robotics', query: 'SmolLM2' }).length, 0);
  assert.equal(filterProjects(projects, { category: 'hardware', query: 'smollm2' })[0].title, 'Watch SLM');
});

test('blank search restores the supplied collection and the source data is not mutated', () => {
  const before = JSON.stringify(projects);
  assert.deepEqual(filterProjects(projects, { query: '   ' }), projects);
  filterProjects(projects, { category: 'ai', query: 'model' });
  assert.equal(JSON.stringify(projects), before);
});

test('proposals and borrowed frameworks carry their actual stage and attribution', () => {
  assert.equal(projects.find(project => project.title === 'Seeker').stage, 'Early idea');
  const openworm = projects.find(project => project.title.includes('OpenWorm'));
  assert.equal(openworm.stage, 'Learning exploration');
  assert.match(openworm.status, /contributors/);
});
