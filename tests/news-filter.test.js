const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ejs = require('ejs');
const { JSDOM } = require('jsdom');
const NewsFilter = require('../themes/evan/source/js/news-filter');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const template = ejs.compile(read('themes/evan/layout/news.ejs'));
const [ai, eng, fin] = NewsFilter.INDUSTRIES;
const today = '2026-11-30';

function story(id, industry, topics, source, publishedAt, selected = true) {
  return { id, title: id, url: 'https://example.org/' + id, industry, topics, source, publishedAt, selected };
}

// The first two straddle Shanghai midnight while sharing the same UTC date.
const news = [
  story('launch', ai, ['模型发布', '大模型'], 'Lab', '2026-11-29T16:00:00Z'),
  story('broker', fin, ['A股市场', '港股'], 'Desk & Co.', '2026-11-29T15:59:59Z'),
  story('kernel', eng, ['Rust & 系统编程'], 'Dev | Wire', '2026-11-29T13:30:00Z'),
  story('agent', ai, ['Agent 智能体'], 'Lab', '2026-11-28'),
  story('raw', ai, ['AI基础设施'], 'Dev | Wire', '2026-11-28', false),
  story('rates', fin, ['央行政策'], 'Desk & Co.', '2026-11-24')
];
const hot = [{
  id: 'rates-event', title: 'Rates', industry: fin, topics: ['央行', '国内宏观'], latestAt: news[0].publishedAt,
  items: [news[1], news[1], news[2]], rank: 1, sourceCount: 2
}, {
  id: 'model-event', title: 'Model', industry: ai, topics: ['大模型'], latestAt: news[1].publishedAt,
  items: [news[0]], rank: 2, sourceCount: 1
}];

function board(t, { items = news, events = hot, url = '', lang = 'en', pageSize, bind = true } = {}) {
  const html = template({
    news_sorted: () => items, news_detail_path: item => '/news/' + item.id + '/',
    news_filter_model: () => NewsFilter, site: { data: { 'news-hot': events } },
    url_for: value => value, page: { title: 'News' }, partial: () => ''
  });
  const dom = new JSDOM('<html data-lang-mode="' + lang + '"><body>' + html + '</body></html>',
    { url: 'https://example.com/news/' + url });
  const { window } = dom, { document } = window;
  t.after(() => window.close());
  const find = sel => document.querySelector(sel);
  const all = sel => [...document.querySelectorAll(sel)];
  const init = () => NewsFilter.initNewsFilter({ root: document, window, pageSize });
  if (bind) init();
  return {
    window, document, find, all, init, click: sel => find(sel).click(),
    select(sel, value) {
      find(sel + ' button').click();
      const option = all(sel + ' [role="option"]').find(el => el.dataset.value === value);
      assert.ok(option && !option.closest('[hidden]'), 'visible option in ' + sel);
      option.click();
    },
    visible: (sel = '[data-news-item]') => all(sel).filter(el => !el.closest('[hidden]')),
    selected: sel => find(sel + ' [aria-selected="true"]')?.dataset.value,
    options: sel => all(sel + ' [role="option"]').map(opt =>
      [opt.dataset.value, opt.firstElementChild.textContent + ' (' + opt.lastElementChild.textContent + ')'])
  };
}

const tag = key => '[data-news-filter-chip="' + key + '"]';
const badge = key => '[data-news-tag-badge="' + key + '"]';
const ind = key => '[data-news-industry-chip="' + key + '"]';
const view = key => '[data-news-view-tab="' + key + '"]';
const preset = key => '[data-news-date-preset="' + key + '"]';
const dates = '[data-news-picker="date"]', sources = '[data-news-picker="source"]';
const headings = '[data-news-day-heading]', reset = '[data-news-reset-filters]';
const toggle = '[data-news-more-topics]', status = '[data-news-filter-status]';
const expandedTopics = b => b.visible('[data-news-filter-chip]').filter(el => el.dataset.newsFilterChip !== 'all');

