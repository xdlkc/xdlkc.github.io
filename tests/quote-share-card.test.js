const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const QRCode = require('qrcode');

const {
  encodeQrMatrix,
  decodeQrMatrix: helperDecodeQr,
  quoteShareQrHelper,
  buildArticleShareSummary,
} = require('../scripts/helpers/quote-share-qr');

const QuoteShareCard = require('../themes/evan/source/js/quote-share-card');

function createMockCanvas() {
  const ops = [];
  const ctx = {
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    textBaseline: 'alphabetic',
    setTransform(...args) { ops.push(['setTransform', ...args]); },
    scale(...args) { ops.push(['scale', ...args]); },
    fillRect(...args) { ops.push(['fillRect', this.fillStyle, ...args]); },
    strokeRect(...args) { ops.push(['strokeRect', this.strokeStyle, ...args]); },
    fillText(text, x, y) { ops.push(['fillText', text, x, y, this.fillStyle]); },
    beginPath() { ops.push(['beginPath']); },
    moveTo(...args) { ops.push(['moveTo', ...args]); },
    arcTo(...args) { ops.push(['arcTo', ...args]); },
    closePath() { ops.push(['closePath']); },
    fill() { ops.push(['fill', this.fillStyle]); },
    stroke() { ops.push(['stroke', this.strokeStyle]); },
    measureText(str) {
      let width = 0;
      for (const ch of String(str || '')) {
        width += ch.charCodeAt(0) > 255 ? 26 : 13;
      }
      return { width };
    },
  };
  return {
    width: 0,
    height: 0,
    ops,
    getContext(type) {
      return type === '2d' ? ctx : null;
    },
    toDataURL() {
      return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    },
  };
}

test('encodeQrMatrix and decodeQrMatrix round-trip exact QR module bits', () => {
  const url = 'https://xdlkc.github.io/2026/12/21/super-input-next-gen-ai-super-app/';
  const rawQr = QRCode.create(url, { errorCorrectionLevel: 'M' });
  const encoded = encodeQrMatrix(url);

  assert.match(encoded, /^\d{2,3}:[0-9a-f]+$/);
  const decodedFromHelper = helperDecodeQr(encoded);
  const decodedFromClient = QuoteShareCard.decodeQrMatrix(encoded);

  assert.ok(decodedFromHelper);
  assert.deepEqual(decodedFromClient, decodedFromHelper);
  assert.equal(decodedFromClient.size, rawQr.modules.size);
  for (let i = 0; i < rawQr.modules.data.length; i += 1) {
    assert.equal(decodedFromClient.modules[i], Boolean(rawQr.modules.data[i]));
  }
});

test('quoteShareQrHelper resolves relative paths against site config.url', () => {
  const ctx = {
    config: { url: 'https://xdlkc.github.io' },
    page: { path: '2026/12/21/test-post/' },
    url_for: (p) => `/${p}`,
  };
  const encoded = quoteShareQrHelper.call(ctx);
  const expected = encodeQrMatrix('https://xdlkc.github.io/2026/12/21/test-post/');
  assert.equal(encoded, expected);
});

