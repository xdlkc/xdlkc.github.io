/* Full search results: shared index and relevance engine, filters before pagination. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./site-search'));
  else root.addEventListener('DOMContentLoaded', () => factory(root.SiteSearch).init(root.document));
})(typeof window !== 'undefined' ? window : globalThis, function (search) {
  const PAGE_SIZE = 20;
  const TYPES = ['original', 'translate', 'repost', 'project'];
  const SORTS = ['relevance', 'newest', 'oldest'];
  const asDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') ? value : '';
  const kindOf = post => String(post.path || '').startsWith('#project-') ? 'project' : post.kind;
  const has = (list, value) => !value || (list || []).includes(value);

  function readState(params) {
    return {
      q: params.get('q') || '',
      type: TYPES.includes(params.get('type')) ? params.get('type') : '',
      category: params.get('category') || '',
      tag: params.get('tag') || '',
      from: asDate(params.get('from')),
      to: asDate(params.get('to')),
      sort: SORTS.includes(params.get('sort')) ? params.get('sort') : 'relevance',
      page: Math.max(1, Math.floor(Number(params.get('page')) || 1))
    };
  }

  function queryPosts(posts, q) {
    if (String(q || '').trim()) return search.searchPosts(posts, q, { prepared: true });
    return [...posts].sort(byDate('newest'));
  }

  function byDate(sort) {
    return (a, b) => {
      if (!a.date || !b.date) {
        if (a.date) return -1;
        if (b.date) return 1;
      }
      const dayDelta = String(a.date || '').localeCompare(String(b.date || ''));
      const timeDelta = Date.parse(a.timestamp || a.date) - Date.parse(b.timestamp || b.date);
      const delta = dayDelta || (Number.isFinite(timeDelta) ? timeDelta : 0);
      return (sort === 'newest' ? -delta : delta) || String(a.title).localeCompare(String(b.title));
    };
  }

  function filterPosts(matches, state) {
    const invalidRange = Boolean(state.from && state.to && state.from > state.to);
    if (invalidRange) return { results: [], invalidRange };
    const results = matches.filter(post => {
      if (state.type && kindOf(post) !== state.type) return false;
      if (!has(post.categories, state.category) || !has(post.tags, state.tag)) return false;
      if (state.from && (!post.date || post.date < state.from)) return false;
      if (state.to && (!post.date || post.date > state.to)) return false;
      return true;
    });
    if (state.sort !== 'relevance') results.sort(byDate(state.sort));
    return { results, invalidRange };
  }

  function optionsFor(posts, key) {
    return [...new Set(posts.flatMap(post => post[key] || []).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));
  }

  function paginate(results, requested) {
    const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
    const page = Math.min(totalPages, Math.max(1, requested));
    return { page, totalPages, items: results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) };
  }

  function init(doc) {
    const root = doc.querySelector('[data-search-page]');
    if (!root || root.dataset.bound || !search) return;
    root.dataset.bound = 'true';
    const win = doc.defaultView;
    const field = key => root.querySelector('[data-search-' + key + ']');
    const inputs = { q: field('query'), type: field('type'), category: field('category'), tag: field('tag'), from: field('from'), to: field('to'), sort: field('sort') };
    const list = field('results'), status = field('status'), retry = field('retry'), pagination = field('pagination');
    let state = readState(new URLSearchParams(win.location.search));
    let posts = null, matches = [], cachedQuery = null, loading = false, failed = false, timer, composing = false;
    const zh = () => doc.documentElement.dataset.langMode === 'zh';
    const t = (en, cn) => zh() ? cn : en;
    const text = (tag, className, value) => {
      const el = doc.createElement(tag);
      if (className) el.className = className;
      el.textContent = value;
      return el;
    };
    function setOptions(select, values, selected, label) {
      // Retain a shared URL's selected value even when it has no matches.
      const all = [...new Set([...values, ...(selected ? [selected] : [])])];
      select.replaceChildren(new win.Option(label, ''), ...all.map(value => new win.Option(value, value)));
      select.value = selected;
    }
    function syncInputs({ query = false } = {}) {
      for (const key of Object.keys(inputs)) {
        if (key !== 'category' && key !== 'tag' && (key !== 'q' || query)) inputs[key].value = state[key];
      }
      inputs.q.placeholder = t('Search posts and projects…', '搜索文章与项目…');
      setOptions(inputs.category, optionsFor(matches, 'categories'), state.category, t('All categories', '全部分类'));
      setOptions(inputs.tag, optionsFor(matches, 'tags'), state.tag, t('All tags', '全部标签'));
    }
    function syncUrl() {
      const url = new URL(win.location.href);
      for (const key of ['q', 'type', 'category', 'tag', 'from', 'to', 'sort', 'page']) {
        const val = state[key];
        if (!val || (key === 'sort' && val === 'relevance') || (key === 'page' && val === 1)) url.searchParams.delete(key);
        else url.searchParams.set(key, val);
      }
      win.history.replaceState(null, '', url);
    }
    function renderItem(post) {
      const item = text('article', 'search-page-result', '');
      const title = text('a', 'timeline-title', '');
      title.href = '/' + String(post.path || '').replace(/^\/+/, '');
      title.innerHTML = search.highlightText(post.title, search.parseQuery(state.q).query);
      item.append(title);
      const kinds = { original: t('Original', '原创'), translate: t('Translation', '译文'), repost: t('Repost', '转载'), project: t('Project', '项目') };
      const meta = [post.date, kinds[kindOf(post)], post.author, post.sourceName].filter(Boolean).join(' · ');
      if (meta) item.append(text('div', 'site-search-meta', meta));
      const snippet = text('p', 'site-search-snippet', '');
      snippet.innerHTML = search.makeSnippet(post, search.parseQuery(state.q).query, { document: doc });
      if (snippet.innerHTML) item.append(snippet);
      const chips = text('div', 'search-page-chips', '');
      for (const [key, values] of [['category', post.categories], ['tag', post.tags]]) {
        for (const value of (values || []).slice(0, 6)) {
          const button = text('button', key === 'category' ? 'site-search-category' : 'site-search-tag', value);
          button.type = 'button';
          button.addEventListener('click', () => {
            win.clearTimeout(timer);
            state.q = inputs.q.value;
            state[key] = value;
            state.page = 1;
            render();
          });
          chips.append(button);
        }
      }
      if (chips.childElementCount) item.append(chips);
      return item;
    }
    function render() {
      if (posts && cachedQuery !== state.q) {
        matches = queryPosts(posts, state.q);
        cachedQuery = state.q;
      }
      syncInputs();
      list.replaceChildren();
      retry.hidden = !failed;
      pagination.hidden = true;
      const invalid = Boolean(state.from && state.to && state.from > state.to);
      inputs.from.setAttribute('aria-invalid', String(invalid));
      inputs.to.setAttribute('aria-invalid', String(invalid));
      if (!posts) {
        status.textContent = failed ? t('Failed to load search index. Please retry.', '搜索索引加载失败，请重试。') : t('Loading search index…', '正在加载搜索索引…');
        return;
      }
      const { results, invalidRange } = filterPosts(matches, state);
      const paged = paginate(results, state.page);
      state.page = paged.page;
      syncUrl();
      if (invalidRange) {
        status.textContent = t('Start date must not be later than end date.', '开始日期不能晚于结束日期。');
        return;
      }
      status.textContent = t(
        results.length + ' of ' + matches.length + ' matching results',
        '共 ' + matches.length + ' 条命中，筛选后 ' + results.length + ' 条'
      );
      if (!results.length) {
        list.append(text('p', 'search-page-empty', t('No results. Try another keyword or reset the filters.', '没有匹配结果，试试其他关键词或重置筛选。')));
        return;
      }
      list.append(...paged.items.map(renderItem));
      pagination.hidden = paged.totalPages <= 1;
      field('page-number').textContent = paged.page + ' / ' + paged.totalPages;
      field('prev').disabled = paged.page === 1;
      field('next').disabled = paged.page === paged.totalPages;
    }
    function applyInputs() {
      for (const key of Object.keys(inputs)) state[key] = inputs[key].value;
      state.page = 1;
      syncUrl();
      render();
    }
    async function load() {
      if (loading) return;
      loading = true; failed = false;
      render();
      try {
        const db = await search.fetchDbJson(win);
        posts = search.preparePosts(search.extractPostsFromDb(db), doc).filter(post => post.title && post.path);
      } catch { failed = true; }
      finally { loading = false; render(); }
    }
    field('form').addEventListener('submit', event => {
      event.preventDefault();
      if (!composing) { win.clearTimeout(timer); applyInputs(); }
    });
    inputs.q.addEventListener('compositionstart', () => { composing = true; win.clearTimeout(timer); });
    inputs.q.addEventListener('compositionend', () => { composing = false; applyInputs(); });
    inputs.q.addEventListener('input', event => {
      if (composing || event.isComposing) return;
      win.clearTimeout(timer);
      timer = win.setTimeout(applyInputs, 150);
    });
    Object.entries(inputs).filter(([key]) => key !== 'q').forEach(([, el]) => el.addEventListener('change', () => {
      win.clearTimeout(timer); applyInputs();
    }));
    field('reset').addEventListener('click', () => {
      win.clearTimeout(timer);
      state = readState(new URLSearchParams({ q: inputs.q.value }));
      syncInputs({ query: true }); render(); syncUrl();
    });
    field('retry').addEventListener('click', load);
    const step = delta => {
      state.page += delta;
      render();
      root.querySelector('main').focus({ preventScroll: true });
      root.querySelector('main').scrollIntoView?.({ block: 'start' });
    };
    field('prev').addEventListener('click', () => step(-1));
    field('next').addEventListener('click', () => step(1));
    win.addEventListener('popstate', () => {
      win.clearTimeout(timer);
      state = readState(new URLSearchParams(win.location.search)); syncInputs({ query: true }); render();
    });
    win.addEventListener('xdlkc:lang-change', () => render());
    syncInputs({ query: true });
    load();
  }
  return { readState, queryPosts, filterPosts, optionsFor, paginate, kindOf, init };
});
