/**
 * GrassGreen (G&G) — Official Website Script
 * High-performance vanilla JavaScript: Mobile Drawer, Tab Indicators,
 * Stable Grid Accordion, 3D AST Pipeline Viewport & Desktop Card Tilt.
 * Author: m1oky (https://github.com/m1oky/GrassGreen)
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Toast Notification System ---
  const toast = document.getElementById('toastNotice');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    const msgElem = toast.querySelector('.toast-msg');
    if (msgElem) msgElem.textContent = message;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }

  // --- Real-time GitHub Stars Fetcher ---
  async function fetchGitHubStars() {
    const starElems = document.querySelectorAll('.github-stars-count');
    if (!starElems.length) return;

    const cachedStars = sessionStorage.getItem('gg_stars_count');
    const cachedTimestamp = sessionStorage.getItem('gg_stars_ts');
    const now = Date.now();

    if (cachedStars && cachedTimestamp && (now - Number(cachedTimestamp) < 60000)) {
      starElems.forEach(el => { el.textContent = cachedStars; });
      return;
    }

    try {
      const response = await fetch('https://api.github.com/repos/m1oky/GrassGreen', {
        headers: { 'Accept': 'application/vnd.github.v3+json' }
      });
      if (response.ok) {
        const data = await response.json();
        if (typeof data.stargazers_count === 'number') {
          const val = data.stargazers_count.toString();
          starElems.forEach(el => { el.textContent = val; });
          sessionStorage.setItem('gg_stars_count', val);
          sessionStorage.setItem('gg_stars_ts', now.toString());
        }
      }
    } catch (_) {
      // Retain fallback count offline
    }
  }
  fetchGitHubStars();

  // --- Sliding Tab Indicator Controller ---
  const tabTracks = Array.from(document.querySelectorAll('.tab-track'));

  function syncTabIndicator(track) {
    if (!track) return;
    const indicator = track.querySelector('.tab-indicator');
    const activeBtn = track.querySelector('.active');
    if (!indicator || !activeBtn) return;

    track.classList.add('has-indicator');
    const left = activeBtn.offsetLeft;
    const top = activeBtn.offsetTop;
    const width = activeBtn.offsetWidth;
    const height = activeBtn.offsetHeight;

    if (width === 0) return;

    if (track.classList.contains('code-tabs-nav')) {
      indicator.style.width = `${width}px`;
      indicator.style.transform = `translate3d(${left}px, 0, 0)`;
    } else if (track.classList.contains('terminal-modes')) {
      indicator.style.width = `${width}px`;
      indicator.style.height = `${height}px`;
      indicator.style.transform = `translate3d(${left}px, ${top - 3}px, 0)`;
    } else {
      indicator.style.width = `${width}px`;
      indicator.style.height = `${height}px`;
      indicator.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    }
  }

  function syncAllTabIndicators() {
    tabTracks.forEach(syncTabIndicator);
  }

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => syncAllTabIndicators());
    tabTracks.forEach(track => ro.observe(track));
  }
  window.addEventListener('resize', syncAllTabIndicators, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncAllTabIndicators);
  }

  // --- Language Switcher (RU / EN) ---
  const langButtons = document.querySelectorAll('.lang-btn');
  const storedLang = localStorage.getItem('gg_lang') || 'ru';

  function setLanguage(lang) {
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('lang', lang);
    localStorage.setItem('gg_lang', lang);
    langButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    requestAnimationFrame(syncAllTabIndicators);
  }

  langButtons.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const selected = btn.dataset.lang;
      setLanguage(selected);
      showToast(selected === 'ru' ? 'Язык: Русский' : 'Language: English');
    });
  });
  setLanguage(storedLang);

  // --- Mobile Fullscreen Navigation Drawer (< 900px) ---
  const hamburger = document.getElementById('headerHamburger');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobilePanel = mobileDrawer ? mobileDrawer.querySelector('.mobile-drawer-panel') : null;

  function setMobileMenuOpen(open) {
    if (!hamburger || !mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    hamburger.classList.toggle('is-active', open);
    hamburger.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
  }

  if (hamburger && mobileDrawer) {
    hamburger.addEventListener('click', e => {
      e.preventDefault();
      const isOpen = mobileDrawer.classList.contains('is-open');
      setMobileMenuOpen(!isOpen);
    });

    // Close on any link click inside drawer
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        setMobileMenuOpen(false);
      });
    });

    // Close when clicking outside the drawer panel
    mobileDrawer.addEventListener('click', e => {
      if (mobilePanel && !mobilePanel.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setMobileMenuOpen(false);
      }
    });

    // Auto-close when resizing to desktop (>= 900px)
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 900 && mobileDrawer.classList.contains('is-open')) {
        setMobileMenuOpen(false);
      }
    }, { passive: true });
  }

  // --- Code Showcase Tabs (with Smooth Container Height & Sliding Indicator) ---
  const codeTabsNav = document.querySelector('.code-tabs-nav');
  const tabBtns = document.querySelectorAll('.code-tab-btn');
  const codePanels = document.querySelectorAll('.code-snippet-panel');
  const codeWindowContent = document.getElementById('codeWindowContent');
  let codeHeightTimer = null;

  tabBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const targetTab = btn.dataset.tab;
      if (btn.classList.contains('active')) return;

      const startHeight = codeWindowContent ? codeWindowContent.offsetHeight : 0;

      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      syncTabIndicator(codeTabsNav);

      if (codeWindowContent && startHeight > 0 && !prefersReducedMotion) {
        codeWindowContent.style.height = `${startHeight}px`;
      }

      codePanels.forEach(panel => {
        panel.classList.toggle('active', panel.id === `snippet-${targetTab}`);
      });

      if (codeWindowContent && startHeight > 0 && !prefersReducedMotion) {
        codeWindowContent.style.height = 'auto';
        const targetHeight = codeWindowContent.offsetHeight;
        codeWindowContent.style.height = `${startHeight}px`;
        void codeWindowContent.offsetHeight; // force reflow
        codeWindowContent.style.height = `${targetHeight}px`;

        if (codeHeightTimer) clearTimeout(codeHeightTimer);
        codeHeightTimer = setTimeout(() => {
          codeWindowContent.style.height = 'auto';
        }, 270);
      }
    });
  });

  // --- Copy Code Window Content (respecting active language) ---
  const copyCodeBtn = document.getElementById('copyCodeBtn');
  if (copyCodeBtn) {
    copyCodeBtn.addEventListener('click', e => {
      e.preventDefault();
      const activePanel = document.querySelector('.code-snippet-panel.active');
      if (!activePanel) return;
      const currentLang = document.documentElement.getAttribute('data-lang') || 'ru';
      const targetPre = activePanel.querySelector(`pre[data-i18n-${currentLang}]`) || activePanel.querySelector('pre');
      if (!targetPre) return;

      navigator.clipboard.writeText(targetPre.textContent).then(() => {
        showToast(currentLang === 'ru' ? 'Код скопирован в буфер обмена' : 'Code copied to clipboard');
      }).catch(() => {
        showToast('Не удалось скопировать / Copy failed');
      });
    });
  }

  // --- Terminal Command Mode Switcher ---
  const terminalModesTrack = document.querySelector('.terminal-modes');
  const termModeBtns = document.querySelectorAll('.term-mode-btn');
  const termCmdText = document.getElementById('terminalCmdText');

  termModeBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      termModeBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      syncTabIndicator(terminalModesTrack);

      const cmd = btn.dataset.cmd;
      if (termCmdText && cmd) {
        termCmdText.style.opacity = '0.35';
        requestAnimationFrame(() => {
          termCmdText.textContent = cmd;
          termCmdText.style.opacity = '1';
        });
      }
    });
  });

  // --- Copy Terminal Command ---
  const copyTermBtn = document.getElementById('copyTermBtn');
  if (copyTermBtn) {
    copyTermBtn.addEventListener('click', e => {
      e.preventDefault();
      if (!termCmdText) return;
      const text = termCmdText.textContent.trim();
      navigator.clipboard.writeText(text).then(() => {
        const currentLang = document.documentElement.getAttribute('data-lang') || 'ru';
        showToast(currentLang === 'ru' ? 'Команда скопирована!' : 'Command copied!');
      }).catch(() => {
        showToast('Не удалось скопировать');
      });
    });
  }

  // --- Standard Library Stable Grid Accordion ---
  const libCards = document.querySelectorAll('.lib-card');

  function setLibCardExpanded(card, expand) {
    const fnList = card.querySelector('.lib-card-fn-list');
    card.classList.toggle('expanded', expand);
    if (!fnList) return;
    if (expand) {
      fnList.style.maxHeight = `${fnList.scrollHeight + 24}px`;
    } else {
      fnList.style.maxHeight = '0px';
    }
  }

  libCards.forEach(card => {
    const header = card.querySelector('.lib-card-header');
    const target = header || card;
    target.addEventListener('click', e => {
      e.preventDefault();
      const willExpand = !card.classList.contains('expanded');
      libCards.forEach(c => {
        if (c !== card && c.classList.contains('expanded')) {
          setLibCardExpanded(c, false);
        }
      });
      setLibCardExpanded(card, willExpand);
    });
  });

  // --- Standard Library Live Search ---
  const libSearchInput = document.getElementById('libSearchInput');
  if (libSearchInput && libCards.length > 0) {
    libSearchInput.addEventListener('input', () => {
      const query = libSearchInput.value.toLowerCase().trim();
      let visible = 0;

      libCards.forEach(card => {
        const name = card.dataset.name ? card.dataset.name.toLowerCase() : '';
        const keywords = card.dataset.keywords ? card.dataset.keywords.toLowerCase() : '';
        const text = card.textContent.toLowerCase();

        if (!query || name.includes(query) || keywords.includes(query) || text.includes(query)) {
          card.style.display = 'block';
          visible++;
        } else {
          card.style.display = 'none';
        }

        if (!query) {
          setLibCardExpanded(card, false);
        }
      });

      document.querySelectorAll('.lib-visible-count').forEach(el => {
        el.textContent = String(visible);
      });
    });
  }

  // --- Roadmap Category Filtering ---
  const roadmapBar = document.querySelector('.roadmap-filter-bar');
  const roadmapBtns = document.querySelectorAll('.roadmap-filter-btn');
  const timelineItems = document.querySelectorAll('.timeline-item');

  roadmapBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const category = btn.dataset.category;
      roadmapBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      syncTabIndicator(roadmapBar);

      timelineItems.forEach(item => {
        const itemCat = item.dataset.category || '';
        const match = category === 'all' || itemCat === category || itemCat.split(' ').includes(category);
        item.style.display = match ? 'block' : 'none';
      });
    });
  });

  // --- Documentation Category Filtering ---
  const docsBar = document.querySelector('.docs-filter-bar');
  const docsBtns = document.querySelectorAll('.docs-filter-btn');
  const docCards = document.querySelectorAll('.doc-quick-card');

  docsBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const filter = btn.dataset.docFilter;
      docsBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      syncTabIndicator(docsBar);

      docCards.forEach(card => {
        const cats = (card.dataset.docCat || '').split(' ');
        const match = filter === 'all' || cats.includes(filter);
        card.style.display = match ? 'flex' : 'none';
      });
    });
  });

  // Initial sync of all sliding tab indicators
  syncAllTabIndicators();

  // --- Header Blur and Elevation on Scroll ---
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  // --- Desktop 3D Perspective Card Tilt ---
  function initCardTilt() {
    if (prefersReducedMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const surfaces = document.querySelectorAll('.tilt-surface');
    surfaces.forEach(el => {
      const maxDeg = el.classList.contains('code-window-frame') ? 1.4 : 3.2;
      let rafId = null;

      el.addEventListener('mousemove', e => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          el.style.setProperty('--rx', `${(-ny * maxDeg).toFixed(2)}deg`);
          el.style.setProperty('--ry', `${(nx * maxDeg).toFixed(2)}deg`);
        });
      }, { passive: true });

      el.addEventListener('mouseleave', () => {
        if (rafId) cancelAnimationFrame(rafId);
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }
  initCardTilt();

  // --- Hero Interactive 3D AST & Compiler Pipeline Viewport ---
  function initHero3DScene() {
    const canvas = document.getElementById('hero3dCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stageButtons = document.querySelectorAll('.stage-chip');
    const stageLabelEl = document.getElementById('hero3dStageLabel');
    const fpsEl = document.getElementById('hero3dFps');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;
    let selectedStage = -1; // -1 = full pipeline

    // Camera / parallax state
    let rotY = -0.35;
    let rotX = 0.24;
    let targetRotY = -0.35;
    let targetRotX = 0.24;
    let parallaxX = 0;
    let parallaxY = 0;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const stageMeta = [
      { label: '0x00 SOURCE (.grass)', focusY: 0.42, focusX: 0.18 },
      { label: '0x01 AST GRAPH', focusY: 0.05, focusX: 0.30 },
      { label: '0x02 BYTECODE VM', focusY: -0.42, focusX: 0.16 },
      { label: '0x03 X86-64 NATIVE', focusY: -0.45, focusX: 0.36 }
    ];

    function resizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width));
      height = Math.max(260, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    // Polyhedron builders (vertices + faces + edges)
    function createBox(cx, cy, cz, sx, sy, sz, accent, label, tag) {
      const hx = sx / 2, hy = sy / 2, hz = sz / 2;
      const v = [
        [cx - hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz - hz],
        [cx + hx, cy + hy, cz - hz], [cx - hx, cy + hy, cz - hz],
        [cx - hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz + hz],
        [cx + hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz + hz]
      ];
      const faces = [
        [0, 3, 2, 1], [4, 5, 6, 7],
        [0, 1, 5, 4], [2, 3, 7, 6],
        [0, 4, 7, 3], [1, 2, 6, 5]
      ];
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7]
      ];
      return { cx, cy, cz, v, faces, edges, accent, label, tag };
    }

    function createOctahedron(cx, cy, cz, r, accent, label, tag) {
      const v = [
        [cx, cy - r * 1.15, cz],
        [cx + r, cy, cz],
        [cx, cy, cz + r],
        [cx - r, cy, cz],
        [cx, cy, cz - r],
        [cx, cy + r * 1.15, cz]
      ];
      const faces = [
        [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
        [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]
      ];
      const edges = [
        [0, 1], [0, 2], [0, 3], [0, 4],
        [5, 1], [5, 2], [5, 3], [5, 4],
        [1, 2], [2, 3], [3, 4], [4, 1]
      ];
      return { cx, cy, cz, v, faces, edges, accent, label, tag };
    }

    const stages = [
      createBox(-135, 10, 18, 66, 78, 52, 'emerald', 'Source .grass', '0x00'),
      createOctahedron(-18, -8, -10, 52, 'cyan', 'AST Graph', '0x01'),
      createBox(115, -52, 26, 72, 54, 54, 'emerald', 'Bytecode VM', '0x02'),
      createBox(118, 56, -24, 76, 56, 56, 'cyan', 'x86-64 Native', '0x03')
    ];

    // Inner AST mini-nodes orbiting stage 1
    const astSubNodes = [
      [-18, -76, -12],
      [-64, 48, -32],
      [26, 48, 22],
      [-52, -48, 36]
    ];

    // Pipeline connections (from -> to)
    const conduits = [
      { from: [-102, 8, 12], to: [-62, -6, -8], color: '#22c55e' },
      { from: [26, -24, -4], to: [79, -50, 22], color: '#4ade80' },
      { from: [26, 12, -16], to: [80, 52, -20], color: '#00ffcc' }
    ];

    // Streaming data particles along conduits
    const particles = [];
    conduits.forEach((c, cIdx) => {
      for (let i = 0; i < 6; i++) {
        particles.push({
          conduit: cIdx,
          t: i / 6,
          speed: 0.0055 + (cIdx * 0.001)
        });
      }
    });

    // Subtle background 3D lattice points
    const lattice = [];
    for (let x = -180; x <= 180; x += 90) {
      for (let z = -120; z <= 120; z += 80) {
        lattice.push([x, 118, z]);
      }
    }

    function projectPoint(px, py, pz, rX, rY) {
      // Rotate Y then X
      const cosY = Math.cos(rY), sinY = Math.sin(rY);
      const x1 = px * cosY - pz * sinY;
      const z1 = px * sinY + pz * cosY;

      const cosX = Math.cos(rX), sinX = Math.sin(rX);
      const y2 = py * cosX - z1 * sinX;
      const z2 = py * sinX + z1 * cosX;

      const fov = Math.min(width, height) * 1.35;
      const camZ = 430;
      const scale = fov / Math.max(120, camZ + z2);

      return {
        x: width * 0.5 + x1 * scale,
        y: height * 0.48 + y2 * scale,
        z: z2,
        scale
      };
    }

    // Mouse / Pointer interaction
    const wrap = canvas.parentElement;
    wrap.addEventListener('pointerdown', e => {
      if (e.target.closest('.stage-chip')) return;
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    });

    window.addEventListener('pointermove', e => {
      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        targetRotY += dx * 0.0075;
        targetRotX = Math.max(-0.75, Math.min(0.85, targetRotX + dy * 0.0065));
      } else {
        const rect = wrap.getBoundingClientRect();
        if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
          parallaxX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.24;
          parallaxY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.16;
        }
      }
    }, { passive: true });

    window.addEventListener('pointerup', () => {
      isDragging = false;
    }, { passive: true });

    // Mobile tilt parallax (deviceorientation)
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', e => {
        if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
          parallaxX = Math.max(-0.25, Math.min(0.25, (e.gamma / 45) * 0.22));
          parallaxY = Math.max(-0.18, Math.min(0.18, ((e.beta - 35) / 45) * 0.16));
        }
      }, { passive: true });
    }

    stageButtons.forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        const idx = Number(btn.dataset.stage);
        selectedStage = idx;
        stageButtons.forEach(b => b.classList.toggle('active', Number(b.dataset.stage) === idx));
        const meta = stageMeta[idx];
        if (meta) {
          targetRotY = meta.focusY;
          targetRotX = meta.focusX;
          if (stageLabelEl) stageLabelEl.textContent = meta.label;
        }
      });
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        isVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      io.observe(canvas);
    }

    let time = 0;
    let frames = 0;
    let lastFpsTs = performance.now();

    function renderFrame(now) {
      requestAnimationFrame(renderFrame);
      if (!isVisible) return;

      frames++;
      if (now - lastFpsTs >= 600) {
        const fps = Math.round((frames * 1000) / (now - lastFpsTs));
        if (fpsEl) fpsEl.textContent = `${Math.min(60, fps)} FPS`;
        frames = 0;
        lastFpsTs = now;
      }

      if (!prefersReducedMotion) {
        time += 0.016;
        if (!isDragging && selectedStage === -1) {
          targetRotY += 0.0022;
        }
      }

      rotY += (targetRotY + parallaxX - rotY) * 0.08;
      rotX += (targetRotX + parallaxY - rotX) * 0.08;

      ctx.clearRect(0, 0, width, height);

      // Draw subtle 3D floor lattice
      ctx.fillStyle = 'rgba(34, 197, 94, 0.30)';
      for (let i = 0; i < lattice.length; i++) {
        const pt = projectPoint(lattice[i][0], lattice[i][1], lattice[i][2], rotX, rotY);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw conduits + AST sub-connections
      const astCenterProj = projectPoint(-18, -8, -10, rotX, rotY);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(0, 255, 204, 0.25)';
      astSubNodes.forEach((n, i) => {
        const bob = Math.sin(time * 2 + i) * 5;
        const p = projectPoint(n[0], n[1] + bob, n[2], rotX, rotY);
        ctx.beginPath();
        ctx.moveTo(astCenterProj.x, astCenterProj.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.fillStyle = 'rgba(0, 255, 204, 0.85)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });

      conduits.forEach(c => {
        const p1 = projectPoint(c.from[0], c.from[1], c.from[2], rotX, rotY);
        const p2 = projectPoint(c.to[0], c.to[1], c.to[2], rotX, rotY);
        ctx.strokeStyle = c.color === '#00ffcc' ? 'rgba(0, 255, 204, 0.42)' : 'rgba(74, 222, 128, 0.42)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Update and draw streaming particles
      particles.forEach(p => {
        if (!prefersReducedMotion) {
          p.t = (p.t + p.speed) % 1;
        }
        const c = conduits[p.conduit];
        const px = c.from[0] + (c.to[0] - c.from[0]) * p.t;
        const py = c.from[1] + (c.to[1] - c.from[1]) * p.t;
        const pz = c.from[2] + (c.to[2] - c.from[2]) * p.t;
        const pt = projectPoint(px, py, pz, rotX, rotY);

        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = c.color === '#00ffcc' ? 'rgba(0, 255, 204, 0.24)' : 'rgba(34, 197, 94, 0.24)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Collect faces from all polyhedra and painter-sort by depth
      const faceDrawList = [];
      const projectedStages = [];

      stages.forEach((shape, sIdx) => {
        const floatY = prefersReducedMotion ? 0 : Math.sin(time * 1.6 + sIdx * 1.3) * 4.5;
        const projVerts = shape.v.map(pt => projectPoint(pt[0], pt[1] + floatY, pt[2], rotX, rotY));
        const centerProj = projectPoint(shape.cx, shape.cy + floatY, shape.cz, rotX, rotY);
        const isHighlighted = selectedStage === -1 || selectedStage === sIdx;

        projectedStages.push({ shape, projVerts, centerProj, isHighlighted, sIdx });

        shape.faces.forEach(f => {
          let avgZ = 0;
          for (let i = 0; i < f.length; i++) avgZ += projVerts[f[i]].z;
          avgZ /= f.length;

          // Screen-space signed area for light shading / culling
          const a = projVerts[f[0]], b = projVerts[f[1]], c = projVerts[f[2]];
          const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
          faceDrawList.push({
            pts: f.map(idx => projVerts[idx]),
            z: avgZ,
            front: cross > 0,
            accent: shape.accent,
            active: isHighlighted
          });
        });
      });

      faceDrawList.sort((a, b) => b.z - a.z);

      faceDrawList.forEach(face => {
        ctx.beginPath();
        ctx.moveTo(face.pts[0].x, face.pts[0].y);
        for (let i = 1; i < face.pts.length; i++) {
          ctx.lineTo(face.pts[i].x, face.pts[i].y);
        }
        ctx.closePath();

        const alpha = face.active ? (face.front ? 0.16 : 0.06) : 0.04;
        ctx.fillStyle = face.accent === 'cyan'
          ? `rgba(0, 255, 204, ${alpha})`
          : `rgba(34, 197, 94, ${alpha})`;
        ctx.fill();
      });

      // Draw crisp glowing edges + labels sorted back-to-front
      projectedStages.sort((a, b) => b.centerProj.z - a.centerProj.z);
      projectedStages.forEach(({ shape, projVerts, centerProj, isHighlighted }) => {
        ctx.strokeStyle = shape.accent === 'cyan'
          ? (isHighlighted ? 'rgba(0, 255, 204, 0.85)' : 'rgba(0, 255, 204, 0.28)')
          : (isHighlighted ? 'rgba(74, 222, 128, 0.88)' : 'rgba(34, 197, 94, 0.28)');
        ctx.lineWidth = isHighlighted ? 1.55 : 1;

        shape.edges.forEach(([i0, i1]) => {
          ctx.beginPath();
          ctx.moveTo(projVerts[i0].x, projVerts[i0].y);
          ctx.lineTo(projVerts[i1].x, projVerts[i1].y);
          ctx.stroke();
        });

        // Vertex glow nodes
        ctx.fillStyle = shape.accent === 'cyan' ? '#00ffcc' : '#4ade80';
        projVerts.forEach(pv => {
          ctx.beginPath();
          ctx.arc(pv.x, pv.y, isHighlighted ? 2.2 : 1.4, 0, Math.PI * 2);
          ctx.fill();
        });

        // Stage crisp floating label
        const labelY = centerProj.y - 48 * centerProj.scale;
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = isHighlighted ? '#ffffff' : 'rgba(255,255,255,0.45)';
        ctx.fillText(`${shape.tag} ${shape.label}`, centerProj.x, Math.max(22, labelY));
      });
    }

    requestAnimationFrame(renderFrame);
  }
  initHero3DScene();
});
