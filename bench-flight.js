(() => {
  'use strict';
  const bench = document.getElementById('bench-flight');
  const status = document.getElementById('flight-status');
  const auto = document.getElementById('flight-auto');
  const manual = document.getElementById('flight-manual');
  const voice = document.getElementById('flight-voice');
  const modes = [...bench.querySelectorAll('[data-flight-mode]')];
  const controls = [...bench.querySelectorAll('[data-flight]')];
  const line = 'Hi! These four legs help me walk. Watch what happens when they become rotors.';
  const ready = { pose: 20, lift: 0, x: 0, rotor: 0, nod: 0 };
  const ease = x => x * x * (3 - 2 * x);
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

  window.BenchFlight = function createFlight({ paint, assemble, reduced }) {
    const speech = window.speechSynthesis;
    let utterance, mode = 'auto', stage = 'ready', queue = [], current = null;
    let state = { ...ready }, previousTime, rotor = 0, demo = false;
    let goal = { x: 0, lift: 0 };
    const canSpeak = Boolean(speech && window.SpeechSynthesisUtterance);
    document.getElementById('flight-audio').hidden = !canSpeak;
    bench.hidden = false;

    function announce(next, text) {
      stage = next;
      if (status.textContent !== text) status.textContent = text;
      refresh();
    }
    function refresh() {
      const grounded = !current && stage !== 'air';
      for (const button of controls) {
        const action = button.dataset.flight;
        const enabled = action === 'play' || action === 'stop' || (grounded && ['talk', 'walk', 'takeoff'].includes(action))
          || (stage === 'air' && ['left', 'right', 'rise', 'lower', 'land'].includes(action));
        button.setAttribute('aria-disabled', String(!enabled));
        if (action === 'play') button.textContent = demo ? 'Stop demo' : stage === 'done' ? 'Replay demo' : 'Play demo';
      }
    }
    function cancelVoice() {
      if (utterance) speech.cancel();
      utterance = null;
    }
    function speak() {
      if (!canSpeak || !voice.checked) return;
      cancelVoice();
      utterance = new SpeechSynthesisUtterance(line);
      speech.speak(utterance);
    }
    function reset() {
      cancelVoice();
      current = null;
      demo = false;
      queue = [];
      rotor = 0;
      previousTime = undefined;
      goal = { x: 0, lift: 0 };
      state = { ...ready };
      announce('ready', 'Ready to demonstrate.');
      paint();
    }

    const steps = {
      talk: () => ['talk', `“${line}”`, 4400, { pose: 0 }],
      deploy: () => ['deploy', 'Unfolding the four backpack legs.', 2600, { pose: 6 }],
      walk: () => ['walk', 'Walking on the four articulated backpack legs.', 5000, { pose: 15 }],
      convert: () => ['convert', 'Turning the legs into four rotor stations.', 2600, { pose: 20 }],
      rise: () => ['takeoff', 'Spinning up and taking off.', 1600, { lift: 165 }],
      fly: () => ['fly', 'Flying a short pass.', 3300, { lift: 165 }],
      land: () => ['land', 'Descending and landing.', 1650, { lift: 0, x: 0 }],
      settle: () => ['settle', 'Returning to walking mode.', 2250, { pose: 15 }]
    };
    function next() {
      const cue = queue.shift();
      if (!cue) {
        current = null;
        if (demo) {
          demo = false;
          announce('done', 'Demo complete. The robot is back in walking mode.');
        } else if (state.lift > 0) {
          goal = { x: state.x, lift: state.lift };
          announce('air', 'In flight. Use the movement controls or land.');
        } else announce('ground', stage === 'walk' ? 'Walk complete. Ready for another command.' : 'On the ground. Ready for another command.');
        return;
      }
      const [name, message, duration, target] = steps[cue]();
      current = { name, duration, elapsed: 0, from: { ...state }, to: { ...state, ...target } };
      announce(name, message);
      if (name === 'talk') speak();
    }
    function begin(cues) {
      assemble();
      previousTime = undefined;
      queue = cues;
      next();
      paint();
    }
    function advance(now) {
      if (!current && stage !== 'air') return false;
      const dt = previousTime === undefined ? 0 : Math.min(100, Math.max(0, now - previousTime));
      previousTime = now;
      const simple = reduced?.matches;
      if (current) {
        current.elapsed += dt;
        const { name, elapsed, duration, from, to } = current;
        const t = clamp(elapsed / duration, 0, 1);
        const sample = simple ? Math.round(t * 4) / 4 : t;
        const progress = name === 'walk' ? sample : ease(sample);
        for (const key of ['pose', 'lift', 'x']) state[key] = from[key] + (to[key] - from[key]) * progress;
        if (name === 'fly') state.x = 122 * Math.sin(sample * Math.PI * 2);
        state.nod = name === 'talk' && !simple ? .11 * Math.sin(elapsed * .012) * Math.sin(t * Math.PI) : 0;
        if (t === 1) next();
      } else {
        for (const key of ['lift', 'x']) {
          const delta = goal[key] - state[key];
          state[key] = simple || Math.abs(delta) < 1 ? goal[key] : state[key] + delta * Math.min(1, dt / 115);
        }
      }
      const power = stage === 'takeoff' ? .85 : ['air', 'fly', 'land'].includes(stage) ? 1 : 0;
      rotor = power ? (rotor + dt * .019 * power) % (Math.PI * 2) : 0;
      state.rotor = simple ? 0 : rotor;
      return Boolean(current || (stage === 'air' && !simple));
    }

    for (const button of modes) button.addEventListener('click', () => {
      if (mode === button.dataset.flightMode) return;
      mode = button.dataset.flightMode;
      for (const tab of modes) tab.setAttribute('aria-pressed', String(tab === button));
      auto.hidden = mode !== 'auto';
      manual.hidden = mode !== 'manual';
      if (mode === 'manual' && demo) {
        cancelVoice();
        demo = false;
        current = null;
        queue = [];
        state.nod = 0;
        if (state.lift > 0) {
          goal = { x: state.x, lift: Math.max(40, state.lift) };
          announce('air', 'Manual control. Use the movement controls or land.');
        } else {
          state.rotor = 0;
          announce('ground', 'Manual control. Choose a ground command.');
        }
        paint();
      } else if (mode === 'auto') reset();
    });
    for (const button of controls) button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      const action = button.dataset.flight;
      if (action === 'stop' || (action === 'play' && demo)) { reset(); return; }
      if (action === 'play') {
        demo = true;
        state = { ...ready, pose: 0 };
        begin(['talk', 'deploy', 'walk', 'convert', 'rise', 'fly', 'land', 'settle']);
      } else if (action === 'talk') {
        state.pose = 0;
        begin(['talk']);
      } else if (action === 'walk') begin(['deploy', 'walk']);
      else if (action === 'takeoff') begin([...(state.pose < 6 ? ['deploy'] : []), 'convert', 'rise']);
      else if (action === 'land') begin(['land', 'settle']);
      else {
        goal.x = clamp(goal.x + (action === 'left' ? -65 : action === 'right' ? 65 : 0), -185, 185);
        goal.lift = clamp(goal.lift + (action === 'rise' ? 55 : action === 'lower' ? -55 : 0), 45, 240);
        announce('air', `In flight · ${goal.x < 0 ? 'left' : goal.x > 0 ? 'right' : 'center'} · ${goal.lift < 135 ? 'low' : goal.lift > 185 ? 'high' : 'mid-height'}.`);
        paint();
      }
    });
    voice.addEventListener('change', () => { if (!voice.checked) cancelVoice(); });
    refresh();
    return { advance, reset, get state() { return state; } };
  };
})();
