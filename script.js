(() => {
  'use strict';
  const { projects, featuredIds, filterProjects } = window.Portfolio;
  const archiveProjects = projects.filter(project => !featuredIds.includes(project.id));
  const archiveState = { category: 'all', query: '', expanded: false };
  const initialLimit = 8;
  const byId = id => projects.find(project => project.id === Number(id));
  const element = id => document.getElementById(id);
  const projectDialog = element('project-dialog');
  const modelLink = element('project-model');
  const modelBench = element('model-bench');
  const benchProjects = { 12: 'cairbox', 4: 'joint' };
  let benchRequest;
  let navigationIds = [];
  let currentProjectId = null;
  let lastTrigger = null;
  let searchTimer;

  function makeText(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function renderProject(id) {
    const project = byId(id);
    if (!project) return;
    currentProjectId = project.id;
    element('project-title').textContent = project.title;
    element('project-question').textContent = project.question;
    element('project-description').textContent = project.description;
    element('project-role').textContent = project.role;
    element('project-tech').textContent = project.tech;
    element('project-implementation').open = false;
    element('project-status').textContent = project.status;
    modelLink.hidden = !benchProjects[project.id] || lastTrigger === element('bench-project');
    const external = element('project-external');
    external.hidden = !project.url;
    if (project.url) external.href = project.url;
    else external.removeAttribute('href');
    const position = navigationIds.indexOf(project.id);
    element('project-position').textContent = `${position + 1} / ${navigationIds.length}`;
    element('project-prev').disabled = position <= 0;
    element('project-next').disabled = position >= navigationIds.length - 1;
    projectDialog.scrollTop = 0;
  }

  function openProject(id, trigger, contextIds = projects.map(project => project.id)) {
    if (!byId(id)) return;
    navigationIds = contextIds.map(Number);
    lastTrigger = trigger;
    renderProject(id);
    projectDialog.showModal();
    document.body.classList.add('dialog-open');
  }

  document.querySelectorAll('.project[data-project]').forEach(button => {
    const project = byId(button.dataset.project);
    const details = document.createElement('div');
    details.className = 'project-card-details';
    details.append(makeText('p', project.summary, 'project-summary'));
    button.append(details);
    button.addEventListener('click', () => openProject(project.id, button, featuredIds));
  });

  // The illustrated objects are entry points, not representations of these projects.
  const workshopLinks = {
    water: 1,
    sun: 18,
    robot: 8
  };
  const workbench = element('workbench-caption');
  const workbenchButton = element('workbench-project');
  let activePart;
  function showWorkbenchProject(part, announce = false) {
    if (!Object.hasOwn(workshopLinks, part) || part === activePart) return;
    const project = byId(workshopLinks[part]);
    activePart = part;
    workbench.dataset.part = part;
    element('workbench-name').textContent = project.title;
    if (announce) element('workbench-update').textContent = `Related project: ${project.title}.`;
  }
  workbench.hidden = false;
  showWorkbenchProject('water');
  element('workshop-scene').addEventListener('workshop:explore', event => showWorkbenchProject(event.detail?.part, true));
  workbenchButton.addEventListener('click', () => openProject(workshopLinks[activePart], workbenchButton, Object.values(workshopLinks)));
  const benchProject = element('bench-project');
  benchProject.addEventListener('click', () => openProject(Number(benchProject.dataset.project), benchProject, [12, 4]));

  const mapContent = {
    sense: { title: 'What can we pick up?', description: 'A change in a face or a vibration can be the first clue.', ids: [5, 13, 20] },
    think: { title: 'What should it do next?', description: 'I test how small models and assistants make decisions when they’re part of something people can use.', ids: [11, 9, 15] },
    build: { title: 'How do the pieces fit?', description: 'I bring the moving parts, the code, and the controls together and see how they hold up.', ids: [2, 1, 0] }
  };
  function renderMap(key) {
    const content = mapContent[key];
    element('map-panel-title').textContent = content.title;
    element('map-panel-description').textContent = content.description;
    document.querySelectorAll('[data-map]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.map === key)));
    const buttons = content.ids.map(id => {
      const button = makeText('button', `${byId(id).title} ↗`);
      button.type = 'button';
      button.addEventListener('click', () => openProject(id, button, content.ids));
      return button;
    });
    element('map-projects').replaceChildren(...buttons);
  }
  document.querySelectorAll('[data-map]').forEach(button => button.addEventListener('click', () => renderMap(button.dataset.map)));
  renderMap('sense');

  function currentArchiveMatches() { return filterProjects(archiveProjects, archiveState); }

  function renderArchive() {
    const matches = currentArchiveMatches();
    const searching = archiveState.category !== 'all' || archiveState.query.trim() !== '';
    const visible = searching || archiveState.expanded ? matches : matches.slice(0, initialLimit);
    const fragment = document.createDocumentFragment();
    visible.forEach(project => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'archive-row';
      const text = document.createElement('span');
      text.className = 'archive-row-copy';
      text.append(makeText('span', project.title, 'archive-project-title'), makeText('span', project.summary, 'archive-project-summary'));
      const arrow = makeText('span', '↗', 'archive-arrow');
      arrow.setAttribute('aria-hidden', 'true');
      button.append(text, arrow);
      button.addEventListener('click', () => openProject(project.id, button, matches.map(item => item.id)));
      fragment.append(button);
    });
    element('archive-list').replaceChildren(fragment);
    element('archive-empty').hidden = matches.length !== 0;
    element('archive-count').textContent = searching ? `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}` : `${visible.length} of ${matches.length} projects`;
    const expand = element('archive-expand');
    expand.hidden = searching || matches.length <= initialLimit;
    expand.setAttribute('aria-expanded', String(archiveState.expanded));
    expand.replaceChildren(makeText('span', archiveState.expanded ? 'Show a shorter list' : `Show all ${matches.length} additional projects`), makeText('span', archiveState.expanded ? '↑' : '↓'));
    document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === archiveState.category)));
  }

  document.querySelectorAll('[data-filter]').forEach(button => {
    button.addEventListener('click', () => { archiveState.category = button.dataset.filter; renderArchive(); });
  });
  element('project-search').addEventListener('input', event => {
    archiveState.query = event.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderArchive, 130);
  });
  element('archive-expand').addEventListener('click', () => {
    archiveState.expanded = !archiveState.expanded;
    renderArchive();
    if (!archiveState.expanded) element('archive-count').scrollIntoView({ block: 'nearest' });
  });
  element('reset-filters').addEventListener('click', () => {
    clearTimeout(searchTimer);
    archiveState.category = 'all';
    archiveState.query = '';
    element('project-search').value = '';
    renderArchive();
    element('project-search').focus();
  });
  renderArchive();

  element('project-prev').addEventListener('click', () => {
    const position = navigationIds.indexOf(currentProjectId);
    if (position > 0) renderProject(navigationIds[position - 1]);
  });
  element('project-next').addEventListener('click', () => {
    const position = navigationIds.indexOf(currentProjectId);
    if (position < navigationIds.length - 1) renderProject(navigationIds[position + 1]);
  });
  projectDialog.querySelector('.dialog-close').addEventListener('click', () => projectDialog.close());
  modelLink.addEventListener('click', () => {
    benchRequest = benchProjects[currentProjectId];
    if (benchRequest) projectDialog.close();
  });
  projectDialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    if (benchRequest) {
      modelBench.dataset.activeMesh = benchRequest;
      benchRequest = null;
      modelBench.dispatchEvent(new Event('bench:select'));
      modelBench.scrollIntoView({ block: 'start', behavior: 'instant' });
      element('bench-title').focus({ preventScroll: true });
      return;
    }
    if (lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
  });
  projectDialog.addEventListener('click', event => {
    const bounds = projectDialog.getBoundingClientRect();
    if (event.target === projectDialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) projectDialog.close();
  });

  const contactTopics = {
    project: {
      subject: 'An idea worth building together',
      prompt: 'Tell me what you’re trying to make, where you’re stuck, or what kind of collaboration you have in mind.',
      caption: 'An idea on your side. A conversation in between.'
    },
    ideas: {
      subject: 'A conversation about AI, robotics, and connected systems',
      prompt: 'A model you’re exploring, a robot you’re building, or an engineering question you can’t quite leave alone. I’d like to hear it.',
      caption: 'Different disciplines. Plenty of common ground.'
    },
    hello: {
      subject: 'Hello, Dilukshan',
      prompt: 'An introduction, a thoughtful question, or something in the portfolio that caught your attention. A simple hello is enough.',
      caption: 'No grand plan needed. Just a good connection.'
    }
  };
  function setContactTopic(key) {
    const topic = contactTopics[key];
    if (!topic) return;
    element('contact').dataset.topic = key;
    element('contact-subject').textContent = topic.subject;
    element('contact-prompt').textContent = topic.prompt;
    element('connection-caption').textContent = topic.caption;
    element('contact-link').href = `mailto:${element('email-display').textContent.trim()}?subject=${encodeURIComponent(topic.subject)}`;
    document.querySelectorAll('[data-contact-topic]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.contactTopic === key));
    });
    const preview = document.querySelector('.contact-message-preview');
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (preview.animate && !reduceMotion && key !== 'project') {
      preview.getAnimations?.().forEach(animation => animation.cancel());
      preview.animate([{ opacity: .6, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 220, easing: 'ease-out' });
    }
  }
  document.querySelectorAll('[data-contact-topic]').forEach(button => {
    button.addEventListener('click', () => setContactTopic(button.dataset.contactTopic));
  });
  setContactTopic('project');

  element('copy-email').addEventListener('click', async () => {
    const address = element('email-display').textContent.trim();
    try {
      await navigator.clipboard.writeText(address);
      element('copy-status').textContent = 'Email copied. I’d love to hear what you’re working on.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(element('email-display'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      element('copy-status').textContent = 'Email selected — press Ctrl+C or copy it from here.';
    }
  });

  const header = document.querySelector('.site-header');
  function sizeStoryHeader() {
    document.documentElement.style.setProperty('--story-header-space', `${Math.ceil(header.getBoundingClientRect().height || 98) + 20}px`);
  }
  sizeStoryHeader();
  if ('ResizeObserver' in window) new window.ResizeObserver(sizeStoryHeader).observe(header);
  else window.addEventListener('resize', sizeStoryHeader);
  const storyLinks = [...document.querySelectorAll('nav a[href^="#"]')];
  function markChapter(hash) {
    const chapter = ['#archive', '#featured-projects', '#model-bench'].includes(hash) ? '#work' : hash === '#journey' ? '#about' : hash;
    storyLinks.forEach(link => {
      if (link.getAttribute('href') === chapter) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  markChapter(window.location.hash || '#home');
  window.addEventListener('hashchange', () => markChapter(window.location.hash || '#home'));
  storyLinks.forEach(link => link.addEventListener('click', () => markChapter(link.getAttribute('href'))));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        markChapter(`#${entry.target.id}`);
      });
    }, { rootMargin: '-10% 0px -55% 0px', threshold: 0 });
    storyLinks.forEach(link => { const section = document.querySelector(link.getAttribute('href')); if (section) observer.observe(section); });
  }
})();
