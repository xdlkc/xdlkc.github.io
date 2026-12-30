/** @jest-environment node */
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const ejs = require('ejs');
const search = require('../themes/evan/source/js/site-search');
const page = require('../themes/evan/source/js/search-page');

const raw = Array.from({ length: 45 }, (_, i) => ({
  title: i === 44 ? 'Other' : 'MiniMax ' + String(i).padStart(2, '0'),
  path: 'post-' + i + '/',
  date: '2026-12-' + String(1 + i % 28).padStart(2, '0'),
  kind: i % 2 ? 'translate' : 'original',
  categories: [i < 30 ? 'AI' : 'Engineering'],
  tags: [i % 2 ? 'LLM' : 'Models'],
  content: i === 44 ? 'Mention of minimax in the body' : ''
})).concat([{ title: 'MiniMax project', path: '#project-MiniMax', categories: ['Projects'] }]);
const prepared = search.preparePosts(raw);
const params = values => page.readState(new URLSearchParams(values));

test('all matches count, full-scope filtering, then pagination', () => {
  const matches = page.queryPosts(prepared, 'minimax');
  expect(matches).toHaveLength(46);
  expect(page.paginate(matches, 2).items).toHaveLength(20);
  const filtered = page.filterPosts(matches, params({type:'translate',category:'Engineering',tag:'LLM',sort:'newest'})).results;
  expect(filtered).toHaveLength(7);
  expect(filtered.every(p => p.kind === 'translate' && p.categories.includes('Engineering'))).toBe(true);
  expect(filtered.map(p => p.date)).toEqual(filtered.map(p => p.date).sort().reverse());
  expect(page.paginate(filtered, 3).page).toBe(1);
});

test('inclusive date bounds, oldest sort and undated project handling', () => {
  const matches = page.queryPosts(prepared, 'MiniMax');
  const filtered = page.filterPosts(matches, params({from:'2026-12-02',to:'2026-12-03',sort:'oldest'})).results;
  expect(filtered).toHaveLength(4);
  expect(filtered.map(p => p.date)).toEqual(['2026-12-02','2026-12-02','2026-12-03','2026-12-03']);
  expect(page.filterPosts(matches, params({from:'2026-12-03',to:'2026-12-02'})).invalidRange).toBe(true);
  expect(page.filterPosts(matches, params({type:'project'})).results.map(p=>p.path)).toEqual(['#project-MiniMax']);
  expect(page.filterPosts(matches, params({type:'project',from:'2026-12-01'})).results).toEqual([]);
  expect(page.filterPosts(matches, params({sort:'oldest'})).results.at(-1).path).toBe('#project-MiniMax');
});

test('deep link, pagination, bilingual status, tag/category, reset and URL', async () => {
  const markup = ejs.render(fs.readFileSync('themes/evan/layout/search.ejs','utf8'), {partial:()=>'',url_for:x=>x});
  const dom = new JSDOM(markup, {url:'https://example.test/search/?q=minimax&page=2'});
  const {document: doc} = dom.window;
  dom.window.fetch = async () => ({ok:true,json:async()=>raw});
  page.init(doc);
  await new Promise(r=>setTimeout(r,10));
  const get = key => doc.querySelector('[data-search-'+key+']');
  expect(get('status').textContent).toBe('46 of 46 matching results');
  expect(get('page-number').textContent).toBe('2 / 3');
  expect(get('next').disabled).toBe(false);
  get('category').value='Engineering';
  get('category').dispatchEvent(new dom.window.Event('change'));
  expect(get('status').textContent).toBe('15 of 46 matching results');
  expect(get('pagination').hidden).toBe(true);
  expect(dom.window.location.search).toContain('category=Engineering');
  doc.documentElement.dataset.langMode='zh';
  dom.window.dispatchEvent(new dom.window.Event('xdlkc:lang-change'));
  expect(get('status').textContent).toBe('共 46 条命中，筛选后 15 条');
  get('reset').click();
  expect(get('category').value).toBe('');
  expect(get('query').value).toBe('minimax');
  expect(get('page-number').textContent).toBe('1 / 3');
  expect(dom.window.location.search).toBe('?q=minimax');
  dom.window.close();
});

