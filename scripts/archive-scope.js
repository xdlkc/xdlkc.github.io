// Preserve exactly the post membership Hexo chose for every paginated scope.
// This avoids recomputing category paths, date/timezone boundaries or visibility.
function attachArchiveScopes(routes, perPage) {
  const groups = new Map();
  for (const route of routes || []) {
    const data = route?.data;
    if (!data?.posts || typeof data.base !== 'string') continue;
    if (!groups.has(data.base)) groups.set(data.base, []);
    groups.get(data.base).push(data);
  }
  for (const pages of groups.values()) {
    pages.sort((a, b) => a.current - b.current);
    const posts = pages.flatMap(page => page.posts.toArray());
    for (const page of pages) {
      page.archiveScopePosts = posts;
      page.archiveScopePageSize = perPage > 0 ? perPage : Math.max(1, posts.length);
    }
  }
  return routes;
}

if (typeof hexo !== 'undefined') {
  // Run once after standard plugins register their generators. Wrap rather than
  // reimplement them, retaining their routes and static SEO/pagination fallback.
  let installed = false;
  hexo.extend.filter.register('before_generate', function () {
    if (installed) return;
    for (const name of ['archive', 'tag', 'category']) {
      const generate = hexo.extend.generator.get(name);
      if (!generate) continue;
      hexo.extend.generator.register(name, async function (locals) {
        const routes = await generate.call(this, locals);
        return attachArchiveScopes(routes, this.config[name + '_generator'].per_page);
      });
    }
    installed = true;
  });
}

module.exports = { attachArchiveScopes };
