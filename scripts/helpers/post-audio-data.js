const fs = require('node:fs');
const path = require('node:path');

function parseDurationToSeconds(durationStr) {
  if (!durationStr) return 0;
  const parts = String(durationStr).trim().split(':').map(Number);
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return 0;
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

function formatSeconds(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  if (hrs > 0) return `${hrs}:${mm}:${ss}`;
  return `${mm}:${ss}`;
}

const CONVERSATIONAL_FILLER_RE =
  /^(?:嗨[，,！!]|你好[，,！!]|欢迎收听|今天咱们|今天带大家|先\s*imagine|先想象一下|想象一下|那你可能会问|你可能会问|这事儿到底|好玩的地方就在|你想想看|如果答案是|有人会本能地|更扎心的是|先别被|最后一句话|好了[，,]|今天的分享就到|下期再见)|去\s*GitHub\s*搜/i;

function splitHighlightLead(rawPoint) {
  if (rawPoint && typeof rawPoint === 'object') {
    const lead = String(rawPoint.lead || rawPoint.title || '').trim();
    const body = String(rawPoint.body || rawPoint.detail || rawPoint.text || '').trim();
    const raw = lead && body ? `${lead}：${body}` : (body || lead);
    return { lead, body: body || raw, raw };
  }

  const raw = String(rawPoint || '').trim();
  if (!raw) return { lead: '', body: '', raw: '' };

  const match = /^([^：:。！？!?\n]{2,32})[：:]\s*(.+)$/.exec(raw);
  if (match && match[2].trim().length >= 12) {
    return {
      lead: match[1].trim(),
      body: match[2].trim(),
      raw
    };
  }
  return { lead: '', body: raw, raw };
}

function deriveHighlightsFromParagraphs(paragraphs) {
  if (!Array.isArray(paragraphs) || paragraphs.length === 0) return [];

  // Exclude opening greeting and closing sign-off paragraphs when enough paragraphs exist
  const slice = paragraphs.length >= 6
    ? paragraphs.slice(1, -1)
    : paragraphs;

  const candidates = [];
  for (const p of slice) {
    const sentences = String(p.text || '')
      .split(/(?<=[。！？!?])/)
      .map((s) => s.trim())
      .filter(Boolean);

    // Pick the most substantive declarative sentence in the paragraph
    let best = '';
    for (const sent of sentences) {
      if (sent.length < 24 || sent.length > 125) continue;
      if (/[？?]$/.test(sent)) continue;
      if (CONVERSATIONAL_FILLER_RE.test(sent)) continue;
      if (sent.length > best.length) {
        best = sent;
      }
    }
    if (best) candidates.push(best);
  }

  // Fallback if strict filtering left nothing
  if (candidates.length === 0) {
    for (const p of paragraphs) {
      const firstSentence = String(p.text || '')
        .split(/(?<=[。！？!?])/)[0]
        .trim();
      if (firstSentence.length >= 18 && firstSentence.length <= 120 && !CONVERSATIONAL_FILLER_RE.test(firstSentence)) {
        candidates.push(firstSentence);
      }
    }
  }

  if (candidates.length <= 5) return candidates;
  const targetCount = 5;
  const step = (candidates.length - 1) / (targetCount - 1);
  const picked = [];
  const seen = new Set();
  for (let i = 0; i < targetCount; i += 1) {
    const item = candidates[Math.round(i * step)];
    if (item && !seen.has(item)) {
      seen.add(item);
      picked.push(item);
    }
  }
  return picked;
}

function resolvePostAudioData(page, { rootDir = path.join(__dirname, '..', '..') } = {}) {
  if (!page || !page.audio) return null;

  const audioUrl = String(page.audio).trim();
  const relDir = path.posix.dirname(audioUrl.replace(/^\//, ''));
  const uploadsDir = path.join(rootDir, 'source', relDir);
  const scriptPath = path.join(uploadsDir, 'audio-script.txt');
  const metaPath = path.join(uploadsDir, 'audio-meta.json');

  let rawScript = '';
  if (fs.existsSync(scriptPath)) {
    try {
      rawScript = fs.readFileSync(scriptPath, 'utf8').trim();
    } catch {
      rawScript = '';
    }
  }

  let meta = {};
  if (fs.existsSync(metaPath)) {
    try {
      meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    } catch {
      meta = {};
    }
  }

  const totalSeconds = meta.duration_ms
    ? Math.round(Number(meta.duration_ms) / 1000)
    : parseDurationToSeconds(page.audio_duration || meta.duration);

  const rawParagraphs = rawScript
    ? rawScript.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean)
    : [];

  const totalChars = rawParagraphs.reduce((sum, p) => sum + p.length, 0) || 1;
  let cumulativeChars = 0;

  const paragraphs = rawParagraphs.map((text, index) => {
    const startRatio = cumulativeChars / totalChars;
    cumulativeChars += text.length;
    const endRatio = cumulativeChars / totalChars;
    const startSec = totalSeconds > 0 ? Math.floor(startRatio * totalSeconds) : 0;
    return {
      index,
      text,
      startRatio: Number(startRatio.toFixed(4)),
      endRatio: Number(endRatio.toFixed(4)),
      startSec,
      startTime: formatSeconds(startSec)
    };
  });

  const rawHighlights = Array.isArray(meta.highlights) && meta.highlights.length > 0
    ? meta.highlights
    : deriveHighlightsFromParagraphs(paragraphs);
  const highlightItems = rawHighlights
    .map(splitHighlightLead)
    .filter((item) => Boolean(item.raw));
  const highlights = highlightItems.map((item) => item.raw);

  return {
    mode: page.audio_mode || meta.mode || 'podcast',
    duration: page.audio_duration || meta.duration || '00:00',
    totalSeconds,
    voiceId: meta.voice_id || 'presenter_male',
    ttsModel: meta.tts_model || 'speech-2.8-hd',
    highlightsSource: meta.highlights_source || '',
    paragraphs,
    highlights,
    highlightItems
  };
}

if (typeof hexo !== 'undefined' && hexo.extend && hexo.extend.helper) {
  hexo.extend.helper.register('post_audio_data', function postAudioData(page) {
    return resolvePostAudioData(page);
  });
}

if (typeof hexo !== 'undefined' && hexo.extend && hexo.extend.filter) {
  hexo.extend.filter.register('server_middleware', function registerAudioRangeMiddleware(app) {
    const rootDir = path.join(__dirname, '..', '..');
    app.use((req, res, next) => {
      if (!req || !req.url) return next();
      const cleanPath = decodeURIComponent(req.url.split('?')[0]);
      if (!cleanPath.startsWith('/uploads/') || !/\.(mp3|mp4|m4a|wav)$/i.test(cleanPath)) {
        return next();
      }
      const filePath = path.join(rootDir, 'source', cleanPath.replace(/^\//, ''));
      if (!fs.existsSync(filePath)) return next();

      let stat;
      try {
        stat = fs.statSync(filePath);
      } catch {
        return next();
      }
      const total = stat.size;
      const contentType = /\.mp4$/i.test(cleanPath) ? 'video/mp4' : 'audio/mpeg';
      const range = req.headers && req.headers.range;

      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Type', contentType);

      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim());
        if (match) {
          const start = match[1] ? parseInt(match[1], 10) : 0;
          const end = match[2] ? Math.min(total - 1, parseInt(match[2], 10)) : total - 1;
          if (start >= 0 && start <= end && start < total) {
            res.statusCode = 206;
            res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
            res.setHeader('Content-Length', String(end - start + 1));
            if (req.method === 'HEAD') return res.end();
            return fs.createReadStream(filePath, { start, end }).pipe(res);
          }
        }
      }

      res.statusCode = 200;
      res.setHeader('Content-Length', String(total));
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(filePath).pipe(res);
    });
  }, 1);
}

module.exports = {
  parseDurationToSeconds,
  formatSeconds,
  splitHighlightLead,
  deriveHighlightsFromParagraphs,
  resolvePostAudioData
};
