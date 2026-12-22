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

if (typeof hexo !== 'undefined' && hexo && hexo.extend && hexo.extend.helper) {
  hexo.extend.helper.register('quote_share_qr', quoteShareQrHelper);
}

module.exports = {
  encodeQrMatrix,
  decodeQrMatrix,
  quoteShareQrHelper,
};