test('buildAttributionMeta extracts original author on translated/repost posts and never labels blog owner as 原作者', () => {
  const { resolvePostOrigin } = require('../scripts/helpers/post-origin');

  const lexOrigin = resolvePostOrigin({
    categories: { data: [{ name: '翻译' }] },
    description: '中文翻译。原作者 Lex Fridman（嘉宾：Boris Cherny, Katelyn Lesse）。原文：https://lexfridman.com/boris-cherny-katelyn-lesse-transcript/',
  }, { author: 'Evan Zhang' });
  assert.equal(lexOrigin.isTranslate, true);
  assert.equal(lexOrigin.hasExternalAuthor, true);
  assert.equal(lexOrigin.rawAuthor, 'Lex Fridman（嘉宾：Boris Cherny, Katelyn Lesse）');
  assert.equal(lexOrigin.originalUrl, 'https://lexfridman.com/boris-cherny-katelyn-lesse-transcript/');

  const lexCardAttr = QuoteShareCard.buildAttributionMeta({
    title: '文字实录：Anthropic、Claude、Claude Code | Lex Fridman Podcast #507',
    kind: 'translate',
    author: lexOrigin.rawAuthor,
    hasExternalAuthor: lexOrigin.hasExternalAuthor,
    date: '2026-12-20',
  }, '我认为我们现在赋能大家做到的事情是同时并行推进更多事项。');
  assert.equal(lexCardAttr.badge, '译文');
  assert.equal(lexCardAttr.authorLine, '原作者：Lex Fridman（嘉宾：Boris Cherny, Katelyn Lesse） · 2026-12-20');

  const noExtTranslate = QuoteShareCard.buildAttributionMeta({
    title: 'Claude Code 提示词目录',
    kind: 'translate',
    author: 'Evan Zhang',
    hasExternalAuthor: false,
    date: '2026-04-01',
  }, '核心系统提示词整理。');
  assert.equal(noExtTranslate.badge, '译文');
  assert.equal(noExtTranslate.authorLine, '译者：Evan Zhang · 2026-04-01');

  const repostAttr = QuoteShareCard.buildAttributionMeta({
    title: 'Super Input：下一代 AI 超级应用的机会',
    kind: 'repost',
    author: '戴雨森',
    sourceName: '戴雨森公众号',
    date: '2026-12-21',
    siteHost: 'xdlkc.github.io',
  }, '通用生成输出正急速商品化，真正的护城河转向差异化输入。');

  assert.equal(repostAttr.badge, '转载');
  assert.match(repostAttr.authorLine, /原作者：戴雨森/);
  assert.match(repostAttr.authorLine, /戴雨森公众号/);
  assert.match(repostAttr.scanLine, /xdlkc\.github\.io/);

  const origAttr = QuoteShareCard.buildAttributionMeta({
    title: '当智能不再稀缺，人类还剩下什么？',
    kind: 'original',
    author: 'Evan Zhang',
    date: '2026-12-21',
  }, '只要具备可靠评估回路，智能体便能摆脱模仿上限。');

  assert.equal(origAttr.badge, '');
  assert.equal(origAttr.authorLine, 'Evan Zhang · 2026-12-21');
});

test('wrapTextLines keeps English tokens intact and avoids leading closing punctuation', () => {
  const lines = QuoteShareCard.wrapTextLines(
    null,
    '以 Othello-GPT 与 AlphaEvolve 为例，当验证回路建立后，模型便能突破人类老师上限。',
    360
  );
  assert.ok(lines.length >= 2);
  for (const line of lines) {
    assert.doesNotMatch(line, /^[，。！？；：、]/, `Line should not start with punctuation: ${line}`);
  }
  const joined = lines.join('');
  assert.ok(joined.includes('Othello-GPT'));
  assert.ok(joined.includes('AlphaEvolve'));
});

test('renderQuoteCardCanvas renders identical 2x Retina dimensions across paper, ink, and minimal themes', () => {
  const qr = encodeQrMatrix('https://xdlkc.github.io/2026/12/21/when-intelligence-is-no-longer-scarce/');
  const sizes = [];
  for (const themeId of ['paper', 'ink', 'minimal']) {
    const mockCanvas = createMockCanvas();
    QuoteShareCard.renderQuoteCardCanvas({
      canvas: mockCanvas,
      quoteText: '生产力红利变成裁员还是假期取决于系统与时间归谁所有，而承担后果的承诺无法外包。',
      meta: {
        title: '当智能不再稀缺，人类还剩下什么？',
        kind: 'original',
        author: 'Evan Zhang',
        date: '2026-12-21',
        category: 'AI思考',
        qr,
      },
      themeId,
      scale: 2,
    });

    assert.equal(mockCanvas.width, 1440);
    assert.ok(mockCanvas.height >= 900, `Expected height >= 900, got ${mockCanvas.height}`);
    sizes.push(`${mockCanvas.width}x${mockCanvas.height}`);
    const fillTexts = mockCanvas.ops.filter((op) => op[0] === 'fillText').map((op) => op[1]);
    assert.ok(fillTexts.some((t) => t.includes('当智能不再稀缺')));
    assert.ok(fillTexts.some((t) => t.includes('Evan Zhang')));
    assert.ok(fillTexts.some((t) => t.includes('xdlkc.github.io')));
  }
  assert.equal(new Set(sizes).size, 1, `All themes must share identical dimensions, got ${sizes.join(', ')}`);
});

