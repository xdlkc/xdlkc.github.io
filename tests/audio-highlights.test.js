const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const ejs = require('ejs');
const { JSDOM } = require('jsdom');

const {
  splitHighlightLead,
  deriveHighlightsFromParagraphs,
  resolvePostAudioData
} = require('../scripts/helpers/post-audio-data');

const REPO_ROOT = path.join(__dirname, '..');

function read(relativePath) {
  return fs.readFileSync(path.join(REPO_ROOT, relativePath), 'utf8');
}

test('splitHighlightLead parses "核心命题：详细阐释" and post-audio-player.ejs bolds the lead', () => {
  const parsed = splitHighlightLead(
    '双层解耦架构：常驻 Router 层维护跨信道全局连续性，隔离 Worker 层专注并发执行。'
  );
  assert.equal(parsed.lead, '双层解耦架构');
  assert.equal(parsed.body, '常驻 Router 层维护跨信道全局连续性，隔离 Worker 层专注并发执行。');

  const plain = splitHighlightLead('这是一句没有冒号主题词的普通要点描述文本。');
  assert.equal(plain.lead, '');
  assert.equal(plain.body, '这是一句没有冒号主题词的普通要点描述文本。');

  const html = ejs.render(read('themes/evan/layout/_partial/post-audio-player.ejs'), {
    page: { audio: '/uploads/demo/audio.mp3', audio_mode: 'podcast' },
    post_audio_data: () => ({
      mode: 'podcast',
      duration: '06:30',
      totalSeconds: 390,
      paragraphs: [{ index: 0, text: '第一段字幕', startRatio: 0, endRatio: 1, startSec: 0, startTime: '00:00' }],
      highlights: [parsed.raw, plain.raw],
      highlightItems: [parsed, plain]
    }),
    url_for: (p) => p
  });

  const doc = new JSDOM(html).window.document;
  const items = [...doc.querySelectorAll('.post-audio-summary-item')];
  assert.equal(items.length, 2);

  const firstLead = items[0].querySelector('strong.post-audio-summary-lead');
  assert.ok(firstLead);
  assert.equal(firstLead.textContent, '双层解耦架构');
  assert.match(items[0].querySelector('.post-audio-summary-text').textContent, /常驻 Router 层/);

  assert.equal(items[1].querySelector('strong.post-audio-summary-lead'), null);
  assert.equal(items[1].querySelector('.post-audio-summary-text').textContent, plain.raw);
});

test('deriveHighlightsFromParagraphs filters out conversational podcast greetings, questions, and sign-offs', () => {
  const paragraphs = [
    { text: '嗨，欢迎收听本期的技术精读！今天咱们来聊一篇特别有意思的架构文章。' },
    { text: '那你可能会问了，这事儿到底难在哪儿？对编码智能体而言，现有代码库才是权重最大的隐式少样本上下文。' },
    { text: '先 imagine 一下周五晚上的崩溃场景。通过静态依赖图分析器锁死主进程与渲染进程目录边界，能在编译前拦截跨进程阻塞调用。' },
    { text: '如果答案是“能”，那它多半是水分。把七成算力预算投入自动化属性测试与形式化规约验证，才能吸纳概率模型的不确定性。' },
    { text: '单次内循环若只有八成可靠度，连续十步无人值守外循环叠加后的健康率就会坍缩至一成左右。' },
    { text: '好了，今天的分享就到这里，如果你感兴趣可以去 GitHub 搜仓库，我们下期再见！' }
  ];

  const derived = deriveHighlightsFromParagraphs(paragraphs);
  assert.ok(derived.length >= 3);
  for (const item of derived) {
    assert.doesNotMatch(item, /欢迎收听|你可能会问|imagine|如果答案是|下期再见|GitHub/);
  }
});

