(() => {
  'use strict';
  const bench = document.getElementById('model-bench');
  const canvas = document.getElementById('bench-canvas');
  const poster = document.getElementById('bench-poster');
  const hint = document.getElementById('bench-hint');
  const project = document.getElementById('bench-project');
  const reset = document.getElementById('bench-reset');
  const explode = document.getElementById('bench-explode');
  const parts = document.getElementById('bench-parts');
  const description = document.getElementById('bench-description');
  const buttons = [...bench.querySelectorAll('[data-mesh]')];
  const meshSource = new URL('bench-meshes.js?v=2', document.currentScript?.src || document.baseURI).href;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const models = {
    cairbox: { id: 12, title: 'CairBox enclosure', description: 'Selected layers from the cargo-enclosure CAD, shown as a simplified preview.', view: [-.53, .38], center: 100, layers: [
      ['Base', 'The lower support layer sits beneath the container.'],
      ['Shell', 'The main enclosure surrounds the cargo space.'],
      ['Tray', 'The adjustable bed is a separate part inside the shell.'],
      ['Lid', 'The lid is shown at the angle stored in the CAD export.']
    ] },
    joint: { id: 4, title: 'Walking–flying robot linkage', description: 'Three limb segments from the Gazebo concept. This view shows their geometry, not a movement or load simulation.', view: [-.48, .28], center: 0, layers: [
      ['Upper link', 'The upper segment connects the limb to its shoulder assembly.'],
      ['Middle link', 'The middle segment connects the upper link to the tip.'],
      ['Tip link', 'The outer segment ends at the station shown in the concept.']
    ] }
  };
  let context, mesh, model, yaw, pitch, drag, frame, transition;
  let spread = 0, expanded = false, active = -1, projected = [], fits, appearance;

  function draw(timestamp) {
    frame = null;
    if (!mesh || canvas.hidden) return;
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
    const radius = Math.min(w * .87, h * .88) / (2 * (fits[0] + (fits[1] - fits[0]) * spread));
    const [cy, sy, cx, sx] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const faces = [];
    mesh.parts.forEach(({ v, f, color, offset }, part) => {
      const points = [];
      for (let i = 0; i < v.length; i += 3) {
        const x = v[i] + spread * offset[0], y = v[i + 1] + spread * (offset[1] - model.center), z = v[i + 2] + spread * offset[2];
        const a = x * cy + z * sy, b = z * cy - x * sy;
        points.push([a, y * cx - b * sx, y * sx + b * cx]);
      }
      for (let i = 0; i < f.length; i += 3) {
        const [a, b, c] = [points[f[i]], points[f[i + 1]], points[f[i + 2]]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        if (Math.abs(nz) < .05) continue;
        if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const light = (-.38 * nx + .52 * ny + .75 * nz) / Math.hypot(nx, ny, nz);
        const shade = (.41 + .62 * Math.max(0, light)) * (active === -1 || part === active ? 1 : .57);
        faces.push({ a, b, c, part, color, z: a[2] + b[2] + c[2], shade });
      }
    });
    faces.sort((a, b) => a.z - b.z);
    context.lineWidth = .8 * dpr;
    context.lineJoin = 'round';
    projected = [];
    const toScreen = point => [w / 2 + point[0] * radius, h / 2 - point[1] * radius];
    for (const { a, b, c, part, shade, color } of faces) {
      const triangle = [toScreen(a), toScreen(b), toScreen(c)];
      if (expanded) projected.push({ triangle, part });
      context.fillStyle = context.strokeStyle = `rgb(${color.map(channel => Math.round(channel * shade)).join(' ')})`;
      context.beginPath();
      context.moveTo(...triangle[0]);
      context.lineTo(...triangle[1]);
      context.lineTo(...triangle[2]);
      context.closePath();
      context.fill();
      context.stroke();
    }
  }

  function paint() { if (frame == null) frame = requestAnimationFrame(draw); }
  function highlight(index) {
    active = active === index ? -1 : index;
    parts.querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
    description.textContent = model.layers[active]?.[1] || model.description;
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
  function resetView() { [yaw, pitch] = model.view; setExpanded(false); }
  function select(key) {
    const switching = Boolean(model) && model !== models[key];
    bench.dataset.activeMesh = key;
    model = models[key];
    mesh = window.BenchMeshes[key];
    fits = [0, 1].map(amount => mesh.parts.reduce((max, { v, offset }) => {
      for (let i = 0; i < v.length; i += 3) {
        const distance = Math.hypot(v[i] + amount * offset[0], v[i + 1] + amount * (offset[1] - model.center), v[i + 2] + amount * offset[2]);
        max = Math.max(max, distance);
      }
      return max;
    }, 1));
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.mesh === key));
    document.getElementById('bench-name').textContent = model.title;
    parts.replaceChildren(...model.layers.map(([name], index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.addEventListener('click', () => highlight(index));
      return button;
    }));
    canvas.setAttribute('aria-label', `${model.title}, interactive 3D model`);
    project.dataset.project = model.id;
    [yaw, pitch] = model.view;
    setExpanded(false, false);
    if (switching && !reduced?.matches && canvas.animate) {
      appearance?.cancel();
      appearance = canvas.animate([{ opacity: .48 }, { opacity: 1 }], { duration: 210, easing: 'ease-out' });
    }
  }

  function ready() {
    if (!window.BenchMeshes || !context) return;
    canvas.hidden = false;
    poster.hidden = true;
    project.hidden = reset.hidden = explode.hidden = bench.querySelector('.bench-options').hidden = false;
    hint.textContent = 'Drag, swipe, or use arrow keys';
    select(Object.hasOwn(models, bench.dataset.activeMesh) ? bench.dataset.activeMesh : 'cairbox');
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
  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.mesh));
  bench.addEventListener('bench:select', () => {
    if (mesh && Object.hasOwn(models, bench.dataset.activeMesh)) select(bench.dataset.activeMesh);
  });
  reset.addEventListener('click', resetView);
  explode.addEventListener('click', () => setExpanded(!expanded));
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
        const { triangle: [a,c,d], part } = projected[i];
        const edges = [side(a,c),side(c,d),side(d,a)];
        if (edges.every(n => n >= 0) || edges.every(n => n <= 0)) { highlight(part); break; }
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