test('mobile interaction docks toolbar as bottom pill and opens 3-theme switchable card modal', async () => {
  const qr = encodeQrMatrix('https://xdlkc.github.io/2026/12/21/super-input-next-gen-ai-super-app/');
  const dom = new JSDOM(`<!doctype html><html data-lang-mode="zh">
    <body>
      <article
        class="article-shell"
        data-quote-share-meta
        data-post-kind="repost"
        data-share-title="Super Input：下一代 AI 超级应用的机会"
        data-share-url="https://xdlkc.github.io/2026/12/21/super-input-next-gen-ai-super-app/"
        data-share-qr="${qr}"
        data-share-author="戴雨森"
        data-share-source="公众号"
        data-share-date="2026-12-21"
        data-share-slug="super-input-next-gen-ai-super-app"
      >
        <div class="article-content">
          <p id="p1">真正改变世界的消费级超级应用，从来都是建立在原本被认为不可能的交互范式之上。</p>
        </div>
      </article>
    </body>
  </html>`, { url: 'https://xdlkc.github.io/2026/12/21/super-input-next-gen-ai-super-app/' });

  const { window } = dom;
  const { document } = window;
  Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true });

  const mock = createMockCanvas();
  window.HTMLCanvasElement.prototype.getContext = mock.getContext.bind(mock);
  window.HTMLCanvasElement.prototype.toDataURL = mock.toDataURL.bind(mock);

  const controller = QuoteShareCard.initQuoteShareCard({
    window,
    document,
    navigator: window.navigator,
  });

  // Simulate selecting text inside #p1
  const p1 = document.getElementById('p1');
  const range = document.createRange();
  range.selectNodeContents(p1);
  range.getBoundingClientRect = () => ({ left: 16, top: 240, bottom: 290, width: 340, height: 50 });
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);

  controller.evaluateSelection();

  const bar = document.querySelector('[data-quote-share-bar]');
  assert.ok(bar);
  assert.equal(bar.hidden, false);
  assert.equal(bar.getAttribute('data-layout'), 'mobile');
  assert.equal(bar.querySelector('[data-quote-label="shareCard"]').textContent, '分享卡片');

  // Tap "分享卡片" button
  bar.querySelector('[data-quote-action="card"]').click();

  const modal = document.querySelector('[data-quote-card-modal]');
  assert.equal(modal.hidden, false);
  assert.equal(bar.hidden, true);
  assert.equal(controller.getCurrentTheme(), 'paper');

  // Switch theme to Ink Dark & Minimal
  modal.querySelector('[data-quote-theme="ink"]').click();
  assert.equal(controller.getCurrentTheme(), 'ink');
  assert.equal(modal.querySelector('[data-quote-theme="ink"]').getAttribute('aria-checked'), 'true');

  modal.querySelector('[data-quote-theme="minimal"]').click();
  assert.equal(controller.getCurrentTheme(), 'minimal');

  // Close modal
  modal.querySelector('[data-quote-modal-close]').click();
  assert.equal(modal.hidden, true);
});

