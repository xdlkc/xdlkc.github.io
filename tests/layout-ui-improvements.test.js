const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function read(relativePath) {
  return fs.readFileSync(path.join(__dirname, '..', relativePath), 'utf8');
}

test('the shared masthead links to the site sections and provides search, theme and language controls', () => {
  const header = read('themes/evan/layout/_partial/header.ejs');
  for (const destination of ['/archives/', '/#projects', '/news/', '/models/', '/about/']) {
    assert.ok(header.includes(`url_for('${destination}')`));
  }
  assert.match(header, /data-site-search-trigger/);
  assert.match(header, /data-theme-toggle/);
  assert.match(header, /_partial\/language-switch/);
  assert.match(header, /aria-current="page"/);
  for (const page of ['index', 'post', 'archive', 'page', 'news', 'news-detail', 'models', 'model-detail', '404']) {
    assert.ok(read(`themes/evan/layout/${page}.ejs`).includes("partial('_partial/header'"));
  }
});

test('the header restores model leaderboard navigation in both languages and identifies model detail pages', () => {
  const ejs = require('ejs');
  const { JSDOM } = require('jsdom');
  const html = ejs.render(read('themes/evan/layout/_partial/header.ejs'), {
    page: {path:'models/gpt-test/'}, config:{title:'Blog'}, url_for:p=>p, partial:()=>''
  });
  const doc = new JSDOM(html).window.document;
  assert.deepEqual([...doc.querySelectorAll('.main-nav a')].map(a=>a.dataset.nav), ['archive','projects','news','models','about']);
  const model = doc.querySelector('[data-nav="models"]');
  assert.equal(model.getAttribute('href'),'/models/');
  assert.equal(model.getAttribute('aria-current'),'page');
  assert.equal(model.dataset.zh,'模型榜');
  assert.equal(model.dataset.en,'Models');
});

test('the homepage links its featured essay, timeline, latest news and ranked models to real routes', () => {
  const ejs = require('ejs');
  const { JSDOM } = require('jsdom');
  const terms = names => ({ toArray: () => names.map(name => ({ name })) });
  const post = (slug, day, categories = []) => ({
    slug, path: slug + '/', title: slug, date: new Date(2026, 0, day),
    description: 'A source-backed excerpt.', content: slug,
    tags: terms([]), categories: terms(categories)
  });
  const posts = [post('translation', 4, ['翻译']), post('news-midday-summary-test', 3), post('lead', 2), post('previous', 1)];
  const html = ejs.render(read('themes/evan/layout/index.ejs'), {
    page: { current: 1 }, site: {
      posts: { sort: () => ({ toArray: () => posts }) }, data: { projects: [] },
      modelBoard: { ranked: [{ model: 'Ranked model', rank: 1, slug: 'ranked-model' }] }
    }, config: { author: 'Evan Zhang' }, partial: () => '', reading_time: () => 3,
    url_for: path => '/' + path.replace(/^\/+/, ''), date: value => value.toISOString().slice(0, 10),
    date_xml: value => value.toISOString(), latest_news: () => [{ title: 'News item' }],
    news_detail_path: () => 'news/item/'
  });
  const doc = new JSDOM(html).window.document;
  assert.equal(doc.querySelector('.featured-title a').getAttribute('href'), '/lead/');
  assert.equal(doc.querySelector('.featured-action a').getAttribute('href'), '/lead/');
  assert.deepEqual([...doc.querySelectorAll('.timeline-title a')].map(a => a.getAttribute('href')), ['/previous/']);
  assert.equal(doc.querySelector('.news-title a').getAttribute('href'), '/news/item/');
  assert.equal(doc.querySelector('.leaderboard-model').getAttribute('href'), '/models/ranked-model/');
});

test('P1-3: single-column static pages center and balance content width when no TOC is present', () => {
  const page = read('themes/evan/layout/page.ejs');
  const css = read('themes/evan/source/css/style.css');

  assert.match(page, /page-shell-single/);
  assert.match(page, /article-layout-single/);
  assert.match(css, /\.article-layout\.article-layout-single\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/s);
  assert.match(css, /\.page-shell-single \.article-hero,\s*\.article-layout\.article-layout-single\s*\{[^}]*max-width:\s*1360px/s);
});

test('P1-4: midnight button contrast, prev/next label ordering, and dark search result link styles', () => {
  const post = read('themes/evan/layout/post.ejs');
  const css = read('themes/evan/source/css/style.css');

  // Midnight primary button tokens (WCAG AA/AAA contrast)
  assert.match(css, /\[data-theme-palette="midnight"\]\s*\{[^}]*--btn-primary-bg:\s*#6d28d9;[^}]*--btn-primary-text:\s*#ffffff/s);
  assert.match(css, /\.btn\.primary\s*\{[^}]*background:\s*var\(--btn-primary-bg/s);

  // Prev/Next both place label before title
  const nextBlock = post.match(/class="post-navigation-next"[\s\S]*?<\/a>/);
  assert.ok(nextBlock, 'post.ejs should have post-navigation-next link');
  assert.ok(
    nextBlock[0].indexOf('post-navigation-label') < nextBlock[0].indexOf('post-navigation-title'),
    'Next navigation link should place label above title'
  );

  // Search modal result card link styling
  assert.match(css, /\.site-search-link,\s*\.site-search-link:visited[^}]*color:\s*var\(--text\);[^}]*text-decoration:\s*none/s);
  assert.match(css, /\.site-search-item\s*\{[^}]*border:\s*1px solid var\(--border\)/s);
});