test('canonical topics fold bilingual and historic labels, with industry fallbacks for unfamiliar items', () => {
  const groups = {
    'A股与港股': ['A股', 'A股市场', '港股', '港股市场', '#A股', 'A-shares & Hong Kong'],
    '宏观与央行': ['宏观', '宏观经济', '国内宏观', '央行', '央行动态', '央行政策'],
    'AI应用与Agent': ['AI', '人工智能', 'AI行业', 'Agent 智能体'],
    '系统与编程语言': ['Rust & 系统', 'Rust & 系统编程', 'Systems & languages'],
    'AI研究与安全': ['AI 安全', 'AI for Science'],
    '云原生与架构': ['架构', 'Kubernetes'],
    '大宗与债市': ['大宗商品', '债券市场']
  };
  for (const [key, values] of Object.entries(groups)) {
    for (const value of values) assert.equal(NewsFilter.canonicalTopic(value), key, value);
  }
  const legacy = NewsFilter.itemFacets({ region: 'INT', title: 'Wire bulletin' });
  assert.deepEqual(legacy.tags, ['地缘与国际']);
  assert.equal(legacy.industry, fin);
  assert.deepEqual(NewsFilter.itemFacets({ id: 'aihot-legacy', tags: ['Unfamiliar'] }).tags, ['AI应用与Agent']);
  assert.deepEqual(NewsFilter.itemFacets({ industry: eng, topics: '未知主题' }).tags, ['研发效能']);
  assert.deepEqual(NewsFilter.itemFacets(news[1]).tags, ['A股与港股']);
  assert.equal(NewsFilter.shanghaiDay(news[0].publishedAt), today);
  assert.equal(NewsFilter.shanghaiDay(news[1].publishedAt), '2026-11-29');
  assert.equal(NewsFilter.shanghaiDay('2026-11-28'), '2026-11-28');
  assert.equal(NewsFilter.shanghaiDay('invalid'), '');
  assert.equal(NewsFilter.shanghaiDay('2026-02-30'), '');
});

test('Hexo first paint has ranked nonzero topics, dated curated cards, and at most four canonical badges per card', t => {
  const manyTopics = NewsFilter.topicKeys.map((key, index) => story('story-' + index, ai, [key], 'One', today));
  manyTopics[0].topics = ['宏观', '国内宏观', ...NewsFilter.topicKeys];
  const b = board(t, { items: manyTopics, events: [{ ...hot[0], topics: manyTopics[0].topics }], bind: false });
  assert.ok(b.find('script[src="/js/news-filter.js"]'));
  assert.ok(b.find('link[href="/css/news-filter.css"]'));
  assert.equal(expandedTopics(b).length, 8);
  assert.ok(expandedTopics(b).every(el => Number(el.querySelector('[data-news-tag-count]').textContent) > 0));
  assert.equal(b.find(toggle).hidden, false);
  for (const sel of ['[data-news-item]', '[data-news-hot-item]']) {
    const buttons = [...b.find(sel).querySelectorAll('[data-news-tag-badge]')];
    assert.equal(buttons.length, 4);
    const keys = buttons.map(el => el.dataset.newsTagBadge);
    assert.equal(new Set(keys).size, 4);
    assert.ok(keys.every(key => NewsFilter.topicKeys.includes(key)));
  }
  assert.equal(b.visible(headings).length, 1);
  const initialTopics = expandedTopics(b).map(el => el.dataset.newsFilterChip);
  b.init();
  assert.deepEqual(expandedTopics(b).map(el => el.dataset.newsFilterChip), initialTopics);
  b.click(toggle);
  assert.equal(b.find(toggle).getAttribute('aria-expanded'), 'true');
  assert.equal(expandedTopics(b).length, 15);
  const lastKey = expandedTopics(b).at(-1).dataset.newsFilterChip;
  b.click(tag(lastKey));
  assert.equal(b.find(toggle).getAttribute('aria-expanded'), 'false');
  assert.equal(b.find(tag(lastKey)).getAttribute('aria-pressed'), 'true');
  assert.ok(expandedTopics(b).includes(b.find(tag(lastKey))));
  assert.equal(expandedTopics(b).length, 8);
  b.click(toggle);
  b.click(toggle);
  assert.equal(expandedTopics(b).length, 8);
});