test('iOS Chrome/Safari hides file-download button, shares pure PNG File synchronously, and supports Copy Image', async () => {
  const qr = encodeQrMatrix('https://xdlkc.github.io/2026/12/20/lex-fridman-boris-cherny-katelyn-lesse-transcript/');
  const dom = new JSDOM(`<!doctype html><html data-lang-mode="zh">
    <body>
      <article
        class="article-shell"
        data-quote-share-meta
        data-share-title="Boris Cherny 与 Katelyn Lesse 访谈"
        data-share-url="https://xdlkc.github.io/2026/12/20/lex-fridman-boris-cherny-katelyn-lesse-transcript/"
        data-share-qr="${qr}"
        data-share-slug="lex-fridman-boris-cherny-katelyn-lesse-transcript"
      >
        <div class="article-content">
          <p id="p1">作为人类，你是在派发智能体去处理事情。</p>
        </div>
      </article>
    </body>
  </html>`);

  const { window } = dom;
  const { document } = window;
  const mock = createMockCanvas();
  window.HTMLCanvasElement.prototype.getContext = mock.getContext.bind(mock);
  window.HTMLCanvasElement.prototype.toDataURL = mock.toDataURL.bind(mock);

  let sharedPayload = null;
  let copiedItems = null;

  class MockClipboardItem {
    constructor(items) {
      this.items = items;
    }
  }
  window.ClipboardItem = MockClipboardItem;

  const iosNavigator = {
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.0.0 Mobile/15E148 Safari/604.1',
    canShare(payload) {
      return Boolean(payload && Array.isArray(payload.files) && payload.files.length === 1);
    },
    async share(payload) {
      sharedPayload = payload;
    },
    clipboard: {
      async write(items) {
        copiedItems = items;
      },
      async writeText() {},
    },
  };

  const controller = QuoteShareCard.initQuoteShareCard({
    window,
    document,
    navigator: iosNavigator,
  });

  controller.openCardModal('作为人类，你是在派发智能体去处理事情。');

  const modal = document.querySelector('[data-quote-card-modal]');
  const saveBtn = modal.querySelector('[data-quote-modal-action="save"]');
  const shareBtn = modal.querySelector('[data-quote-modal-action="share"]');
  const copyImgBtn = modal.querySelector('[data-quote-modal-action="copy-image"]');

  // On iOS, file-manager <a download> button is hidden; primary button says "分享 / 存相册"
  assert.equal(saveBtn.hidden, true);
  assert.equal(shareBtn.hidden, false);
  assert.equal(shareBtn.textContent.trim(), '分享 / 存相册');
  assert.equal(copyImgBtn.hidden, false);

  // Tapping "分享 / 存相册" passes ONLY { files: [pngFile] } without title/url
  shareBtn.click();
  await new Promise((r) => setTimeout(r, 10));
  assert.ok(sharedPayload);
  assert.deepEqual(Object.keys(sharedPayload), ['files']);
  assert.equal(sharedPayload.files.length, 1);
  assert.equal(sharedPayload.files[0].type, 'image/png');

  // Tapping "复制图片" writes image/png Blob to ClipboardItem
  copyImgBtn.click();
  await new Promise((r) => setTimeout(r, 10));
  assert.ok(Array.isArray(copiedItems) && copiedItems.length === 1);
  assert.ok(copiedItems[0].items['image/png'] instanceof Blob);
});

test('post.ejs wires quote-share-card metadata, hero/footer share bars, and script cleanly', () => {
  const postEjs = fs.readFileSync(path.join(__dirname, '..', 'themes/evan/layout/post.ejs'), 'utf8');
  assert.match(postEjs, /data-quote-share-meta/);
  assert.match(postEjs, /data-share-url="<%= sharePostUrl %>"/);
  assert.match(postEjs, /data-share-qr="<%= sharePostQr %>"/);
  assert.match(postEjs, /data-share-summary="<%= shareSummary %>"/);
  assert.match(postEjs, /data-article-share-bar="hero"/);
  assert.match(postEjs, /data-article-share-bar="footer"/);
  assert.match(postEjs, /data-article-share-action="card"/);
  assert.match(postEjs, /data-article-share-action="copy-link"/);
  assert.match(postEjs, /data-article-share-action="native"/);
  assert.match(postEjs, /https:\/\/x\.com\/intent\/tweet/);
  assert.match(postEjs, /https:\/\/service\.weibo\.com\/share\/share\.php/);
  assert.match(postEjs, /\/js\/quote-share-card\.js/);
});

