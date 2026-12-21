const { resolvePostOrigin } = require('./post-origin');

function stripQueryAndHash(urlString) {
  const url = new URL(urlString);
  url.search = '';
  url.hash = '';
  return url.toString();
}

function stripHashOnly(urlString) {
  const url = new URL(urlString);
  url.hash = '';
  return url.toString();
}

function buildCanonicalUrl({ siteUrl, pagePath, page } = {}) {
  if (page && typeof page === 'object') {
    const origin = resolvePostOrigin(page);
    if (origin.canonicalOverride) {
      return stripHashOnly(origin.canonicalOverride);
    }
  }

  const normalizedSiteUrl = siteUrl || '/';
  const normalizedPagePath = pagePath || '/';

  const isAbsolute = /^https?:\/\//i.test(normalizedPagePath);

  if (isAbsolute) {
    return stripQueryAndHash(normalizedPagePath);
  }

  const canonical = new URL(normalizedPagePath, normalizedSiteUrl).toString();
  return stripQueryAndHash(canonical);
}

if (typeof hexo !== 'undefined' && hexo.extend && hexo.extend.helper) {
  hexo.extend.helper.register('canonical_url', function canonicalUrl() {
    return buildCanonicalUrl({
      siteUrl: this.config.url,
      pagePath: this.path || '/',
      page: this.page
    });
  });
}

module.exports = {
  buildCanonicalUrl
};
