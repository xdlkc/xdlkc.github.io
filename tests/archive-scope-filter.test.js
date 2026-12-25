const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ejs = require('ejs');
const { JSDOM } = require('jsdom');
const controller = require('../themes/evan/source/js/archive-year-collapsible');
const { attachArchiveScopes } = require('../scripts/archive-scope');
const template = fs.readFileSync(path.join(__dirname, '../themes/evan/layout/archive.ejs'), 'utf8');
const post = (title, day, kind) => ({ title, date: new Date(day + 'T12:00:00Z'), path: 'posts/' + encodeURIComponent(title) + '/', kind });
const recent = Array.from({length: 10}, (_, n) => post('Recent ' + n, '2026-12-' + String(25 - n).padStart(2,'0'), 'translate'));
const originals = Array.from({length: 12}, (_, n) => post('Original ' + n, '2026-11-' + String(25 - n).padStart(2,'0'), 'original'));
const oldest = post('Oldest </script><img src=x>', '2025-02-03', 'repost');
const other = post('Other category', '2026-12-31', 'repost');
const all = [...recent, ...originals, oldest];
const query = rows => ({ sort: () => query([...rows].sort((a,b)=>b.date-a.date)), toArray: () => [...rows] });
const term = (name, path, rows) => ({ name, path, posts: query(rows) });
const formatDate = (d, fmt) => {
  const iso = d.toISOString();
  return fmt === 'YYYY' ? iso.slice(0,4) : fmt === 'YYYY-MM-DD' ? iso.slice(0,10) : iso.slice(5,10);
};
function setup(page = {}, universe = all, initial = '') {
  // Current page is deliberately only translations, as reported in the screenshot.
  let scope=page.year ? all.filter(p=>p.date.getUTCFullYear()===page.year && (!page.month || p.date.getUTCMonth()+1===page.month)) : all;
  if (!page.category && !page.tag && !page.year) scope=universe;
  const routes=[];
  for (let i=0;i<scope.length;i+=10) routes.push({data:{base:page.base||'archives/',current:i/10+1,posts:query(scope.slice(i,i+10))}});
  const route=attachArchiveScopes(routes,10).find(r=>r.data.current===(page.current||1)).data;
  const html = ejs.render(template, {
    site: { posts: query(universe) },
    page: { ...route,total:routes.length,next:2,next_link:'archives/page/2/', ...page },
    config: { archive_generator:{per_page:10}, tag_generator:{per_page:10}, category_generator:{per_page:10} },
    date: formatDate, date_xml: d=>d.toISOString(), post_origin:p=>({kind:p.kind}),
    url_for:p=>'/'+String(p).replace(/^\/+/,''), partial:()=> ''
  });
  const dom = new JSDOM('<!doctype html><html data-lang-mode="zh"><body>'+html+'</body></html>', {url:'https://example.com/archives/'+initial});
  const doc = dom.window.document;
  const $ = selector => doc.querySelector(selector);
  const list = () => Array.from(doc.querySelectorAll('.archive-item .timeline-title'), el=>el.textContent);
  const count = kind => Number($(`[data-archive-kind="${kind}"] .archive-kind-count`).textContent);
  const choose = kind => $(`[data-archive-kind="${kind}"]`).click();
  const change = (selector, value) => { $(selector).value=value; $(selector).dispatchEvent(new dom.window.Event('change')); };
  const init = () => controller.initArchiveYearCollapsible({root:doc});
  return {doc,dom,$,list,count,choose,change,init};
}

test('all counts cover the collection, including rows beyond the first page; filter before paging', ()=>{
  const f = setup();
  assert.equal(f.count('all'), 23);
  assert.equal(f.count('original'), 12);
  assert.equal(f.count('translate'), 10);
  assert.equal(f.count('repost'), 1);
  assert.equal(f.list().length, 10);
  assert.equal(f.$('[data-archive-controls]').hidden, true); // static no-JS fallback
  f.init();
  assert.equal(f.$('[data-archive-controls]').hidden, false);
  f.choose('original');
  assert.deepEqual(f.list(), originals.slice(0,10).map(p=>p.title));
  assert.equal(f.$('[data-archive-page-number]').textContent,'1 / 2');
  f.$('[data-archive-next]').click();
  assert.deepEqual(f.list(), originals.slice(10).map(p=>p.title));
  assert.equal(f.$('[data-archive-next]').disabled,true);
  f.choose('repost');
  assert.deepEqual(f.list(),[oldest.title]); // script-like title is plain text
  assert.equal(f.doc.querySelector('.archive-item img'),null);
  assert.equal(f.$('[data-archive-pages]').hidden,true);
});