test('counts follow view, industry, date and source across pagination and empty intersections', t => {
  const b = board(t, { lang: 'zh', pageSize: 1 });
  assert.equal(b.visible().length, 1);
  assert.equal(b.find(reset).hidden, true);
  assert.equal(b.find(tag('AI基础设施')).hidden, true);
  assert.deepEqual(b.options(sources), [
    ['all', '全部来源 (5)'], ['Desk & Co.', 'Desk & Co. (2)'], ['Lab', 'Lab (2)'], ['Dev | Wire', 'Dev | Wire (1)']
  ]);
  b.click(view('all'));
  assert.equal(b.find(view('all')).getAttribute('aria-selected'), 'true');
  b.click(ind(ai));
  assert.equal(b.find('[data-news-tag-count="all"]').textContent, '3');
  b.select(sources, 'Dev | Wire');
  assert.equal(b.find(tag('AI基础设施')).hidden, false);
  assert.equal(b.find(tag('模型发布')).hidden, true);
  assert.equal(b.find('[data-news-industry-count="工程与开源"]').textContent, '1');
  b.click(badge('AI基础设施'));
  assert.equal(b.find(tag('AI基础设施')).getAttribute('aria-pressed'), 'true');
  assert.deepEqual(b.options(sources).map(([value]) => value), ['all', 'Lab', 'Dev | Wire']);
  b.select(sources, 'Lab');
  assert.equal(b.visible().length, 0);
  assert.equal(b.visible(headings).length, 0);
  assert.equal(b.find('[data-news-filter-empty]').hidden, false);
  assert.equal(b.find(tag('AI基础设施')).hidden, false);
  assert.equal(b.find('[data-news-tag-count="AI基础设施"]').textContent, '0');
  assert.ok(expandedTopics(b).every(el => el === b.find(tag('AI基础设施')) || +el.querySelector('[data-news-tag-count]').textContent > 0));
  assert.match(b.find(status).textContent, /AI · AI基础设施 · Lab/);
  b.click(tag('AI基础设施'));
  assert.equal(b.find(tag('AI基础设施')).hidden, true);
  assert.equal(b.visible().length, 1);
  b.click(reset);
  assert.equal(b.window.location.search, '?view=all');
  assert.equal(b.find(reset).hidden, true);
});

test('Shanghai day headers track the visible page and exact dates; presets include entire calendar days', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-11-29T16:01:00Z') });
  const b = board(t, { lang: 'zh', pageSize: 1 });
  const days = () => b.visible(headings).map(el => el.textContent);
  assert.deepEqual(days(), ['今天 · 2026-11-30']);
  assert.deepEqual(b.options(dates).slice(1), [
    [today, today + ' (1)'], ['2026-11-29', '2026-11-29 (2)'], ['2026-11-28', '2026-11-28 (1)'], ['2026-11-24', '2026-11-24 (1)']
  ]);
  b.click('[data-news-load-more]');
  assert.deepEqual(days(), ['今天 · 2026-11-30', '昨天 · 2026-11-29']);
  b.click('[data-news-load-more]');
  assert.equal(days().length, 2);
  b.select(dates, '2026-11-29');
  assert.deepEqual(days(), ['昨天 · 2026-11-29']);
  assert.equal(b.find(preset('all')).getAttribute('aria-pressed'), 'false');
  b.click('[data-news-load-more]');
  assert.equal(b.visible().length, 2);
  assert.ok(b.visible().every(el => el.dataset.newsDate === '2026-11-29'));
  for (const [key, expected] of [['today', 1], ['3d', 4], ['7d', 5], ['all', 5]]) {
    b.click(preset(key));
    assert.equal(b.selected(dates), key === 'all' ? 'all' : undefined);
    assert.equal(b.find(preset(key)).getAttribute('aria-pressed'), 'true');
    assert.match(b.find(status).textContent, new RegExp('1 / ' + expected + ' 条'));
    assert.equal(new URL(b.window.location.href).searchParams.get('date'), key === 'all' ? null : key);
  }
  const outside = [story('future', ai, [], 'Lab', '2026-12-01'), story('old', ai, [], 'Lab', '2026-11-23')];
  assert.equal(NewsFilter.facetResults(outside.map(NewsFilter.itemFacets), { ...NewsFilter.DEFAULTS, date: '7d' }, today).matches.length, 0);
});

test('hot events keep rank, filter by every distinct reporting source and count latest Shanghai day once per event', t => {
  const b = board(t, { url: '?view=hot' });
  const hotCards = () => b.visible('[data-news-hot-item]');
  assert.deepEqual(hotCards().map(el => el.querySelector('.news-hot-rank').textContent), ['#1', '#2']);
  assert.equal(b.visible(headings).length, 0);
  assert.deepEqual(b.options(sources), [
    ['all', 'All sources (2)'], ['Desk & Co.', 'Desk & Co. (1)'], ['Dev | Wire', 'Dev | Wire (1)'], ['Lab', 'Lab (1)']
  ]);
  b.select(sources, 'Dev | Wire');
  b.select(dates, today);
  assert.equal(hotCards().length, 1);
  const hotBadge = hotCards()[0].querySelector('[data-news-tag-badge]');
  hotBadge.click();
  assert.equal(hotBadge.textContent, 'Macro & central banks');
  assert.equal(hotBadge.getAttribute('aria-pressed'), 'true');
  assert.equal(b.find(tag('宏观与央行')).hidden, false);
  hotBadge.click();
  assert.equal(hotBadge.getAttribute('aria-pressed'), 'false');
  b.click(reset);
  assert.equal(hotCards().length, 2);
  assert.equal(b.find('[data-news-hot-related] summary').textContent.trim(), 'Related coverage (3)');
});