test('generate_audio.py --highlights-only invokes agy CLI + Gemini 4 Carbon with --json-schema and writes audio-meta.json', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-carbon-test-'));
  try {
    const postsDir = path.join(tmpDir, 'source', '_posts');
    const uploadsDir = path.join(tmpDir, 'source', 'uploads', 'demo-post');
    fs.mkdirSync(postsDir, { recursive: true });
    fs.mkdirSync(uploadsDir, { recursive: true });

    const postPath = path.join(postsDir, 'demo-post.md');
    fs.writeFileSync(
      postPath,
      [
        '---',
        'title: "Agent Harness 架构实验"',
        'date: 2026-12-21 10:00:00',
        'audio: /uploads/demo-post/audio.mp3',
        '---',
        '',
        '这里是关于双内核隔离与确定性事件日志重放的技术正文。'
      ].join('\n'),
      'utf8'
    );

    // Existing audio-meta.json without highlights
    const metaPath = path.join(uploadsDir, 'audio-meta.json');
    fs.writeFileSync(
      metaPath,
      JSON.stringify({ slug: 'demo-post', mode: 'podcast', duration: '06:12', cache_hash: 'abc12345' }, null, 2),
      'utf8'
    );

    // Mock `agy` binary verifying CLI flags (`--model gemini-4-carbon-high`, `--output-format json`, `--json-schema`)
    const fakeAgyPath = path.join(tmpDir, 'fake-agy');
    const argsRecordPath = path.join(tmpDir, 'agy-args.json');
    fs.writeFileSync(
      fakeAgyPath,
      `#!/usr/bin/env python3
import json, pathlib, sys
args = sys.argv[1:]
pathlib.Path(${JSON.stringify(argsRecordPath)}).write_text(json.dumps(args, ensure_ascii=False), encoding="utf-8")
assert "-p" in args
assert "--output-format" in args and args[args.index("--output-format") + 1] == "json"
assert "--model" in args and args[args.index("--model") + 1] == "gemini-4-carbon-high"
assert "--json-schema" in args
schema = json.loads(pathlib.Path(args[args.index("--json-schema") + 1]).read_text(encoding="utf-8"))
assert "highlights" in schema["properties"]
envelope = {
    "conversation_id": "conv-carbon-1",
    "status": "SUCCESS",
    "structured_output": {
        "highlights": [
            "1. **双内核职责解耦**: 运行时内核管理插件生命周期，持久事件日志负责恢复与投影派生。",
            "2. 确定性顺序提交：并行工具调用完成后按模型原始调用顺序落盘，保障跨机器重放一致性。",
            "3. 作用域绑定清理：将工具可见性与资源释放统一收敛至同一 Agent Scope，杜绝悬挂监听。",
            "4. 零边际成本静态门禁：优先使用目录边界与教学型 Lint 报错拦截反模式，替代冗长自然语言叮嘱。"
        ]
    }
}
print(json.dumps(envelope, ensure_ascii=False))
`,
      { encoding: 'utf8', mode: 0o755 }
    );

    execFileSync(
      'python3',
      [
        path.join(REPO_ROOT, 'tools', 'generate_audio.py'),
        postPath,
        '--repo',
        tmpDir,
        '--highlights-only',
        '--highlights-provider',
        'agy',
        '--agy-model',
        'carbon',
        '--agy-bin',
        fakeAgyPath,
        '--force'
      ],
      {
        encoding: 'utf8',
        env: { ...process.env, MINIMAX_API_KEY: '', MINIMAX_TOKEN: '' }
      }
    );

    const updatedMeta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    assert.equal(updatedMeta.duration, '06:12');
    assert.equal(updatedMeta.cache_hash, 'abc12345');
    assert.equal(updatedMeta.highlights_source, 'agy:gemini-4-carbon-high');
    assert.equal(updatedMeta.highlights.length, 4);
    // Leading numbering ("1. ") and markdown "**" should be stripped, ASCII ":" normalized to "："
    assert.equal(
      updatedMeta.highlights[0],
      '双内核职责解耦：运行时内核管理插件生命周期，持久事件日志负责恢复与投影派生。'
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('all live audio posts in source/uploads/*/audio-meta.json have high-density structured highlights', () => {
  const uploadsRoot = path.join(REPO_ROOT, 'source', 'uploads');
  const live = new Set(fs.readdirSync(uploadsRoot)
    .filter((d) => fs.existsSync(path.join(uploadsRoot, d, 'audio.mp3'))));

  // Sparse checkouts can omit large MP3s. Include those tracked paths as well
  // so the same metadata assertions cover every published narration.
  if (fs.existsSync(path.join(REPO_ROOT, '.git'))) {
    const tracked = execFileSync('git', ['ls-files', '-t', '-z', '--', 'source/uploads/*/audio.mp3'],
      { cwd: REPO_ROOT, encoding: 'utf8' });
    for (const entry of tracked.split('\0')) {
      const skipped = /^S source\/uploads\/([^/]+)\/audio\.mp3$/.exec(entry);
      if (skipped) live.add(skipped[1]);
    }
  }
  const slugs = [...live].sort();

  assert.ok(slugs.length >= 10, `expected at least 10 audio posts, found ${slugs.length}`);

  for (const slug of slugs) {
    const data = resolvePostAudioData({ audio: `/uploads/${slug}/audio.mp3` });
    assert.ok(data, `expected audio data for ${slug}`);
    assert.ok(
      data.highlights.length >= 4 && data.highlights.length <= 6,
      `expected 4..6 highlights for ${slug}, got ${data.highlights.length}`
    );
    for (const item of data.highlightItems) {
      assert.ok(
        item.lead.length >= 2 && item.lead.length <= 32,
        `expected structured lead ("核心命题：...") in ${slug}, got: ${item.raw}`
      );
      assert.ok(
        item.body.length >= 25,
        `expected substantive body in ${slug}, got: ${item.raw}`
      );
      assert.doesNotMatch(item.raw, /欢迎收听|下期再见|先\s*imagine/);
    }
  }
});
