(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const PROJECTS = window.PROJECTS || {};
  const EMAIL = 'junaidrasul431@gmail.com';
  const WHATSAPP = '923054797476';
  // Free key from https://web3forms.com. It is meant to be public, so it is safe here.
  // While it is empty, the form uses this site's own /api/contact endpoint.
  const WEB3FORMS_KEY = '';

  root.classList.add('js');

  /** Build an element. Text is always set as text, never parsed as HTML. */
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key in node) node[key] = value;
      else node.setAttribute(key, value);
    }
    node.append(...children);
    return node;
  }

  /* ---------- Navigation ---------- */

  const navToggle = $('#navToggle');
  const navLinks = $$('#navLinks a');

  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  }
  navToggle.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  navLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', (e) => {
    if (root.classList.contains('menu-open') && !e.target.closest('.nav')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) {
      setMenu(false);
      navToggle.focus();
    }
  });

  const onScroll = () => root.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Sections without their own nav entry keep the closest one before them highlighted.
  const navFor = { hero: '', overview: '', expertise: 'expertise', experience: 'experience', work: 'work', ai: 'ai', rag: 'ai', cloud: 'cloud', github: '', education: '', contact: 'contact' };
  const sectionObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const current = navFor[entry.target.id];
      navLinks.forEach((link) => {
        if (current && link.hash === `#${current}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-35% 0px -60% 0px' });
  Object.keys(navFor).forEach((id) => sectionObserver.observe(document.getElementById(id)));

  /* ---------- Hero: the stack as a vector space ---------- */

  // Positions are drawn by hand so related tools sit together. The third value
  // marks the shorter set used on narrow screens, with its own position.
  const NODES = [
    ['React.js', .10, .11, [.05, .10]], ['Next.js', .31, .06, [.32, .06]], ['TypeScript', .22, .20, [.20, .22]], ['JavaScript', .43, .15],
    ['Redux Toolkit', .05, .30], ['Tailwind CSS', .33, .31],
    ['Node.js', .58, .21, [.55, .18]], ['Express.js', .72, .11, [.72, .08]], ['Socket.io', .53, .05], ['Golang', .67, .30],
    ['REST APIs', .50, .39], ['Microservices', .76, .22],
    ['JWT', .91, .07, [.86, .24]], ['OAuth 2.0', .86, .32], ['RBAC', .92, .15],
    ['MongoDB', .70, .46, [.60, .42]], ['Redis', .90, .46, [.84, .50]], ['PostgreSQL', .80, .56, [.60, .58]],
    ['Docker', .60, .67, [.50, .76]], ['AWS EC2', .77, .69, [.72, .72]], ['S3', .93, .66], ['CloudFront', .82, .80],
    ['Kubernetes', .56, .81], ['GitHub Actions', .64, .93, [.55, .92]], ['Nginx', .90, .92, [.86, .86]], ['Linux', .50, .91],
    ['OpenAI API', .11, .50, [.05, .42]], ['Gemini API', .30, .47], ['RAG', .20, .61, [.24, .53]],
    ['LangChain', .37, .60, [.05, .66]], ['Embeddings', .06, .73], ['Semantic Search', .25, .76, [.12, .82]]
  ];

  // NODES is ordered by domain, so a colour applies up to each index.
  const HUES = [[6, '107,143,255'], [12, '62,214,160'], [15, '255,128,160'], [18, '255,193,99'], [26, '66,208,235'], [Infinity, '176,144,255']];
  const hueAt = (index) => HUES.find(([end]) => index < end)[1];

  function startField() {
    const canvas = $('#field');
    const hero = $('#hero');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const query = { x: 0, y: 0, tx: 0, ty: 0 };
    let w = 0, h = 0, nodes = [], pointerUntil = 0, frame = 0, visible = true, start = 0;

    const labelFont = () => `500 ${w < 560 ? 12.5 : 14}px "Mona Sans", system-ui, sans-serif`;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const compact = w < 560;
      nodes = NODES.map((n, i) => [...n.slice(0, 3), n[3], hueAt(i)]).filter((n) => !compact || n[3]).map(([label, x, y, small, rgb], i) => ({
        label, rgb, phase: i * 1.7, glow: 0,
        bx: (compact ? small[0] : x) * w, by: (compact ? small[1] : y) * h, x: 0, y: 0
      }));
      // Keep every label inside the canvas, whatever its width.
      ctx.font = labelFont();
      for (const n of nodes) n.bx = Math.min(n.bx, w - ctx.measureText(n.label).width - 28);
      if (!query.x) { query.x = query.tx = w * .5; query.y = query.ty = h * .5; }
      if (reduceMotion.matches) draw(0);
    }

    function draw(now) {
      const still = reduceMotion.matches;
      const t = now / 1000;
      if (!start) start = now;
      const intro = still ? 1 : 1 - Math.pow(1 - Math.min((now - start) / 1400, 1), 4);

      if (!still && now > pointerUntil) {
        query.tx = w * (.5 + .34 * Math.sin(t * .31));
        query.ty = h * (.5 + .36 * Math.sin(t * .47 + 1));
      }
      const ease = still ? 1 : .09;
      query.x += (query.tx - query.x) * ease;
      query.y += (query.ty - query.y) * ease;

      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        const dx = still ? 0 : Math.sin(t * .5 + n.phase) * 4;
        const dy = still ? 0 : Math.cos(t * .42 + n.phase) * 4;
        n.x = w / 2 + (n.bx - w / 2) * intro + dx;
        n.y = h / 2 + (n.by - h / 2) * intro + dy;
        n.d = Math.hypot(n.x - query.x, n.y - query.y);
      }
      const nearest = new Set([...nodes].sort((a, b) => a.d - b.d).slice(0, 4));

      ctx.textBaseline = 'middle';
      for (const n of nodes) {
        const hit = nearest.has(n);
        n.glow += ((hit ? 1 : 0) - n.glow) * (still ? 1 : .12);
        const { rgb } = n;
        if (n.glow > .02) {
          ctx.strokeStyle = `rgba(${rgb},${n.glow * .75 * intro})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(query.x, query.y);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${rgb},${(.75 + n.glow * .25) * intro})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 3 + n.glow * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = labelFont();
        ctx.fillStyle = `rgba(${Math.round(150 + n.glow * 90)},${Math.round(158 + n.glow * 84)},${Math.round(174 + n.glow * 72)},${(.72 + n.glow * .28) * intro})`;
        ctx.fillText(n.label, n.x + 11, n.y + 1);
      }
      ctx.strokeStyle = `rgba(240,242,246,${.85 * intro})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(query.x, query.y, 7, 0, Math.PI * 2);
      ctx.stroke();
    }

    function loop(now) {
      draw(now);
      frame = requestAnimationFrame(loop);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && !reduceMotion.matches) frame = requestAnimationFrame(loop);
      else if (reduceMotion.matches) draw(0);
    }

    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      if (x < 0 || y < 0 || x > w || y > h) return;
      query.tx = x;
      query.ty = y;
      pointerUntil = performance.now() + 1800;
      if (reduceMotion.matches) draw(0);
    });
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
    document.addEventListener('visibilitychange', sync);
    reduceMotion.addEventListener('change', sync);
    document.fonts?.ready.then(resize);
    resize();
    sync();
  }
  startField();

  /* ---------- Project cards ---------- */

  // Seating plan illustration.
  const seats = $('#seats');
  for (let row = 0; row < 7; row++) {
    const count = 9 + row;
    for (let i = 0; i < count; i++) {
      const offset = i - (count - 1) / 2;
      const seat = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      seat.setAttribute('x', 320 + offset * 32 - 11);
      seat.setAttribute('y', 120 + row * 34 - offset * offset * .55);
      seat.setAttribute('width', 22);
      seat.setAttribute('height', 22);
      seat.setAttribute('rx', 6);
      if (row === 3 && (i === 6 || i === 7)) seat.setAttribute('class', 'picked');
      else if ((row * 5 + i * 7) % 4 === 0) seat.setAttribute('class', 'taken');
      seats.append(seat);
    }
  }

  $$('.card').forEach((card) => {
    const project = PROJECTS[card.dataset.project];
    if (project?.cover) {
      $('.card-art', card).replaceChildren(el('img', { src: project.cover, alt: `${project.title} screenshot`, loading: 'lazy' }));
    }
  });

  const seenObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-seen');
      seenObserver.unobserve(entry.target);
    }
  }, { threshold: .35 });
  $$('.card-art').forEach((art) => seenObserver.observe(art));

  /* ---------- Motion ---------- */

  // Content rises in as it enters the screen, staggered within each group.
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in');
      revealObserver.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.section > h2, .section-intro, .portrait, .overview > div, .stack-row, .experience-roles, .duties, .card, .rows li, .juno-copy, .node, .lab, .steps li, .path li, .education > div, .reach li, .form, .footer-name').forEach((node) => {
    const group = [...node.parentElement.children].filter((sibling) => sibling.tagName === node.tagName);
    node.classList.add('reveal');
    node.style.animationDelay = `${Math.min(group.indexOf(node), 5) * 80}ms`;
    revealObserver.observe(node);
  });

  // A soft light follows the cursor across cards and panels.
  $$('.card, .duties, .lab, .form').forEach((panel) => {
    panel.classList.add('spot');
    panel.addEventListener('pointermove', (e) => {
      const box = panel.getBoundingClientRect();
      panel.style.setProperty('--mx', `${e.clientX - box.left}px`);
      panel.style.setProperty('--my', `${e.clientY - box.top}px`);
    });
  });

  const progress = $('.progress');
  let progressQueued = false;
  function updateProgress() {
    progressQueued = false;
    const max = root.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  }
  window.addEventListener('scroll', () => {
    if (progressQueued) return;
    progressQueued = true;
    requestAnimationFrame(updateProgress);
  }, { passive: true });

  /* ---------- Dialogs ---------- */

  function openDialog(dialog) {
    if (!dialog.open) dialog.showModal();
    root.classList.add('has-dialog');
  }
  $$('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!$('dialog[open]')) root.classList.remove('has-dialog');
    });
  });

  const detail = $('#detail');

  function showProject(key) {
    const project = PROJECTS[key];
    if (!project) return;

    detail.dataset.project = key;
    const art = $('#detailArt');
    const drawing = $(`.card[data-project="${key}"] .card-art svg`);
    if (project.cover) art.replaceChildren(el('img', { src: project.cover, alt: `${project.title} screenshot` }));
    else if (drawing) {
      const copy = drawing.cloneNode(true);
      $$('[id]', copy).forEach((node) => node.removeAttribute('id'));
      copy.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      art.replaceChildren(copy);
    } else art.replaceChildren();

    $('#detailTitle').textContent = project.title;
    $('#detailSummary').textContent = project.summary;
    $('#detailPoints').replaceChildren(...Object.entries(project.points).map(([heading, items]) =>
      el('div', {}, el('h3', { textContent: heading }), el('ul', {}, ...items.map((text) => el('li', { textContent: text }))))));
    $('#detailStack').replaceChildren(...project.stack.map((name) => el('li', { textContent: name })));
    $('#detailShots').replaceChildren(...project.shots.map((shot) => el('img', { src: shot.src, alt: shot.alt, loading: 'lazy' })));

    const actions = [];
    if (project.demo) actions.push(el('a', { className: 'btn btn-primary', href: project.demo, target: '_blank', rel: 'noopener', textContent: 'Live demo' }));
    if (project.repo) actions.push(el('a', { className: 'btn', href: project.repo, target: '_blank', rel: 'noopener', textContent: 'Source code' }));
    const ask = el('button', { className: actions.length ? 'btn' : 'btn btn-primary', type: 'button', textContent: 'Ask me about this project' });
    ask.addEventListener('click', () => {
      detail.close();
      const message = $('#message');
      if (!message.value.trim()) message.value = `I’d like to hear more about the ${project.title}.\n\n`;
      $('#contact').scrollIntoView();
      $('#name').focus({ preventScroll: true });
    });
    $('#detailActions').replaceChildren(...actions, ask);

    openDialog(detail);
    detail.scrollTop = 0;
    history.replaceState(null, '', `#project-${key}`);
  }
  detail.addEventListener('close', () => {
    if (location.hash.startsWith('#project-')) history.replaceState(null, '', location.pathname + location.search);
  });
  $$('[data-open]').forEach((button) => button.addEventListener('click', () => showProject(button.dataset.open)));

  // Shared links such as /#project-travel open straight into the detail view.
  function openFromHash() {
    if (location.hash.startsWith('#project-')) showProject(location.hash.slice('#project-'.length));
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  /* ---------- Jump-to palette ---------- */

  const palette = $('#palette');
  const paletteInput = $('#paletteInput');
  const paletteList = $('#paletteList');
  const goTo = (id) => () => { document.getElementById(id).scrollIntoView(); };
  const commands = [
    ['Technical expertise', 'Section', goTo('expertise')],
    ['Professional experience', 'Section', goTo('experience')],
    ['Featured projects', 'Section', goTo('work')],
    ['AI engineering', 'Section', goTo('ai')],
    ['Ask this page something (RAG)', 'Section', () => { goTo('rag')(); $('#ragInput').focus({ preventScroll: true }); }],
    ['Cloud and DevOps', 'Section', goTo('cloud')],
    ['GitHub', 'Section', goTo('github')],
    ['Education', 'Section', goTo('education')],
    ['Contact', 'Section', goTo('contact')],
    ...Object.entries(PROJECTS).map(([key, project]) => [project.title, 'Project', () => showProject(key)])
  ];
  let matches = [];
  let active = 0;

  function setActive(index) {
    active = index;
    [...paletteList.children].forEach((item, i) => item.setAttribute('aria-selected', String(i === active)));
    const current = matches.length ? paletteList.children[active] : null;
    if (current) {
      paletteInput.setAttribute('aria-activedescendant', current.id);
      current.scrollIntoView({ block: 'nearest' });
    } else paletteInput.removeAttribute('aria-activedescendant');
  }
  function renderPalette() {
    const term = paletteInput.value.trim().toLowerCase();
    matches = commands.filter(([label, kind]) => `${label} ${kind}`.toLowerCase().includes(term));
    paletteList.replaceChildren(...matches.map(([label, kind], i) => {
      const item = el('li', { id: `cmd-${i}`, role: 'option' }, label, el('span', { textContent: kind }));
      item.addEventListener('click', () => runCommand(i));
      item.addEventListener('pointermove', () => { if (active !== i) setActive(i); });
      return item;
    }));
    if (!matches.length) paletteList.append(el('li', { textContent: 'Nothing matches that. Try “cloud” or “travel”.' }));
    setActive(0);
  }
  function runCommand(index) {
    const command = matches[index];
    if (!command) return;
    palette.close();
    command[2]();
  }
  function openPalette() {
    if (detail.open) detail.close();
    paletteInput.value = '';
    openDialog(palette);
    renderPalette();
    paletteInput.focus();
  }
  $('#paletteOpen').addEventListener('click', openPalette);
  paletteInput.addEventListener('input', renderPalette);
  paletteInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); runCommand(active); }
    if (!matches.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((active + 1) % matches.length); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((active - 1 + matches.length) % matches.length); }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (palette.open) palette.close();
      else openPalette();
    }
  });

  /* ---------- Retrieval demo: TF-IDF + cosine similarity over this page ---------- */

  const STOP = new Set('a an and any are as at be been behind by can could did do does for from had has have he him his how i if in into is it its junaid me muhammad my no not of on or our rasul she so some than that the their them then there these they this those to up us use used uses using was we were what when where which who whose why will with would you your anything something ever fit tell about know good'.split(' '));

  // Words a visitor may use, mapped to words that appear on the page.
  const EXPAND = {
    payment: ['stripe', 'checkout', 'billing'], pay: ['stripe', 'billing'], secure: ['security', 'jwt', 'rbac'], security: ['jwt', 'rbac', 'secure'],
    auth: ['jwt', 'oauth', 'rbac'], login: ['jwt', 'oauth'], cache: ['redis'], database: ['mongodb', 'postgresql', 'redis'],
    job: ['role'], employer: ['role'], company: ['role'], now: ['present', 'current'], currently: ['present', 'current'], work: ['role'],
    degree: ['education', 'university'], study: ['education', 'university'], university: ['education'], deploy: ['docker', 'release', 'ec2'],
    llm: ['openai', 'gemini', 'ai'], gpt: ['openai'], chatbot: ['agent', 'ai'], realtime: ['live', 'socket.io'], real: ['live', 'socket.io'], live: ['socket.io'],
    monitoring: ['prometheus', 'grafana', 'alert'], health: ['hospital', 'clinic'], healthcare: ['hospital', 'clinic'], upload: ['s3'], file: ['s3', 'document'],
    kubernetes: ['docker', 'container'], lead: ['team'], manage: ['team'], shop: ['commerce', 'marketplace'], location: ['islamabad']
  };

  function stem(word) {
    if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
    if (word.length > 3 && word.endsWith('s') && !/(ss|us|is|js|aws)$/.test(word)) return word.slice(0, -1);
    return word;
  }
  function tokens(text) {
    return (text.toLowerCase().replace(/’/g, "'").match(/[a-z0-9]+(?:\.[a-z0-9]+)*/g) || [])
      .map((word) => stem(word.replace(/\.js$/, '')))
      .filter((word) => word.length > 1 && !STOP.has(word));
  }
  function counts(words) {
    const map = new Map();
    for (const word of words) map.set(word, (map.get(word) || 0) + 1);
    return map;
  }

  const chunks = $$('[data-chunk]').map((node) => ({
    title: node.dataset.chunk,
    text: node.dataset.chunkText || [...node.children].map((child) => child.textContent.replace(/\s+/g, ' ').trim().replace(/([^.])$/, '$1.')).join(' '),
    href: `#${node.closest('section').id}`
  }));
  for (const [key, project] of Object.entries(PROJECTS)) {
    chunks.push({
      title: project.title,
      text: `${project.summary} ${Object.values(project.points).flat().join('. ')}. ${project.stack.join(', ')}.`,
      href: `#project-${key}`
    });
  }

  const docFreq = new Map();
  chunks.forEach((chunk) => {
    chunk.counts = counts([...tokens(chunk.title), ...tokens(chunk.text)]);
    for (const word of chunk.counts.keys()) docFreq.set(word, (docFreq.get(word) || 0) + 1);
  });
  function vector(wordCounts) {
    const vec = new Map();
    let sum = 0;
    for (const [word, count] of wordCounts) {
      if (!docFreq.has(word)) continue;
      const weight = (1 + Math.log(count)) * Math.log(1 + chunks.length / docFreq.get(word));
      vec.set(word, weight);
      sum += weight * weight;
    }
    return { vec, norm: Math.sqrt(sum) || 1 };
  }
  chunks.forEach((chunk) => { chunk.vector = vector(chunk.counts); });

  function retrieve(question, limit = 3) {
    const words = tokens(question);
    const expanded = words.flatMap((word) => [word, ...(EXPAND[word] || []).map(stem)]);
    const q = vector(counts(expanded));
    const hits = chunks.map((chunk) => {
      let dot = 0;
      for (const [word, weight] of q.vec) dot += weight * (chunk.vector.vec.get(word) || 0);
      return { chunk, score: dot / (q.norm * chunk.vector.norm) };
    }).filter((hit) => hit.score >= .08).sort((a, b) => b.score - a.score).slice(0, limit);
    return { hits, terms: new Set(q.vec.keys()) };
  }

  function highlight(text, terms) {
    return text.split(/(\s+)/).map((part) =>
      tokens(part).some((word) => terms.has(word)) ? el('mark', { textContent: part }) : part);
  }
  function excerpt(text, max = 190) {
    return text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max))}…`;
  }

  const ragForm = $('#ragForm');
  const ragInput = $('#ragInput');

  function runRetrieval() {
    const question = ragInput.value.trim();
    if (!question) { ragInput.focus(); return; }
    const { hits, terms } = retrieve(question);
    const list = $('#ragHits');
    if (!hits.length) {
      list.replaceChildren(el('li', { className: 'hits-empty', textContent: 'Nothing on this page is close enough. A well-built system says so at this point, instead of letting the model guess.' }));
    } else {
      list.replaceChildren(...hits.map(({ chunk, score }) => {
        const bar = el('i');
        bar.style.transform = `scaleX(${Math.min(score, 1)})`;
        return el('li', {},
          el('div', { className: 'hit-head' }, el('a', { href: chunk.href, textContent: chunk.title }), el('span', { className: 'hit-score', textContent: score.toFixed(2), title: 'Cosine similarity' })),
          el('div', { className: 'hit-bar' }, bar),
          el('p', {}, ...highlight(excerpt(chunk.text), terms)));
      }));
    }
    const context = hits.length
      ? hits.map(({ chunk }, i) => `[${i + 1}] ${chunk.title}\n${chunk.text}`).join('\n\n')
      : '(no passages passed the similarity threshold)';
    $('#ragPrompt').textContent = `Answer using only the context below and cite passages by number. If the context does not contain the answer, say you don't know.\n\nContext:\n${context}\n\nQuestion: ${question}`;
    $('#ragPrompt').scrollTop = 0;
  }
  ragForm.addEventListener('submit', (e) => { e.preventDefault(); runRetrieval(); });
  $$('#ragChips button').forEach((chip) => chip.addEventListener('click', () => {
    ragInput.value = chip.textContent;
    runRetrieval();
  }));
  runRetrieval();

  /* ---------- Contact ---------- */

  $$('[data-copy]').forEach((button) => button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Copy failed';
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 2000);
  }));

  const form = $('#contactForm');
  const formStatus = $('#formStatus');
  const RULES = {
    name: (input) => (input.value.trim() ? '' : 'Enter your name.'),
    email: (input) => (input.value.trim() && input.validity.valid ? '' : 'Enter an email address like name@company.com.'),
    message: (input) => (input.value.trim() ? '' : 'Write a short message.')
  };
  function showError(name, text) {
    form.elements[name].setAttribute('aria-invalid', String(Boolean(text)));
    $(`#${name}-error`).textContent = text;
  }
  Object.keys(RULES).forEach((name) => {
    form.elements[name].addEventListener('input', () => {
      if (form.elements[name].getAttribute('aria-invalid') === 'true') showError(name, RULES[name](form.elements[name]));
    });
  });

  async function deliver(data) {
    const { website, ...fields } = data;
    const viaWeb3 = Boolean(WEB3FORMS_KEY);
    const res = await fetch(viaWeb3 ? 'https://api.web3forms.com/submit' : '/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(viaWeb3
        ? { access_key: WEB3FORMS_KEY, subject: `Portfolio: ${data.scope} from ${data.name}`, ...fields }
        : data),
      signal: AbortSignal.timeout(15000)
    });
    const reply = await res.json();
    if (!res.ok || (viaWeb3 && reply.success !== true)) throw new Error(String(res.status));
  }

  // Works without any email service: the visitor sends the message themselves, already written.
  function offerOtherWays(data) {
    const text = `${data.message}\n\n${data.name}\n${data.email}`;
    const subject = encodeURIComponent(`${data.scope}: ${data.name}`);
    const body = encodeURIComponent(text);
    const link = (label, href, main) => el('a', { className: main ? 'btn btn-primary' : 'btn', href, target: '_blank', rel: 'noopener', textContent: label });
    formStatus.replaceChildren(
      el('span', { textContent: 'Your message is written but not sent yet. Choose how to send it:' }),
      el('span', { className: 'send-options' },
        link('WhatsApp', `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`${data.scope}\n\n${text}`)}`, true),
        link('Gmail', `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${subject}&body=${body}`),
        link('Email app', `mailto:${EMAIL}?subject=${subject}&body=${body}`)));
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const invalid = Object.keys(RULES).filter((name) => {
      const text = RULES[name](form.elements[name]);
      showError(name, text);
      return text;
    });
    if (invalid.length) { form.elements[invalid[0]].focus(); return; }

    const button = $('button[type="submit"]', form);
    const data = Object.fromEntries(new FormData(form));
    button.disabled = true;
    formStatus.textContent = 'Sending…';
    try {
      if (data.website) throw new Error('bot');
      await deliver(data);
      form.reset();
      formStatus.textContent = 'Message sent. I’ll reply to the email address you gave.';
    } catch {
      offerOtherWays(data);
    } finally {
      button.disabled = false;
    }
  });
})();