test('buildArticleShareSummary prefers clean excerpt/description and skips translation boilerplate', () => {
  const originalSummary = buildArticleShareSummary({
    excerpt: '两个人都在给 AI 改作业。一个人觉得自己的饭碗又悬了一点，另一个人觉得明天又能多干点事情了。',
    description: '备用简介',
    content: '<p>正文首段</p>',
  });
  assert.match(originalSummary, /两个人都在给 AI 改作业/);

  const translationSummary = buildArticleShareSummary({
    description: '中文翻译。原作者 DAN KOE。原文：https://x.com/thedankoe/status/2117664712532123680',
    content: '<p>原文：https://x.com/thedankoe/status/2117664712532123680</p><p>当每个人都能借助 AI 在一小时内搭出完整软件时，真正的稀缺不再是编码速度，而是你对具体问题的长期品味与分发能力。</p>',
  });
  assert.doesNotMatch(translationSummary, /^中文翻译/);
  assert.match(translationSummary, /真正的稀缺不再是编码速度/);
});

test('renderArticleCardCanvas renders full-article poster with identical 2x dimensions across all 3 themes', () => {
  const qr = encodeQrMatrix('https://xdlkc.github.io/2026/12/21/when-intelligence-is-no-longer-scarce/');
  const sizes = [];

  for (const themeId of ['paper', 'ink', 'minimal']) {
    const mockCanvas = createMockCanvas();
    QuoteShareCard.renderArticleCardCanvas({
      canvas: mockCanvas,
      meta: {
        title: '当智能不再稀缺，人类还剩下什么？',
        summary: '从给大模型打分的玩笑出发，聊聊 AI 的创造力、经验的价值，以及一个越来越懂我们的助手能在多大程度上代表我们。',
        kind: 'original',
        author: 'Evan Zhang',
        date: '2026-12-21',
        readingTime: 9,
        category: 'AI',
        tags: ['AI', 'Agent', '随笔'],
        url: 'https://xdlkc.github.io/2026/12/21/when-intelligence-is-no-longer-scarce/',
        qr,
      },
      themeId,
      scale: 2,
    });

    assert.equal(mockCanvas.width, 1440);
    assert.ok(mockCanvas.height >= 900, `Expected height >= 900, got ${mockCanvas.height}`);
    sizes.push(`${mockCanvas.width}x${mockCanvas.height}`);

    const fillTexts = mockCanvas.ops.filter((op) => op[0] === 'fillText').map((op) => op[1]);
    assert.ok(fillTexts.some((t) => t.includes('当智能不再稀缺')));
    assert.ok(fillTexts.some((t) => t.includes('Evan Zhang')));
    assert.ok(fillTexts.some((t) => t.includes('9 分钟阅读')));
    assert.ok(fillTexts.some((t) => t.includes('从给大模型打分的玩笑出发')));
    assert.ok(fillTexts.some((t) => t.includes('#AI')));
    assert.ok(fillTexts.some((t) => t.includes('xdlkc.github.io')));
  }

  assert.equal(new Set(sizes).size, 1, `All article card themes must share identical dimensions, got ${sizes.join(', ')}`);
});

