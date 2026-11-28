(() => {
  'use strict';
  const bench = document.getElementById('model-bench');
  const canvas = document.getElementById('bench-canvas');
  const poster = document.getElementById('bench-poster');
  const hint = document.getElementById('bench-hint');
  const reset = document.getElementById('bench-reset');
  const explode = document.getElementById('bench-explode');
  const parts = document.getElementById('bench-parts');
  const description = document.getElementById('bench-description');
  const meshSource = new URL('bench-meshes.js?v=4', document.currentScript?.src || document.baseURI).href;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const assembledDescription = description.textContent;
  const view = [-.56, .32];
  const layers = [
    ['Humanoid', 'The Unitree G1 digital model is the base for the backpack study.'],
    ['Backpack frame', 'The mount and crossbars connect the deployable limbs to the torso.'],
    ['Front left', 'This limb links the upper mount to a rotor station at its tip.'],
    ['Front right', 'This limb mirrors the front left across the backpack frame.'],
    ['Rear left', 'A sliding rear mount gives this limb room to swing out.'],
    ['Rear right', 'The rear pair uses the same jointed links and rotor hinges as the front.']
  ];
  let context, mesh, yaw, pitch, drag, frame, transition, fits;
  let flight, animationFrames, hubs, inView = true;
  let spread = 0, expanded = false, active = -1, projected = [];

  function draw(timestamp) {
    frame = null;
    if (!mesh || canvas.hidden) return;
    if (flight && inView && !document.hidden && flight.advance(timestamp)) paint();
    const { pose, lift, x: drift, rotor, nod } = flight?.state || { pose: 20, lift: 0, x: 0, rotor: 0, nod: 0 };
    const sample = pose * 5;
    const lo = Math.floor(sample), mix = sample - lo;
    const matrices = lo === 100 ? null : animationFrames?.map(node =>
      mix ? node[lo].map((value, i) => value + (node[lo + 1][i] - value) * mix) : node[lo]);
    if (transition) {
      const t = reduced?.matches ? 1 : Math.min(1, Math.max(0, (timestamp - transition.start) / 420));
      spread = transition.from + (transition.to - transition.from) * (t * t * (3 - 2 * t));
      if (t === 1) transition = null;
      else paint();
    }
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    context.clearRect(0, 0, w, h);
    const radius = Math.min(w * .84, h * 1.13) / (2 * (fits[0] + (fits[1] - fits[0]) * spread + lift * .33 + Math.abs(drift) * .26));
    if ((pose !== 20 || lift || rotor) && context.ellipse) {
      const fade = Math.max(.2, .54 - lift / 650);
      context.fillStyle = `rgba(9, 21, 18, ${fade})`;
      context.beginPath();
      context.ellipse(w / 2 + drift * radius, h * .84, radius * (135 + lift * .21), h * .022, 0, 0, Math.PI * 2);
      context.fill();
    }
    const [cy, sy, cx, sx] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const faces = [];
    mesh.forEach(({ v, f, palette, offset, group, node, head, rotor: station }) => {
      const points = [];
      const dim = Number(active !== -1 && group !== active);
      const m = matrices?.[node];
      const hub = rotor && hubs?.[station];
      const spinCos = hub ? Math.cos(rotor) : 1;
      const spinSin = hub ? Math.sin(rotor) * (station === 0 || station === 3 ? 1 : -1) : 0;
      const nodCos = head && nod ? Math.cos(nod) : 1, nodSin = head && nod ? Math.sin(nod) : 0;
      for (let i = 0; i < v.length; i += 3) {
        let x = v[i], y = v[i + 1], z = v[i + 2];
        if (hub) {
          const a = x - hub[0], b = z - hub[2];
          x = hub[0] + a * spinCos + b * spinSin;
          z = hub[2] + b * spinCos - a * spinSin;
        }
        if (nodSin) {
          const a = y - head[1], b = z - head[2];
          y = head[1] + a * nodCos - b * nodSin;
          z = head[2] + a * nodSin + b * nodCos;
        }
        if (m) {
          const px = m[0] * x + m[1] * y + m[2] * z + m[3];
          const py = m[4] * x + m[5] * y + m[6] * z + m[7];
          z = m[8] * x + m[9] * y + m[10] * z + m[11];
          x = px; y = py;
        }
        x += spread * offset[0]; y += spread * offset[1]; z += spread * offset[2];
        const a = x * cy + z * sy, b = z * cy - x * sy;
        points.push([a, y * cx - b * sx, y * sx + b * cx]);
      }
      for (let i = 0; i < f.length; i += 3) {
        const [a, b, c] = [points[f[i]], points[f[i + 1]], points[f[i + 2]]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        if (nz < .05) continue;
        const light = (-.38 * nx + .52 * ny + .75 * nz) / Math.hypot(nx, ny, nz);
        const fill = palette[dim][Math.min(31, Math.round(31 * Math.max(0, light)))];
        faces.push({ a, b, c, group, fill, z: a[2] + b[2] + c[2] });
      }
    });
    faces.sort((a, b) => a.z - b.z);
    context.lineWidth = .66 * dpr;
    context.lineJoin = 'round';
    projected = [];
    const toScreen = point => [w / 2 + (point[0] + drift) * radius, h / 2 - (point[1] + lift) * radius];
    for (const { a, b, c, group, fill } of faces) {
      const sa = toScreen(a), sb = toScreen(b), sc = toScreen(c);
      if (expanded && !transition) projected.push({ triangle: [sa, sb, sc], group });
      context.fillStyle = context.strokeStyle = fill;
      context.beginPath();
      context.moveTo(...sa);
      context.lineTo(...sb);
      context.lineTo(...sc);
      context.closePath();
      context.fill();
      context.stroke();
    }
  }

  function paint() { if (frame == null) frame = requestAnimationFrame(draw); }
  function highlight(index) {
    active = active === index ? -1 : index;
    parts.querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
    description.textContent = layers[active]?.[1] || assembledDescription;
    paint();
  }
  function setExpanded(value, animate = true) {
    expanded = value;
    parts.hidden = !value;
    explode.setAttribute('aria-pressed', String(value));
    hint.textContent = value ? 'Tap a part or choose its label' : 'Drag, swipe, or use arrow keys';
    if (!value) highlight(-1);
    const target = Number(value);
    if (animate && !reduced?.matches && spread !== target) transition = { start: performance.now(), from: spread, to: target };
    else { transition = null; spread = target; }
    paint();
  }
  function resetView() { [yaw, pitch] = view; setExpanded(false); }

  function ready() {
    const { parts: geometry, frames, hubs: rotorHubs } = window.BenchMeshes?.robot || {};
    if (!geometry?.length || !context) return;
    animationFrames = frames;
    hubs = rotorHubs;
    mesh = geometry.map(part => ({ ...part, palette: [1, .48].map(factor =>
      Array.from({ length: 32 }, (_, i) => `rgb(${part.color.map(n => Math.round(n * factor * (.45 + .55 * i / 31))).join(' ')})`)) }));
    fits = [0, 1].map(amount => mesh.reduce((max, { v, offset }) => {
      for (let i = 0; i < v.length; i += 3) {
        const distance = Math.hypot(v[i] + amount * offset[0], v[i + 1] + amount * offset[1], v[i + 2] + amount * offset[2]);
        max = Math.max(max, distance);
      }
      return max;
    }, 1));
    parts.replaceChildren(...layers.map(([name], index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.addEventListener('click', () => highlight(index));
      return button;
    }));
    canvas.hidden = false;
    poster.hidden = true;
    reset.hidden = explode.hidden = false;
    resetView();
    if (animationFrames?.length && window.BenchFlight) {
      flight = window.BenchFlight({ paint, assemble: () => setExpanded(false), reduced });
      if (window.IntersectionObserver) new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView) paint();
      }, { rootMargin: '80px' }).observe(canvas);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); });
    }
    if (window.ResizeObserver) new ResizeObserver(paint).observe(canvas);
    else window.addEventListener('resize', paint);
  }

  function load() {
    context = canvas.getContext('2d');
    if (!context) return;
    if (window.BenchMeshes) { ready(); return; }
    const script = document.createElement('script');
    script.src = meshSource;
    script.addEventListener('load', ready, { once: true });
    document.head.appendChild(script);
  }

  const rotate = (x, y) => {
    yaw = (yaw + x) % (2 * Math.PI);
    pitch = Math.max(-1.5, Math.min(1.5, pitch + y));
    paint();
  };
  reset.addEventListener('click', resetView);
  explode.addEventListener('click', () => { if (!expanded) flight?.reset(); setExpanded(!expanded); });
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag || !mesh) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false };
    canvas.setPointerCapture?.(event.pointerId);
    canvas.classList.add('is-orbiting');
  });
  canvas.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 5) return;
    drag.moved = true;
    rotate((event.clientX - drag.x) * .009, (event.clientY - drag.y) * .009);
    drag.x = event.clientX;
    drag.y = event.clientY;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, event => {
    if (drag?.id !== event.pointerId) return;
    if (type === 'pointerup' && !drag.moved && expanded && !transition) {
      const b = canvas.getBoundingClientRect();
      const x = (event.clientX - b.left) * canvas.width / b.width, y = (event.clientY - b.top) * canvas.height / b.height;
      const side = (a,c) => (c[0] - a[0]) * (y - a[1]) - (c[1] - a[1]) * (x - a[0]);
      for (let i = projected.length - 1; i >= 0; i--) {
        const { triangle: [a,c,d], group } = projected[i];
        const edges = [side(a,c),side(c,d),side(d,a)];
        if (edges.every(n => n >= 0) || edges.every(n => n <= 0)) { highlight(group); break; }
      }
    }
    drag = null;
    canvas.classList.remove('is-orbiting');
  });
  canvas.addEventListener('keydown', event => {
    const step = { ArrowLeft: [-.16, 0], ArrowRight: [.16, 0], ArrowUp: [0, -.16], ArrowDown: [0, .16] };
    if (!Object.hasOwn(step, event.key) || !mesh) return;
    event.preventDefault();
    rotate(...step[event.key]);
  });
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { observer.disconnect(); load(); }
    }, { rootMargin: '280px' });
    observer.observe(bench);
  } else load();
})();
