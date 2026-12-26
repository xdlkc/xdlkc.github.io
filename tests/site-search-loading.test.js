const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const SiteSearch = require('../themes/evan/source/js/site-search.js');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
function setup(fetch) {
  const dom = new JSDOM('<html data-lang-mode="zh"><body><button data-site-search-trigger>Search</button></body></html>', {url:'https://example.com/'});
  const {window} = dom;
  window.fetch = fetch;
  SiteSearch.initSiteSearch({root:window.document});
  const doc = window.document;
  const input = doc.querySelector('[data-site-search-input]');
  const body = doc.querySelector('[data-site-search-scroll]');
  doc.querySelector('[data-site-search-trigger]').click();
  const type = value => { input.value=value; input.dispatchEvent(new window.Event('input',{bubbles:true})); };
  return {dom,doc,input,body,type};
}
const posts = [{title:'MiniMax M4',path:'minimax/',content:'模型测试'}, {title:'Agent',path:'agent/',content:'MiniMax'}];
function ok(data=posts) {return {ok:true,status:200,json:async()=>data};}

test('slow index immediately gives loading feedback, then renders latest input', async () => {
  let resolve;
  const f = new Promise(r=>resolve=r);
  const {dom,doc,body,type}=setup(()=>f);
  try {
    type('minimax');
    await sleep(150);
    assert.match(body.textContent,/正在加载搜索索引|正在搜索/);
    assert.equal(doc.querySelector('[data-site-search-hint]').hidden,true);
    type('Agent');
    resolve(ok());
    await sleep(220);
    assert.match(doc.querySelector('.site-search-summary').textContent,/Agent/);
    assert.equal(doc.querySelectorAll('.site-search-item').length,1);
  } finally {dom.window.close();}
});

test('index failure is not reported as zero results; retry searches same query', async () => {
  let failed=true;
  const {dom,doc,body,type}=setup(async()=>failed?{ok:false,status:503}:ok());
  try {
    type('minimax');
    await sleep(220);
    assert.match(body.textContent,/搜索索引加载失败/);
    assert.doesNotMatch(body.textContent,/无结果/);
    failed=false;
    doc.querySelector('[data-site-search-retry]').click();
    await sleep(220);
    assert.match(doc.querySelector('[data-site-search-count]').textContent,/2/);
  } finally {dom.window.close();}
});

test('clearing a pending search never replaces the empty-query suggestions', async () => {
  let resolve;
  const f = new Promise(r=>resolve=r);
  const {dom,doc,type}=setup(()=>f);
  try {
    type('minimax');
    await sleep(150);
    type('');
    resolve(ok());
    await sleep(220);
    assert.equal(doc.querySelector('[data-site-search-count]'),null);
    assert.equal(doc.querySelector('[data-site-search-retry]'),null);
  } finally {dom.window.close();}
});

test('timeout and invalid index are retriable, not empty results', async () => {
  const dom = new JSDOM('<html><body><button data-site-search-trigger>Search</button></body></html>',{url:'https://example.com/'});
  try {
    const {window}=dom;
    let attempts=0;
    window.fetch=async()=>{ attempts++; return attempts===1 ? new Promise(()=>{}) : ok({invalid:true}); };
    SiteSearch.initSiteSearch({root:window.document,indexTimeoutMs:20});
    window.document.querySelector('[data-site-search-trigger]').click();
    await sleep(80);
    assert.equal(attempts,2);
    assert.ok(window.document.querySelector('[data-site-search-retry]'));
    assert.match(window.document.querySelector('[data-site-search-state]').textContent,/Failed to load/);
  } finally {dom.window.close();}
});

test('composition commits Chinese search once, without stale results', async () => {
  const {dom,doc,input,type}=setup(async()=>ok());
  try {
    input.dispatchEvent(new dom.window.CompositionEvent('compositionstart'));
    type('模型');
    await sleep(180);
    assert.equal(doc.querySelector('[data-site-search-count]'),null);
    input.dispatchEvent(new dom.window.CompositionEvent('compositionend'));
    await sleep(200);
    assert.match(doc.querySelector('[data-site-search-count]').textContent,/1/);
  } finally {dom.window.close();}
});

test('index compaction preserves visible text and full article search', () => {
  const {normalizePost}=require('../scripts/search-index');
  const post=normalizePost({title:'Example',path:'example/',content:'<p>MiniMax &amp; &lt;API&gt;</p><img src="long-attribute-not-visible"><p>模型全文末尾</p>'});
  assert.ok(!post.content.includes('long-attribute'));
  assert.equal(post.content,'MiniMax &amp; &lt;API&gt;模型全文末尾');
  assert.equal(SiteSearch.searchPosts([post],'模型全文末尾').length,1);
});

test('a keyboard search can reach results beyond the first 12 and resets on new input', async () => {
  const many = Array.from({length: 25}, (_, i) => ({title: 'Agent ' + String(i + 1).padStart(2, '0'), path: i + '/'}));
  const {dom, doc, input, type} = setup(async () => ok(many));
  try {
    type('agent');
    await sleep(220);
    const items = () => doc.querySelectorAll('.site-search-item');
    assert.equal(items().length, 12);
    for (let i = 0; i < 13; i++) {
      input.dispatchEvent(new dom.window.KeyboardEvent('keydown', {key: 'ArrowDown', bubbles: true}));
    }
    assert.equal(items().length, 24);
    assert.ok(items()[12].classList.contains('is-selected'));
    assert.equal(doc.activeElement, input);
    doc.querySelector('.site-search-more').click();
    assert.equal(items().length, 25);
    assert.equal(doc.activeElement, items()[24].querySelector('a'));
    assert.equal(doc.querySelector('.site-search-more'), null);
    type('01');
    await sleep(220);
    assert.equal(items().length, 1);
  } finally { dom.window.close(); }
});
