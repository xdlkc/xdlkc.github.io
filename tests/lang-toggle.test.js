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
  assert.match(header, /partial\('_partial\/language-switch'/);
  assert.match(read('themes/evan/layout/_partial/language-switch.ejs'), /data-lang="zh"/);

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
    assert.ok(keys.length || content.includes('data-zh='), `${file} should have translated copy`);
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

test('the header saves a site-wide language and section controls change only their own section', () => {
  const LangToggle = require('../themes/evan/source/js/lang-toggle');
  const control = read('themes/evan/layout/_partial/language-switch.ejs');
  const dom = new JSDOM(`<header>${control}</header>
    <section data-language-section>${control}<a href="/archives/" data-zh="归档" data-en="Archive">Archive</a></section>
    <p data-zh="关于" data-en="About">About</p>`, { url: 'https://example.com/' });
  const { document, localStorage } = dom.window;
  LangToggle.initLangToggle({ document, storage: localStorage });
  document.querySelector('section [data-lang="zh"]').click();
  assert.equal(document.querySelector('section a').textContent, '归档');
  assert.equal(document.querySelector('p').textContent, 'About');
  assert.equal(document.documentElement.lang, 'en');
  assert.equal(document.querySelector('section [data-lang="zh"]').getAttribute('aria-pressed'), 'true');
  document.querySelector('header [data-lang="zh"]').click();
  assert.equal(document.documentElement.lang, 'zh-CN');
  assert.equal(document.querySelector('p').textContent, '关于');
  assert.equal(localStorage.getItem(LangToggle.STORAGE_KEY), 'zh');
  document.querySelector('header [data-lang="en"]').click();
  assert.equal(document.querySelector('section a').textContent, 'Archive');
  assert.equal(document.querySelector('section a').getAttribute('href'), '/archives/');
  assert.equal(document.querySelector('section [data-lang="en"]').getAttribute('aria-pressed'), 'true');
});

test('homepage section translations stay on leaf elements and article links retain their original titles', () => {
  const index = read('themes/evan/layout/index.ejs');
  const dom = new JSDOM(index);
  for (const element of dom.window.document.querySelectorAll('[data-en][data-zh]')) {
    assert.equal(element.childElementCount, 0, 'language changes must preserve link and heading structure');
  }
  assert.match(index, /class="timeline-title">\s*<a[^\n]+post\.title/);
  assert.match(index, /news-midday-summary-/);
  assert.match(index, /翻译/);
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
