const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

function read(relativePath) {
  return fs.readFileSync(path.join(__dirname, '..', relativePath), 'utf8');
}

test('layout loads lang-toggle script and templates include toggle button', () => {
  const layout = read('themes/evan/layout/layout.ejs');
  assert.match(layout, /\/js\/lang-toggle\.js/);

  const header = read('themes/evan/layout/_partial/header.ejs');
  assert.match(header, /data-lang-toggle/);

  const templates = [
    'themes/evan/layout/post.ejs',
    'themes/evan/layout/page.ejs',
    'themes/evan/layout/index.ejs',
    'themes/evan/layout/archive.ejs',
    'themes/evan/layout/news.ejs',
  ];

  templates.forEach((file) => {
    const content = read(file);
    assert.ok(
      /data-lang-toggle/.test(content) || /partial\(['"]_partial\/header['"]/.test(content),
      `${file} should include lang toggle or shared header partial`
    );
  });
});

test('LangToggle: defaults to en and toggles to zh', () => {
  const LangToggle = require('../themes/evan/source/js/lang-toggle.js');
  const dom = new JSDOM(
    '<!doctype html><html><body><button data-lang-toggle></button><a data-i18n-key="nav.news">News</a></body></html>',
    { url: 'https://example.com/' }
  );

  const storage = {
    _data: new Map(),
    getItem(key) { return this._data.get(key) || null; },
    setItem(key, value) { this._data.set(key, String(value)); },
  };

  LangToggle.initLangToggle({ document: dom.window.document, storage });
  assert.equal(dom.window.document.documentElement.dataset.langMode, 'en');
  assert.equal(dom.window.document.querySelector('[data-i18n-key="nav.news"]').textContent, 'News');

  dom.window.document.querySelector('[data-lang-toggle]').click();
  assert.equal(dom.window.document.documentElement.dataset.langMode, 'zh');
  assert.equal(dom.window.document.querySelector('[data-i18n-key="nav.news"]').textContent, '新闻');
});

test('all data-i18n-key attributes across templates and source/about/index.md exist in LangToggle.DICT without HTML tags', () => {
  const LangToggle = require('../themes/evan/source/js/lang-toggle.js');
  const files = [
    'themes/evan/layout/index.ejs',
    'themes/evan/layout/post.ejs',
    'themes/evan/layout/page.ejs',
    'themes/evan/layout/_partial/header.ejs',
    'source/about/index.md',
  ];

  files.forEach((file) => {
    const content = read(file);
    const keys = [...content.matchAll(/data-i18n-key="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(keys.length > 0, `${file} should contain data-i18n-key attributes`);
    keys.forEach((key) => {
      const entry = LangToggle.DICT[key];
      assert.ok(entry, `Missing DICT entry for key "${key}" used in ${file}`);
      assert.ok(typeof entry.en === 'string' && entry.en.trim().length > 0, `Empty EN entry for "${key}"`);
      assert.ok(typeof entry.zh === 'string' && entry.zh.trim().length > 0, `Empty ZH entry for "${key}"`);
      assert.doesNotMatch(entry.en, /<\/?[a-z][^>]*>/i, `EN entry for "${key}" must not contain HTML tags`);
      assert.doesNotMatch(entry.zh, /<\/?[a-z][^>]*>/i, `ZH entry for "${key}" must not contain HTML tags`);
    });
  });
});

test('P2-4: homepage hero, profile card, ecosystem strip, 3-pillar flagships, about, and news CTA toggle cleanly between EN and ZH', () => {
  const LangToggle = require('../themes/evan/source/js/lang-toggle.js');
  const indexTemplate = read('themes/evan/layout/index.ejs');

  const requiredKeys = [
    'index.hero.tag',
    'index.hero.titleLine1',
    'index.hero.titleLine2',
    'index.hero.subtitle',
    'index.hero.systems',
    'index.hero.models',
    'index.profile.eyebrow',
    'index.profile.focusLabel',
    'index.profile.focusValue',
    'index.profile.stackLabel',
    'index.profile.stackValue',
    'index.profile.baseLabel',
    'index.profile.baseValue',
    'index.profile.latestLabel',
    'index.ecosystem.label',
    'index.ecosystem.trestle',
    'index.ecosystem.nexus',
    'index.ecosystem.apps',
    'index.ecosystem.substrate',
    'index.pillar.01.title',
    'index.pillar.01.desc',
    'index.pillar.02.title',
    'index.pillar.02.desc',
    'index.pillar.03.title',
    'index.pillar.03.desc',
    'index.pillar.moreLabel',
    'index.pillar.memo.sprout',
    'index.pillar.memo.deepseek',
    'index.pillar.memo.notebooklm',
    'index.pillar.memo.llmWiki',
    'index.pillar.memo.models',
    'index.project.nexus',
    'index.project.loom',
    'index.project.vitro',
    'index.project.freesky',
    'index.project.verba',
    'index.project.sprout',
    'index.project.trestle',
    'index.project.lstack',
    'index.project.sillage',
    'index.latestWriting',
    'index.writing.all',
    'index.news.all',
    'index.aboutCard.role',
    'index.aboutCard.bio',
    'index.aboutCard.more',
    'index.contactCard.title',
    'index.contactCard.emailLabel',
    'index.contactCard.modelsLabel',
    'index.contactCard.modelsValue',
  ];

  requiredKeys.forEach((key) => {
    assert.ok(
      indexTemplate.includes(`data-i18n-key="${key}"`),
      `index.ejs should include data-i18n-key="${key}"`
    );
  });

  const elementsHtml = requiredKeys
    .map((key) => `<span data-i18n-key="${key}">${LangToggle.DICT[key].en}</span>`)
    .join('');

  const dom = new JSDOM(
    `<!doctype html><html><body><button data-lang-toggle></button>${elementsHtml}</body></html>`,
    { url: 'https://example.com/' }
  );

  const storage = {
    _data: new Map(),
    getItem(key) { return this._data.get(key) || null; },
    setItem(key, value) { this._data.set(key, String(value)); },
  };

  LangToggle.initLangToggle({ document: dom.window.document, storage });

  // EN defaults
  requiredKeys.forEach((key) => {
    assert.equal(
      dom.window.document.querySelector(`[data-i18n-key="${key}"]`).textContent,
      LangToggle.DICT[key].en
    );
  });

  // Toggle to ZH
  dom.window.document.querySelector('[data-lang-toggle]').click();
  assert.equal(dom.window.document.documentElement.dataset.langMode, 'zh');
  requiredKeys.forEach((key) => {
    const zhVal = dom.window.document.querySelector(`[data-i18n-key="${key}"]`).textContent;
    assert.equal(zhVal, LangToggle.DICT[key].zh);
    assert.notEqual(zhVal, LangToggle.DICT[key].en, `ZH translation for "${key}" should differ from EN`);
  });

  // Toggle back to EN
  dom.window.document.querySelector('[data-lang-toggle]').click();
  assert.equal(dom.window.document.documentElement.dataset.langMode, 'en');
  requiredKeys.forEach((key) => {
    assert.equal(
      dom.window.document.querySelector(`[data-i18n-key="${key}"]`).textContent,
      LangToggle.DICT[key].en
    );
  });
});

test('index.ejs enforces 3-pillar structure, 9 flagship cards, original writing filter, and leaf-safe i18n hooks', () => {
  const indexTemplate = read('themes/evan/layout/index.ejs');
  const indexDom = new JSDOM(indexTemplate);
  const doc = indexDom.window.document;

  assert.ok(doc.querySelector('.ecosystem-strip'), 'index.ejs should render .ecosystem-strip');

  const pillars = doc.querySelectorAll('.project-pillar');
  assert.equal(pillars.length, 3, 'index.ejs should render exactly 3 .project-pillar blocks');
  pillars.forEach((pillar, idx) => {
    assert.ok(pillar.querySelector('.pillar-head'), `pillar ${idx + 1} should include .pillar-head`);
    assert.ok(pillar.querySelector('.pillar-more'), `pillar ${idx + 1} should include .pillar-more`);
    const grid = pillar.querySelector('.grid');
    assert.ok(grid, `pillar ${idx + 1} should include .grid`);
    const cards = grid.querySelectorAll('.card.card-project');
    assert.equal(cards.length, 3, `pillar ${idx + 1} should contain exactly 3 .card.card-project cards`);
  });

  doc.querySelectorAll('[data-i18n-key]').forEach((el) => {
    assert.equal(
      el.querySelectorAll('a').length,
      0,
      `[data-i18n-key="${el.getAttribute('data-i18n-key')}"] in index.ejs must not wrap <a> tags`
    );
  });

  assert.match(indexTemplate, /news-midday-summary-/);
  assert.match(indexTemplate, /翻译/);
});

test('source/about/index.md uses leaf-only data-i18n-key coverage and syncs TOC labels between EN and ZH', () => {
  const LangToggle = require('../themes/evan/source/js/lang-toggle.js');
  const aboutMd = read('source/about/index.md');
  const keys = [...aboutMd.matchAll(/data-i18n-key="([^"]+)"/g)].map((m) => m[1]);

  assert.ok(keys.length >= 25, 'source/about/index.md should have comprehensive bilingual data-i18n-key coverage');
  keys.forEach((key) => {
    const entry = LangToggle.DICT[key];
    assert.ok(entry, `Missing LangToggle.DICT entry for "${key}" in source/about/index.md`);
    assert.notEqual(entry.zh, entry.en, `ZH entry for "${key}" should differ from EN`);
  });

  // Verify no data-i18n-key span in source/about/index.md wraps links or nested tags
  const spanMatches = [...aboutMd.matchAll(/<span[^>]*data-i18n-key="([^"]+)"[^>]*>([\s\S]*?)<\/span>/g)];
  assert.equal(spanMatches.length, keys.length, 'Every data-i18n-key in source/about/index.md should sit on a <span> leaf');
  spanMatches.forEach(([, key, inner]) => {
    assert.doesNotMatch(inner, /<a\b|<strong\b|\[[^\]]+\]\([^)]+\)/i, `Span for "${key}" must not wrap links or nested HTML/Markdown links`);
  });

  // Verify TOC sync behavior with LangToggle
  const dom = new JSDOM(
    `<!doctype html><html><body>
      <button data-lang-toggle></button>
      <ol class="toc-nav"><li><a class="toc-nav-link" href="#Who-I-Am"><span class="toc-nav-text">Who I Am</span></a></li></ol>
      <h2 id="Who-I-Am"><a href="#Who-I-Am" class="headerlink" title="Who I Am"></a><span data-i18n-key="about.who.heading">Who I Am</span></h2>
    </body></html>`,
    { url: 'https://example.com/about/' }
  );
  const storage = {
    _data: new Map(),
    getItem(key) { return this._data.get(key) || null; },
    setItem(key, value) { this._data.set(key, String(value)); },
  };
  LangToggle.initLangToggle({ document: dom.window.document, storage });
  assert.equal(dom.window.document.querySelector('.toc-nav-text').textContent, 'Who I Am');
  dom.window.document.querySelector('[data-lang-toggle]').click();
  assert.equal(dom.window.document.querySelector('.toc-nav-text').textContent, LangToggle.DICT['about.who.heading'].zh);
  assert.equal(dom.window.document.querySelector('#Who-I-Am [data-i18n-key]').textContent, LangToggle.DICT['about.who.heading'].zh);
});

test('P2-4: article metadata switches consistently between EN and ZH without mixed language', () => {
  const LangToggle = require('../themes/evan/source/js/lang-toggle.js');
  const postTemplate = read('themes/evan/layout/post.ejs');

  assert.match(postTemplate, /data-i18n-key="post\.published"/);
  assert.match(postTemplate, /data-i18n-key="post\.words"/);
  assert.match(postTemplate, /data-i18n-key="post\.reading"/);
  assert.match(postTemplate, /data-i18n-key="post\.min"/);
  assert.match(postTemplate, /data-i18n-key="post\.updated"/);

  const dom = new JSDOM(
    `<!doctype html><html><body>
      <button data-lang-toggle></button>
      <p class="article-meta">
        <span class="article-meta-published"><span data-i18n-key="post.published">Published</span> <time class="article-meta-date" datetime="2026-11-18T00:00:00Z">2026-11-18</time></span>
        <span class="article-meta-sep" aria-hidden="true">·</span>
        <span class="article-meta-word-count"><span data-i18n-key="post.words">Words</span> 5951</span>
        <span class="article-meta-sep" aria-hidden="true">·</span>
        <span class="article-meta-reading-time"><span data-i18n-key="post.reading">Reading</span> 22 <span data-i18n-key="post.min">min</span></span>
        <span class="article-meta-sep" aria-hidden="true">·</span>
        <span class="article-meta-updated"><span data-i18n-key="post.updated">Updated</span> <time class="article-meta-updated-date" datetime="2026-11-22T00:00:00Z">2026-11-22</time></span>
      </p>
    </body></html>`,
    { url: 'https://example.com/2026/11/18/test/' }
  );

  const storage = {
    _data: new Map(),
    getItem(key) { return this._data.get(key) || null; },
    setItem(key, value) { this._data.set(key, String(value)); },
  };

  const normalize = (s) => s.replace(/\s+/g, ' ').trim();
  const metaEl = dom.window.document.querySelector('.article-meta');

  LangToggle.initLangToggle({ document: dom.window.document, storage });
  assert.equal(
    normalize(metaEl.textContent),
    'Published 2026-11-18 · Words 5951 · Reading 22 min · Updated 2026-11-22'
  );

  dom.window.document.querySelector('[data-lang-toggle]').click();
  assert.equal(
    normalize(metaEl.textContent),
    '发布于 2026-11-18 · 字数 5951 · 阅读约 22 分钟 · 更新于 2026-11-22'
  );

  dom.window.document.querySelector('[data-lang-toggle]').click();
  assert.equal(
    normalize(metaEl.textContent),
    'Published 2026-11-18 · Words 5951 · Reading 22 min · Updated 2026-11-22'
  );
});
