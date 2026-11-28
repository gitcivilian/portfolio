const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

function setup(t, reduced = false) {
  const dom = new JSDOM(read('index.html'), { runScripts: 'outside-only' });
  t.after(() => dom.window.close());
  const { window } = dom;
  window.eval(read('bench-flight.js'));
  let paints = 0, time = 0;
  const flight = window.BenchFlight({ paint: () => paints++, assemble() {}, reduced: { matches: reduced } });
  const click = action => window.document.querySelector(`[data-flight="${action}"]`).click();
  const mode = value => window.document.querySelector(`[data-flight-mode="${value}"]`).click();
  const status = () => window.document.getElementById('flight-status').textContent;
  const step = (ms = 100) => flight.advance(time += ms);
  const advance = duration => { for (let elapsed = 0; elapsed <= duration; elapsed += 100) step(); };
  return { flight, click, mode, status, step, advance, paints: () => paints };
}

test('auto takes the robot through four-leg walking, conversion, flight and landing', t => {
  const { flight, click, status, step, paints } = setup(t);
  assert.equal(paints(), 0);
  assert.equal(step(), false);
  click('play');
  const seen = new Set();
  let highest = 0, turning = false;
  for (let i = 0; i < 300 && step(); i++) {
    seen.add(status());
    highest = Math.max(highest, flight.state.lift);
    if (flight.state.lift > 0 && flight.state.rotor) turning = true;
  }
  assert.deepEqual([...seen].map(message => message.split(' ')[0]),
    ['Unfolding', 'Walking', 'Turning', 'Spinning', 'Flying', 'Descending', 'Returning']);
  assert.ok(highest > 100 && turning);
  assert.match(status(), /back in walking mode/);
  assert.equal(flight.state.lift, 0);
  assert.equal(flight.state.pose, 15);
  assert.equal(step(), false);
});

test('manual commands walk and fly; steering is bounded and landing disables it', t => {
  const { flight, click, mode, status, advance } = setup(t, true);
  mode('manual');
  click('left');
  assert.equal(flight.state.x, 0);
  click('walk');
  advance(8300);
  assert.match(status(), /Walk complete/);
  click('takeoff');
  advance(4500);
  assert.match(status(), /^In flight/);
  for (let i = 0; i < 10; i++) { click('right'); click('rise'); }
  advance(0);
  assert.equal(flight.state.x, 185);
  assert.equal(flight.state.lift, 240);
  assert.equal(flight.state.rotor, 0);
  click('land');
  advance(4200);
  click('right');
  assert.equal(flight.state.lift, 0);
  assert.equal(flight.state.x, 0);
  assert.match(status(), /^On the ground/);
});

test('the robot bench has no narration controls', t => {
  const dom = new JSDOM(read('index.html'));
  t.after(() => dom.window.close());
  assert.equal(dom.window.document.querySelector('#bench-flight input, [data-flight="talk"]'), null);
});

test('manual can take over while the automatic demonstration is in the air', t => {
  const { flight, click, mode, status, advance } = setup(t);
  click('play');
  advance(12100);
  assert.ok(flight.state.lift > 0);
  mode('manual');
  assert.match(status(), /Manual control/);
  const before = flight.state.x;
  click('left');
  advance(1600);
  assert.ok(flight.state.x < before);
  click('stop');
  assert.equal(flight.state.lift, 0);
  assert.equal(flight.state.pose, 20);
});