test('links round-trip all five dimensions, preserve unrelated URL fields and localize controls and summaries', t => {
  const url = '?from=home&view=all&industry=' + encodeURIComponent(fin) +
    '&tag=' + encodeURIComponent('港股市场') + '&date=2026-11-29&source=Desk%20%26%20Co.#section';
  const b = board(t, { url });
  assert.equal(b.visible().length, 1);
  assert.equal(b.visible()[0].querySelector('.news-item-title').textContent.trim(), 'broker');
  assert.equal(new URL(b.window.location.href).searchParams.get('tag'), 'A股与港股');
  assert.equal(b.selected(dates), '2026-11-29');
  assert.equal(b.selected(sources), 'Desk & Co.');
  assert.equal(b.find(reset).hidden, false);
  assert.equal(b.find(status).getAttribute('aria-live'), 'polite');
  assert.match(b.find(status).textContent, /Finance & Policy · A-shares & Hong Kong · 2026-11-29 · Desk & Co\./);
  assert.equal(b.find('#news-date-label').textContent, 'Date');
  b.document.documentElement.dataset.langMode = 'zh';
  b.window.dispatchEvent(new b.window.Event('xdlkc:lang-change'));
  assert.equal(b.options(sources)[0][1], '全部来源 (1)');
  assert.match(b.find(status).textContent, /金融与政策 · A股与港股 · 2026-11-29 · Desk & Co\./);
  b.click(reset);
  assert.equal(b.window.location.search, '?from=home&view=all');
  assert.equal(b.window.location.hash, '#section');
  b.window.history.pushState(null, '', '/news/#tag=' + encodeURIComponent('Rust & 系统'));
  b.window.dispatchEvent(new b.window.Event('popstate'));
  assert.equal(b.visible()[0].dataset.newsIndustry, eng);
  assert.equal(b.find(tag('系统与编程语言')).getAttribute('aria-pressed'), 'true');
  b.window.history.replaceState(null, '', '/news/#tag=AI%E7%B2%BE%E9%80%89');
  b.window.dispatchEvent(new b.window.Event('hashchange'));
  assert.equal(b.find(ind(ai)).getAttribute('aria-pressed'), 'true');
  assert.equal(b.visible().length, 2);
});

test('old freeform bookmarks resolve to a canonical topic and exact filters survive an empty view', t => {
  const items = [{ ...news[0], tags: ['Acme preview'] }, ...news.slice(1)];
  const b = board(t, { items, events: [], url: '#tag=Acme%20preview' });
  assert.equal(b.visible().length, 1);
  assert.equal(b.find(tag('模型发布')).getAttribute('aria-pressed'), 'true');
  b.select(sources, 'Lab');
  b.select(dates, today);
  b.click(view('hot'));
  assert.equal(b.find('[data-news-filter-empty]').hidden, false);
  assert.equal(b.selected(dates), today);
  assert.equal(b.selected(sources), 'Lab');
  assert.deepEqual(b.options(sources).at(-1), ['Lab', 'Lab (0)']);
  assert.equal(b.find(tag('模型发布')).hidden, false);
  b.click(reset);
  assert.equal(b.window.location.search, '?view=hot');
});

