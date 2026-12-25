/* Archive year collapsible sections with persistence.
 *
 * Browser usage:
 *   - Include /js/archive-year-collapsible.js (defer) on archive pages.
 *   - The HTML structure should be:
 *     <div class="archive-year" data-year="YYYY">
 *       <h2>YYYY</h2>
 *       <div class="archive-items-list">... articles ...</div>
 *     </div>
 */

(function(root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ArchiveYearCollapsible = factory();
  }
})(typeof self !== 'undefined' ? self : this, function() {
  const STORAGE_KEY = 'xdlkc:archive:collapsed';

  function safeJsonParse(raw, fallback) {
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function readCollapsedYears(storage) {
    if (!storage?.getItem) return new Set();
    try {
      const raw = storage.getItem(STORAGE_KEY);
      const arr = safeJsonParse(raw, []);
      return new Set(Array.isArray(arr) ? arr.map(String).filter(Boolean) : []);
    } catch {
      return new Set();
    }
  }

  function writeCollapsedYears(storage, collapsedYears) {
    if (!storage?.setItem) return;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(Array.from(collapsedYears)));
    } catch {
      // ignore (private mode / disabled storage)
    }
  }

  function toggleYearCollapsed(yearDiv, year, collapsedSet, storage) {
    const isCollapsed = yearDiv.classList.toggle('is-collapsed');
    const btn = yearDiv.querySelector('.archive-year-collapse-btn');
    if (btn) {
      btn.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
      btn.textContent = isCollapsed ? '+' : '-'; // Update button text
    }

    if (isCollapsed) {
      collapsedSet.add(year);
    } else {
      collapsedSet.delete(year);
    }
    writeCollapsedYears(storage, collapsedSet);
  }

  function storageFor(root) {
    try { return root.defaultView?.localStorage || globalThis.localStorage; }
    catch { return undefined; }
  }

  function bindYearSections(root, storage) {
    const archiveCard = root.querySelector('.archive-card');
    if (!archiveCard) return;
    const collapsedYears = readCollapsedYears(storage);

    const yearDivs = Array.from(archiveCard.querySelectorAll('.archive-year'));
    yearDivs.forEach(yearDiv => {
      const yearHeader = yearDiv.querySelector('h2');
      if (!yearHeader || yearHeader.querySelector('.archive-year-collapse-btn')) return;

      const year = yearHeader.textContent.trim();
      if (!year) return;

      // Create button
      const btn = root.createElement('button');
      btn.className = 'archive-year-collapse-btn';
      btn.type = 'button';
      btn.setAttribute('aria-label', root.documentElement?.dataset.langMode === 'zh' ? `展开或折叠 ${year} 年` : `Toggle visibility for year ${year}`);
      btn.dataset.archiveYear = year;

      // Initially expanded
      let isCollapsed = false;
      if (collapsedYears.has(year)) {
        isCollapsed = true;
        yearDiv.classList.add('is-collapsed');
      }
      btn.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
      btn.textContent = isCollapsed ? '+' : '-';

      // Inject button
      yearHeader.prepend(btn);

      // Add click listener
      btn.addEventListener('click', () => {
        toggleYearCollapsed(yearDiv, year, collapsedYears, storage);
      });
    });

  }

  function initArchiveYearCollapsible({ root = document, storage = storageFor(root) } = {}) {
    if (!root?.querySelector) return;
    bindYearSections(root, storage);
    initArchiveKindFilter({ root, storage });
  }

  function applyArchiveKindFilter(root, kind) {
    if (!root?.querySelectorAll) return;
    const normalized = ['all', 'original', 'translate', 'repost'].includes(kind) ? kind : 'all';

    root.querySelectorAll('[data-archive-kind]').forEach(btn => {
      const active = btn.getAttribute('data-archive-kind') === normalized;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const archiveCard = root.querySelector('.archive-card') || root;
    archiveCard.querySelectorAll('.archive-year').forEach(yearSection => {
      let visibleInYear = 0;
      yearSection.querySelectorAll('.archive-item').forEach(item => {
        const itemKind = item.getAttribute('data-post-kind') || 'original';
        const visible = normalized === 'all' || itemKind === normalized;
        item.hidden = !visible;
        if (visible) visibleInYear += 1;
      });
      yearSection.hidden = visibleInYear === 0;
    });
  }

  const KINDS = ['all', 'original', 'translate', 'repost'];

  // Filter first, then sort and paginate. Dates are blog-local publication dates.
  function archivePage(records, { kind = 'all', from = '', to = '', sort = 'newest', page = 1, perPage = 10 } = {}) {
    const invalidRange = Boolean(from && to && from > to);
    const dated = invalidRange ? [] : records.filter(post =>
      (!from || post.day >= from) && (!to || post.day <= to));
    const counts = { all: dated.length, original: 0, translate: 0, repost: 0 };
    dated.forEach(post => { counts[post.kind]++; });
    const matching = dated.filter(post => kind === 'all' || post.kind === kind);
    const direction = sort === 'oldest' ? 1 : -1;
    matching.sort((a, b) => direction * (Date.parse(a.datetime) - Date.parse(b.datetime)));
    const total = matching.length;
    const pages = Math.max(1, Math.ceil(total / perPage));
    const current = Math.min(pages, Math.max(1, page));
    return { counts, total, pages, current, invalidRange, rows: matching.slice((current - 1) * perPage, current * perPage) };
  }

  function appendArchiveRows(root, rows, anchor, storage) {
    const card = anchor.parentNode;
    card.querySelectorAll('.archive-year').forEach(year => year.remove());
    const zh = root.documentElement?.dataset.langMode === 'zh';
    const groups = new Map();
    rows.forEach(post => {
      const year = post.day.slice(0, 4);
      if (!groups.has(year)) {
        const section = root.createElement('section');
        section.className = 'archive-year';
        const heading = root.createElement('h2');
        heading.textContent = year;
        const list = root.createElement('div');
        list.className = 'archive-items-list';
        section.append(heading, list);
        card.insertBefore(section, anchor);
        groups.set(year, list);
      }
      const item = root.createElement('article');
      item.className = 'archive-item';
      item.dataset.postKind = post.kind;
      const time = root.createElement('time');
      time.className = 'timeline-date';
      time.dateTime = post.datetime;
      time.textContent = post.day.slice(5);
      const main = root.createElement('div');
      main.className = 'archive-item-main';
      if (post.kind !== 'original') {
        const badge = root.createElement('span');
        badge.className = 'post-kind-badge post-kind-badge--' + post.kind;
        const isRepost = post.kind === 'repost';
        badge.dataset.i18nKey = isRepost ? 'post.kind.repost' : 'post.kind.translateShort';
        badge.textContent = isRepost ? (zh ? '转载' : 'Repost') : (zh ? '译' : 'Trans');
        main.append(badge);
      }
      const link = root.createElement('a');
      link.className = 'timeline-title';
      link.href = post.href;
      link.textContent = post.title;
      main.append(link);
      item.append(time, main);
      groups.get(year).append(item);
    });
    bindYearSections(root, storage);
  }

  function initArchiveScopeFilter({ root, toolbar, storage, locationSearch }) {
    const dataEl = root.querySelector('[data-archive-index]');
    if (!dataEl) return false;
    const data = safeJsonParse(dataEl.textContent, null);
    const controls = root.querySelector('[data-archive-controls]');
    const pager = root.querySelector('[data-archive-pages]');
    const status = root.querySelector('[data-archive-status]');
    if (!data || !Array.isArray(data.records) || !Number.isInteger(data.perPage) || data.perPage < 1 ||
        !controls || !pager || !status) return false;
    const from = controls.querySelector('[data-archive-from]');
    const to = controls.querySelector('[data-archive-to]');
    const sort = controls.querySelector('[data-archive-sort]');
    const prev = pager.querySelector('[data-archive-prev]');
    const next = pager.querySelector('[data-archive-next]');
    const pageNumber = pager.querySelector('[data-archive-page-number]');
    const staticPager = root.querySelector('.archive-pages:not([data-archive-pages])');
    const params = new URLSearchParams(locationSearch || '');
    const kindParam = params.get('kind');
    let kind = KINDS.includes(kindParam) ? kindParam : 'all';
    let page = kind === 'all' ? (data.current || 1) : 1;
    let result;

    function updateStatus() {
      const zh = root.documentElement?.dataset.langMode === 'zh';
      status.textContent = result.invalidRange ? (zh ? '开始日期不能晚于结束日期。' : 'Start date must not be after end date.')
        : result.total === 0 ? (zh ? '没有符合条件的文章。' : 'No matching articles.')
        : (zh ? `共 ${result.total} 篇 · 第 ${(result.current - 1) * data.perPage + 1}–${Math.min(result.current * data.perPage, result.total)} 篇`
          : `${result.total} articles · ${(result.current - 1) * data.perPage + 1}–${Math.min(result.current * data.perPage, result.total)}`);
      root.querySelectorAll('[data-archive-year]').forEach(btn => {
        const year = btn.dataset.archiveYear;
        btn.setAttribute('aria-label', zh ? `展开或折叠 ${year} 年` : `Toggle visibility for year ${year}`);
      });
    }

    function render() {
      result = archivePage(data.records, { kind, from: from.value, to: to.value, sort: sort.value, page, perPage: data.perPage });
      page = result.current;
      toolbar.querySelectorAll('[data-archive-kind]').forEach(btn => {
        const value = btn.dataset.archiveKind;
        const active = value === kind;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
        btn.querySelector('.archive-kind-count').textContent = result.counts[value];
      });
      from.setAttribute('aria-invalid', String(result.invalidRange));
      to.setAttribute('aria-invalid', String(result.invalidRange));
      appendArchiveRows(root, result.rows, staticPager || pager, storage);
      pager.hidden = result.pages === 1;
      prev.disabled = page === 1;
      next.disabled = page === result.pages;
      pageNumber.textContent = `${page} / ${result.pages}`;
      updateStatus();
    }

    toolbar.querySelectorAll('[data-archive-kind]').forEach(btn => btn.addEventListener('click', () => {
      kind = btn.dataset.archiveKind;
      page = 1;
      render();
    }));
    [from, to, sort].forEach(control => control.addEventListener('change', () => { page = 1; render(); }));
    controls.querySelector('[data-archive-reset]').addEventListener('click', () => {
      kind = 'all'; from.value = ''; to.value = ''; sort.value = 'newest'; page = 1; render();
    });
    prev.addEventListener('click', () => { page--; render(); });
    next.addEventListener('click', () => { page++; render(); });
    root.defaultView?.addEventListener('xdlkc:lang-change', updateStatus);
    render();
    if (staticPager) staticPager.hidden = true;
    controls.hidden = false;
    return true;
  }

  function initArchiveKindFilter({ root = document, locationSearch = root.defaultView?.location?.search || globalThis.location?.search, storage = storageFor(root) } = {}) {
    if (!root?.querySelector) return;
    const toolbar = root.querySelector('[data-archive-kind-filter]');
    if (!toolbar) return;
    if (toolbar.dataset?.archiveKindBound === '1') return;
    toolbar.dataset.archiveKindBound = '1';
    if (root.querySelector('[data-archive-index]')) {
      initArchiveScopeFilter({ root, toolbar, storage, locationSearch });
      return; // Keep the static listing if the full-scope data cannot be read.
    }

    toolbar.querySelectorAll('[data-archive-kind]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetKind = btn.getAttribute('data-archive-kind') || 'all';
        applyArchiveKindFilter(root, targetKind);
      });
    });

    if (locationSearch) {
      try {
        const params = new URLSearchParams(locationSearch);
        const initialKind = params.get('kind');
        if (initialKind && ['original', 'translate', 'repost'].includes(initialKind)) {
          applyArchiveKindFilter(root, initialKind);
        }
      } catch {
        // ignore invalid search string
      }
    }
  }

  // Auto-init in browsers.
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window.ArchiveYearCollapsible = window.ArchiveYearCollapsible || {};
    window.ArchiveYearCollapsible.initArchiveYearCollapsible = initArchiveYearCollapsible;
    window.ArchiveYearCollapsible.initArchiveKindFilter = initArchiveKindFilter;
    window.ArchiveYearCollapsible.applyArchiveKindFilter = applyArchiveKindFilter;
    const doc = document;
    window.addEventListener('DOMContentLoaded', () => {
      if (doc.querySelector('.archive-card')) {
        initArchiveYearCollapsible({ root: doc });
      }
    });
  }

  // Exports for tests (CommonJS).
  return {
    STORAGE_KEY,
    readCollapsedYears,
    writeCollapsedYears,
    toggleYearCollapsed,
    initArchiveYearCollapsible,
    initArchiveKindFilter,
    applyArchiveKindFilter,
    archivePage,
  };
});
