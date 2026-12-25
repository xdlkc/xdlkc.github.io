const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const ejs = require('ejs');
const { JSDOM } = require('jsdom');

const {
  detectPostKind,
  resolvePostOrigin,
  buildRssOriginNotice
} = require('../scripts/helpers/post-origin');
const { buildCanonicalUrl } = require('../scripts/helpers/canonical-url');
const { buildStructuredData } = require('../scripts/helpers/structured-data');
const { normalizePost: normalizeSearchIndexPost } = require('../scripts/search-index');
const SiteSearch = require('../themes/evan/source/js/site-search');
const ArchiveCollapsible = require('../themes/evan/source/js/archive-year-collapsible');
const LangToggle = require('../themes/evan/source/js/lang-toggle');

const REPO_ROOT = path.join(__dirname, '..');

function read(relativePath) {
  return fs.readFileSync(path.join(REPO_ROOT, relativePath), 'utf8');
}

function terms(names) {
  return {
    data: names.map((name) => ({ name, path: `categories/${name}/` })),
    length: names.length,
    toArray: () => names.map((name) => ({ name, path: `categories/${name}/` })),
    forEach: (fn) => names.map((name) => ({ name, path: `tags/${name}/` })).forEach(fn)
  };
}

test('post-origin detects original, translate, and repost posts from kind, categories, and tags', () => {
  assert.equal(detectPostKind({ title: 'My Essay' }), 'original');
  assert.equal(detectPostKind({ kind: 'repost' }), 'repost');
  assert.equal(detectPostKind({ categories: terms(['转载']) }), 'repost');
  assert.equal(detectPostKind({ tags: terms(['Repost']) }), 'repost');
  assert.equal(detectPostKind({ categories: terms(['翻译']) }), 'translate');
  assert.equal(detectPostKind({ tags: terms(['中文翻译']) }), 'translate');

  const origin = resolvePostOrigin(
    {
      kind: 'repost',
      author: 'Simon Willison',
      original_url: 'https://simonwillison.net/2026/Dec/20/agents/',
      repost_note: '非常清晰的 Agent 工程复盘。'
    },
    { author: 'Evan Zhang' }
  );

  assert.equal(origin.isRepost, true);
  assert.equal(origin.isOriginal, false);
  assert.equal(origin.hasExternalAuthor, true);
  assert.equal(origin.rawAuthor, 'Simon Willison');
  assert.equal(origin.sourceName, 'simonwillison.net');
  assert.equal(origin.canonicalOverride, 'https://simonwillison.net/2026/Dec/20/agents/');
  assert.equal(origin.repostNote, '非常清晰的 Agent 工程复盘。');
});

test('canonical-url defaults repost posts to original_url while preserving query params (e.g. WeChat)', () => {
  const wechatUrl = 'https://mp.weixin.qq.com/s?__biz=MzA1&mid=202&idx=1&sn=abc#rd';
  const canonical = buildCanonicalUrl({
    siteUrl: 'https://xdlkc.github.io',
    pagePath: '/2026/12/21/repost-demo/',
    page: {
      categories: terms(['转载']),
      original_url: wechatUrl
    }
  });
  assert.equal(canonical, 'https://mp.weixin.qq.com/s?__biz=MzA1&mid=202&idx=1&sn=abc');

  // Allows opting out with canonical_original: false
  const localCanonical = buildCanonicalUrl({
    siteUrl: 'https://xdlkc.github.io',
    pagePath: '/2026/12/21/repost-demo/',
    page: {
      kind: 'repost',
      original_url: wechatUrl,
      canonical_original: false
    }
  });
  assert.equal(localCanonical, 'https://xdlkc.github.io/2026/12/21/repost-demo/');

  // Translated posts keep self-hosted canonical by default
  const translatedCanonical = buildCanonicalUrl({
    siteUrl: 'https://xdlkc.github.io',
    pagePath: '/2026/12/18/ai-10x/',
    page: {
      categories: terms(['翻译']),
      original_url: 'https://x.com/eladgil/status/123'
    }
  });
  assert.equal(translatedCanonical, 'https://xdlkc.github.io/2026/12/18/ai-10x/');
});

