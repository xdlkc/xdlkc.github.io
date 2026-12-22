/* Quote selection toolbar & Journal-style share card generator.
 *
 * - Mobile (touch / <= 768px): renders a bottom floating pill ("分享卡片" + "复制引用")
 *   so iOS Safari / WeChat / Android native selection menus never overlap it.
 * - Desktop: positions a floating toolbar near the selected text range.
 * - Card modal / bottom sheet: renders a high-DPI PNG poster on <canvas> with
 *   3 switchable Journal themes (paper / ink / minimal), offline build-time QR matrix,
 *   Web Share API (image file share on mobile Safari/Chrome), PNG download,
 *   and long-press image saving for WeChat WebView.
 *
 * Exposes window.QuoteShareCard in browser; exports for Node tests.
 */
(function(root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QuoteShareCard = factory();
    try {
      if (root.document && root.document.readyState === 'loading') {
        root.addEventListener('DOMContentLoaded', () => {
          root.QuoteShareCard?.initQuoteShareCard?.();
        });
      } else {
        root.QuoteShareCard?.initQuoteShareCard?.();
      }
    } catch {
      // ignore
    }
  }
})(typeof self !== 'undefined' ? self : this, function() {
  const MIN_SELECTION_LENGTH = 4;
  const MAX_CARD_QUOTE_CHARS = 360;

  const THEMES = {
    paper: {
      id: 'paper',
      outerBg: '#e9e8e4',
      outerPad: 36,
      cardBg: '#f7f6f3',
      cardBorder: '#c9c8c4',
      topRule: '#171714',
      quoteMark: '#d7d5ce',
      kicker: '#7a7972',
      ink: '#171714',
      secondary: '#57564f',
      muted: '#8b8a83',
      divider: '#d6d5d0',
      badgeBg: '#e8e7e2',
      badgeFg: '#3f3e38',
      qrPadBg: '#ffffff',
      qrFg: '#171714',
      qrBorder: '#d6d5d0',
    },
    sepia: {
      id: 'sepia',
      outerBg: '#efe7d8',
      outerPad: 36,
      cardBg: '#fbf8f3',
      cardBorder: '#d7c9b8',
      topRule: '#b45309',
      quoteMark: '#e2d5c1',
      kicker: '#856c58',
      ink: '#2c221e',
      secondary: '#594438',
      muted: '#8b7362',
      divider: '#ddd0be',
      badgeBg: '#efe2cc',
      badgeFg: '#7c3a0b',
      qrPadBg: '#ffffff',
      qrFg: '#2c221e',
      qrBorder: '#d7c9b8',
    },
    ocean: {
      id: 'ocean',
      outerBg: '#e4eef9',
      outerPad: 36,
      cardBg: '#ffffff',
      cardBorder: '#c5d3e1',
      topRule: '#1d4ed8',
      quoteMark: '#d7e4f2',
      kicker: '#516986',
      ink: '#0f172a',
      secondary: '#334155',
      muted: '#64748b',
      divider: '#d2deeb',
      badgeBg: '#dbeafe',
      badgeFg: '#1e40af',
      qrPadBg: '#ffffff',
      qrFg: '#0f172a',
      qrBorder: '#c5d3e1',
    },
    ink: {
      id: 'ink',
      outerBg: '#0f0f0d',
      outerPad: 36,
      cardBg: '#1a1a17',
      cardBorder: '#34342e',
      topRule: '#efeeea',
      quoteMark: '#33332c',
      kicker: '#919088',
      ink: '#efeeea',
      secondary: '#b9b8b0',
      muted: '#828179',
      divider: '#30302a',
      badgeBg: '#2a2a24',
      badgeFg: '#d8d7cf',
      // Warm-ivory QR stamp pad guarantees 100% WeChat long-press QR recognition
      qrPadBg: '#f4f3ee',
      qrFg: '#171714',
      qrBorder: '#3c3c35',
    },
    midnight: {
      id: 'midnight',
      outerBg: '#0b0916',
      outerPad: 36,
      cardBg: '#16132b',
      cardBorder: '#383153',
      topRule: '#a78bfa',
      quoteMark: '#2b2449',
      kicker: '#9b93c9',
      ink: '#ede9fe',
      secondary: '#c4b5fd',
      muted: '#8f87ba',
      divider: '#312a4d',
      badgeBg: '#261f47',
      badgeFg: '#ddd6fe',
      qrPadBg: '#f6f5ff',
      qrFg: '#16132b',
      qrBorder: '#473d6b',
    },
    minimal: {
      id: 'minimal',
      outerBg: '#ffffff',
      outerPad: 36,
      frameless: true,
      cardBg: '#ffffff',
      cardBorder: 'transparent',
      topRule: '#111111',
      shortTopRule: true,
      quoteMark: '#ebebeb',
      kicker: '#8a8a8a',
      ink: '#111111',
      secondary: '#525252',
      muted: '#8c8c8c',
      divider: '#eaeaea',
      badgeBg: '#f3f3f3',
      badgeFg: '#383838',
      qrPadBg: '#ffffff',
      qrFg: '#111111',
      qrBorder: '#e5e5e5',
    },
  };

  const COPY = {
    zh: {
      shareCard: '分享卡片',
      copyQuote: '复制引用',
      dismiss: '关闭划线菜单',
      modalTitle: '金句分享卡片',
      articleModalTitle: '文章分享卡片',
      close: '关闭',
      themePaper: '暖白纸感',
      themeSepia: '羊皮卷',
      themeOcean: '极地蓝',
      themeInk: '暗夜墨色',
      themeMidnight: '星云紫',
      themeMinimal: '极简留白',
      systemShare: '分享图片',
      iosShareSave: '分享 / 存相册',
      saveImage: '保存图片',
      copyImage: '复制图片',
      copyText: '复制文字',
      copyLink: '复制链接',
      systemShareLink: '系统分享链接',
      shareWeibo: '微博',
      longPressHint: '👆 长按上方卡片选「保存图片 / 存储到照片」可一步直存系统相册',
      desktopHint: '可切换卡片配色后保存高清 PNG、复制图片或复制链接',
      toastCopied: '已复制金句引用',
      toastLinkCopied: '已复制文章链接',
      toastImageCopied: '图片已复制，可直接去微信或备忘录粘贴',
      toastCopyFailed: '复制失败，请长按上方卡片操作',
      toastSaved: '已保存高清分享卡片',
      toastLongPressSave: '请直接长按上方卡片图片 → 选择「保存图片 / 存储到照片」',
      cardKicker: '摘录 · EVAN\'S TECH BLOG',
      articleCardKicker: '文章 · EVAN\'S TECH BLOG',
      articleBlogBrand: 'EVAN\'S TECH BLOG',
      kindRepost: '转载',
      kindTranslate: '译文',
      originalAuthorPrefix: '作者：',
      scanPrompt: '扫码阅读全文',
      articleScanPrompt: '长按识别或扫码阅读全文',
      readingTimeSuffix: '分钟阅读',
    },
    en: {
      shareCard: 'Share Card',
      copyQuote: 'Copy Quote',
      dismiss: 'Dismiss selection bar',
      modalTitle: 'Quote Share Card',
      articleModalTitle: 'Article Share Card',
      close: 'Close',
      themePaper: 'Paper',
      themeSepia: 'Sepia',
      themeOcean: 'Ocean',
      themeInk: 'Ink Dark',
      themeMidnight: 'Midnight',
      themeMinimal: 'Minimal',
      systemShare: 'Share Image',
      iosShareSave: 'Share / Photos',
      saveImage: 'Save PNG',
      copyImage: 'Copy Image',
      copyText: 'Copy Text',
      copyLink: 'Copy Link',
      systemShareLink: 'Share Link',
      shareWeibo: 'Weibo',
      longPressHint: '👆 Long-press the card image above and tap "Save Image" to save directly to Photos',
      desktopHint: 'Switch card themes above, then save PNG, copy image, or copy link',
      toastCopied: 'Quote copied to clipboard',
      toastLinkCopied: 'Article link copied to clipboard',
      toastImageCopied: 'Card image copied to clipboard',
      toastCopyFailed: 'Copy failed, please long-press the card image',
      toastSaved: 'Downloading share card PNG',
      toastLongPressSave: 'Long-press the card image above and choose "Save Image" to save to Photos',
      cardKicker: 'EXCERPT · EVAN\'S TECH BLOG',
      articleCardKicker: 'ARTICLE · EVAN\'S TECH BLOG',
      articleBlogBrand: 'EVAN\'S TECH BLOG',
      kindRepost: 'REPOST',
      kindTranslate: 'TRANSLATION',
      originalAuthorPrefix: 'By ',
      scanPrompt: 'Scan to read full post',
      articleScanPrompt: 'Scan QR code to read full article',
      readingTimeSuffix: 'min read',
    },
  };

  const CLOSING_PUNCT_RE = /^[，。！？；：、）》」』”’.,!?;:%)\]]/;

  function resolveDefaultCardTheme(document) {
    const rootEl = document?.documentElement;
    const siteTheme = String(rootEl?.dataset?.theme || rootEl?.getAttribute?.('data-theme') || '').trim().toLowerCase();
    const palette = String(rootEl?.dataset?.themePalette || rootEl?.getAttribute?.('data-theme-palette') || '').trim().toLowerCase();

    if (palette === 'midnight') return 'midnight';
    if (siteTheme === 'dark' || palette === 'dark') return 'ink';
    if (palette === 'sepia') return 'sepia';
    if (palette === 'ocean') return 'ocean';
    return 'paper';
  }

  function resolveLang(document) {
    const mode = document?.documentElement?.dataset?.langMode
      || document?.documentElement?.getAttribute?.('data-lang-mode');
    return mode === 'en' ? 'en' : 'zh';
  }

  function t(key, lang = 'zh') {
    const dict = COPY[lang === 'en' ? 'en' : 'zh'] || COPY.zh;
    return dict[key] || COPY.zh[key] || key;
  }

  function normalizeSelectionText(raw) {
    return String(raw || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/g, ''))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function truncateForCard(text, maxChars = MAX_CARD_QUOTE_CHARS) {
    const normalized = normalizeSelectionText(text);
    if (normalized.length <= maxChars) return normalized;
    const sliced = normalized.slice(0, maxChars).replace(/[，、；：\s,.!?;:]+$/u, '');
    return `${sliced}……`;
  }

  function shouldShowToolbar(selectedText) {
    const cleaned = normalizeSelectionText(selectedText).replace(/\s+/g, '');
    return cleaned.length >= MIN_SELECTION_LENGTH;
  }

  function formatQuoteText({ text, title, url }) {
    const normalized = normalizeSelectionText(text);
    if (!normalized) return '';
    const quoted = normalized
      .split('\n')
      .map((line) => (line.trim() ? `> ${line.trim()}` : '>'))
      .join('\n');
    const cleanTitle = String(title || '').trim();
    const cleanUrl = String(url || '').trim();
    if (cleanTitle && cleanUrl) {
      return `${quoted}\n\n— 《${cleanTitle}》 ${cleanUrl}`;
    }
    if (cleanTitle) {
      return `${quoted}\n\n— 《${cleanTitle}》`;
    }
    if (cleanUrl) {
      return `${quoted}\n\n— ${cleanUrl}`;
    }
    return quoted;
  }

  function decodeQrMatrix(encoded) {
    const raw = String(encoded || '').trim();
    const match = raw.match(/^(\d{2,3}):([0-9a-f]+)$/i);
    if (!match) return null;

    const size = Number(match[1]);
    const hex = match[2];
    const total = size * size;
    if (size < 17 || size > 177 || hex.length * 4 < total) return null;

    const modules = new Array(total);
    for (let idx = 0; idx < total; idx += 1) {
      const nibble = parseInt(hex[idx >> 2], 16);
      if (Number.isNaN(nibble)) return null;
      modules[idx] = Boolean((nibble >> (3 - (idx & 3))) & 1);
    }
    return { size, modules };
  }

  function tokenizeParagraph(paragraph) {
    const text = String(paragraph || '').trim();
    if (!text) return [];
    // Group ASCII words/URLs together; keep CJK chars & spaces individual
    const rawTokens = text.match(/[A-Za-z0-9_./:@#+-]+|\s+|./gu) || [];
    const tokens = [];
    for (const tok of rawTokens) {
      if (/^\s+$/.test(tok)) {
        if (tokens.length > 0 && tokens[tokens.length - 1] !== ' ') {
          tokens.push(' ');
        }
      } else {
        tokens.push(tok);
      }
    }
    return tokens;
  }

  function wrapTextLines(ctx, text, maxWidth, { maxLines = 0 } = {}) {
    const measure = (str) => (ctx && typeof ctx.measureText === 'function'
      ? ctx.measureText(str).width
      : Array.from(str).reduce((acc, ch) => acc + (ch.charCodeAt(0) > 255 ? 24 : 13), 0));

    const paragraphs = normalizeSelectionText(text).split('\n');
    const lines = [];

    for (let pIdx = 0; pIdx < paragraphs.length; pIdx += 1) {
      const para = paragraphs[pIdx].trim();
      if (!para) {
        if (lines.length > 0 && lines[lines.length - 1] !== '') {
          lines.push('');
        }
        continue;
      }

      const tokens = tokenizeParagraph(para);
      let current = '';

      for (let i = 0; i < tokens.length; i += 1) {
        const token = tokens[i];
        if (token === ' ' && !current) continue;

        const candidate = current + token;
        if (measure(candidate) <= maxWidth) {
          current = candidate;
          continue;
        }

        // Kinsoku: keep closing punctuation attached to the current line if close
        if (current && CLOSING_PUNCT_RE.test(token) && measure(candidate) <= maxWidth * 1.08) {
          lines.push(candidate);
          current = '';
          continue;
        }

        if (current.trim()) {
          lines.push(current.trimEnd());
          current = token === ' ' ? '' : token;
        } else {
          current = token;
        }

        // Break an oversized single ASCII token (e.g. long URL) character by character
        while (current && measure(current) > maxWidth && current.length > 1) {
          let cut = 1;
          while (cut < current.length && measure(current.slice(0, cut + 1)) <= maxWidth) {
            cut += 1;
          }
          lines.push(current.slice(0, cut));
          current = current.slice(cut);
        }
      }

      if (current.trim()) {
        lines.push(current.trimEnd());
      }
    }

    if (maxLines > 0 && lines.length > maxLines) {
      const clipped = lines.slice(0, maxLines);
      clipped[maxLines - 1] = `${clipped[maxLines - 1].replace(/[，、；：\s,.!?;:]+$/u, '')}…`;
      return clipped;
    }

    return lines;
  }

  function calculateDesktopToolbarPosition(selectionRect, {
    windowWidth = 1280,
    toolbarWidth = 208,
    toolbarHeight = 42,
  } = {}) {
    const margin = 12;
    let x = selectionRect.left + (selectionRect.width / 2) - (toolbarWidth / 2);
    let y = selectionRect.top - toolbarHeight - 10;

    if (x < margin) x = margin;
    if (x + toolbarWidth > windowWidth - margin) {
      x = Math.max(margin, windowWidth - toolbarWidth - margin);
    }
    if (y < margin) {
      y = selectionRect.bottom + 10;
    }

    return { x: Math.round(x), y: Math.round(y) };
  }

  function detectMobileInteraction({ window, lastPointerType } = {}) {
    if (lastPointerType === 'touch') return true;
    const win = window || globalThis.window;
    if (!win) return false;
    if (typeof win.innerWidth === 'number' && win.innerWidth <= 768) return true;
    if (typeof win.matchMedia === 'function') {
      try {
        if (win.matchMedia('(pointer: coarse)').matches) return true;
      } catch {
        // ignore
      }
    }
    return false;
  }

  function buildAttributionMeta(meta = {}, quoteText = '') {
    const hasCjk = /[\u4e00-\u9fff]/.test(`${quoteText || ''}${meta.title || ''}`);
    const cardLang = hasCjk ? 'zh' : 'en';
    const kind = String(meta.kind || 'original').toLowerCase();
    const author = String(meta.author || '').trim() || 'Evan Zhang';
    const siteOwner = String(meta.siteOwner || 'Evan Zhang').trim().toLowerCase();
    const hasExternalAuthor = meta.hasExternalAuthor !== undefined
      ? Boolean(meta.hasExternalAuthor)
      : Boolean(author && author.toLowerCase() !== siteOwner);
    const sourceName = String(meta.sourceName || '').trim();
    const dateStr = String(meta.date || '').trim();
    const siteHost = String(meta.siteHost || 'xdlkc.github.io').trim();

    let badge = '';
    if (kind === 'repost') badge = t('kindRepost', cardLang);
    else if (kind === 'translate') badge = t('kindTranslate', cardLang);

    const parts = [];
    if (kind === 'repost' || kind === 'translate') {
      if (hasExternalAuthor) {
        parts.push(cardLang === 'zh' ? `原作者：${author}` : `By ${author}`);
        if (sourceName && sourceName !== author) {
          parts.push(sourceName);
        }
      } else if (kind === 'translate') {
        parts.push(cardLang === 'zh' ? `译者：${author}` : `Translated by ${author}`);
      } else {
        parts.push(author);
      }
    } else {
      parts.push(author);
    }
    if (dateStr) {
      parts.push(dateStr);
    }

    const scanLine = `${t('scanPrompt', cardLang)} · ${siteHost}`;
    const kicker = meta.category
      ? `${String(meta.category).toUpperCase()} · EVAN'S TECH BLOG`
      : t('cardKicker', cardLang);

    return {
      cardLang,
      badge,
      authorLine: parts.join(' · '),
      scanLine,
      kicker,
    };
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawQrMatrix(ctx, qrMatrix, x, y, boxSize, theme) {
    // Draw quiet-zone pad
    drawRoundedRect(ctx, x, y, boxSize, boxSize, 6);
    ctx.fillStyle = theme.qrPadBg;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = theme.qrBorder;
    ctx.stroke();

    if (!qrMatrix || !qrMatrix.size || !Array.isArray(qrMatrix.modules)) {
      return;
    }

    const quietModules = 2.5;
    const totalUnits = qrMatrix.size + quietModules * 2;
    const cell = boxSize / totalUnits;
    const offsetX = x + quietModules * cell;
    const offsetY = y + quietModules * cell;

    ctx.fillStyle = theme.qrFg;
    for (let row = 0; row < qrMatrix.size; row += 1) {
      for (let col = 0; col < qrMatrix.size; col += 1) {
        if (!qrMatrix.modules[row * qrMatrix.size + col]) continue;
        const px = offsetX + col * cell;
        const py = offsetY + row * cell;
        // Slight overlap (+0.25px) avoids subpixel hairline seams on mobile canvases
        ctx.fillRect(px, py, cell + 0.25, cell + 0.25);
      }
    }
  }

  function renderQuoteCardCanvas({
    canvas,
    document = globalThis.document,
    quoteText,
    meta = {},
    themeId = 'paper',
    scale = 2,
  } = {}) {
    const targetCanvas = canvas || document?.createElement?.('canvas');
    if (!targetCanvas) return null;

    const ctx = targetCanvas.getContext && targetCanvas.getContext('2d');
    if (!ctx) return targetCanvas;

    const theme = THEMES[themeId] || THEMES.paper;
    const clippedQuote = truncateForCard(quoteText);
    const info = buildAttributionMeta(meta, clippedQuote);

    const logicalWidth = 720;
    const outerPad = 36;
    const cardX = outerPad;
    const cardY = outerPad;
    const cardW = logicalWidth - outerPad * 2;
    const innerPadX = 48;
    const contentX = cardX + innerPadX;
    const contentW = cardW - innerPadX * 2;

    const fontStack = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
    const quoteFontSize = clippedQuote.length > 180 ? 25 : (clippedQuote.length < 55 ? 31 : 28);
    const quoteLineHeight = Math.round(quoteFontSize * 1.72);
    const paragraphGap = Math.round(quoteFontSize * 0.62);

    ctx.font = `400 ${quoteFontSize}px ${fontStack}`;
    const quoteLines = wrapTextLines(ctx, clippedQuote, contentW);

    const qrBoxSize = 104;
    const footerTextWidth = contentW - qrBoxSize - 28;

    ctx.font = `600 21px ${fontStack}`;
    const titleLines = wrapTextLines(ctx, String(meta.title || '').trim(), footerTextWidth, { maxLines: 2 });

    ctx.font = `400 15px ${fontStack}`;
    const authorLines = wrapTextLines(
      ctx,
      info.badge ? `[${info.badge}] ${info.authorLine}` : info.authorLine,
      footerTextWidth,
      { maxLines: 2 }
    );

    // Measure vertical layout
    const headerBlockH = 92;
    let quoteBlockH = 0;
    for (const line of quoteLines) {
      quoteBlockH += (line === '' ? paragraphGap : quoteLineHeight);
    }
    quoteBlockH = Math.max(quoteBlockH, quoteLineHeight * 2);

    const titleLineH = 30;
    const authorLineH = 23;
    const footerLeftH = (titleLines.length * titleLineH)
      + 10
      + (authorLines.length * authorLineH)
      + 10
      + 20;
    const footerBlockH = Math.max(qrBoxSize + 6, footerLeftH);

    const cardH = headerBlockH + quoteBlockH + 40 + 32 + footerBlockH + 46;
    const logicalHeight = cardH + outerPad * 2;

    targetCanvas.width = Math.round(logicalWidth * scale);
    targetCanvas.height = Math.round(logicalHeight * scale);
    if (typeof ctx.setTransform === 'function') {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    } else if (typeof ctx.scale === 'function') {
      ctx.scale(scale, scale);
    }

    // 1. Outer background
    ctx.fillStyle = theme.outerBg;
    ctx.fillRect(0, 0, logicalWidth, logicalHeight);

    // 2. Inner Journal card surface
    if (!theme.frameless) {
      ctx.fillStyle = theme.cardBg;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.lineWidth = 1;
      ctx.strokeStyle = theme.cardBorder;
      ctx.strokeRect(cardX + 0.5, cardY + 0.5, cardW - 1, cardH - 1);
    }

    // 3. Top editorial rule
    ctx.fillStyle = theme.topRule;
    if (theme.shortTopRule) {
      ctx.fillRect(contentX, cardY + 24, 44, 3);
    } else {
      ctx.fillRect(cardX, cardY, cardW, 4);
    }

    // 4. Kicker & decorative opening quote mark
    const kickerY = cardY + 52;
    ctx.font = `600 12px ${fontStack}`;
    ctx.fillStyle = theme.kicker;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(info.kicker, contentX, kickerY);

    ctx.font = `700 76px Georgia, "Times New Roman", serif`;
    ctx.fillStyle = theme.quoteMark;
    ctx.fillText('“', cardX + cardW - innerPadX - 42, kickerY + 28);

    // 5. Quote body lines
    ctx.font = `400 ${quoteFontSize}px ${fontStack}`;
    ctx.fillStyle = theme.ink;
    let cursorY = cardY + headerBlockH + quoteFontSize;
    for (const line of quoteLines) {
      if (line === '') {
        cursorY += paragraphGap;
        continue;
      }
      ctx.fillText(line, contentX, cursorY);
      cursorY += quoteLineHeight;
    }

    // 6. Hairline divider
    const dividerY = cardY + headerBlockH + quoteBlockH + 34;
    ctx.fillStyle = theme.divider;
    ctx.fillRect(contentX, dividerY, contentW, 1);

    // 7. Footer left: Title, Author/Origin, Scan prompt
    const footerTopY = dividerY + 32;
    let leftY = footerTopY + 20;

    ctx.font = `600 21px ${fontStack}`;
    ctx.fillStyle = theme.ink;
    for (const tLine of titleLines) {
      ctx.fillText(tLine, contentX, leftY);
      leftY += titleLineH;
    }

    leftY += 4;
    ctx.font = `400 15px ${fontStack}`;
    ctx.fillStyle = theme.secondary;
    for (const aLine of authorLines) {
      ctx.fillText(aLine, contentX, leftY);
      leftY += authorLineH;
    }

    leftY += 4;
    ctx.font = `400 13px ${fontStack}`;
    ctx.fillStyle = theme.muted;
    ctx.fillText(info.scanLine, contentX, leftY);

    // 8. Footer right: Offline QR code pointing to blog post URL
    const qrMatrix = decodeQrMatrix(meta.qr);
    const qrX = contentX + contentW - qrBoxSize;
    const qrY = footerTopY + Math.max(0, Math.round((footerBlockH - qrBoxSize) / 2) - 4);
    drawQrMatrix(ctx, qrMatrix, qrX, qrY, qrBoxSize, theme);

    return targetCanvas;
  }

  function formatDisplayUrl(rawUrl, fallbackHost = 'xdlkc.github.io') {
    const value = String(rawUrl || '').trim();
    if (!value) return fallbackHost;
    try {
      const parsed = new URL(value);
      const cleanPath = decodeURIComponent(parsed.pathname || '/').replace(/\/+$/, '');
      return `${parsed.host}${cleanPath || ''}`;
    } catch {
      return value.replace(/^https?:\/\//i, '').replace(/\/+$/, '') || fallbackHost;
    }
  }

  function renderArticleCardCanvas({
    canvas,
    document = globalThis.document,
    meta = {},
    themeId = 'paper',
    scale = 2,
  } = {}) {
    const targetCanvas = canvas || document?.createElement?.('canvas');
    if (!targetCanvas) return null;

    const ctx = targetCanvas.getContext && targetCanvas.getContext('2d');
    if (!ctx) return targetCanvas;

    const theme = THEMES[themeId] || THEMES.paper;
    const titleText = String(meta.title || '').trim() || 'Untitled Article';
    const summaryText = truncateForCard(String(meta.summary || '').trim(), 190);
    const info = buildAttributionMeta(meta, `${titleText} ${summaryText}`);
    const cardLang = info.cardLang;
    const kicker = meta.category
      ? `${String(meta.category).toUpperCase()} · EVAN'S TECH BLOG`
      : t('articleCardKicker', cardLang);

    const logicalWidth = 720;
    const outerPad = 36;
    const cardX = outerPad;
    const cardY = outerPad;
    const cardW = logicalWidth - outerPad * 2;
    const innerPadX = 48;
    const contentX = cardX + innerPadX;
    const contentW = cardW - innerPadX * 2;

    const fontStack = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Inter", -apple-system, BlinkMacSystemFont, sans-serif';

    const titleFontSize = titleText.length > 38 ? 27 : (titleText.length > 22 ? 31 : 34);
    const titleLineHeight = Math.round(titleFontSize * 1.4);
    ctx.font = `700 ${titleFontSize}px ${fontStack}`;
    const titleLines = wrapTextLines(ctx, titleText, contentW, { maxLines: 4 });

    const readingMin = Number(meta.readingTime);
    const metaSegments = [];
    if (info.authorLine) metaSegments.push(info.authorLine);
    if (Number.isFinite(readingMin) && readingMin > 0) {
      metaSegments.push(cardLang === 'zh'
        ? `约 ${readingMin} ${t('readingTimeSuffix', 'zh')}`
        : `${readingMin} ${t('readingTimeSuffix', 'en')}`);
    }
    const metaLineText = metaSegments.join(' · ');
    ctx.font = `400 15px ${fontStack}`;
    const metaLines = metaLineText
      ? wrapTextLines(ctx, metaLineText, contentW, { maxLines: 2 })
      : [];

    const summaryFontSize = 19;
    const summaryLineHeight = 33;
    const summaryIndent = 18;
    ctx.font = `400 ${summaryFontSize}px ${fontStack}`;
    const summaryLines = summaryText
      ? wrapTextLines(ctx, summaryText, contentW - summaryIndent, { maxLines: 6 })
      : [];

    const rawTags = Array.isArray(meta.tags)
      ? meta.tags
      : String(meta.tags || '').split(',');
    const tags = rawTags
      .map((item) => String(item || '').trim())
      .filter(Boolean)
      .slice(0, 4);
    const tagsLineText = tags.map((tag) => `#${tag}`).join(' · ');
    ctx.font = `400 13.5px ${fontStack}`;
    const tagLines = tagsLineText
      ? wrapTextLines(ctx, tagsLineText, contentW, { maxLines: 1 })
      : [];

    const qrBoxSize = 104;
    const footerTextWidth = contentW - qrBoxSize - 28;
    const displayUrl = formatDisplayUrl(meta.url, meta.siteHost || 'xdlkc.github.io');
    ctx.font = `400 12.5px ${fontStack}`;
    const urlLines = wrapTextLines(ctx, displayUrl, footerTextWidth, { maxLines: 1 });

    // Measure vertical layout (identical across paper / ink / minimal themes)
    const headerBlockH = 88;
    const titleBlockH = titleLines.length * titleLineHeight;
    const metaGapTop = metaLines.length > 0 ? 16 : 0;
    const metaLineH = 23;
    const metaBlockH = metaLines.length * metaLineH;
    const summaryGapTop = summaryLines.length > 0 ? 28 : 0;
    const summaryBlockH = summaryLines.length > 0
      ? summaryLines.length * summaryLineHeight
      : 0;
    const tagsGapTop = tagLines.length > 0 ? 22 : 0;
    const tagsBlockH = tagLines.length > 0 ? 20 : 0;

    const footerBlockH = Math.max(qrBoxSize + 6, 90);
    const bodyTotalH = headerBlockH + titleBlockH + metaGapTop + metaBlockH
      + summaryGapTop + summaryBlockH + tagsGapTop + tagsBlockH;
    const cardH = Math.max(bodyTotalH, 320) + 38 + 30 + footerBlockH + 44;
    const logicalHeight = cardH + outerPad * 2;

    targetCanvas.width = Math.round(logicalWidth * scale);
    targetCanvas.height = Math.round(logicalHeight * scale);
    if (typeof ctx.setTransform === 'function') {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    } else if (typeof ctx.scale === 'function') {
      ctx.scale(scale, scale);
    }

    // 1. Outer background
    ctx.fillStyle = theme.outerBg;
    ctx.fillRect(0, 0, logicalWidth, logicalHeight);

    // 2. Inner Journal card surface
    if (!theme.frameless) {
      ctx.fillStyle = theme.cardBg;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.lineWidth = 1;
      ctx.strokeStyle = theme.cardBorder;
      ctx.strokeRect(cardX + 0.5, cardY + 0.5, cardW - 1, cardH - 1);
    }

    // 3. Top editorial rule
    ctx.fillStyle = theme.topRule;
    if (theme.shortTopRule) {
      ctx.fillRect(contentX, cardY + 24, 44, 3);
    } else {
      ctx.fillRect(cardX, cardY, cardW, 4);
    }

    // 4. Kicker & optional kind badge pill (Repost / Translation)
    const kickerY = cardY + 54;
    ctx.font = `600 12px ${fontStack}`;
    ctx.fillStyle = theme.kicker;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(kicker, contentX, kickerY);

    if (info.badge) {
      ctx.font = `600 11.5px ${fontStack}`;
      const badgeTextWidth = ctx.measureText ? ctx.measureText(info.badge).width : info.badge.length * 14;
      const badgePadX = 10;
      const badgeW = Math.round(badgeTextWidth + badgePadX * 2);
      const badgeH = 24;
      const badgeX = contentX + contentW - badgeW;
      const badgeY = kickerY - 16;
      drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 4);
      ctx.fillStyle = theme.badgeBg;
      ctx.fill();
      ctx.fillStyle = theme.badgeFg;
      ctx.fillText(info.badge, badgeX + badgePadX, kickerY);
    }

    // 5. Article Title
    let cursorY = cardY + headerBlockH + titleFontSize;
    ctx.font = `700 ${titleFontSize}px ${fontStack}`;
    ctx.fillStyle = theme.ink;
    for (const line of titleLines) {
      ctx.fillText(line, contentX, cursorY);
      cursorY += titleLineHeight;
    }

    // 6. Author / Date / Reading Time metadata
    if (metaLines.length > 0) {
      cursorY = cardY + headerBlockH + titleBlockH + metaGapTop + 15;
      ctx.font = `400 15px ${fontStack}`;
      ctx.fillStyle = theme.muted;
      for (const mLine of metaLines) {
        ctx.fillText(mLine, contentX, cursorY);
        cursorY += metaLineH;
      }
    }

    // 7. Summary / Excerpt block with left editorial rule
    if (summaryLines.length > 0) {
      const summaryStartY = cardY + headerBlockH + titleBlockH + metaGapTop + metaBlockH + summaryGapTop;
      ctx.fillStyle = theme.divider;
      ctx.fillRect(contentX, summaryStartY + 4, 3, Math.max(24, summaryBlockH - 12));

      ctx.font = `400 ${summaryFontSize}px ${fontStack}`;
      ctx.fillStyle = theme.secondary;
      let sumY = summaryStartY + summaryFontSize + 2;
      for (const sLine of summaryLines) {
        ctx.fillText(sLine, contentX + summaryIndent, sumY);
        sumY += summaryLineHeight;
      }
    }

    // 8. Tags row
    if (tagLines.length > 0) {
      const tagsY = cardY + headerBlockH + titleBlockH + metaGapTop + metaBlockH
        + summaryGapTop + summaryBlockH + tagsGapTop + 13;
      ctx.font = `400 13.5px ${fontStack}`;
      ctx.fillStyle = theme.muted;
      ctx.fillText(tagLines[0], contentX, tagsY);
    }

    // 9. Hairline divider
    const dividerY = cardY + Math.max(bodyTotalH, 320) + 34;
    ctx.fillStyle = theme.divider;
    ctx.fillRect(contentX, dividerY, contentW, 1);

    // 10. Footer left: Blog Brand, Scan Prompt, Short URL
    const footerTopY = dividerY + 30;
    let leftY = footerTopY + 24;

    ctx.font = `600 17px ${fontStack}`;
    ctx.fillStyle = theme.ink;
    ctx.fillText(t('articleBlogBrand', cardLang), contentX, leftY);

    leftY += 28;
    ctx.font = `400 14.5px ${fontStack}`;
    ctx.fillStyle = theme.secondary;
    ctx.fillText(t('articleScanPrompt', cardLang), contentX, leftY);

    leftY += 24;
    ctx.font = `400 12.5px ${fontStack}`;
    ctx.fillStyle = theme.muted;
    ctx.fillText(urlLines[0] || displayUrl, contentX, leftY);

    // 11. Footer right: Offline QR code pointing to blog post URL
    const qrMatrix = decodeQrMatrix(meta.qr);
    const qrX = contentX + contentW - qrBoxSize;
    const qrY = footerTopY + Math.max(0, Math.round((footerBlockH - qrBoxSize) / 2) - 4);
    drawQrMatrix(ctx, qrMatrix, qrX, qrY, qrBoxSize, theme);

    return targetCanvas;
  }

  function extractArticleShareMeta(document) {
    const shell = document.querySelector('[data-quote-share-meta]') || document.querySelector('.article-shell');
    const titleEl = document.querySelector('.article-hero h1');
    const dateEl = document.querySelector('.article-meta-date');
    const categoryEl = document.querySelector('.article-hero .tag-link') || document.querySelector('.article-hero .tag');
    const locHref = document.defaultView?.location?.href || '';
    const author = shell?.getAttribute('data-share-author') || 'Evan Zhang';
    const extAttr = shell?.getAttribute('data-share-external-author');
    const hasExternalAuthor = extAttr === '1'
      ? true
      : (extAttr === '0' ? false : author.trim().toLowerCase() !== 'evan zhang');

    let summary = shell?.getAttribute('data-share-summary') || '';
    if (!summary) {
      const paragraphs = document.querySelectorAll('.article-content p');
      for (const p of paragraphs) {
        const txt = String(p?.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt.length >= 16) {
          summary = txt;
          break;
        }
      }
    }

    const tagsRaw = shell?.getAttribute('data-share-tags') || '';
    const tags = tagsRaw
      ? tagsRaw.split(',').map((item) => item.trim()).filter(Boolean)
      : Array.from(document.querySelectorAll('.article-footer-tags .article-meta-tag'))
        .map((el) => String(el.textContent || '').replace(/^#\s*/, '').trim())
        .filter(Boolean)
        .slice(0, 4);

    return {
      title: shell?.getAttribute('data-share-title') || titleEl?.textContent?.trim() || document.title || '',
      url: shell?.getAttribute('data-share-url') || locHref,
      qr: shell?.getAttribute('data-share-qr') || '',
      kind: shell?.getAttribute('data-post-kind') || 'original',
      author,
      hasExternalAuthor,
      sourceName: shell?.getAttribute('data-share-source') || '',
      date: shell?.getAttribute('data-share-date') || dateEl?.textContent?.trim() || '',
      category: shell?.getAttribute('data-share-category') || categoryEl?.textContent?.trim() || '',
      slug: shell?.getAttribute('data-share-slug') || 'quote',
      siteHost: shell?.getAttribute('data-share-host') || 'xdlkc.github.io',
      summary,
      readingTime: shell?.getAttribute('data-share-reading-time') || '',
      words: shell?.getAttribute('data-share-words') || '',
      tags,
    };
  }

  function canBrowserShareImageFile(navigator, FileCtor) {
    if (!navigator || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
      return false;
    }
    if (typeof FileCtor !== 'function') return false;
    try {
      const probe = new FileCtor([new Uint8Array([137, 80, 78, 71])], 'quote.png', { type: 'image/png' });
      return Boolean(navigator.canShare({ files: [probe] }));
    } catch {
      return false;
    }
  }

  function isWeChatUserAgent(navigator) {
    const ua = String(navigator?.userAgent || '');
    return /MicroMessenger/i.test(ua);
  }

  function isIOSDevice(navigator) {
    const ua = String(navigator?.userAgent || '');
    if (/iPad|iPhone|iPod/i.test(ua)) return true;
    if (navigator?.platform === 'MacIntel' && Number(navigator?.maxTouchPoints) > 1) return true;
    return false;
  }

  function canCopyImageToClipboard(navigator, window) {
    const ClipboardItemCtor = window?.ClipboardItem || globalThis.ClipboardItem;
    return Boolean(navigator?.clipboard?.write && typeof ClipboardItemCtor === 'function');
  }

  function dataUrlToBlobSync(dataUrl) {
    const raw = String(dataUrl || '');
    const commaIdx = raw.indexOf(',');
    if (commaIdx < 0) return null;
    const base64 = raw.slice(commaIdx + 1);
    if (!base64 || typeof atob !== 'function') return null;
    try {
      const bin = atob(base64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) {
        bytes[i] = bin.charCodeAt(i);
      }
      return new Blob([bytes], { type: 'image/png' });
    } catch {
      return null;
    }
  }

  async function copyToClipboard(text, { navigator, document } = {}) {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const area = document.createElement('textarea');
    area.value = String(text || '');
    area.setAttribute('readonly', 'readonly');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    if (!ok) throw new Error('execCommand copy failed');
  }

  function ensureSelectionToolbar(document) {
    let bar = document.querySelector('[data-quote-share-bar]');
    if (bar) return bar;

    bar = document.createElement('div');
    bar.className = 'quote-share-bar';
    bar.setAttribute('data-quote-share-bar', '');
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('hidden', 'hidden');

    bar.innerHTML = [
      '<button type="button" class="quote-share-bar-btn quote-share-bar-btn--primary" data-quote-action="card">',
      '  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 9h8"/><path d="M8 13h6"/><circle cx="16.5" cy="16.5" r="1.5"/></svg>',
      '  <span data-quote-label="shareCard"></span>',
      '</button>',
      '<span class="quote-share-bar-sep" aria-hidden="true"></span>',
      '<button type="button" class="quote-share-bar-btn" data-quote-action="copy">',
      '  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
      '  <span data-quote-label="copyQuote"></span>',
      '</button>',
      '<button type="button" class="quote-share-bar-dismiss" data-quote-action="dismiss" aria-label="关闭">',
      '  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
      '</button>',
    ].join('');

    document.body.appendChild(bar);
    return bar;
  }

  function ensureCardModal(document) {
    let modal = document.querySelector('[data-quote-card-modal]');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.className = 'quote-card-modal';
    modal.setAttribute('data-quote-card-modal', '');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('hidden', 'hidden');

    modal.innerHTML = [
      '<div class="quote-card-sheet" data-quote-card-sheet>',
      '  <div class="quote-card-sheet-handle" aria-hidden="true"></div>',
      '  <div class="quote-card-sheet-header">',
      '    <h3 class="quote-card-sheet-title" data-quote-label="modalTitle"></h3>',
      '    <button type="button" class="quote-card-sheet-close" data-quote-modal-close aria-label="Close">',
      '      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
      '    </button>',
      '  </div>',
      '  <div class="quote-card-preview-stage">',
      '    <canvas class="quote-card-canvas" data-quote-card-canvas hidden></canvas>',
      '    <img class="quote-card-preview-img" data-quote-card-img alt="Quote Share Card" />',
      '  </div>',
      '  <p class="quote-card-hint" data-quote-card-hint></p>',
      '  <div class="quote-card-themes" role="radiogroup" aria-label="Card theme">',
      '    <button type="button" class="quote-card-theme-btn is-active" data-quote-theme="paper" aria-checked="true" role="radio">',
      '      <span class="quote-card-theme-swatch quote-card-theme-swatch--paper" aria-hidden="true"></span>',
      '      <span data-quote-label="themePaper"></span>',
      '    </button>',
      '    <button type="button" class="quote-card-theme-btn" data-quote-theme="sepia" aria-checked="false" role="radio">',
      '      <span class="quote-card-theme-swatch quote-card-theme-swatch--sepia" aria-hidden="true"></span>',
      '      <span data-quote-label="themeSepia"></span>',
      '    </button>',
      '    <button type="button" class="quote-card-theme-btn" data-quote-theme="ocean" aria-checked="false" role="radio">',
      '      <span class="quote-card-theme-swatch quote-card-theme-swatch--ocean" aria-hidden="true"></span>',
      '      <span data-quote-label="themeOcean"></span>',
      '    </button>',
      '    <button type="button" class="quote-card-theme-btn" data-quote-theme="ink" aria-checked="false" role="radio">',
      '      <span class="quote-card-theme-swatch quote-card-theme-swatch--ink" aria-hidden="true"></span>',
      '      <span data-quote-label="themeInk"></span>',
      '    </button>',
      '    <button type="button" class="quote-card-theme-btn" data-quote-theme="midnight" aria-checked="false" role="radio">',
      '      <span class="quote-card-theme-swatch quote-card-theme-swatch--midnight" aria-hidden="true"></span>',
      '      <span data-quote-label="themeMidnight"></span>',
      '    </button>',
      '    <button type="button" class="quote-card-theme-btn" data-quote-theme="minimal" aria-checked="false" role="radio">',
      '      <span class="quote-card-theme-swatch quote-card-theme-swatch--minimal" aria-hidden="true"></span>',
      '      <span data-quote-label="themeMinimal"></span>',
      '    </button>',
      '  </div>',
      '  <div class="quote-card-actions">',
      '    <button type="button" class="quote-card-action-btn quote-card-action-btn--primary" data-quote-modal-action="share" hidden>',
      '      <span data-quote-label="systemShare"></span>',
      '    </button>',
      '    <button type="button" class="quote-card-action-btn quote-card-action-btn--primary" data-quote-modal-action="save">',
      '      <span data-quote-label="saveImage"></span>',
      '    </button>',
      '    <button type="button" class="quote-card-action-btn" data-quote-modal-action="copy-image" hidden>',
      '      <span data-quote-label="copyImage"></span>',
      '    </button>',
      '    <button type="button" class="quote-card-action-btn" data-quote-modal-action="copy">',
      '      <span data-quote-label="copyText"></span>',
      '    </button>',
      '  </div>',
      '  <div class="quote-card-quick-links" data-quote-modal-quick-links hidden>',
      '    <button type="button" class="quote-card-quick-btn" data-quote-modal-action="native-link" hidden>',
      '      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>',
      '      <span data-quote-label="systemShareLink"></span>',
      '    </button>',
      '    <a class="quote-card-quick-btn" data-quote-modal-social="x" target="_blank" rel="noopener noreferrer" aria-label="Share on X" title="Share on X">',
      '      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
      '    </a>',
      '    <a class="quote-card-quick-btn" data-quote-modal-social="weibo" target="_blank" rel="noopener noreferrer">',
      '      <span data-quote-label="shareWeibo"></span>',
      '    </a>',
      '  </div>',
      '</div>',
    ].join('');

    document.body.appendChild(modal);
    return modal;
  }

  function ensureToast(document) {
    let toast = document.querySelector('[data-quote-share-toast]');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'quote-share-toast';
      toast.setAttribute('data-quote-share-toast', '');
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    return toast;
  }

  function initQuoteShareCard({
    window = globalThis.window,
    document = globalThis.document,
    navigator = globalThis.navigator,
  } = {}) {
    if (!document?.querySelector || !window) return null;

    const articleContent = document.querySelector('.article-content');
    if (!articleContent) return null;
    if (articleContent.getAttribute('data-quote-share-inited') === '1') return null;
    articleContent.setAttribute('data-quote-share-inited', '1');

    const meta = extractArticleShareMeta(document);
    const bar = ensureSelectionToolbar(document);
    const modal = ensureCardModal(document);
    const toast = ensureToast(document);

    const canvas = modal.querySelector('[data-quote-card-canvas]');
    const previewImg = modal.querySelector('[data-quote-card-img]');
    const hintEl = modal.querySelector('[data-quote-card-hint]');
    const modalTitleEl = modal.querySelector('.quote-card-sheet-title');
    const shareBtn = modal.querySelector('[data-quote-modal-action="share"]');
    const saveBtn = modal.querySelector('[data-quote-modal-action="save"]');
    const copyImgBtn = modal.querySelector('[data-quote-modal-action="copy-image"]');
    const copyActionBtn = modal.querySelector('[data-quote-modal-action="copy"]');
    const copyActionLabelEl = copyActionBtn?.querySelector('[data-quote-label]');
    const quickLinksEl = modal.querySelector('[data-quote-modal-quick-links]');
    const modalNativeLinkBtn = modal.querySelector('[data-quote-modal-action="native-link"]');
    const modalXLink = modal.querySelector('[data-quote-modal-social="x"]');
    const modalWeiboLink = modal.querySelector('[data-quote-modal-social="weibo"]');

    const encodedShareUrl = encodeURIComponent(meta.url || '');
    const encodedShareTitle = encodeURIComponent(meta.title || '');
    if (modalXLink && meta.url) {
      modalXLink.href = `https://x.com/intent/tweet?text=${encodedShareTitle}&url=${encodedShareUrl}`;
    }
    if (modalWeiboLink && meta.url) {
      modalWeiboLink.href = `https://service.weibo.com/share/share.php?title=${encodedShareTitle}&url=${encodedShareUrl}`;
    }

    const FileCtor = window.File || globalThis.File;
    const ClipboardItemCtor = window.ClipboardItem || globalThis.ClipboardItem;
    const isIOS = isIOSDevice(navigator);
    const isWeChat = isWeChatUserAgent(navigator);
    const supportsFileShare = !isWeChat && canBrowserShareImageFile(navigator, FileCtor);
    const supportsNativeShare = !isWeChat && typeof navigator?.share === 'function';
    const supportsImageCopy = canCopyImageToClipboard(navigator, window);

    if (supportsImageCopy && copyImgBtn) {
      copyImgBtn.removeAttribute('hidden');
    }

    if (supportsFileShare) {
      shareBtn.removeAttribute('hidden');
      const shareLabelEl = shareBtn.querySelector('[data-quote-label]');
      if (shareLabelEl && isIOS) {
        shareLabelEl.setAttribute('data-quote-label', 'iosShareSave');
      }
      if (isIOS) {
        // On iOS, <a download> never writes to Photos (it triggers Files / Google Drive).
        // Hide the file-download button and route saving/sharing through native image share + long-press.
        saveBtn.setAttribute('hidden', 'hidden');
      } else {
        saveBtn.classList.remove('quote-card-action-btn--primary');
      }
    }

    // Reveal native system share buttons when Web Share API is available
    if (supportsNativeShare) {
      if (modalNativeLinkBtn) modalNativeLinkBtn.removeAttribute('hidden');
      for (const btn of document.querySelectorAll('[data-article-share-action="native"]')) {
        btn.removeAttribute('hidden');
      }
    }

    let lastPointerType = '';
    let activeQuote = '';
    let modalQuote = '';
    let modalMode = 'quote';
    let activeRangeRect = null;
    let currentTheme = resolveDefaultCardTheme(document);
    let manualThemeOverride = false;
    let currentDataUrl = '';
    let currentCardBlob = null;
    let currentCardFile = null;
    let interactingWithBarUntil = 0;
    let toastTimer = null;
    let pulseTimer = null;

    function showToast(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add('is-visible');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        toast.classList.remove('is-visible');
      }, 2200);
    }

    function pulsePreviewForLongPress(lang) {
      if (previewImg) {
        previewImg.classList.remove('is-pulse-guide');
        void previewImg.offsetWidth;
        previewImg.classList.add('is-pulse-guide');
        window.clearTimeout(pulseTimer);
        pulseTimer = window.setTimeout(() => {
          previewImg.classList.remove('is-pulse-guide');
        }, 1200);
      }
      showToast(t('toastLongPressSave', lang));
    }

    function syncModalModeAttributes() {
      modal.setAttribute('data-share-modal-mode', modalMode);
      if (modalTitleEl) {
        modalTitleEl.setAttribute('data-quote-label', modalMode === 'article' ? 'articleModalTitle' : 'modalTitle');
      }
      if (copyActionLabelEl) {
        copyActionLabelEl.setAttribute('data-quote-label', modalMode === 'article' ? 'copyLink' : 'copyText');
      }
      if (quickLinksEl) {
        if (modalMode === 'article') {
          quickLinksEl.removeAttribute('hidden');
        } else {
          quickLinksEl.setAttribute('hidden', 'hidden');
        }
      }
      if (previewImg) {
        previewImg.alt = modalMode === 'article' ? 'Article Share Card' : 'Quote Share Card';
      }
    }

    function syncCopyLabels() {
      const lang = resolveLang(document);
      const isMobile = isIOS || isWeChat || detectMobileInteraction({ window, lastPointerType });
      for (const el of document.querySelectorAll('[data-quote-label]')) {
        const key = el.getAttribute('data-quote-label');
        el.textContent = t(key, lang);
      }
      const dismissBtn = bar.querySelector('[data-quote-action="dismiss"]');
      if (dismissBtn) dismissBtn.setAttribute('aria-label', t('dismiss', lang));
      const closeBtn = modal.querySelector('[data-quote-modal-close]');
      if (closeBtn) closeBtn.setAttribute('aria-label', t('close', lang));
      if (hintEl) {
        hintEl.textContent = isMobile ? t('longPressHint', lang) : t('desktopHint', lang);
      }
    }

    function syncThemeButtons() {
      const buttons = modal.querySelectorAll('[data-quote-theme]');
      buttons.forEach((btn) => {
        const active = btn.getAttribute('data-quote-theme') === currentTheme;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
      });
    }

    function hideBar() {
      bar.setAttribute('hidden', 'hidden');
      bar.classList.remove('is-visible');
    }

    function positionAndShowBar() {
      const isMobile = detectMobileInteraction({ window, lastPointerType });
      bar.setAttribute('data-layout', isMobile ? 'mobile' : 'desktop');
      bar.removeAttribute('hidden');
      bar.classList.add('is-visible');

      if (isMobile) {
        bar.style.left = '';
        bar.style.top = '';
      } else if (activeRangeRect) {
        const barWidth = bar.offsetWidth || 214;
        const barHeight = bar.offsetHeight || 40;
        const pos = calculateDesktopToolbarPosition(activeRangeRect, {
          windowWidth: window.innerWidth || 1280,
          toolbarWidth: barWidth,
          toolbarHeight: barHeight,
        });
        bar.style.left = `${pos.x}px`;
        bar.style.top = `${pos.y}px`;
      }
    }

    function renderCurrentCard() {
      if (modalMode === 'quote' && !modalQuote) return;
      const baseSlug = meta.slug || (modalMode === 'article' ? 'article' : 'quote');
      const filename = `${baseSlug}-${currentTheme}.png`;

      if (modalMode === 'article') {
        renderArticleCardCanvas({
          canvas,
          document,
          meta,
          themeId: currentTheme,
          scale: 2,
        });
      } else {
        renderQuoteCardCanvas({
          canvas,
          document,
          quoteText: modalQuote,
          meta,
          themeId: currentTheme,
          scale: 2,
        });
      }

      try {
        currentDataUrl = canvas.toDataURL('image/png');
        if (previewImg && currentDataUrl) {
          previewImg.src = currentDataUrl;
        }
        // Pre-build Blob & File synchronously so navigator.share / clipboard.write
        // run on the exact tap gesture tick without losing WebKit user activation.
        currentCardBlob = dataUrlToBlobSync(currentDataUrl);
        currentCardFile = (currentCardBlob && typeof FileCtor === 'function')
          ? new FileCtor([currentCardBlob], filename, { type: 'image/png' })
          : null;
      } catch {
        currentDataUrl = '';
        currentCardBlob = null;
        currentCardFile = null;
      }
      syncModalModeAttributes();
      syncThemeButtons();
      syncCopyLabels();
    }

    function revealModal() {
      hideBar();
      currentTheme = resolveDefaultCardTheme(document);
      manualThemeOverride = false;
      modal.removeAttribute('hidden');
      modal.setAttribute('aria-hidden', 'false');
      modal.classList.add('is-open');
      document.body.classList.add('quote-card-modal-open');
      renderCurrentCard();
    }

    function openCardModal(quote) {
      const cleaned = normalizeSelectionText(quote);
      if (!cleaned) return;
      modalMode = 'quote';
      modalQuote = cleaned;
      revealModal();
    }

    function openArticleCardModal() {
      modalMode = 'article';
      revealModal();
    }

    function closeCardModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      modal.setAttribute('hidden', 'hidden');
      document.body.classList.remove('quote-card-modal-open');
    }

    async function copyArticleLink(triggerBtn) {
      const lang = resolveLang(document);
      const urlToCopy = meta.url || document.defaultView?.location?.href || '';
      if (!urlToCopy) return false;
      try {
        await copyToClipboard(urlToCopy, { navigator, document });
        showToast(t('toastLinkCopied', lang));
        if (triggerBtn && triggerBtn.classList) {
          triggerBtn.classList.add('is-copied');
          window.setTimeout(() => {
            triggerBtn.classList.remove('is-copied');
          }, 1600);
        }
        return true;
      } catch {
        showToast(t('toastCopyFailed', lang));
        return false;
      }
    }

    async function nativeShareArticle() {
      const urlToShare = meta.url || document.defaultView?.location?.href || '';
      if (!supportsNativeShare) {
        return copyArticleLink();
      }
      try {
        await navigator.share({
          title: meta.title || document.title || '',
          text: meta.summary || meta.title || '',
          url: urlToShare,
        });
        return true;
      } catch (err) {
        if (err && err.name === 'AbortError') return false;
        return copyArticleLink();
      }
    }

    // Bind hero and footer article share bars
    for (const shareBar of document.querySelectorAll('[data-article-share-bar]')) {
      shareBar.addEventListener('click', async (e) => {
        const trigger = e.target.closest('[data-article-share-action]');
        if (!trigger) return;
        const action = trigger.getAttribute('data-article-share-action');
        if (action === 'card') {
          e.preventDefault();
          openArticleCardModal();
        } else if (action === 'copy-link') {
          e.preventDefault();
          await copyArticleLink(trigger);
        } else if (action === 'native') {
          e.preventDefault();
          await nativeShareArticle();
        }
      });
    }

    function isNodeInSelectableArticle(node) {
      if (!node) return false;
      const el = node.nodeType === 1 ? node : node.parentElement;
      if (!el) return false;
      if (!articleContent.contains(el)) return false;
      if (el.closest('button, nav, .code-copy-btn, [data-deepseek-explorer]')) return false;
      return true;
    }

    function evaluateSelection() {
      if (!modal.hidden) return;
      const sel = window.getSelection ? window.getSelection() : null;
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        if (Date.now() < interactingWithBarUntil) return;
        activeQuote = '';
        activeRangeRect = null;
        hideBar();
        return;
      }

      if (!isNodeInSelectableArticle(sel.anchorNode) || !isNodeInSelectableArticle(sel.focusNode)) {
        if (Date.now() < interactingWithBarUntil) return;
        activeQuote = '';
        activeRangeRect = null;
        hideBar();
        return;
      }

      const rawText = sel.toString();
      if (!shouldShowToolbar(rawText)) {
        activeQuote = '';
        activeRangeRect = null;
        hideBar();
        return;
      }

      activeQuote = normalizeSelectionText(rawText);
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect ? range.getBoundingClientRect() : null;
      activeRangeRect = rect && (rect.width || rect.height)
        ? rect
        : { left: 24, top: 120, bottom: 148, width: 120, height: 28 };

      syncCopyLabels();
      positionAndShowBar();
    }

    // Track touch vs mouse pointer so mobile bottom pill activates reliably
    document.addEventListener('touchstart', (e) => {
      lastPointerType = 'touch';
      if (bar.contains(e.target)) {
        interactingWithBarUntil = Date.now() + 450;
      }
    }, { passive: true });

    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType) lastPointerType = e.pointerType;
      if (bar.contains(e.target)) {
        interactingWithBarUntil = Date.now() + 450;
      }
    });

    // Prevent desktop mousedown on toolbar buttons from collapsing text selection
    bar.addEventListener('mousedown', (e) => {
      interactingWithBarUntil = Date.now() + 450;
      e.preventDefault();
    });

    bar.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-quote-action]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();

      const action = btn.getAttribute('data-quote-action');
      const lang = resolveLang(document);

      if (action === 'dismiss') {
        activeQuote = '';
        hideBar();
        try { window.getSelection()?.removeAllRanges?.(); } catch {}
        return;
      }

      if (!activeQuote) return;

      if (action === 'card') {
        const snapshot = activeQuote;
        try { window.getSelection()?.removeAllRanges?.(); } catch {}
        openCardModal(snapshot);
        return;
      }

      if (action === 'copy') {
        const formatted = formatQuoteText({
          text: activeQuote,
          title: meta.title,
          url: meta.url,
        });
        try {
          await copyToClipboard(formatted, { navigator, document });
          showToast(t('toastCopied', lang));
        } catch {
          showToast(t('toastCopyFailed', lang));
        }
        hideBar();
      }
    });

    let selectionTimer = null;
    const scheduleEvaluate = () => {
      window.clearTimeout(selectionTimer);
      selectionTimer = window.setTimeout(evaluateSelection, 35);
    };

    document.addEventListener('selectionchange', scheduleEvaluate);
    document.addEventListener('touchend', scheduleEvaluate, { passive: true });
    document.addEventListener('mouseup', scheduleEvaluate);

    window.addEventListener('scroll', () => {
      if (bar.hidden) return;
      const isMobile = bar.getAttribute('data-layout') === 'mobile';
      if (isMobile) return;
      const sel = window.getSelection ? window.getSelection() : null;
      if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
        activeRangeRect = sel.getRangeAt(0).getBoundingClientRect();
        positionAndShowBar();
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (!bar.hidden) positionAndShowBar();
    });

    // Modal interactions
    modal.addEventListener('click', async (e) => {
      if (e.target === modal || e.target.closest('[data-quote-modal-close]')) {
        closeCardModal();
        return;
      }

      const themeBtn = e.target.closest('[data-quote-theme]');
      if (themeBtn) {
        const nextTheme = themeBtn.getAttribute('data-quote-theme');
        if (THEMES[nextTheme] && nextTheme !== currentTheme) {
          currentTheme = nextTheme;
          manualThemeOverride = true;
          renderCurrentCard();
        }
        return;
      }

      const actionBtn = e.target.closest('[data-quote-modal-action]');
      if (!actionBtn || (modalMode === 'quote' && !modalQuote)) return;

      const action = actionBtn.getAttribute('data-quote-modal-action');
      const lang = resolveLang(document);
      const baseSlug = meta.slug || (modalMode === 'article' ? 'article' : 'quote');
      const filename = `${baseSlug}-${currentTheme}.png`;

      if (action === 'native-link') {
        await nativeShareArticle();
        return;
      }

      if (action === 'copy') {
        if (modalMode === 'article') {
          await copyArticleLink();
          return;
        }
        const formatted = formatQuoteText({
          text: modalQuote,
          title: meta.title,
          url: meta.url,
        });
        try {
          await copyToClipboard(formatted, { navigator, document });
          showToast(t('toastCopied', lang));
        } catch {
          showToast(t('toastCopyFailed', lang));
        }
        return;
      }

      if (action === 'copy-image') {
        if (supportsImageCopy && currentCardBlob) {
          try {
            await navigator.clipboard.write([
              new ClipboardItemCtor({ 'image/png': currentCardBlob }),
            ]);
            showToast(t('toastImageCopied', lang));
            return;
          } catch {
            // Fall back to guiding long-press on mobile
          }
        }
        pulsePreviewForLongPress(lang);
        return;
      }

      if (action === 'share' && supportsFileShare && currentCardFile) {
        try {
          // Pass ONLY { files } synchronously so iOS UIActivityViewController
          // treats the item strictly as a photo (showing "存储图像 / Save Image" to Photos).
          await navigator.share({ files: [currentCardFile] });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          if (isIOS) {
            pulsePreviewForLongPress(lang);
            return;
          }
        }
      }

      if (action === 'save' || action === 'share') {
        // Never invoke <a download> on iOS or WeChat: on iOS browsers <a download>
        // dumps a file into Files / Google Drive instead of the iOS Photos album.
        if (isIOS || isWeChat) {
          pulsePreviewForLongPress(lang);
          return;
        }
        try {
          const href = currentCardBlob && window.URL?.createObjectURL
            ? window.URL.createObjectURL(currentCardBlob)
            : (currentDataUrl || canvas.toDataURL('image/png'));
          const link = document.createElement('a');
          link.href = href;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          if (currentCardBlob && window.URL?.revokeObjectURL) {
            window.setTimeout(() => window.URL.revokeObjectURL(href), 3000);
          }
          showToast(t('toastSaved', lang));
        } catch {
          pulsePreviewForLongPress(lang);
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!modal.hidden) {
          closeCardModal();
        } else if (!bar.hidden) {
          hideBar();
        }
      }
    });

    window.addEventListener('xdlkc:lang-change', () => {
      syncCopyLabels();
    });

    const MutationObserverCtor = window.MutationObserver || globalThis.MutationObserver;
    if (typeof MutationObserverCtor === 'function' && document.documentElement) {
      try {
        const themeObserver = new MutationObserverCtor(() => {
          const siteCardTheme = resolveDefaultCardTheme(document);
          if (!modal.hidden && manualThemeOverride) return;
          if (siteCardTheme !== currentTheme) {
            currentTheme = siteCardTheme;
            if (!modal.hidden) {
              renderCurrentCard();
            } else {
              syncThemeButtons();
            }
          }
        });
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme', 'data-theme-palette'],
        });
      } catch {
        // ignore
      }
    }

    syncCopyLabels();

    return {
      openCardModal,
      openArticleCardModal,
      closeCardModal,
      copyArticleLink,
      nativeShareArticle,
      evaluateSelection,
      getActiveQuote: () => activeQuote,
      getModalMode: () => modalMode,
      getCurrentTheme: () => currentTheme,
      setTheme: (id) => {
        if (THEMES[id]) {
          currentTheme = id;
          manualThemeOverride = true;
          renderCurrentCard();
        }
      },
    };
  }

  return {
    THEMES,
    COPY,
    resolveDefaultCardTheme,
    resolveLang,
    normalizeSelectionText,
    truncateForCard,
    shouldShowToolbar,
    formatQuoteText,
    formatDisplayUrl,
    decodeQrMatrix,
    wrapTextLines,
    calculateDesktopToolbarPosition,
    detectMobileInteraction,
    isIOSDevice,
    dataUrlToBlobSync,
    buildAttributionMeta,
    renderQuoteCardCanvas,
    renderArticleCardCanvas,
    initQuoteShareCard,
  };
});
