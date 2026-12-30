const { load } = require('cheerio');
const { resolvePostOrigin } = require('./helpers/post-origin');

function toDateString(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value.toISOString === 'function') return value.toISOString();
  if (typeof value.format === 'function') return value.format('YYYY-MM-DD');
  return String(value);
}

// Match the archive's publication day in the configured site timezone.
function publicationDay(value, timezone) {
  const raw = toDateString(value);
  if (!raw || /^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const d = new Date(raw);
  if (!Number.isFinite(d.getTime())) return '';
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(d);
    const part = type => parts.find(p => p.type === type)?.value;
    return [part('year'), part('month'), part('day')].join('-');
  } catch { return raw.slice(0, 10); }
}

function normalizeTags(tags) {
  if (!tags) return [];

  const list = Array.isArray(tags)
    ? tags
    : typeof tags.toArray === 'function'
      ? tags.toArray()
      : (Array.isArray(tags.data) ? tags.data : []);
  const names = [];

  list.forEach((tag) => {
    if (typeof tag === 'string') {
      names.push(tag);
      return;
    }
    if (tag && typeof tag.name === 'string') names.push(tag.name);
  });

  return names;
}

// Keep the existing HTML-string contract for clients with a cached search script,
// but retain only searchable text, not markup or large inline attributes.
function compactSearchText(html) {
  if (typeof html !== 'string' || !html) return '';
  return load(html, {}, false).root().text().replace(/\s+/g, ' ').trim()
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function normalizePost(post, siteConfig = {}) {
  if (!post) return null;
  const title = typeof post.title === 'string' ? post.title : '';
  const path = typeof post.path === 'string' ? post.path : '';
  if (!title || !path) return null;

  const origin = resolvePostOrigin(post, siteConfig);
  const entry = {
    title,
    path,
    kind: origin.kind,
    tags: normalizeTags(post.tags),
    categories: normalizeTags(post.categories),
    date: toDateString(post.date || post.updated),
    day: publicationDay(post.date || post.updated, siteConfig.timezone),
    excerpt: compactSearchText(post.excerpt),
    content: compactSearchText(post.content)
  };

  if (origin.hasExternalAuthor && origin.rawAuthor) {
    entry.author = origin.rawAuthor;
  }
  if (!origin.isOriginal && origin.sourceName) {
    entry.sourceName = origin.sourceName;
  }
  if (origin.originalUrl) {
    entry.originalUrl = origin.originalUrl;
  }

  return entry;
}

if (typeof hexo !== 'undefined' && hexo.extend && hexo.extend.generator) {
  hexo.extend.generator.register('search-index', function (locals) {
    const posts = locals && locals.posts ? locals.posts.toArray() : [];
    const siteConfig = this && this.config ? this.config : {};
    const projects = (locals?.data?.projects || []).map(project => ({
      title: project.name,
      path: '#project-' + project.name,
      categories: ['Projects', '开源项目'],
      excerpt: project.en + ' ' + project.zh
    }));
    const data = posts
      .map((post) => normalizePost(post, siteConfig))
      .filter(Boolean)
      .concat(projects);

    return {
      path: 'search.json',
      data: JSON.stringify(data)
    };
  });
}

module.exports = {
  normalizePost,
  normalizeTags,
  toDateString
};