test('structured-data uses original author and attaches isBasedOn for repost posts', () => {
  const data = buildStructuredData({
    page: {
      title: 'Managed Agents Architecture',
      layout: 'post',
      kind: 'repost',
      author: 'Anthropic Engineering',
      original_url: 'https://www.anthropic.com/engineering/managed-agents',
      date: '2026-12-20 10:00:00'
    },
    site: {
      title: 'Evan Zhang',
      author: 'Evan Zhang'
    },
    canonicalUrl: 'https://www.anthropic.com/engineering/managed-agents'
  });

  assert.deepEqual(data.author, {
    '@type': 'Person',
    name: 'Anthropic Engineering'
  });
  assert.equal(data.isBasedOn, 'https://www.anthropic.com/engineering/managed-agents');
});

test('homepage excludes repost articles from featured card and timeline', () => {
  const makePost = (slug, day, extra = {}) => ({
    slug,
    path: `${slug}/`,
    title: slug,
    date: new Date(2026, 11, day),
    description: 'Excerpt',
    content: slug,
    tags: extra.tags || terms([]),
    categories: extra.categories || terms([]),
    ...extra
  });

  const posts = [
    makePost('newest-repost-cat', 10, { categories: terms(['转载']) }),
    makePost('newest-repost-kind', 9, { kind: 'repost' }),
    makePost('newest-translation', 8, { categories: terms(['翻译']) }),
    makePost('latest-original', 7),
    makePost('older-original', 6)
  ];

  const html = ejs.render(read('themes/evan/layout/index.ejs'), {
    page: { current: 1 },
    site: {
      posts: { sort: () => ({ toArray: () => posts }) },
      data: { projects: [] },
      modelBoard: { ranked: [] }
    },
    config: { author: 'Evan Zhang' },
    post_origin: (p) => resolvePostOrigin(p, { author: 'Evan Zhang' }),
    partial: () => '',
    reading_time: () => 5,
    url_for: (p) => '/' + String(p).replace(/^\/+/, ''),
    date: (v) => v.toISOString().slice(0, 10),
    date_xml: (v) => v.toISOString(),
    latest_news: () => [],
    news_detail_path: () => 'news/item/'
  });

  const doc = new JSDOM(html).window.document;
  assert.equal(doc.querySelector('.featured-title a').getAttribute('href'), '/latest-original/');
  const timelineHrefs = [...doc.querySelectorAll('.timeline-title a')].map((a) =>
    a.getAttribute('href')
  );
  assert.deepEqual(timelineHrefs, ['/older-original/']);
});

test('post.ejs renders origin attribution card, editor note, and copyright footer for reposts', () => {
  const page = {
    title: 'Why Local-First Agents Matter',
    date: new Date('2026-12-20T08:00:00Z'),
    kind: 'repost',
    author: 'Martin Kleppmann',
    source_name: 'Ink & Switch',
    original_url: 'https://www.inkandswitch.com/local-first/',
    original_title: 'Local-first software',
    license: 'CC BY 4.0',
    repost_note: '这篇奠基性论文解释了为什么本地状态应该作为一等公民。',
    content: '<p>Reposted body paragraph.</p>',
    categories: terms(['转载']),
    tags: terms(['Local-First'])
  };

  const html = ejs.render(read('themes/evan/layout/post.ejs'), {
    page,
    site: { posts: { toArray: () => [] } },
    config: { title: 'Evan Zhang', author: 'Evan Zhang', comments: { enable: false } },
    post_origin: (p) => resolvePostOrigin(p, { author: 'Evan Zhang' }),
    toc: () => '',
    related_posts_detailed: () => [],
    related_posts_excerpt: () => '',
    reading_time: () => 6,
    post_word_count: () => 1800,
    updated_label: () => '',
    partial: () => '',
    url_for: (p) => '/' + String(p).replace(/^\/+/, ''),
    date: () => '2026-12-20'
  });

  const dom = new JSDOM(`<!doctype html><html data-lang-mode="zh"><body>${html}</body></html>`);
  const doc = dom.window.document;
  LangToggle.applyLanguageToDocument({ document: doc, mode: 'zh' });

  const card = doc.querySelector('[data-post-origin-card]');
  assert.ok(card, 'expected repost origin attribution card');
  assert.match(card.textContent, /转载/);
  assert.match(card.textContent, /Martin Kleppmann/);
  assert.match(card.textContent, /Ink & Switch/);
  assert.match(card.textContent, /CC BY 4.0/);
  assert.match(card.textContent, /这篇奠基性论文解释了为什么本地状态应该作为一等公民/);

  const originLink = card.querySelector('.post-origin-link');
  assert.equal(originLink.getAttribute('href'), 'https://www.inkandswitch.com/local-first/');

  const copyrightFooter = doc.querySelector('[data-post-repost-copyright]');
  assert.ok(copyrightFooter, 'expected repost copyright disclaimer');
  assert.match(copyrightFooter.textContent, /本文为转载文章/);
});