test('delayed index must not overwrite current input', async () => {
  const markup = ejs.render(fs.readFileSync('themes/evan/layout/search.ejs','utf8'), {partial:()=>'',url_for:x=>x});
  const dom = new JSDOM(markup, {url:'https://example.test/search/'});
  const {document: doc} = dom.window;
  let resolve;
  dom.window.fetch = async () => new Promise(r => { resolve = r; });
  page.init(doc);
  const input = doc.querySelector('[data-search-query]');
  input.value = 'MiniMax';
  input.dispatchEvent(new dom.window.Event('input'));
  resolve({ok:true,json:async()=>raw});
  await new Promise(r=>setTimeout(r,10));
  expect(input.value).toBe('MiniMax');
  await new Promise(r=>setTimeout(r,180));
  expect(dom.window.location.search).toBe('?q=MiniMax');
  dom.window.close();
});

test('index publication day matches the blog timezone and date sort retains timestamp', () => {
  const normalize = require('../scripts/search-index').normalizePost;
  const late = normalize({title:'A', path:'a/', date:'2026-12-30T17:00:00Z'}, {timezone:'Asia/Shanghai'});
  const early = normalize({title:'Z', path:'b/', date:'2026-12-30T16:01:00Z'}, {timezone:'Asia/Shanghai'});
  expect(late.day).toBe('2026-12-31');
  expect(early.day).toBe('2026-12-31');
  const matches = search.preparePosts([early, late]);
  const results = page.filterPosts(matches, params({from:'2026-12-31',to:'2026-12-31',sort:'newest'})).results;
  expect(results.map(p=>p.title)).toEqual(['A','Z']);
});

test('loading failure is explicit; retry uses fallback and recovers', async () => {
  const markup = ejs.render(fs.readFileSync('themes/evan/layout/search.ejs','utf8'), {partial:()=>'',url_for:x=>x});
  const dom = new JSDOM(markup, {url:'https://example.test/search/?q=minimax'});
  const doc = dom.window.document;
  const requests = [];
  let recover = false;
  dom.window.fetch = async url => {
    requests.push(url);
    return recover && url === '/db.json' ? {ok:true,json:async()=>raw} : {ok:false,status:503};
  };
  page.init(doc);
  await new Promise(r=>setTimeout(r,10));
  const retry = doc.querySelector('[data-search-retry]');
  expect(retry.hidden).toBe(false);
  expect(doc.querySelector('[data-search-status]').textContent).toMatch(/Failed/);
  recover = true;
  retry.click();
  await new Promise(r=>setTimeout(r,10));
  expect(retry.hidden).toBe(true);
  expect(doc.querySelector('[data-search-status]').textContent).toBe('46 of 46 matching results');
  expect(requests).toEqual(['/search.json','/db.json','/search.json','/db.json']);
  dom.window.close();
});

test('quick search dialog links to full search and carries the keyword', async () => {
  const dom = new JSDOM('<button data-site-search-trigger>Search</button>', {url:'https://example.test/'});
  const doc = dom.window.document;
  dom.window.fetch = async () => ({ok:true,json:async()=>raw});
  search.initSiteSearch({root:doc, location:dom.window.location});
  doc.querySelector('[data-site-search-trigger]').click();
  const input = doc.querySelector('[data-site-search-input]');
  input.value = 'minimax & 中文';
  input.dispatchEvent(new dom.window.Event('input'));
  const url = new URL(doc.querySelector('[data-site-search-page-link]').href);
  expect(url.pathname).toBe('/search/');
  expect(url.searchParams.get('q')).toBe('minimax & 中文');
  await new Promise(r=>setTimeout(r,180));
  dom.window.close();
});