test('view tabs support keyboard navigation; filter controls and day headings use theme-aware mobile styles', t => {
  const b = board(t);
  b.find(view('curated')).dispatchEvent(new b.window.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
  assert.equal(b.document.activeElement, b.find(view('hot')));
  assert.equal(b.find(view('hot')).tabIndex, 0);
  assert.equal(b.find('[data-news-hot-feed]').getAttribute('aria-labelledby'), b.find(view('hot')).id);
  const css = read('themes/evan/source/css/news-filter.css');
  for (const token of ['--border', '--text', '--muted', '--accent', '--accent-soft', '--surface-elevated']) assert.ok(css.includes('var(' + token + ')'));
  assert.match(css, /\.news-board \[hidden\]\s*\{\s*display: none/);
  assert.match(css, /grid-column: 1 \/ -1/);
  assert.match(css, /@media \(max-width: 640px\)/);
});

test('collapsed topics scroll in one row and the footer reserves the reset button space', t => {
  const items = NewsFilter.topicKeys.map((key, i) => story('topic-' + i, i < 2 ? ai : eng, [key], 'Desk', today));
  const b = board(t, { items });
  const style = b.document.createElement('style');
  style.textContent = read('themes/evan/source/css/news-filter.css');
  b.document.head.append(style);
  const css = selector => b.window.getComputedStyle(b.find(selector));
  const chips = '.news-filter-chips';
  assert.equal(css(chips).flexWrap, 'nowrap');
  assert.equal(css(chips).overflowX, 'auto');
  assert.equal(css(chips).scrollbarWidth, 'none');
  assert.equal(css(tag('all')).flexShrink, '0');
  assert.equal(css(toggle).height, css(tag('all')).height);
  assert.equal(css('.news-topic-row').minHeight, '2.125rem');
  assert.equal(css('.news-filter-footer').minHeight, '2.25rem');
  assert.equal(css('.news-filter-footer').alignItems, 'center');
  assert.equal(css(reset).display, 'inline-flex');
  assert.equal(css(reset).visibility, 'hidden');
  assert.equal(css('.news-picker-trigger').height, '2.125rem');
  assert.equal(css(status).whiteSpace, 'nowrap');
  assert.equal(css(dates).width, '10.5rem');
  assert.equal(css(sources).width, '14.5rem');
  b.click(dates + ' button');
  assert.equal(css('.news-picker-menu').position, 'absolute');
  assert.equal(css('.news-picker-menu').maxHeight, '280px');
  b.click(toggle);
  assert.equal(css(chips).position, 'absolute');
  assert.equal(css(chips).flexWrap, 'wrap');
  b.click(ind(ai));
  assert.equal(b.find(toggle).hidden, true);
  assert.equal(css(chips).flexWrap, 'nowrap');
  assert.equal(css(reset).visibility, 'visible');
  b.click(reset);
  assert.equal(b.find(toggle).hidden, false);
  assert.equal(css(chips).flexWrap, 'nowrap');
});

test('date and source listboxes toggle, dismiss and commit keyboard choices with focus restored', t => {
  const b = board(t);
  const key = (el, value) => el.dispatchEvent(new b.window.KeyboardEvent('keydown', { key: value, bubbles: true }));
  for (const picker of [dates, sources]) {
    const trigger = b.find(picker + ' button');
    const menu = b.document.getElementById(trigger.getAttribute('aria-controls'));
    assert.equal(menu.getAttribute('role'), trigger.getAttribute('aria-haspopup'));
    trigger.click();
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    trigger.click();
    assert.ok(menu.hidden);
    key(trigger, 'ArrowUp');
    key(b.document.activeElement, 'Escape');
    assert.ok(menu.hidden);
    assert.equal(b.document.activeElement, trigger);
    trigger.click();
    b.document.body.click();
    assert.ok(menu.hidden);
    key(trigger, 'Enter');
    key(b.document.activeElement, 'ArrowDown');
    key(b.document.activeElement, 'ArrowUp');
    assert.equal(b.document.activeElement, menu.firstElementChild);
    key(b.document.activeElement, 'ArrowDown');
    const value = b.document.activeElement.dataset.value;
    key(b.document.activeElement, 'Enter');
    assert.equal(b.selected(picker), value);
    assert.equal(b.document.activeElement, trigger);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.ok(menu.hidden);
    b.click(reset);
  }
});

test('picker labels follow the page language and the topic fade tracks remaining scroll distance', t => {
  const b = board(t);
  const label = picker => b.find(picker + ' .news-picker-value').textContent;
  assert.equal(label(dates), 'Choose date');
  assert.equal(label(sources), 'All sources (5)');
  b.document.documentElement.dataset.langMode = 'zh';
  b.window.dispatchEvent(new b.window.Event('xdlkc:lang-change'));
  assert.equal(label(dates), '选择日期');
  assert.equal(b.options(dates)[0][1], '全部日期 (5)');
  assert.equal(label(sources), '全部来源 (5)');

  const strip = b.find('[data-news-topics]');
  Object.defineProperties(strip, { clientWidth: { value: 200 }, scrollWidth: { value: 320 } });
  strip.dispatchEvent(new b.window.Event('scroll'));
  assert.ok(strip.classList.contains('has-more-right'));
  strip.scrollLeft = 120;
  strip.dispatchEvent(new b.window.Event('scroll'));
  assert.equal(strip.classList.contains('has-more-right'), false);
});