test('archive.ejs renders repost badges and interactive kind filter renders matching posts and years only', () => {
  const posts = [
    {
      title: 'Repost Essay 2026',
      path: '2026/repost/',
      date: new Date('2026-12-20T00:00:00Z'),
      kind: 'repost',
      categories: terms(['转载']),
      tags: terms([])
    },
    {
      title: 'Original Essay 2025',
      path: '2025/original/',
      date: new Date('2025-05-10T00:00:00Z'),
      categories: terms(['Agent 工程']),
      tags: terms([])
    }
  ];

  const html = ejs.render(read('themes/evan/layout/archive.ejs'), {
    page: { posts: { sort: () => ({ toArray: () => posts }) }, total: 1, current: 1 },
    site: { posts: { sort: () => ({ toArray: () => posts }) } },
    config: { author: 'Evan Zhang' },
    post_origin: (p) => resolvePostOrigin(p, { author: 'Evan Zhang' }),
    partial: () => '',
    url_for: (p) => '/' + String(p).replace(/^\/+/, ''),
    date: (d, fmt) => (fmt === 'YYYY' ? d.toISOString().slice(0, 4) : fmt === 'YYYY-MM-DD' ? d.toISOString().slice(0, 10) : d.toISOString().slice(5, 10)),
    date_xml: (d) => d.toISOString()
  });

  const dom = new JSDOM(`<!doctype html><html><body>${html}</body></html>`);
  const doc = dom.window.document;

  const badge = doc.querySelector('.archive-item[data-post-kind="repost"] .post-kind-badge--repost');
  assert.ok(badge, 'expected repost badge in archive list');

  ArchiveCollapsible.initArchiveKindFilter({ root: doc, locationSearch: '?kind=repost' });
  const items = [...doc.querySelectorAll('.archive-item')];
  assert.equal(items.length, 1);
  assert.equal(items[0].dataset.postKind, 'repost');

  const years = [...doc.querySelectorAll('.archive-year')];
  assert.equal(years.length, 1);
  assert.equal(years[0].querySelector('h2').textContent.slice(-4), '2026');
});

test('search-index and SiteSearch index and display repost badge and original author', () => {
  const indexed = normalizeSearchIndexPost(
    {
      title: 'Scaling Managed Agents',
      path: '2026/12/20/managed-agents/',
      kind: 'repost',
      author: 'Anthropic Engineering',
      source_name: 'Anthropic',
      original_url: 'https://www.anthropic.com/engineering/managed-agents',
      categories: terms(['转载']),
      tags: terms(['Agent']),
      date: '2026-12-20',
      content: 'Brain and hands decoupling.'
    },
    { author: 'Evan Zhang' }
  );

  assert.equal(indexed.kind, 'repost');
  assert.equal(indexed.author, 'Anthropic Engineering');
  assert.equal(indexed.sourceName, 'Anthropic');

  const results = SiteSearch.searchPosts([indexed], '转载 Anthropic');
  assert.equal(results.length, 1);
  assert.equal(results[0].kind, 'repost');

  const dom = new JSDOM('<!doctype html><html data-lang-mode="zh"><body></body></html>');
  const doc = dom.window.document;
  SiteSearch.ensureDialog({ root: doc });
  SiteSearch.renderResults({ root: doc, query: 'Anthropic', results });

  const badge = doc.querySelector('.site-search-kind-badge--repost');
  assert.ok(badge);
  assert.equal(badge.textContent.trim(), '转载');
  const meta = doc.querySelector('.site-search-meta');
  assert.match(meta.textContent, /Anthropic Engineering/);
});

