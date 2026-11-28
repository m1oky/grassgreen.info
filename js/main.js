/**
 * GrassGreen (G&G) — Official Website Script
 * High-performance vanilla JavaScript: Mobile Drawer, Tab Indicators,
 * 3D Tab Transitions, Stable Grid Accordion & 3D GrassGreen Crystal Scene.
 * Author: m1oky (https://github.com/m1oky/GrassGreen)
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // --- Initial 3D Entrance on Tab Open / Reveal ---
  const heroSection = document.getElementById('hero');
  if (heroSection && !prefersReducedMotion) {
    let entrancePlayed = !document.hidden;
    if (document.hidden) {
      heroSection.classList.remove('hero-enter-play');
      const onVis = () => {
        if (!document.hidden && !entrancePlayed) {
          entrancePlayed = true;
          void heroSection.offsetWidth;
          heroSection.classList.add('hero-enter-play');
          document.removeEventListener('visibilitychange', onVis);
        }
      };
      document.addEventListener('visibilitychange', onVis);
    }
  }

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
  const libSearchInputEl = document.getElementById('libSearchInput');
  const commitSearchInputEl = document.getElementById('commitSearchInput');
  const storedLang = localStorage.getItem('gg_lang') || 'ru';
  let onLangChangedCallbacks = [];

  function setLanguage(lang) {
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('lang', lang);
    localStorage.setItem('gg_lang', lang);
    langButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    [libSearchInputEl, commitSearchInputEl].forEach(inp => {
      if (!inp) return;
      const ph = inp.getAttribute(`data-placeholder-${lang}`);
      if (ph) inp.setAttribute('placeholder', ph);
    });
    onLangChangedCallbacks.forEach(fn => fn(lang));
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

    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        setMobileMenuOpen(false);
      });
    });

    mobileDrawer.addEventListener('click', e => {
      if (mobilePanel && !mobilePanel.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setMobileMenuOpen(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 900 && mobileDrawer.classList.contains('is-open')) {
        setMobileMenuOpen(false);
      }
    }, { passive: true });
  }

  // --- Code Showcase Tabs (with 3D Transition & Smooth Container Height) ---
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
        void codeWindowContent.offsetHeight;
        codeWindowContent.style.height = `${targetHeight}px`;

        if (codeHeightTimer) clearTimeout(codeHeightTimer);
        codeHeightTimer = setTimeout(() => {
          codeWindowContent.style.height = 'auto';
        }, 280);
      }
    });
  });

  // --- Copy Code Window Content ---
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

  // --- Terminal Command Mode Switcher (3D Flip-In) ---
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
        termCmdText.classList.remove('is-switching');
        termCmdText.textContent = cmd;
        if (!prefersReducedMotion) {
          void termCmdText.offsetWidth;
          termCmdText.classList.add('is-switching');
        }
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
    fnList.style.maxHeight = expand ? `${fnList.scrollHeight + 24}px` : '0px';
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

  // Helper for staggered 3D filter reveal
  function triggerFilter3d(items, shouldShowFn, visibleDisplay) {
    let idx = 0;
    items.forEach(item => {
      item.classList.remove('filter-3d-in');
      item.style.animationDelay = '';
      if (shouldShowFn(item)) {
        item.style.display = visibleDisplay;
        if (!prefersReducedMotion) {
          void item.offsetWidth;
          item.style.animationDelay = `${Math.min(idx, 8) * 24}ms`;
          item.classList.add('filter-3d-in');
        }
        idx++;
      } else {
        item.style.display = 'none';
      }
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

      triggerFilter3d(
        timelineItems,
        item => {
          const itemCat = item.dataset.category || '';
          return category === 'all' || itemCat === category || itemCat.split(' ').includes(category);
        },
        'block'
      );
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

      triggerFilter3d(
        docCards,
        card => {
          const cats = (card.dataset.docCat || '').split(' ');
          return filter === 'all' || cats.includes(filter);
        },
        'flex'
      );
    });
  });

  // --- History Section Tabs (Chronicle & Live GitHub Commits) ---
  const historyTabBar = document.querySelector('.history-tabs-bar');
  const historyTabBtns = document.querySelectorAll('.history-tab-btn');
  const chroniclePane = document.getElementById('historyChroniclePane');
  const commitsPane = document.getElementById('historyCommitsPane');

  historyTabBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const mode = btn.dataset.historyTab;
      if (btn.classList.contains('active')) return;

      historyTabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      syncTabIndicator(historyTabBar);

      const showChronicle = mode === 'all' || mode === 'chronicle';
      const showCommits = mode === 'all' || mode === 'commits';

      [
        { el: chroniclePane, show: showChronicle },
        { el: commitsPane, show: showCommits }
      ].forEach(({ el, show }) => {
        if (!el) return;
        el.classList.remove('is-tab-entering');
        el.classList.toggle('active', show);
        if (show && !prefersReducedMotion) {
          void el.offsetWidth;
          el.classList.add('is-tab-entering');
        }
      });

      requestAnimationFrame(syncAllTabIndicators);
    });
  });

  // --- Live GitHub Commits Feed (Full Repo History from Day 1) ---
  const FALLBACK_COMMITS = Array.isArray(window.GG_COMMITS_FALLBACK) ? window.GG_COMMITS_FALLBACK : [];

  function classifyCommitTag(message) {
    const m = message.toLowerCase();
    if (/\(vscode\)|\bvs\b|visual studio|extension|\.vsix/.test(m)) return 'VS Ext';
    if (/\bdocs?\b|readme|llms|guide|spec|roadmap/.test(m)) return 'Docs';
    if (/\(native|x86|sse2|avx2|pe32|elf|baremetal|jit|multiboot/.test(m)) return 'Native x86';
    if (/\bvm\b|bytecode|thread|nan-boxing|dispatch/.test(m)) return 'VM';
    if (/\(stdlib|2d|3d|ui|perf\(io\)|system\(\)|physics|math|hardware|keyboard|!/.test(m)) return 'Stdlib';
    return 'Compiler';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatCommitDate(isoDate, lang) {
    try {
      const d = new Date(isoDate);
      return new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }).format(d);
    } catch (_) {
      return isoDate.slice(0, 10);
    }
  }

  const commitsGrid = document.getElementById('commitsFeedGrid');
  const commitsSourceLabel = document.getElementById('commitsSourceLabel');
  const commitsTotalCountEl = document.getElementById('commitsTotalCount');
  const commitFilterBar = document.querySelector('.commit-filter-bar');
  const commitFilterBtns = document.querySelectorAll('.commit-filter-btn');
  const commitsPagination = document.getElementById('commitsPagination');
  const commitsLoadMoreBtn = document.getElementById('commitsLoadMoreBtn');
  const commitsShowAllBtn = document.getElementById('commitsShowAllBtn');

  let activeCommits = FALLBACK_COMMITS.slice();
  let activeCommitTag = 'all';
  let commitSearchQuery = '';
  let commitVisibleLimit = 20;
  let commitsSourceMode = 'snapshot';

  function updateCommitsMeta(lang, filteredLen, totalLen) {
    if (commitsSourceLabel) {
      if (commitsSourceMode === 'live') {
        commitsSourceLabel.textContent = 'GitHub API · main';
      } else {
        commitsSourceLabel.textContent = lang === 'ru' ? 'Полный срез · main' : 'Full Snapshot · main';
      }
    }
    if (commitsTotalCountEl) {
      if (filteredLen !== totalLen) {
        commitsTotalCountEl.textContent = `${filteredLen} / ${totalLen}`;
      } else {
        commitsTotalCountEl.textContent = lang === 'ru' ? `${totalLen} коммитов` : `${totalLen} commits`;
      }
    }
  }

  function renderCommits(animate = false) {
    if (!commitsGrid) return;
    const lang = document.documentElement.getAttribute('data-lang') || 'ru';

    const filtered = activeCommits.filter(c => {
      const tag = classifyCommitTag(c.message);
      const tagOk = activeCommitTag === 'all' || tag === activeCommitTag;
      if (!tagOk) return false;
      if (!commitSearchQuery) return true;
      return c.message.toLowerCase().includes(commitSearchQuery) || c.sha.toLowerCase().includes(commitSearchQuery);
    });

    updateCommitsMeta(lang, filtered.length, activeCommits.length);

    const visibleItems = filtered.slice(0, commitVisibleLimit);
    const linkLabel = lang === 'ru' ? 'Открыть коммит' : 'View commit';

    commitsGrid.innerHTML = visibleItems.map((c, idx) => {
      const shortSha = escapeHtml(c.sha.slice(0, 7));
      const fullSha = escapeHtml(c.sha);
      const tag = classifyCommitTag(c.message);
      const dateStr = escapeHtml(formatCommitDate(c.date, lang));
      const msg = escapeHtml(c.message);
      const delayStyle = animate && !prefersReducedMotion ? `style="animation-delay: ${Math.min(idx, 8) * 20}ms"` : '';
      const cls = animate ? 'commit-card tilt-surface spotlight-surface filter-3d-in' : 'commit-card tilt-surface spotlight-surface';

      return `
        <article class="${cls}" data-tag="${escapeHtml(tag)}" ${delayStyle}>
          <div class="commit-card-top">
            <span class="commit-sha">${shortSha}</span>
            <span class="commit-tag" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</span>
          </div>
          <p class="commit-msg">${msg}</p>
          <div class="commit-card-bottom">
            <span>${dateStr}</span>
            <a href="https://github.com/m1oky/GrassGreen/commit/${fullSha}" target="_blank" rel="noopener noreferrer" class="commit-link">
              <span>${linkLabel}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="7" y1="17" x2="17" y2="7"/>
                <polyline points="7 7 17 7 17 17"/>
              </svg>
            </a>
          </div>
        </article>`;
    }).join('');

    if (commitsPagination) {
      const remaining = filtered.length - visibleItems.length;
      if (remaining <= 0) {
        commitsPagination.setAttribute('hidden', '');
      } else {
        commitsPagination.removeAttribute('hidden');
        if (commitsLoadMoreBtn) {
          const step = Math.min(20, remaining);
          commitsLoadMoreBtn.innerHTML = lang === 'ru'
            ? `<span>Показать ещё ${step}</span>`
            : `<span>Show ${step} more</span>`;
        }
        if (commitsShowAllBtn) {
          commitsShowAllBtn.innerHTML = lang === 'ru'
            ? `<span>Показать все (${filtered.length})</span>`
            : `<span>Show all (${filtered.length})</span>`;
        }
      }
    }

    attachCursorSpotlightAndTilt(commitsGrid);
  }

  if (commitsLoadMoreBtn) {
    commitsLoadMoreBtn.addEventListener('click', e => {
      e.preventDefault();
      commitVisibleLimit += 20;
      renderCommits(false);
    });
  }
  if (commitsShowAllBtn) {
    commitsShowAllBtn.addEventListener('click', e => {
      e.preventDefault();
      commitVisibleLimit = activeCommits.length + 100;
      renderCommits(false);
    });
  }
  if (commitSearchInputEl) {
    commitSearchInputEl.addEventListener('input', () => {
      commitSearchQuery = commitSearchInputEl.value.toLowerCase().trim();
      commitVisibleLimit = 20;
      renderCommits(false);
    });
  }

  commitFilterBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      activeCommitTag = btn.dataset.commitTag || 'all';
      commitVisibleLimit = 20;
      commitFilterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      syncTabIndicator(commitFilterBar);
      renderCommits(true);
    });
  });

  onLangChangedCallbacks.push(() => {
    renderCommits(false);
  });

  async function loadGitHubCommits() {
    if (!commitsGrid) return;
    renderCommits(false);

    const cachedRaw = sessionStorage.getItem('gg_all_commits_cache');
    const cachedTs = sessionStorage.getItem('gg_all_commits_ts');
    const now = Date.now();

    if (cachedRaw && cachedTs && (now - Number(cachedTs) < 300000)) {
      try {
        const parsed = JSON.parse(cachedRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          activeCommits = parsed;
          commitsSourceMode = 'live';
          renderCommits(false);
          return;
        }
      } catch (_) {}
    }

    try {
      const collected = [];
      for (let page = 1; page <= 12; page++) {
        const response = await fetch(`https://api.github.com/repos/m1oky/GrassGreen/commits?sha=main&per_page=100&page=${page}`, {
          headers: { 'Accept': 'application/vnd.github.v3+json' }
        });
        if (!response.ok) break;
        const data = await response.json();
        if (!Array.isArray(data) || data.length === 0) break;

        data.forEach(item => {
          const sha = item.sha || '';
          const date = item.commit?.author?.date || item.commit?.committer?.date || '';
          const message = (item.commit?.message || '').split('\n')[0].trim();
          if (sha && message) {
            collected.push({ sha, date, message });
          }
        });

        if (data.length < 100) break;
      }

      if (collected.length > 0) {
        activeCommits = collected;
        commitsSourceMode = 'live';
        sessionStorage.setItem('gg_all_commits_cache', JSON.stringify(collected));
        sessionStorage.setItem('gg_all_commits_ts', String(now));
        renderCommits(false);
      }
    } catch (_) {
      // Keep full snapshot fallback cleanly
    }
  }
  loadGitHubCommits();

  // Initial sync of all sliding tab indicators
  syncAllTabIndicators();

  // --- Header Blur and Elevation on Scroll ---
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  // --- Smooth Inertial 3D Tilt (lerp) + Cursor Spotlight ---
  function attachCursorSpotlightAndTilt(root = document) {
    const spotlightSelectors = [
      '.spotlight-surface',
      '.arch-card',
      '.lib-card',
      '.history-milestone-card',
      '.commit-card',
      '.timeline-card',
      '.doc-quick-card',
      '.code-window-frame',
      '.btn-primary',
      '.btn-secondary',
      '.btn-github'
    ].join(', ');

    root.querySelectorAll(spotlightSelectors).forEach(el => {
      if (el.hasAttribute('data-spot-bound')) return;
      el.setAttribute('data-spot-bound', '1');

      if (!canHoverFine) return;

      el.addEventListener('mousemove', e => {
        el.classList.add('is-settled');
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        el.style.setProperty('--mx', `${x.toFixed(1)}px`);
        el.style.setProperty('--my', `${y.toFixed(1)}px`);
        el.style.setProperty('--spot-alpha', '1');
      }, { passive: true });

      el.addEventListener('mouseleave', () => {
        el.style.setProperty('--spot-alpha', '0');
      }, { passive: true });
    });

    if (prefersReducedMotion || !canHoverFine) return;

    root.querySelectorAll('.tilt-surface:not([data-tilt-bound])').forEach(el => {
      el.setAttribute('data-tilt-bound', '1');
      const maxDeg = el.classList.contains('code-window-frame') ? 1.2 : 3.2;

      let curRx = 0, curRy = 0, curTy = 0;
      let tgtRx = 0, tgtRy = 0, tgtTy = 0;
      let hovering = false;
      let rafRunning = false;

      function tick() {
        curRx += (tgtRx - curRx) * 0.12;
        curRy += (tgtRy - curRy) * 0.12;
        curTy += (tgtTy - curTy) * 0.12;

        el.style.transform = `perspective(1100px) rotateX(${curRx.toFixed(3)}deg) rotateY(${curRy.toFixed(3)}deg) translate3d(0, ${curTy.toFixed(2)}px, 0)`;

        if (
          hovering ||
          Math.abs(tgtRx - curRx) > 0.015 ||
          Math.abs(tgtRy - curRy) > 0.015 ||
          Math.abs(tgtTy - curTy) > 0.02
        ) {
          requestAnimationFrame(tick);
        } else {
          rafRunning = false;
          el.style.transform = '';
        }
      }

      function ensureLoop() {
        if (!rafRunning) {
          rafRunning = true;
          requestAnimationFrame(tick);
        }
      }

      el.addEventListener('mousemove', e => {
        el.classList.add('is-settled');
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        hovering = true;
        tgtRx = -ny * maxDeg;
        tgtRy = nx * maxDeg;
        tgtTy = -2;
        ensureLoop();
      }, { passive: true });

      el.addEventListener('mouseleave', () => {
        hovering = false;
        tgtRx = 0;
        tgtRy = 0;
        tgtTy = 0;
        ensureLoop();
      }, { passive: true });
    });
  }
  attachCursorSpotlightAndTilt();

  // --- Lightweight One-Shot Soft Reveal (100% native smooth scroll, no 3D distortion) ---
  function initSoftReveal() {
    const groups = [
      document.querySelectorAll('.section-head'),
      document.querySelectorAll('.code-window-frame, .stdlib-toolbar, .history-tabs-bar, .history-commits-toolbar, .roadmap-filter-bar, .docs-filter-bar'),
      document.querySelectorAll('.arch-card'),
      document.querySelectorAll('.lib-card'),
      document.querySelectorAll('.history-milestone-card'),
      document.querySelectorAll('.timeline-card'),
      document.querySelectorAll('.doc-quick-card')
    ];

    const targets = [];
    groups.forEach((nodeList, gIdx) => {
      nodeList.forEach((el, idx) => {
        el.classList.add('reveal-soft');
        if (gIdx >= 2) {
          el.style.setProperty('--card-index', String(idx % 6));
        }
        targets.push(el);
      });
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-inview', 'is-settled'));
      return;
    }

    const markVisible = el => {
      if (el.classList.contains('is-inview')) return;
      el.classList.add('is-inview');
      const delayIdx = Number(el.style.getPropertyValue('--card-index') || 0);
      setTimeout(() => {
        el.classList.add('is-settled');
      }, 520 + delayIdx * 40);
    };

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          markVisible(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

    const vh = window.innerHeight || 900;
    targets.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        markVisible(el);
      } else {
        io.observe(el);
      }
    });
  }
  initSoftReveal();

  // --- Hero 3D GrassGreen Crystal & Compilation Orbit Scene ---
  function initHero3DScene() {
    const canvas = document.getElementById('hero3dCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;

    let rotY = 0.25;
    let rotX = 0.18;
    let mouseOffsetX = 0;
    let mouseOffsetY = 0;
    let scrollOffset = 0;

    function resizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.max(240, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    // Build hexagonal faceted glass crystal (top apex + upper ring + lower ring + bottom apex)
    const SIDES = 6;
    const R_PRISM = 68;
    const Y_RING = 54;
    const Y_APEX = 108;

    const crystalVerts = [[0, -Y_APEX, 0]]; // 0: top apex
    for (let i = 0; i < SIDES; i++) {
      const a = (i / SIDES) * Math.PI * 2 + Math.PI / 6;
      crystalVerts.push([Math.cos(a) * R_PRISM, -Y_RING, Math.sin(a) * R_PRISM]); // 1..6
    }
    for (let i = 0; i < SIDES; i++) {
      const a = (i / SIDES) * Math.PI * 2 + Math.PI / 6;
      crystalVerts.push([Math.cos(a) * R_PRISM, Y_RING, Math.sin(a) * R_PRISM]); // 7..12
    }
    crystalVerts.push([0, Y_APEX, 0]); // 13: bottom apex

    const crystalFaces = [];
    const crystalEdges = [];
    for (let i = 0; i < SIDES; i++) {
      const n = (i + 1) % SIDES;
      const u1 = 1 + i, u2 = 1 + n;
      const l1 = 7 + i, l2 = 7 + n;
      crystalFaces.push([0, u2, u1]);         // upper pyramid facet
      crystalFaces.push([u1, u2, l2, l1]);    // middle prism facet
      crystalFaces.push([13, l1, l2]);        // lower pyramid facet
      crystalEdges.push([0, u1], [u1, u2], [u1, l1], [l1, l2], [l1, 13]);
    }

    // 3D GrassGreen Logo curves inside the crystal (mapped from assets/logo.svg around center)
    function sampleCubicBezier(p0, p1, p2, p3, steps) {
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const mt = 1 - t;
        const x = mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0];
        const y = mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1];
        pts.push([x, y]);
      }
      return pts;
    }

    // Normalize logo coordinates (center ~64,64) to local crystal space
    const S_LOGO = 0.78;
    const toLocal = (svgX, svgY) => [(svgX - 64) * S_LOGO, (svgY - 62) * S_LOGO];

    const blade1A = sampleCubicBezier(toLocal(40, 88), toLocal(40, 52), toLocal(68, 36), toLocal(88, 28), 14);
    const blade1B = sampleCubicBezier(toLocal(88, 28), toLocal(76, 54), toLocal(72, 72), toLocal(74, 92), 14);
    const blade1 = blade1A.concat(blade1B.slice(1));
    const blade2 = sampleCubicBezier(toLocal(36, 92), toLocal(52, 72), toLocal(72, 64), toLocal(92, 60), 14);
    const apexSpark = toLocal(88, 28);

    // Three orbital compilation layers: Source .grass -> Bytecode VM -> x86-64 Machine Code
    const orbits = [
      {
        radius: 158,
        tiltX: -0.36,
        tiltZ: 0.24,
        speed: 0.22,
        color: '74, 222, 128',
        tokens: ['gout <<', 'final class', 'new Expr*', 'Type*']
      },
      {
        radius: 136,
        tiltX: 0.52,
        tiltZ: -0.34,
        speed: -0.28,
        color: '34, 197, 94',
        tokens: ['OP_ADD', 'OP_CALL', 'OP_LOAD', 'OP_RET']
      },
      {
        radius: 118,
        tiltX: -0.68,
        tiltZ: -0.46,
        speed: 0.34,
        color: '0, 255, 204',
        tokens: ['mov rax, rdi', 'add eax, ecx', 'syscall', 'ret']
      }
    ];

    function rotateVec(x, y, z, rx, ry, rz = 0) {
      let x1 = x, y1 = y, z1 = z;
      if (rz !== 0) {
        const cz = Math.cos(rz), sz = Math.sin(rz);
        const nx = x1 * cz - y1 * sz;
        const ny = x1 * sz + y1 * cz;
        x1 = nx; y1 = ny;
      }
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const x2 = x1 * cy - z1 * sy;
      const z2 = x1 * sy + z1 * cy;

      const cx = Math.cos(rx), sx = Math.sin(rx);
      const y3 = y1 * cx - z2 * sx;
      const z3 = y1 * sx + z2 * cx;
      return [x2, y3, z3];
    }

    function project3D(px, py, pz) {
      const fov = Math.min(width, height) * 0.94;
      const camZ = 460;
      const scale = fov / Math.max(150, camZ + pz);
      return {
        x: width * 0.5 + px * scale,
        y: height * 0.5 + py * scale,
        z: pz,
        scale
      };
    }

    // Subtle pointer & scroll responsiveness
    window.addEventListener('pointermove', e => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      mouseOffsetX = Math.max(-0.45, Math.min(0.45, ((e.clientX - cx) / Math.max(width, 320)) * 0.55));
      mouseOffsetY = Math.max(-0.35, Math.min(0.35, ((e.clientY - cy) / Math.max(height, 280)) * 0.38));
    }, { passive: true });

    window.addEventListener('scroll', () => {
      scrollOffset = Math.min(0.45, window.scrollY * 0.00055);
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        isVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      io.observe(canvas);
    }

    let t = 0;

    function renderFrame() {
      requestAnimationFrame(renderFrame);
      if (!isVisible) return;

      if (!prefersReducedMotion) {
        t += 0.012;
      }

      const targetY = t * 0.45 + mouseOffsetX + scrollOffset;
      const targetX = 0.16 + Math.sin(t * 0.5) * 0.06 + mouseOffsetY;
      rotY += (targetY - rotY) * 0.08;
      rotX += (targetX - rotX) * 0.08;

      const bobY = prefersReducedMotion ? 0 : Math.sin(t * 1.4) * 5;

      ctx.clearRect(0, 0, width, height);

      // 1. Collect orbit segments & floating instruction tokens with depth
      const backOrbitSegs = [];
      const frontOrbitSegs = [];
      const backTokens = [];
      const frontTokens = [];

      orbits.forEach((orb, oIdx) => {
        const segCount = 64;
        let prevProj = null;
        for (let i = 0; i <= segCount; i++) {
          const ang = (i / segCount) * Math.PI * 2;
          const lx = Math.cos(ang) * orb.radius;
          const lz = Math.sin(ang) * orb.radius;
          // Apply orbit local tilt + global camera rotation
          const [tx, ty, tz] = rotateVec(lx, 0, lz, orb.tiltX, 0, orb.tiltZ);
          const [wx, wy, wz] = rotateVec(tx, ty + bobY * 0.4, tz, rotX * 0.55, rotY * 0.35);
          const p = project3D(wx, wy, wz);
          if (prevProj) {
            const seg = { x1: prevProj.x, y1: prevProj.y, x2: p.x, y2: p.y, z: (prevProj.z + p.z) * 0.5, color: orb.color };
            if (seg.z > 0) backOrbitSegs.push(seg);
            else frontOrbitSegs.push(seg);
          }
          prevProj = p;
        }

        // Moving code/instruction fragments along the ring
        orb.tokens.forEach((label, k) => {
          const ang = (k / orb.tokens.length) * Math.PI * 2 + t * orb.speed + oIdx * 0.9;
          const lx = Math.cos(ang) * orb.radius;
          const lz = Math.sin(ang) * orb.radius;
          const [tx, ty, tz] = rotateVec(lx, 0, lz, orb.tiltX, 0, orb.tiltZ);
          const [wx, wy, wz] = rotateVec(tx, ty + bobY * 0.4, tz, rotX * 0.55, rotY * 0.35);
          const p = project3D(wx, wy, wz);
          const item = { x: p.x, y: p.y, z: p.z, scale: p.scale, label, color: orb.color };
          if (p.z > 0) backTokens.push(item);
          else frontTokens.push(item);
        });
      });

      // Draw back halves of orbital rings & back tokens (behind crystal)
      backOrbitSegs.forEach(s => {
        ctx.strokeStyle = `rgba(${s.color}, 0.14)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      });

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      backTokens.sort((a, b) => b.z - a.z).forEach(tok => {
        const fontSize = Math.max(9, Math.round(10.5 * tok.scale));
        ctx.font = `500 ${fontSize}px "IBM Plex Mono", monospace`;
        ctx.fillStyle = `rgba(${tok.color}, 0.34)`;
        ctx.fillText(tok.label, tok.x, tok.y);
      });

      // 2. Project crystal & draw back glass facets
      const projCrystal = crystalVerts.map(v => {
        const [wx, wy, wz] = rotateVec(v[0], v[1] + bobY, v[2], rotX, rotY);
        return project3D(wx, wy, wz);
      });

      const facesPrepared = crystalFaces.map(f => {
        let zSum = 0;
        for (let i = 0; i < f.length; i++) zSum += projCrystal[f[i]].z;
        const a = projCrystal[f[0]], b = projCrystal[f[1]], c = projCrystal[f[2]];
        const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
        return { f, z: zSum / f.length, front: cross < 0 };
      });
      facesPrepared.sort((a, b) => b.z - a.z);

      // Draw back facets first
      facesPrepared.filter(item => !item.front).forEach(item => {
        ctx.beginPath();
        ctx.moveTo(projCrystal[item.f[0]].x, projCrystal[item.f[0]].y);
        for (let i = 1; i < item.f.length; i++) {
          ctx.lineTo(projCrystal[item.f[i]].x, projCrystal[item.f[i]].y);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(16, 40, 28, 0.24)';
        ctx.fill();
      });

      // 3. Draw 3D GrassGreen Logo inside the glass prism
      const drawLogoLayer = (zLayer, strokePrimary, strokeSecondary, widthScale, alpha) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const pA = blade1.map(pt => {
          const [wx, wy, wz] = rotateVec(pt[0], pt[1] + bobY, zLayer, rotX, rotY);
          return project3D(wx, wy, wz);
        });
        ctx.strokeStyle = strokePrimary;
        ctx.lineWidth = 5.5 * widthScale;
        ctx.beginPath();
        pA.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        const pB = blade2.map(pt => {
          const [wx, wy, wz] = rotateVec(pt[0], pt[1] + bobY, zLayer, rotX, rotY);
          return project3D(wx, wy, wz);
        });
        ctx.strokeStyle = strokeSecondary;
        ctx.lineWidth = 4.6 * widthScale;
        ctx.beginPath();
        pB.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        ctx.restore();
      };

      // Extruded depth layers for 3D silhouette
      drawLogoLayer(-6, '#15803d', '#166534', 1, 0.65);
      drawLogoLayer(0, '#22c55e', '#4ade80', 1, 0.92);
      drawLogoLayer(6, '#4ade80', '#00ffcc', 0.9, 0.85);

      // Apex spark inside logo
      const [sx, sy, sz] = rotateVec(apexSpark[0], apexSpark[1] + bobY, 2, rotX, rotY);
      const sp = project3D(sx, sy, sz);
      ctx.fillStyle = 'rgba(0, 255, 204, 0.28)';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 9 * sp.scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#00ffcc';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 4 * sp.scale, 0, Math.PI * 2);
      ctx.fill();

      // 4. Draw front translucent glass facets & crisp crystal edges
      facesPrepared.filter(item => item.front).forEach(item => {
        ctx.beginPath();
        ctx.moveTo(projCrystal[item.f[0]].x, projCrystal[item.f[0]].y);
        for (let i = 1; i < item.f.length; i++) {
          ctx.lineTo(projCrystal[item.f[i]].x, projCrystal[item.f[i]].y);
        }
        ctx.closePath();
        const fresnel = Math.max(0.05, Math.min(0.18, 0.08 + Math.abs(item.z) * 0.0008));
        ctx.fillStyle = item.f.length === 3
          ? `rgba(74, 222, 128, ${fresnel})`
          : `rgba(0, 255, 204, ${fresnel * 0.8})`;
        ctx.fill();
      });

      ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
      ctx.lineWidth = 1.15;
      crystalEdges.forEach(([i0, i1]) => {
        ctx.beginPath();
        ctx.moveTo(projCrystal[i0].x, projCrystal[i0].y);
        ctx.lineTo(projCrystal[i1].x, projCrystal[i1].y);
        ctx.stroke();
      });

      // 5. Draw front halves of orbital rings & front instruction tokens (in front of crystal)
      frontOrbitSegs.forEach(s => {
        ctx.strokeStyle = `rgba(${s.color}, 0.42)`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      });

      frontTokens.sort((a, b) => b.z - a.z).forEach(tok => {
        const fontSize = Math.max(9.5, Math.round(11.5 * tok.scale));
        ctx.font = `600 ${fontSize}px "IBM Plex Mono", monospace`;
        ctx.fillStyle = `rgba(${tok.color}, 0.94)`;
        ctx.fillText(tok.label, tok.x, tok.y);
      });
    }

    requestAnimationFrame(renderFrame);
  }
  initHero3DScene();
});
