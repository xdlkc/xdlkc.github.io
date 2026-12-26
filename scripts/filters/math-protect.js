/* global hexo */
'use strict';

// Protect LaTeX math ($...$ and $$...$$) and escaped currency (\$) from
// hexo-renderer-marked mangling on posts with front-matter `math: true`.

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

hexo.extend.filter.register('before_post_render', function (data) {
  if (!data || !data.math || typeof data.content !== 'string') return data;

  const codeStash = [];
  const mathStash = [];
  let text = data.content;

  // 1. Temporarily stash fenced code blocks and inline code
  text = text.replace(/(```[\s\S]*?```|`[^`\n]+`)/g, function (m) {
    codeStash.push(m);
    return 'MATHPROTECTCODE' + (codeStash.length - 1) + 'END';
  });

  // 2. Protect escaped currency dollar signs (\$)
  text = text.replace(/\\\$/g, 'MATHPROTECTCURRENCYDOLLAREND');

  // 3. Protect display math $$...$$
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, function (_m, expr) {
    mathStash.push({ display: true, expr: expr });
    return 'MATHPROTECTTOKEN' + (mathStash.length - 1) + 'END';
  });

  // 4. Protect inline math $...$
  text = text.replace(/\$((?:\\.|[^$\\\n])+)\$/g, function (_m, expr) {
    mathStash.push({ display: false, expr: expr });
    return 'MATHPROTECTTOKEN' + (mathStash.length - 1) + 'END';
  });

  // 5. Restore code blocks
  text = text.replace(/MATHPROTECTCODE(\d+)END/g, function (_m, i) {
    return codeStash[Number(i)];
  });

  data._mathStash = mathStash;
  data.content = text;
  return data;
}, 5);

hexo.extend.filter.register('after_post_render', function (data) {
  if (!data || !data.math || typeof data.content !== 'string') return data;

  const stash = Array.isArray(data._mathStash) ? data._mathStash : [];
  let html = data.content;

  html = html.replace(/MATHPROTECTTOKEN(\d+)END/g, function (_m, i) {
    const item = stash[Number(i)];
    if (!item) return '';
    const safe = escapeHtml(item.expr);
    if (item.display) {
      return '<div class="katex-display-raw">$$' + safe + '$$</div>';
    }
    return '<span class="katex-inline-raw">$' + safe + '$</span>';
  });

  html = html.replace(/MATHPROTECTCURRENCYDOLLAREND/g, '<span class="katex-skip">$</span>');

  data.content = html;
  return data;
}, 15);