test('publish_article.py and generate_audio.py handle repost metadata and podcast attribution prompt', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'repost-test-'));
  try {
    const draftPath = path.join(tmpDir, 'draft.md');
    fs.mkdirSync(path.join(tmpDir, 'source', '_posts'), { recursive: true });
    fs.writeFileSync(
      draftPath,
      '# 优秀的架构转载\n\n这里是转载文章正文。\n',
      'utf8'
    );

    execFileSync(
      'python3',
      [
        path.join(REPO_ROOT, 'tools', 'publish_article.py'),
        draftPath,
        '--repo',
        tmpDir,
        '--date',
        '2026-12-21',
        '--slug',
        'great-arch-repost',
        '--repost',
        '--author',
        'Jane Doe',
        '--source-name',
        'Systems Weekly',
        '--original-url',
        'https://systems.example.com/arch',
        '--repost-note',
        '值得反复阅读的系统设计总结。'
      ],
      { encoding: 'utf8' }
    );

    const publishedMd = fs.readFileSync(
      path.join(tmpDir, 'source', '_posts', 'great-arch-repost.md'),
      'utf8'
    );
    assert.match(publishedMd, /^kind: repost$/m);
    assert.match(publishedMd, /- 转载/);
    assert.match(publishedMd, /^author: "Jane Doe"$/m);
    assert.match(publishedMd, /^source_name: "Systems Weekly"$/m);
    assert.match(publishedMd, /^original_url: https:\/\/systems\.example\.com\/arch$/m);
    assert.match(publishedMd, /^canonical_original: true$/m);
    assert.doesNotMatch(publishedMd, /^skip_audio:\s*true$/m);

    // Verify auto_generate_audio does NOT skip repost articles and generate_audio builds repost-aware prompt
    const pyCheck = execFileSync(
      'python3',
      [
        '-c',
        [
          'import sys, pathlib',
          `sys.path.insert(0, ${JSON.stringify(path.join(REPO_ROOT, 'tools'))})`,
          'from auto_generate_audio import should_skip_post',
          'from generate_audio import split_front_matter, extract_origin_context_from_front_matter, build_podcast_user_prompt',
          'from publish_article import resolve_git_proxy',
          'assert resolve_git_proxy("auto", no_proxy=True) is None',
          'assert resolve_git_proxy("", no_proxy=False) is None',
          'assert resolve_git_proxy("http://127.0.0.1:7890", no_proxy=False) == "http://127.0.0.1:7890"',
          `p = pathlib.Path(${JSON.stringify(path.join(tmpDir, 'source', '_posts', 'great-arch-repost.md'))})`,
          'skip, reason = should_skip_post(p)',
          'assert not skip, f"Repost should not be skipped by auto audio: {reason}"',
          'fm, body = split_front_matter(p.read_text(encoding="utf-8"))',
          'ctx = extract_origin_context_from_front_matter(fm)',
          'assert ctx["kind"] == "repost" and ctx["author"] == "Jane Doe"',
          'prompt = build_podcast_user_prompt("优秀的架构转载", body, ctx)',
          'assert "转载文章" in prompt and "Jane Doe" in prompt and "Systems Weekly" in prompt',
          'print("OK")'
        ].join('; ')
      ],
      { encoding: 'utf8' }
    );
    assert.equal(pyCheck.trim(), 'OK');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const rssNotice = buildRssOriginNotice(
    {
      kind: 'repost',
      author: 'Jane Doe',
      source_name: 'Systems Weekly',
      original_url: 'https://systems.example.com/arch',
      repost_note: '值得反复阅读。'
    },
    { author: 'Evan Zhang' }
  );
  assert.match(rssNotice, /转载声明/);
  assert.match(rssNotice, /Jane Doe/);
  assert.match(rssNotice, /https:\/\/systems\.example\.com\/arch/);
});