test('article hero and footer share bars open article card modal, copy link, and trigger native Web Share', async () => {
  const qr = encodeQrMatrix('https://xdlkc.github.io/2026/12/21/when-intelligence-is-no-longer-scarce/');
  const dom = new JSDOM(`<!doctype html><html data-lang-mode="zh">
    <body>
      <article
        class="article-shell"
        data-quote-share-meta
        data-post-kind="original"
        data-share-title="当智能不再稀缺，人类还剩下什么？"
        data-share-url="https://xdlkc.github.io/2026/12/21/when-intelligence-is-no-longer-scarce/"
        data-share-qr="${qr}"
        data-share-author="Evan Zhang"
        data-share-date="2026-12-21"
        data-share-category="AI"
        data-share-slug="when-intelligence-is-no-longer-scarce"
        data-share-summary="从给大模型打分的玩笑出发，聊聊 AI 的创造力与经验的价值。"
        data-share-reading-time="9"
        data-share-tags="AI,Agent"
      >
        <div data-article-share-bar="hero">
          <button type="button" data-article-share-action="card">分享</button>
          <button type="button" data-article-share-action="copy-link">复制链接</button>
        </div>
        <div class="article-content">
          <p id="p1">生产力红利变成裁员还是假期取决于系统与时间归谁所有。</p>
        </div>
        <section data-article-share-bar="footer">
          <button type="button" data-article-share-action="card">分享卡片</button>
          <button type="button" data-article-share-action="copy-link">复制链接</button>
          <button type="button" data-article-share-action="native" hidden>系统分享</button>
        </section>
      </article>
    </body>
  </html>`, { url: 'https://xdlkc.github.io/2026/12/21/when-intelligence-is-no-longer-scarce/' });

  const { window } = dom;
  const { document } = window;
  const mock = createMockCanvas();
  window.HTMLCanvasElement.prototype.getContext = mock.getContext.bind(mock);
  window.HTMLCanvasElement.prototype.toDataURL = mock.toDataURL.bind(mock);

  let copiedText = '';
  let nativeSharedPayload = null;
  const nav = {
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Safari/605.1.15',
    async share(payload) {
      nativeSharedPayload = payload;
    },
    clipboard: {
      async writeText(text) {
        copiedText = text;
      },
    },
  };

  const controller = QuoteShareCard.initQuoteShareCard({
    window,
    document,
    navigator: nav,
  });

  // Native share button auto-reveals when navigator.share is available
  const nativeBtn = document.querySelector('[data-article-share-action="native"]');
  assert.equal(nativeBtn.hidden, false);

  // Clicking hero "分享" opens modal in article mode with quick-links row visible
  document.querySelector('[data-article-share-bar="hero"] [data-article-share-action="card"]').click();
  const modal = document.querySelector('[data-quote-card-modal]');
  assert.equal(modal.hidden, false);
  assert.equal(controller.getModalMode(), 'article');
  assert.equal(modal.querySelector('.quote-card-sheet-title').textContent, '文章分享卡片');
  assert.equal(modal.querySelector('[data-quote-modal-action="copy"]').textContent.trim(), '复制链接');
  assert.equal(modal.querySelector('[data-quote-modal-quick-links]').hidden, false);
  assert.equal(modal.querySelector('[data-quote-modal-action="native-link"]').hidden, false);

  // Clicking modal "复制链接" copies article URL
  modal.querySelector('[data-quote-modal-action="copy"]').click();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(copiedText, 'https://xdlkc.github.io/2026/12/21/when-intelligence-is-no-longer-scarce/');

  // Close modal, then click footer "系统分享"
  modal.querySelector('[data-quote-modal-close]').click();
  assert.equal(modal.hidden, true);

  nativeBtn.click();
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(nativeSharedPayload, {
    title: '当智能不再稀缺，人类还剩下什么？',
    text: '从给大模型打分的玩笑出发，聊聊 AI 的创造力与经验的价值。',
    url: 'https://xdlkc.github.io/2026/12/21/when-intelligence-is-no-longer-scarce/',
  });

  // Clicking footer "复制链接" copies URL and applies .is-copied state
  copiedText = '';
  const footerCopyBtn = document.querySelector('[data-article-share-bar="footer"] [data-article-share-action="copy-link"]');
  footerCopyBtn.click();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(copiedText, 'https://xdlkc.github.io/2026/12/21/when-intelligence-is-no-longer-scarce/');
  assert.equal(footerCopyBtn.classList.contains('is-copied'), true);

  // Opening a quote card afterward switches modal back to quote mode and hides article quick-links
  controller.openCardModal('生产力红利变成裁员还是假期取决于系统与时间归谁所有。');
  assert.equal(controller.getModalMode(), 'quote');
  assert.equal(modal.querySelector('.quote-card-sheet-title').textContent, '金句分享卡片');
  assert.equal(modal.querySelector('[data-quote-modal-action="copy"]').textContent.trim(), '复制文字');
  assert.equal(modal.querySelector('[data-quote-modal-quick-links]').hidden, true);
});

