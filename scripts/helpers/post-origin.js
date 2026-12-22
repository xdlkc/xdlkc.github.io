const TRANSLATE_CATEGORIES = new Set(['翻译', '译文', 'translation', 'translations']);
const TRANSLATE_TAGS = new Set(['中文翻译', '翻译', '译文', 'translate', 'translation']);

const REPOST_CATEGORIES = new Set(['转载', 'repost', 'reposts', 'reprint']);
const REPOST_TAGS = new Set(['转载', 'repost', 'reprint']);

function cleanText(input) {
  return String(input == null ? '' : input)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(input) {
  return String(input == null ? '' : input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function extractTermNames(terms) {
  if (!terms) return [];
  const raw = Array.isArray(terms)
    ? terms
    : typeof terms.toArray === 'function'
      ? terms.toArray()
      : Array.isArray(terms.data)
        ? terms.data
        : [];

  const names = [];
  for (const item of raw) {
    const name = cleanText(typeof item === 'string' ? item : item && item.name);
    if (name) names.push(name);
  }
  return names;
}

function normalizeHttpUrl(raw) {
  const value = String(raw || '').trim();
  if (!value) return '';
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return parsed.toString();
  } catch (_) {
    return '';
  }
}

function inferSourceHost(urlString) {
  if (!urlString) return '';
  try {
    const host = new URL(urlString).hostname;
    return host.replace(/^www\./i, '');
  } catch (_) {
    return '';
  }
}

function detectPostKind(post = {}) {
  const explicit = cleanText(post.kind || post.post_type || post.origin_type).toLowerCase();
  if (['repost', 'reprint', '转载'].includes(explicit)) return 'repost';
  if (['translate', 'translation', '翻译', '译文'].includes(explicit)) return 'translate';
  if (['original', '原创'].includes(explicit)) return 'original';

  if (post.repost === true || post.is_repost === true) return 'repost';

  const categories = extractTermNames(post.categories).map((c) => c.toLowerCase());
  const tags = extractTermNames(post.tags).map((t) => t.toLowerCase());

  if (
    categories.some((c) => REPOST_CATEGORIES.has(c)) ||
    tags.some((t) => REPOST_TAGS.has(t))
  ) {
    return 'repost';
  }

  if (
    categories.some((c) => TRANSLATE_CATEGORIES.has(c)) ||
    tags.some((t) => TRANSLATE_TAGS.has(t))
  ) {
    return 'translate';
  }

  return 'original';
}

function extractInlineAttribution(post = {}) {
  let inferredAuthor = '';
  let inferredUrl = '';

  const desc = String(post.description || '').trim();
  if (desc) {
    const authorMatch = desc.match(/(?:原作者|原文作者)\s*[：:]?\s*(.+?)(?=\s*(?:[。；;｜|\n]|原文(?:链接)?[：:\s]|$))/);
    if (authorMatch && authorMatch[1]) {
      inferredAuthor = cleanText(authorMatch[1]);
    }
    const urlMatch = desc.match(/原文(?:链接)?\s*[：:]\s*<?(https?:\/\/[^\s"'<>）)]+)>?/);
    if (urlMatch && urlMatch[1]) {
      inferredUrl = normalizeHttpUrl(urlMatch[1]);
    }
  }

  const rawBody = String(post._content || post.raw || '').slice(0, 1200);
  if (rawBody && (!inferredAuthor || !inferredUrl)) {
    if (!inferredAuthor) {
      const mdAuthor = rawBody.match(/(?:原作者|原文作者)\s*[：:]?\s*(?:\[([^\]]+)\]\([^)]+\)|([^\n｜|。<>]+))/);
      if (mdAuthor) {
        inferredAuthor = cleanText(mdAuthor[1] || mdAuthor[2]);
      }
    }
    if (!inferredUrl) {
      const mdUrl = rawBody.match(/原文(?:链接)?\s*[：:]\s*(?:\[[^\]]*\]\((https?:\/\/[^)\s]+)\)|<?(https?:\/\/[^\s"'<>）)]+)>?)/);
      if (mdUrl) {
        inferredUrl = normalizeHttpUrl(mdUrl[1] || mdUrl[2]);
      }
    }
  }

  const htmlBody = String(post.content || '').slice(0, 1600);
  if (htmlBody && (!inferredAuthor || !inferredUrl)) {
    if (!inferredAuthor) {
      const htmlAuthor = htmlBody.match(/(?:原作者|原文作者)\s*[：:]?\s*(?:<a[^>]*>([^<]+)<\/a>|([^<\n｜|。]+))/i);
      if (htmlAuthor) {
        inferredAuthor = cleanText(htmlAuthor[1] || htmlAuthor[2]);
      }
    }
    if (!inferredUrl) {
      const htmlUrl = htmlBody.match(/原文(?:链接)?\s*[：:]\s*(?:<a[^>]+href=["'](https?:\/\/[^"']+)["']|<?(https?:\/\/[^\s"'<>）)]+)>?)/i);
      if (htmlUrl) {
        inferredUrl = normalizeHttpUrl(htmlUrl[1] || htmlUrl[2]);
      }
    }
  }

  return { inferredAuthor, inferredUrl };
}

function resolvePostOrigin(post = {}, site = {}) {
  const kind = detectPostKind(post);
  const isRepost = kind === 'repost';
  const isTranslate = kind === 'translate';
  const isOriginal = kind === 'original';

  const inlineAttr = !isOriginal ? extractInlineAttribution(post) : { inferredAuthor: '', inferredUrl: '' };

  const siteAuthor = cleanText(site && site.author);
  const rawAuthor = cleanText(post.author || post.original_author || inlineAttr.inferredAuthor);
  const hasExternalAuthor = Boolean(
    rawAuthor && (!siteAuthor || rawAuthor.toLowerCase() !== siteAuthor.toLowerCase())
  );

  const originalUrl = normalizeHttpUrl(
    post.original_url || post.source_url || post.repost_url || inlineAttr.inferredUrl || ''
  );
  const sourceName =
    cleanText(post.source_name || post.original_site || post.repost_source) ||
    inferSourceHost(originalUrl);
  const originalTitle = cleanText(post.original_title || '');
  const license = cleanText(post.license || post.repost_license || '');
  const repostNote = cleanText(post.repost_note || post.editor_note || '');

  // By default, repost posts point canonical to originalUrl when available,
  // unless front-matter explicitly sets `canonical_original: false`.
  const explicitCanonical = normalizeHttpUrl(post.canonical_url || '');
  const canonicalOriginalFlag =
    post.canonical_original !== undefined
      ? Boolean(post.canonical_original)
      : isRepost;
  const canonicalOverride =
    explicitCanonical || (canonicalOriginalFlag && originalUrl ? originalUrl : '');

  const hasOriginCard = Boolean(
    isRepost ||
      (isTranslate && (originalUrl || hasExternalAuthor || sourceName || repostNote))
  );

  return {
    kind,
    isOriginal,
    isRepost,
    isTranslate,
    author: rawAuthor || siteAuthor,
    rawAuthor,
    hasExternalAuthor,
    sourceName,
    originalUrl,
    originalTitle,
    license,
    repostNote,
    canonicalOverride,
    hasOriginCard
  };
}

function buildRssOriginNotice(post = {}, site = {}) {
  const origin = resolvePostOrigin(post, site);
  if (origin.isOriginal) return '';
  if (!origin.originalUrl && !origin.rawAuthor && !origin.sourceName && !origin.repostNote) {
    return '';
  }

  const label = origin.isRepost ? '转载声明' : '译文声明';
  const parts = [`<strong>${label}</strong>`];
  if (origin.rawAuthor) {
    parts.push(`原作者：${escapeHtml(origin.rawAuthor)}`);
  }
  if (origin.sourceName) {
    parts.push(`来源：${escapeHtml(origin.sourceName)}`);
  }
  if (origin.originalUrl) {
    const safeUrl = escapeHtml(origin.originalUrl);
    const linkLabel = origin.originalTitle
      ? escapeHtml(origin.originalTitle)
      : safeUrl;
    parts.push(`原文：<a href="${safeUrl}" rel="noopener noreferrer">${linkLabel}</a>`);
  }
  if (origin.license) {
    parts.push(`许可：${escapeHtml(origin.license)}`);
  }

  let html = `<blockquote class="rss-origin-notice"><p>${parts.join(' ｜ ')}</p>`;
  if (origin.repostNote) {
    html += `<p><strong>博主按：</strong>${escapeHtml(origin.repostNote)}</p>`;
  }
  html += '</blockquote>\n';
  return html;
}

if (typeof hexo !== 'undefined' && hexo.extend && hexo.extend.helper) {
  hexo.extend.helper.register('post_origin', function postOriginHelper(targetPost) {
    return resolvePostOrigin(targetPost || this.page, this.config);
  });

  hexo.extend.helper.register('rss_origin_notice', function rssOriginNoticeHelper(targetPost) {
    return buildRssOriginNotice(targetPost || this.page, this.config);
  });
}

module.exports = {
  detectPostKind,
  resolvePostOrigin,
  buildRssOriginNotice,
  normalizeHttpUrl
};