test('start/end dates inclusive, kind/date intersection, date-constrained facet counts, oldest/newest, invalid range and reset', ()=>{
  const f=setup(); f.init();
  f.change('[data-archive-from]','2026-11-20');
  f.change('[data-archive-to]','2026-11-25');
  assert.equal(f.count('all'),6);
  assert.equal(f.count('original'),6);
  assert.equal(f.count('translate'),0);
  assert.deepEqual(f.list(), originals.slice(0,6).map(p=>p.title));
  f.change('[data-archive-sort]','oldest');
  assert.deepEqual(f.list(), originals.slice(0,6).reverse().map(p=>p.title));
  f.choose('translate'); assert.deepEqual(f.list(),[]);
  assert.match(f.$('[data-archive-status]').textContent,/没有/);
  f.change('[data-archive-to]','2026-11-19');
  assert.match(f.$('[data-archive-status]').textContent,/不能晚于/);
  assert.equal(f.$('[data-archive-from]').getAttribute('aria-invalid'),'true');
  f.$('[data-archive-reset]').click();
  assert.equal(f.count('all'),23);
  assert.equal(f.$('[data-archive-sort]').value,'newest');
  assert.deepEqual(f.list(),recent.map(p=>p.title));
  f.change('[data-archive-sort]','oldest');
  assert.equal(f.list()[0],oldest.title);
  assert.match(f.$('.archive-year h2').textContent,/2025$/);
});

test('categories and tags stay in the selected scope including duplicate nested category names', ()=>{
  for (const scope of [{category:'Same',base:'categories/parent/Same/'},{tag:'Agent',base:'tags/Agent/'}]) {
    const f=setup(scope,[...all,other]); f.init();
    assert.equal(f.count('all'),23);
    f.choose('repost');
    assert.deepEqual(f.list(),[oldest.title]);
    assert.equal(f.$('[data-archive-controls]').hidden,false);
  }
});

test('year/month archive filters cannot leak posts from other periods and start on selected page', ()=>{
  const f=setup({year:2026,month:11,posts:query(originals.slice(10)),current:2,total:2});
  f.init();
  assert.equal(f.count('all'),12);
  assert.deepEqual(f.list(),originals.slice(10).map(p=>p.title));
  f.choose('original');
  assert.deepEqual(f.list(),originals.slice(0,10).map(p=>p.title));
});

test('kind deep link on page 2 resets to first matching page, language and collapse survive rerenders', ()=>{
  const f=setup({posts:query(originals.slice(0,10)),current:2,total:3},all,'?kind=repost');
  f.init();
  assert.deepEqual(f.list(), [oldest.title]);
  assert.equal(f.$('[data-archive-kind="repost"]').getAttribute('aria-pressed'),'true');
  f.$('.archive-year-collapse-btn').click();
  f.choose('all'); f.change('[data-archive-sort]', 'oldest');
  assert.equal(f.$('.archive-year').classList.contains('is-collapsed'),true);
  f.doc.documentElement.dataset.langMode='en';
  f.dom.window.dispatchEvent(new f.dom.window.CustomEvent('xdlkc:lang-change',{detail:{mode:'en'}}));
  assert.match(f.$('[data-archive-status]').textContent,/23 articles/);
});

test('generator adapter groups exact route bases and page order, not display dates or same-named categories', ()=>{
  const shifted=post('UTC November / Beijing December','2026-11-30','original');
  const routes=[
    {data:{base:'archives/2026/11/',current:2,posts:query([shifted])}},
    {data:{base:'categories/Same/',current:1,posts:query([other])}},
    {data:{base:'archives/2026/11/',current:1,posts:query(originals.slice(0,10))}},
    {data:{base:'categories/parent/Same/',current:1,posts:query([oldest])}}
  ];
  assert.equal(attachArchiveScopes(routes,10),routes);
  assert.equal(routes[0].data.archiveScopePosts.length,11);
  assert.equal(routes[0].data.archiveScopePosts.at(-1),shifted);
  assert.equal(routes[2].data.archiveScopePosts,routes[0].data.archiveScopePosts);
  assert.deepEqual(routes[1].data.archiveScopePosts,[other]);
  assert.deepEqual(routes[3].data.archiveScopePosts,[oldest]);
  assert.equal(attachArchiveScopes([{data:{base:'tag/any/',current:1,posts:query([oldest])}}],0)[0].data.archiveScopePageSize,1);
});
