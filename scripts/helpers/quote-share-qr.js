const QRCode = require('qrcode');

/**
 * Pack a QRCode boolean module array into "<size>:<hex>" so post pages carry
 * an offline, zero-CORS, synchronous QR matrix in ~350 ASCII characters.
 */
function encodeQrMatrix(text, options = {}) {
  const value = String(text || '').trim();
  if (!value) return '';

  const qr = QRCode.create(value, {
    errorCorrectionLevel: options.errorCorrectionLevel || 'M',
  });
  const size = qr && qr.modules ? Number(qr.modules.size) : 0;
  const data = qr && qr.modules ? qr.modules.data : null;
  if (!size || !data || !data.length) return '';

  let hex = '';
  for (let i = 0; i < data.length; i += 4) {
    let nibble = 0;
    for (let bit = 0; bit < 4; bit += 1) {
      if (i + bit < data.length && data[i + bit]) {
        nibble |= (1 << (3 - bit));
      }
    }
    hex += nibble.toString(16);
  }

  return `${size}:${hex}`;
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
    const nibbleIndex = idx >> 2;
    const bitShift = 3 - (idx & 3);
    const nibble = parseInt(hex[nibbleIndex], 16);
    if (Number.isNaN(nibble)) return null;
    modules[idx] = Boolean((nibble >> bitShift) & 1);
  }

  return { size, modules };
}

function quoteShareQrHelper(targetUrl) {
  try {
    const fallbackUrl = (this && this.page && this.page.path && typeof this.url_for === 'function')
      ? this.url_for(this.page.path)
      : '';
    let resolved = String(targetUrl || fallbackUrl || '').trim();
    if (!resolved) return '';

    if (!/^https?:\/\//i.test(resolved)) {
      const siteBase = String((this && this.config && this.config.url) || 'https://xdlkc.github.io').replace(/\/+$/, '');
      const pathPart = resolved.startsWith('/') ? resolved : `/${resolved}`;
      resolved = `${siteBase}${pathPart}`;
    }

    return encodeQrMatrix(resolved);
  } catch (err) {
    return '';
  }
}

function decodeBasicHtmlEntities(text) {
  return String(text || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

function cleanPlainText(input) {
  return decodeBasicHtmlEntities(
    String(input || '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
      .replace(/<figure[\s\S]*?<\/figure>/gi, ' ')
      .replace(/<table[\s\S]*?<\/table>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function isBoilerplateAttributionText(text) {
  const value = String(text || '').trim();
  if (!value) return true;
  const startsWithAttribution = /^(?:中文翻译|全文翻译|翻译自|本文翻译自|本文转载自|转载自|原文[：:]|原作者[：:]|作者[：:]|translated from|originally published)/i.test(value);
  if (!startsWithAttribution) return false;
  return /https?:\/\//i.test(value) || value.length < 110;
}

function truncateSummary(text, maxLength = 160) {
  const clean = String(text || '').trim();
  if (!clean || clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength).replace(/[，、；：\s,.!?;:]+$/u, '');
  return `${sliced}…`;
}

/**
 * Extract a clean, readable summary for the full-article share card.
 * Skips pure translation/repost attribution boilerplate in front-matter descriptions
 * and falls back to the opening substantive paragraphs of the post body.
 */
function buildArticleShareSummary(page = {}, { maxLength = 160 } = {}) {
  const excerptCandidate = cleanPlainText(page && page.excerpt);
  if (excerptCandidate && excerptCandidate.length >= 16 && !isBoilerplateAttributionText(excerptCandidate)) {
    return truncateSummary(excerptCandidate, maxLength);
  }

  const descCandidate = cleanPlainText(page && page.description);
  if (descCandidate && descCandidate.length >= 16 && !isBoilerplateAttributionText(descCandidate)) {
    return truncateSummary(descCandidate, maxLength);
  }

  const rawContent = String((page && page.content) || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<figure[\s\S]*?<\/figure>/gi, ' ')
    .replace(/<table[\s\S]*?<\/table>/gi, ' ');

  const paragraphs = [];
  const pMatches = rawContent.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi);
  for (const match of pMatches) {
    const text = cleanPlainText(match[1]);
    if (!text || text.length < 14) continue;
    if (isBoilerplateAttributionText(text)) continue;
    paragraphs.push(text);
    if (paragraphs.join(' ').length >= maxLength) break;
  }

  if (paragraphs.length > 0) {
    return truncateSummary(paragraphs.join(' '), maxLength);
  }

  const fallback = cleanPlainText(rawContent);
  return truncateSummary(fallback, maxLength);
}

function articleShareSummaryHelper(targetPage, options) {
  try {
    const page = targetPage || (this && this.page) || {};
    return buildArticleShareSummary(page, options);
  } catch (err) {
    return '';
  }
}

if (typeof hexo !== 'undefined' && hexo && hexo.extend && hexo.extend.helper) {
  hexo.extend.helper.register('quote_share_qr', quoteShareQrHelper);
  hexo.extend.helper.register('article_share_summary', articleShareSummaryHelper);
}

module.exports = {
  encodeQrMatrix,
  decodeQrMatrix,
  quoteShareQrHelper,
  buildArticleShareSummary,
  articleShareSummaryHelper,
};
