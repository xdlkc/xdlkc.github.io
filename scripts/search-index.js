const { resolvePostOrigin } = require('./helpers/post-origin');

function toDateString(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value.toISOString === 'function') return value.toISOString();
  if (typeof value.format === 'function') return value.format('YYYY-MM-DD');
  return String(value);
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
    excerpt: typeof post.excerpt === 'string' ? post.excerpt : '',
    content: typeof post.content === 'string' ? post.content : ''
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
