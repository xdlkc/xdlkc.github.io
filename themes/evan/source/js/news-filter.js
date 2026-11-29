/* Shared by the Hexo news template and the interactive board. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NewsFilter = factory();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => root.NewsFilter.initNewsFilter());
    } else {
      root.NewsFilter.initNewsFilter();
    }
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const DEFAULT_PAGE_SIZE = 15;
  const TOPIC_LIMIT = 8;
  const INDUSTRIES = ['AI', '工程与开源', '金融与政策'];
  const VALID_VIEWS = ['curated', 'all', 'hot'];
  const DATE_PRESETS = ['all', 'today', '3d', '7d'];
  const DEFAULTS = { view: 'curated', industry: 'all', tag: 'all', date: 'all', source: 'all' };

  // Canonical Chinese keys are also stable bookmark values. Specific aliases precede broad ones.
  const TOPICS = [
    ['模型发布', 'Model releases', /模型发布|大模型|自研模型|新模型|\b(llm|gpt|claude|gemini|model releases?)\b/i],
    ['AI基础设施', 'AI infrastructure', /基础设施|基建|算力|数据中心|推理|ai\s*硬件|芯片|半导体|\b(gpu|inference|infrastructure)\b/i],
    ['AI研究与安全', 'AI research & safety', /^研究$|^安全$|ai\s*(研究|安全|对齐)|模型(评测|安全)|论文|可验证性|ai\s*for\s*science|\b(research|safety|alignment|benchmarks?)\b/i],
    ['AI应用与Agent', 'AI applications & agents', /智能体|agent|ai\s*(应用|辅助|行业|战略|软件)|^ai$|人工智能|机器人|智能驾驶|copilot/i],
    ['云原生与架构', 'Cloud & architecture', /云原生|架构|容器|边缘计算|可观测性|kubernetes|k8s|cncf|serverless|gitops|cloud.native|architecture/i],
    ['系统与编程语言', 'Systems & languages', /系统编程|编程语言|内核|编译器|rust|wasm|kernel|compiler|c\+\+|\b(zig|golang)\b/i],
    ['开源生态', 'Open source', /开源|社区|github|open.source|\boss\b/i],
    ['研发效能', 'Developer productivity', /研发|工程实践|软件工程|性能优化|测试|开发工具|ci\/cd|devops|developer productivity/i],
    ['大宗与债市', 'Commodities & bonds', /大宗|债[券市务]|[美国]债|期[货债]|原油|油价|黄金|金属|商品市场|\b(commodit\w+|bonds?|treasuries)\b/i],
    ['宏观与央行', 'Macro & central banks', /宏观|央行|美联储|货币|通胀|利率|降息|加息|外汇|财经快讯|国内快讯|国内财经|^国内$|^(cn|domestic)$|\b(macro\w*|central bank|fed|gdp|cpi)\b/i],
    ['政策与监管', 'Policy & regulation', /政策|监管|政府|部委|财政|关税|法案|合规|\b(polic(y|ies)|regulat\w+)\b/i],
    ['公司与财报', 'Companies & earnings', /公司|财报|业绩|并购|收购|融资|私募|行业(动态|研究)|券商研报|产业动态|\b(ipo|earnings|merger|corporate)\b/i],
    ['地缘与国际', 'Geopolitics', /地缘|外交|国际(政治|时政|动态|要闻|快讯)|^国际$|^(int|international)$|冲突|停火|geopolitic/i],
    ['美股与海外', 'US & overseas markets', /美股|海外|外围|全球(市场|股市)|国际(市场|财经)|亚太|中东市场|日股|标普|纳斯达克|道指|nasdaq|s&p|us stocks/i],
    ['A股与港股', 'A-shares & Hong Kong', /a\s*股|港股|港交所|上交所|沪深|恒生|上证|深证|创业板|科创板|股市|股票|a.shares?|hong kong/i]
  ];
  const topicLabels = new Map(TOPICS.map(([zh, en]) => [zh, en]));
  const topicKeys = [...topicLabels.keys()];
  const fallbackTopic = { AI: 'AI应用与Agent', '工程与开源': '研发效能', '金融与政策': '宏观与央行' };
  const industryLabels = { AI: 'AI', '工程与开源': 'Engineering & OSS', '金融与政策': 'Finance & Policy' };

  function canonicalTopic(raw) {
    const label = String(raw || '').trim().replace(/^#/, '').trim();
    if (topicLabels.has(label)) return label;
    if (!label || label === '工程与开源' || label === '金融与政策' || label === 'AI精选') return '';
    return TOPICS.find(([, en, pattern]) => en.toLowerCase() === label.toLowerCase() || pattern.test(label))?.[0] || '';
  }

  function list(value) {
    return (Array.isArray(value) ? value : [value]).filter(v => typeof v === 'string' && v.trim()).map(v => v.trim());
  }

  const shanghaiCalendar = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit'
  });

  function isCalendarDay(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function shanghaiDay(value) {
    if (!value) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return isCalendarDay(value) ? value : '';
    const d = new Date(value);
    if (!Number.isFinite(d.getTime())) return '';
    const parts = Object.fromEntries(shanghaiCalendar.formatToParts(d).map(part => [part.type, part.value]));
    return [parts.year, parts.month, parts.day].join('-');
  }

  function daysBefore(day, n) {
    const d = new Date(day + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - n);
    return d.toISOString().slice(0, 10);
  }

  function itemFacets(item) {
    const region = list(item.region);
    const raw = [...list(item.topics), ...list(item.tags)];
    const industry = INDUSTRIES.includes(item.industry) ? item.industry
      : INDUSTRIES.find(ind => region.includes(ind)) ||
        (String(item.id || '').startsWith('aihot-') || [...region, ...raw].includes('AI精选') ? 'AI' : '金融与政策');
    const tags = new Set(raw.map(canonicalTopic).filter(Boolean));
    if (!tags.size) {
      tags.add(canonicalTopic(item.title) || region.map(canonicalTopic).find(Boolean) || fallbackTopic[industry]);
    }
    const coverage = Array.isArray(item.items) ? item.items : [];
    const sources = [...new Set([item.source, ...coverage.map(sub => sub?.source)].flatMap(list))];
    return { industry, tags: [...tags], date: shanghaiDay(item.latestAt || item.publishedAt), sources };
  }

  // Old detail pages also linked arbitrary tag names. Resolve unfamiliar ones to the
  // most frequent primary topic among stories that actually carried that label.
  function legacyAliases(entries) {
    const votes = new Map();
    for (const { item, tags } of entries) {
      for (const label of new Set([...list(item.topics), ...list(item.tags), ...list(item.region)])) {
        if (canonicalTopic(label)) continue;
        if (!votes.has(label)) votes.set(label, new Map());
        const counts = votes.get(label);
        counts.set(tags[0], (counts.get(tags[0]) || 0) + 1);
      }
    }
    return Object.fromEntries([...votes].map(([label, counts]) => [label, rankedCounts(counts)[0][0]]));
  }

  function rankedCounts(counts) {
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'));
  }

  // Each facet counts distinct cards before pagination, excluding its own selection.
  // Source options describe all coverage of the selected view, industry and day.
  function facetResults(items, filters, today) {
    const industries = new Map();
    const topics = new Map();
    const dates = new Map();
    const sources = new Map();
    const matches = [];
    let dateTotal = 0;
    let industryTotal = 0;
    let topicTotal = 0;
    let sourceTotal = 0;
    const since = DATE_PRESETS.includes(filters.date) && filters.date !== 'all'
      ? daysBefore(today, { today: 0, '3d': 2, '7d': 6 }[filters.date]) : '';
    const add = (counts, key) => counts.set(key, (counts.get(key) || 0) + 1);
    for (const item of items) {
      const industry = filters.industry === 'all' || item.industry === filters.industry;
      const topic = filters.tag === 'all' || item.tags.includes(filters.tag);
      const source = filters.source === 'all' || item.sources.includes(filters.source);
      const date = filters.date === 'all' || (since
        ? item.date >= since && item.date <= today : item.date === filters.date);
      if (date && topic && source) {
        add(industries, item.industry);
        industryTotal++;
      }
      if (industry && date && source) {
        item.tags.forEach(t => add(topics, t));
        topicTotal++;
      }
      if (industry && date) {
        item.sources.forEach(s => add(sources, s));
        sourceTotal++;
      }
      if (industry && topic && source) {
        dateTotal++;
        if (item.date) add(dates, item.date);
      }
      if (industry && topic && source && date) matches.push(item);
    }
    return { industries, topics, dates, sources, industryTotal, topicTotal, dateTotal, sourceTotal, matches };
  }

  const COPY = {
    viewCurated: ['精选', 'Curated'], viewAll: ['全部动态', 'All Updates'], viewHot: ['热点榜', 'Hot Events'],
    industry: ['行业', 'Industry'], industryAll: ['全部行业', 'All industries'], topic: ['主题', 'Topic'],
    all: ['全部主题', 'All topics'], date: ['日期', 'Date'], source: ['来源', 'Source'],
    allSources: ['全部来源', 'All sources'], pickDate: ['选择日期', 'Choose date'],
    'date-all': ['全部日期', 'All dates'], 'date-today': ['今天', 'Today'],
    'date-3d': ['近3天', 'Last 3 days'], 'date-7d': ['近7天', 'Last 7 days'], yesterday: ['昨天', 'Yesterday'],
    moreTopics: ['更多主题', 'More topics'], fewerTopics: ['收起主题', 'Fewer topics'],
    heat: ['热度', 'Heat'], viewDetail: ['查看详情 →', 'Read summary →'],
    emptyFiltered: ['当前筛选条件下暂无快讯。', 'No matching items for the current filters.'],
    resetFilters: ['重置筛选', 'Reset filters'], filterBarLabel: ['筛选快讯', 'Filter news'],
    viewTabsLabel: ['快讯视图', 'News views'], original: ['打开原文', 'Open original article'],
    score: ['AIHOT 精选评分', 'AIHOT curation score']
  };
  function copy(lang, key, count) {
    if (key === 'sources') return lang === 'zh' ? count + ' 家来源报道' : count + (count === 1 ? ' source' : ' sources');
    if (key === 'relatedCoverage') return lang === 'zh' ? '相关报道（' + count + ' 篇）' : 'Related coverage (' + count + ')';
    if (key === 'loadMore') return lang === 'zh' ? '加载更多（剩余 ' + count + ' 条）' : 'Load more (' + count + ' remaining)';
    return COPY[key]?.[lang === 'zh' ? 0 : 1] || key;
  }
  const topicLabel = (lang, tag) => lang === 'en' ? topicLabels.get(tag) || tag : tag;
  const industryLabel = (lang, ind) => lang === 'en' ? industryLabels[ind] || ind : ind;

  function readTagFromLocation(loc) {
    const query = new URLSearchParams(loc?.search).get('tag')?.trim();
    if (query) return query;
    try {
      return loc?.hash?.startsWith('#tag=') ? decodeURIComponent(loc.hash.slice(5)).trim() || null : null;
    } catch { return null; }
  }

  function readStateFromLocation(loc) {
    const params = new URLSearchParams(loc?.search);
    return {
      view: VALID_VIEWS.includes(params.get('view')) ? params.get('view') : null,
      industry: params.get('industry'),
      tag: readTagFromLocation(loc),
      date: params.get('date'),
      source: params.get('source')
    };
  }

  function syncStateToUrl(filters, win) {
    if (!win?.history?.replaceState) return;
    const url = new URL(win.location.href);
    for (const [key, value] of Object.entries(filters)) {
      if (value === DEFAULTS[key]) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    if (url.hash.startsWith('#tag=')) url.hash = '';
    if (url.href !== win.location.href) {
      try {
        win.history.replaceState(win.history.state, '', url);
      } catch (error) {
        // Sandboxed or file previews can disable history while filters still work.
        if (error.name !== 'SecurityError') throw error;
      }
    }
  }

  const parseItemTags = el => (el.dataset.newsTags || '').split('|').filter(Boolean);
  const parseItemIndustry = el => el.dataset.newsIndustry || '';
  const isItemSelected = el => el.dataset.newsSelected !== 'false';
  function readCard(el) {
    return { el, industry: parseItemIndustry(el), tags: parseItemTags(el),
      sources: JSON.parse(el.dataset.newsSources || '[]'), date: el.dataset.newsDate || '' };
  }
  function press(el, active, attr = 'aria-pressed') {
    el.setAttribute(attr, String(active));
    el.classList.toggle('is-active', active);
  }

  function initNewsFilter({
    root = typeof document !== 'undefined' ? document : null, window: win = root?.defaultView, pageSize
  } = {}) {
    if (!root?.querySelector) return null;
    const one = selector => root.querySelector(selector);
    const all = selector => [...root.querySelectorAll(selector)];
    const bar = one('[data-news-filter-bar]'), feed = one('[data-news-feed]');
    if (!bar || !feed || feed.dataset.newsFilterBound) return null;
    feed.dataset.newsFilterBound = '1';
    const requestedSize = Number(pageSize || feed.dataset.newsPageSize);
    const size = Number.isInteger(requestedSize) && requestedSize > 0 ? requestedSize : DEFAULT_PAGE_SIZE;
    const hotFeed = one('[data-news-hot-feed]');
    const cards = all('[data-news-item]').map(readCard);
    const pools = { all: cards, curated: cards.filter(card => isItemSelected(card.el)), hot: all('[data-news-hot-item]').map(readCard) };
    const tabs = all('[data-news-view-tab]'), industries = all('[data-news-industry-chip]');
    const presets = all('[data-news-date-preset]'), badges = all('[data-news-tag-badge]');
    const chips = new Map(all('[data-news-filter-chip]').map(el => [el.dataset.newsFilterChip, el]));
    const topicGroup = one('[data-news-topics]'), expand = one('[data-news-more-topics]');
    const datePicker = bindPicker('date'), sourcePicker = bindPicker('source');
    const status = one('[data-news-filter-status]'), reset = one('[data-news-reset-filters]');
    const pagination = one('[data-news-pagination]'), more = one('[data-news-load-more]');
    const empty = one('[data-news-filter-empty]'), headings = all('[data-news-day-heading]');
    const aliases = new Map(Object.entries(JSON.parse(bar.dataset.newsTopicAliases || '{}')));
    const filters = { ...DEFAULTS };
    let visibleCount = size, expanded = false, lastLang;

    function resolveTag(tag) {
      return chips.has(tag) ? tag : canonicalTopic(tag) || aliases.get(tag) || 'all';
    }

    function readLocation() {
      const parsed = readStateFromLocation(win?.location);
      Object.assign(filters, DEFAULTS);
      if (parsed.view) filters.view = parsed.view;
      if (INDUSTRIES.includes(parsed.industry)) filters.industry = parsed.industry;
      // These former chips denoted whole industries, including the old curated AI region.
      if (['AI精选', ...INDUSTRIES.slice(1)].includes(parsed.tag)) {
        if (filters.industry === 'all') filters.industry = parsed.tag === 'AI精选' ? 'AI' : parsed.tag;
      } else {
        filters.tag = resolveTag(parsed.tag);
      }
      if (DATE_PRESETS.includes(parsed.date) || isCalendarDay(parsed.date)) filters.date = parsed.date;
      if (parsed.source) filters.source = parsed.source;
      visibleCount = size;
      expanded = false;
    }

    function translate(lang) {
      for (const el of all('[data-news-i18n]')) el.textContent = copy(lang, el.dataset.newsI18n, Number(el.dataset.count));
      for (const el of all('[data-news-industry-label], [data-news-industry-pill]')) {
        el.textContent = industryLabel(lang, el.dataset.newsIndustryLabel || el.dataset.newsIndustryPill);
      }
      for (const el of all('[data-news-topic-label], [data-news-tag-badge]')) {
        el.textContent = topicLabel(lang, el.dataset.newsTopicLabel || el.dataset.newsTagBadge);
      }
      for (const el of all('[data-news-aria]')) el.setAttribute('aria-label', copy(lang, el.dataset.newsAria));
      for (const el of all('.news-score-badge')) el.title = copy(lang, 'score');
    }

    function bindPicker(key) {
      const picker = one('[data-news-picker="' + key + '"]');
      const trigger = picker.querySelector('button'), menu = picker.querySelector('[role="listbox"]');
      const label = picker.querySelector('.news-picker-value');
      function close(restoreFocus) {
        if (menu.hidden) return;
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        if (restoreFocus) trigger.focus();
      }
      function open() {
        menu.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        (menu.querySelector('[aria-selected="true"]') || menu.firstElementChild).focus();
      }
      function choose(option) {
        close(true);
        change(key, option.dataset.value);
      }
      trigger.addEventListener('click', () => menu.hidden ? open() : close(true));
      menu.addEventListener('click', event => {
        const option = event.target.closest('[role="option"]');
        if (option) choose(option);
      });
      picker.addEventListener('keydown', event => {
        const option = event.target.closest('[role="option"]');
        if (event.key === 'Escape' && !menu.hidden) close(true);
        else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
          if (menu.hidden || !option) open();
          else if (event.key === 'ArrowDown') (option.nextElementSibling || menu.firstElementChild).focus();
          else (option.previousElementSibling || menu.lastElementChild).focus();
        } else if (event.key === 'Enter' || event.key === ' ') {
          if (option) choose(option);
          else trigger.click();
        } else return;
        event.preventDefault();
      });
      picker.addEventListener('focusout', event => {
        if (!picker.contains(event.relatedTarget)) close(false);
      });
      root.addEventListener('click', event => {
        if (!picker.contains(event.target)) close(false);
      });
      return function update(entries, selected, allLabel, total, defaultLabel) {
        close(menu.contains(root.activeElement));
        label.textContent = defaultLabel || allLabel;
        const options = [['all', total], ...entries].map(([value, count]) => {
          const option = root.createElement('div');
          option.setAttribute('role', 'option');
          option.setAttribute('aria-selected', String(value === selected));
          option.tabIndex = -1;
          option.dataset.value = value;
          const name = value === 'all' ? allLabel : value;
          const badge = root.createElement('span');
          badge.className = 'news-picker-count';
          badge.textContent = count;
          const caption = root.createElement('span');
          caption.textContent = name;
          option.append(caption, badge);
          if (value === selected) label.textContent = defaultLabel && value === 'all' ? defaultLabel : name + ' (' + count + ')';
          return option;
        });
        menu.replaceChildren(...options);
        trigger.classList.toggle('is-active', Boolean(selected && selected !== 'all'));
      };
    }

    function updateTopicFade() {
      topicGroup.classList.toggle('has-more-right', !expanded &&
        topicGroup.scrollWidth - topicGroup.clientWidth - topicGroup.scrollLeft > 1);
    }

    function renderTopics(result, lang) {
      const counts = new Map(result.topics);
      if (filters.tag !== 'all' && !counts.has(filters.tag)) counts.set(filters.tag, 0);
      const ranked = rankedCounts(counts).map(([key]) => key);
      const shown = ranked.slice(0, TOPIC_LIMIT);
      if (result.topics.has(filters.tag) && !shown.includes(filters.tag)) shown[TOPIC_LIMIT - 1] = filters.tag;
      for (const [tag, chip] of chips) {
        const count = tag === 'all' ? result.topicTotal : counts.get(tag) || 0;
        chip.querySelector('[data-news-tag-count]').textContent = count;
        press(chip, tag === filters.tag);
        chip.hidden = tag !== filters.tag && (!count || (tag !== 'all' && !expanded && !shown.includes(tag)));
      }
      // Keep keyboard and visual order identical when counts change.
      const order = ['all', ...ranked, ...topicKeys.filter(t => !counts.has(t))];
      const focused = root.activeElement;
      order.forEach((key, index) => {
        const chip = chips.get(key);
        if (chip && topicGroup.children[index] !== chip) topicGroup.insertBefore(chip, topicGroup.children[index] || null);
      });
      if (topicGroup.contains(focused) && root.activeElement !== focused) focused.focus({ preventScroll: true });
      expand.hidden = result.topics.size <= TOPIC_LIMIT;
      expand.setAttribute('aria-expanded', String(expanded && !expand.hidden));
      expand.textContent = copy(lang, expanded ? 'fewerTopics' : 'moreTopics');
      badges.forEach(el => press(el, el.dataset.newsTagBadge === filters.tag));
    }

    function render() {
      const lang = root.documentElement.dataset.langMode === 'zh' ? 'zh' : 'en';
      if (lang !== lastLang) {
        translate(lang);
        lastLang = lang;
      }
      const today = shanghaiDay(new Date()), yesterday = daysBefore(today, 1);
      const result = facetResults(pools[filters.view], filters, today);
      const hot = filters.view === 'hot';
      feed.hidden = hot;
      hotFeed.hidden = !hot;
      for (const el of tabs) {
        const active = el.dataset.newsViewTab === filters.view;
        press(el, active, 'aria-selected');
        el.tabIndex = active ? 0 : -1;
        if (active) (hot ? hotFeed : feed).setAttribute('aria-labelledby', el.id);
      }
      for (const el of industries) {
        const ind = el.dataset.newsIndustryChip;
        press(el, ind === filters.industry);
        el.querySelector('[data-news-industry-count]').textContent = ind === 'all' ? result.industryTotal : result.industries.get(ind) || 0;
      }
      presets.forEach(el => press(el, el.dataset.newsDatePreset === filters.date));
      const exact = DATE_PRESETS.includes(filters.date) ? '' : filters.date;
      if (exact && !result.dates.has(exact)) result.dates.set(exact, 0);
      datePicker([...result.dates].sort(([a], [b]) => b.localeCompare(a)), exact || (filters.date === 'all' ? 'all' : null),
        copy(lang, 'date-all'), result.dateTotal, copy(lang, 'pickDate'));
      if (filters.source !== 'all' && !result.sources.has(filters.source)) result.sources.set(filters.source, 0);
      sourcePicker(rankedCounts(result.sources), filters.source, copy(lang, 'allSources'), result.sourceTotal);
      renderTopics(result, lang);
      updateTopicFade();

      const shown = result.matches.slice(0, visibleCount);
      const visible = new Set(shown);
      for (const card of hot ? pools.hot : cards) card.el.hidden = !visible.has(card);
      if (!hot) {
        const days = new Set(shown.map(card => card.date));
        for (const el of headings) {
          const day = el.dataset.newsDayHeading;
          el.hidden = !days.has(day);
          const prefix = day === today ? copy(lang, 'date-today') : day === yesterday ? copy(lang, 'yesterday') : '';
          el.textContent = prefix ? prefix + ' · ' + day : day;
        }
      }
      const total = result.matches.length;
      empty.hidden = total > 0;
      pagination.hidden = shown.length >= total;
      more.textContent = copy(lang, 'loadMore', total - shown.length);
      const summary = [];
      if (filters.industry !== 'all') summary.push(industryLabel(lang, filters.industry));
      if (filters.tag !== 'all') summary.push(topicLabel(lang, filters.tag));
      if (filters.date !== 'all') summary.push(exact || copy(lang, 'date-' + filters.date));
      if (filters.source !== 'all') summary.push(filters.source);
      reset.hidden = summary.length === 0;
      const count = lang === 'zh'
        ? '显示 ' + shown.length + ' / ' + total + (hot ? ' 条热点事件' : ' 条快讯')
        : 'Showing ' + shown.length + ' of ' + total + (hot ? ' hot events' : ' items');
      status.textContent = [count, ...summary].join(' · ');
    }

    function change(key, value, { toggleIfActive = false, updateUrl = true } = {}) {
      filters[key] = toggleIfActive && filters[key] === value ? DEFAULTS[key] : value;
      visibleCount = size;
      expanded = false;
      if (updateUrl) syncStateToUrl(filters, win);
      render();
    }
    function resetFilters({ updateUrl = true } = {}) {
      Object.assign(filters, DEFAULTS, { view: filters.view });
      visibleCount = size;
      expanded = false;
      if (updateUrl) syncStateToUrl(filters, win);
      render();
    }
    function loadMore() { visibleCount += size; render(); }
    const setView = (v, opts) => change('view', VALID_VIEWS.includes(v) ? v : 'curated', opts);
    const setIndustry = (v, opts) => change('industry', INDUSTRIES.includes(v) ? v : 'all', opts);
    const setFilter = (v, opts) => change('tag', resolveTag(v), opts);
    for (const [index, tab] of tabs.entries()) {
      tab.addEventListener('click', () => setView(tab.dataset.newsViewTab));
      tab.addEventListener('keydown', event => {
        const next = {
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          ArrowRight: (index + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        tabs[next].focus();
        setView(tabs[next].dataset.newsViewTab);
      });
    }
    industries.forEach(el => el.addEventListener('click', () => setIndustry(el.dataset.newsIndustryChip, { toggleIfActive: true })));
    chips.forEach((el, key) => el.addEventListener('click', () => setFilter(key, { toggleIfActive: true })));
    badges.forEach(el => el.addEventListener('click', () => setFilter(el.dataset.newsTagBadge, { toggleIfActive: true })));
    presets.forEach(el => el.addEventListener('click', () => change('date', el.dataset.newsDatePreset)));
    topicGroup.addEventListener('scroll', updateTopicFade, { passive: true });
    if (win?.ResizeObserver) new win.ResizeObserver(updateTopicFade).observe(topicGroup);
    root.fonts?.ready.then(updateTopicFade);
    expand.addEventListener('click', () => { expanded = !expanded; render(); });
    reset.addEventListener('click', () => resetFilters());
    more.addEventListener('click', loadMore);
    const navigate = () => { readLocation(); syncStateToUrl(filters, win); render(); };
    win?.addEventListener('popstate', navigate);
    win?.addEventListener('hashchange', navigate);
    win?.addEventListener('xdlkc:lang-change', render);
    navigate();

    return {
      getState: () => ({
        activeView: filters.view, activeIndustry: filters.industry, activeTag: filters.tag,
        activeDate: filters.date, activeSource: filters.source, visibleCount
      }),
      setView, setIndustry, setFilter, resetFilters, loadMore, refresh: render
    };
  }

  return { DEFAULT_PAGE_SIZE, TOPIC_LIMIT, INDUSTRIES, VALID_VIEWS, DATE_PRESETS, DEFAULTS,
    ALL_TAG: 'all', ALL_INDUSTRY: 'all', DEFAULT_VIEW: DEFAULTS.view, topicKeys, canonicalTopic, itemFacets,
    shanghaiDay, legacyAliases, rankedCounts, facetResults, copy, parseItemTags, parseItemIndustry,
    isItemSelected, readTagFromLocation, readStateFromLocation, initNewsFilter };
});