test('share card defaults to current site theme/palette whenever opened and remains freely switchable across all 6 themes', () => {
  const qr = encodeQrMatrix('https://xdlkc.github.io/2026/12/21/when-intelligence-is-no-longer-scarce/');

  // 1. All 6 themes produce identical 2x Retina dimensions for article cards
  const sizes = [];
  for (const themeId of ['paper', 'sepia', 'ocean', 'ink', 'midnight', 'minimal']) {
    const mockCanvas = createMockCanvas();
    QuoteShareCard.renderArticleCardCanvas({
      canvas: mockCanvas,
      meta: {
        title: '当智能不再稀缺，人类还剩下什么？',
        summary: '测试六种卡片配色尺寸一致性。',
        author: 'Evan Zhang',
        date: '2026-12-21',
        qr,
      },
      themeId,
      scale: 2,
    });
    assert.equal(mockCanvas.width, 1440);
    sizes.push(`${mockCanvas.width}x${mockCanvas.height}`);
  }
  assert.equal(new Set(sizes).size, 1, `All 6 themes must share identical dimensions, got ${sizes.join(', ')}`);

  // 2. Site palette -> default card theme mapping and dynamic sync on reopen
  const dom = new JSDOM(`<!doctype html><html data-lang-mode="zh" data-theme="light" data-theme-palette="emerald">
    <body>
      <article class="article-shell" data-quote-share-meta data-share-title="测试文章" data-share-url="https://xdlkc.github.io/test/" data-share-qr="${qr}">
        <div class="article-content"><p>这是一段正文内容用于测试主题同步。</p></div>
      </article>
    </body>
  </html>`);

  const { window } = dom;
  const { document } = window;
  const mock = createMockCanvas();
  window.HTMLCanvasElement.prototype.getContext = mock.getContext.bind(mock);
  window.HTMLCanvasElement.prototype.toDataURL = mock.toDataURL.bind(mock);

  const controller = QuoteShareCard.initQuoteShareCard({ window, document, navigator: window.navigator });
  const modal = document.querySelector('[data-quote-card-modal]');

  // Default light/emerald -> paper
  controller.openArticleCardModal();
  assert.equal(controller.getCurrentTheme(), 'paper');
  assert.equal(modal.querySelector('[data-quote-theme="paper"]').getAttribute('aria-checked'), 'true');

  // User switches manually to minimal inside modal
  modal.querySelector('[data-quote-theme="minimal"]').click();
  assert.equal(controller.getCurrentTheme(), 'minimal');
  controller.closeCardModal();

  // User switches site theme to dark -> next open follows dark ('ink')
  document.documentElement.dataset.theme = 'dark';
  document.documentElement.dataset.themePalette = 'dark';
  controller.openArticleCardModal();
  assert.equal(controller.getCurrentTheme(), 'ink');
  assert.equal(modal.querySelector('[data-quote-theme="ink"]').getAttribute('aria-checked'), 'true');
  controller.closeCardModal();

  // User switches site theme to sepia -> next open follows sepia
  document.documentElement.dataset.theme = 'light';
  document.documentElement.dataset.themePalette = 'sepia';
  controller.openArticleCardModal();
  assert.equal(controller.getCurrentTheme(), 'sepia');
  controller.closeCardModal();

  // User switches site theme to ocean -> next open follows ocean
  document.documentElement.dataset.theme = 'light';
  document.documentElement.dataset.themePalette = 'ocean';
  controller.openArticleCardModal();
  assert.equal(controller.getCurrentTheme(), 'ocean');
  controller.closeCardModal();

  // User switches site theme to midnight -> next open follows midnight, and user can still switch to paper
  document.documentElement.dataset.theme = 'dark';
  document.documentElement.dataset.themePalette = 'midnight';
  controller.openArticleCardModal();
  assert.equal(controller.getCurrentTheme(), 'midnight');
  modal.querySelector('[data-quote-theme="paper"]').click();
  assert.equal(controller.getCurrentTheme(), 'paper');
});


