# xdlkc.github.io

[English](./README.md) | 简体中文

**Evan Zhang**（AI 基础设施与 Agent 工程师 / 本地优先系统开发者）的个人技术博客源码仓库，涵盖开源项目、深度技术长文、AI 模型评测榜（`/models/`）与多行业新闻聚合看板（`/news/`），线上站点位于 **[https://xdlkc.github.io](https://xdlkc.github.io)**，基于 **Hexo 7.3** 与自定义 **`evan`** 主题构建。

---

## 主题与站点特性（`themes/evan`）

- **多套主题与调色板**（`theme-toggle.js`）：支持 `system`（跟随系统）、`light`（纸灰 Paper / 羊皮卷 Sepia / 极地蓝 Ocean）与 `dark`（极夜黑 Dark / 星云紫 Midnight），状态持久化在 `localStorage` 并在 `<head>` 中提前注入以减少首屏闪烁。
- **界面语言切换**（`lang-toggle.js`）：页首可切换全站中英文，并记住下次访问的选择。首页的文章时间线、新闻和项目区也可单独切换语言。文章保留原文。
- **文章音频播放器与同步文稿抽屉**（`_partial/post-audio-player.ejs`、`post-audio-player.js`）：支持 `podcast`（AI 语音精讲）与 `full`（全文朗读）模式，提供播放/暂停、`-15s`/`+15s` 快退快进、倍速切换、滚动实时字幕条，以及可展开的同步字幕段落与核心要点速览抽屉。
- **吸顶活跃大纲与阅读辅助**（`post.ejs`、`toc-scrollspy.js`、`reading-progress.js`、`reading-time-countdown.js`）：桌面端 `280px` 吸顶侧边大纲（窗口宽度低于 `1100px` 时自动切换为移动端折叠 `<details>` 大纲），支持滚动高亮定位、顶部阅读进度条与剩余阅读时间倒计时。
- **工程化阅读体验**：Mermaid v11 图表主题联动与点击放大、代码块语言标签/一键复制/折叠/行号切换、全站本地搜索（`site-search.js`）、快捷键帮助弹窗（`shortcut-help.js`）、打印友好样式、带 `rss.xsl` 样式表的 RSS 2.0 订阅以及随深浅主题同步的 Utterances 评论区。
- **首页与文章归档**。首页以最新原创开篇，按日期展示精选文章，并提供作者资料、开源项目和模型综合榜前五名的入口。站内搜索可查找文章和项目，归档支持分页以及按日期、分类和标签浏览。
- **模型对比**。单项榜中的 Artificial Analysis Intelligence Index v5.0.2 展示来源分数和推理档位。综合评测覆盖不足的模型列在「暂不排名」中，详情页提供已收录的评测、厂商资料和适用的 API 价格档位。
- **新闻看板**。首页默认展示一条最新新闻，可在 `_config.yml` 中修改 `news.home_limit` 调整条数。在 `/news/` 可按上海时区的日期、行业、主题和报道来源筛选精选、全部动态或热点榜。精选和全部动态按天分组，主题栏优先显示当前匹配数最多的八个主题，筛选结果可以加入书签。在日期和来源菜单中，可用方向键浏览、回车键选择、Esc 键关闭。

---

## 快速开始

### 环境要求

- Node.js `20+` 与 `npm`
- Python `3.10+`（可选，用于 `tools/publish_article.py` 与 `tools/generate_audio.py`）

### 安装依赖、预览与构建

```bash
npm install

# 本地预览（默认 http://localhost:4000/）
npx hexo server        # 或：npm run server

# 生成静态站点至 public/
npx hexo generate      # 或：npm run build

# 清理 Hexo 缓存与构建产物
npx hexo clean         # 或：npm run clean
```

---

## 内容发布与自动化工作流

### 从 Obsidian 同步发布文章

使用发布脚本将 Obsidian Markdown 草稿及其中引用的本地图片同步到 `source/_posts/`：

```bash
./tools/publish_article.py "<你的 Markdown 路径>" --date 2026-03-01 --slug your-slug
```

示例：

```bash
./tools/publish_article.py "~/Library/Mobile Documents/iCloud~md~obsidian/Documents/lkc/Openclaws/openclaw-templates-comparison-tech-memo.md" \
  --date 2026-03-01 \
  --slug openclaw-agent-architecture-tech-memo
```

`tools/publish_article.py` 会自动完成：

1. 提取首行 `# 标题`（或读取已有 front-matter `title` / `--title` 覆盖），并保留原稿中未冲突的 front-matter 元数据。
2. 写入规范化 Hexo front-matter 至 `source/_posts/<slug>.md`，保留正文原始标题层级。
3. 复制 Markdown 中引用的本地相对路径图片到 `source/uploads/<slug>/`，并改写为 `/uploads/<slug>/<文件名>`。
4. 可选生成 MiniMax 音频导读（`--with-audio`、`--audio-mode podcast|full`、`--voice-id ...`）以及可选提交推送（`--commit`、`--push`）。

#### 发布转载文章（`kind: repost` / `categories: [转载]`）

支持通过 `npx hexo new repost "<标题>"` 创建转载脚手架，或直接用 `publish_article.py --repost` 发布：

```bash
./tools/publish_article.py "<你的 Markdown 路径>" \
  --repost \
  --author "原作者" \
  --source-name "来源站点" \
  --original-url "https://example.com/original-post" \
  --repost-note "博主按：推荐理由与阅读批注" \
  --slug your-repost-slug
```

转载文章会自动行为如下：
- **首页分流**：不在首页精选与时间线出现，沉淀于 `/archives/`（支持 `全部 / 原创 / 译文 / 转载` 筛选）、`/categories/转载/` 与站内搜索（带 `转载` 徽章）。
- **正文署名与版权**：正文顶部自动渲染「来源信息卡」（原作者、来源、原文外链与可选「博主按」），文末渲染版权归属声明，RSS `<content:encoded>` 自动附带来源头。
- **SEO 与语音导读**：`<link rel="canonical">` 默认指向 `original_url`（可通过 `canonical_original: false` 或 `--no-canonical-original` 关闭），JSON-LD 自动写入原作者与 `isBasedOn`；推送后 CI 同样自动生成 MiniMax AI 语音导读，并在口播提示词中自动带入原作者与转载视角。

同步完成后执行 `npx hexo generate` 重新生成站点即可。

### 本地生成文章音频与 `agy + Carbon` 核心要点（`tools/generate_audio.py`）

通过环境变量或根目录 `.env` 中的 `MINIMAX_API_KEY`（或 `MINIMAX_TOKEN`，可选 `MINIMAX_API_HOST`），生成 `source/uploads/<slug>/` 下的 `audio.mp3`、`audio-script.txt` 与 `audio-meta.json` 并回写文章 front-matter：

```bash
npm run audio:generate -- source/_posts/your-slug.md
```

音频抽屉中的「核心要点速览」（`audio-meta.json` 的 `highlights`）默认优先调用本机已登录的 **Antigravity CLI（`agy`）+ `Gemini 4 Carbon`（`gemini-4-carbon-high`）** 通过 `--json-schema` 提炼 5 条 `「核心命题：机制取舍与论据」` 结构化要点（在无 `agy` 的云端 CI 环境则自动回退至 MiniMax LLM 生成）。也可在不重新合成 MP3 的情况下单独用 `agy + Carbon` 生成或刷新核心要点：

```bash
# 单篇文章生成 / 刷新核心要点（无需 MINIMAX_API_KEY）
npm run audio:highlights -- source/_posts/your-slug.md --highlights-provider agy --agy-model carbon --force

# 批量刷新全站所有已配音频文章的核心要点
npm run audio:highlights -- --all --highlights-provider agy --agy-model carbon --force
```

支持 `--mode podcast|full`、`--highlights-provider auto|agy|minimax|none`、`--agy-model carbon|gemini-4-carbon-high|gemini-4-carbon-medium`、`--highlights-only`、`--regenerate-highlights`、`--voice-id`、`--tts-model`、`--llm-model`、`--speed`、`--regenerate-script` 与 `--force`。

### 新闻摘要自动化

- `node tools/aihot-sync.js`（由 [.github/workflows/sync-aihot-news.yml](.github/workflows/sync-aihot-news.yml) 定时触发，需 Node.js `24+`）：直接复用引入至 [vendor/aihot/](vendor/aihot/) 的 AIHOT 无数据库核心模块（`content/sanitize.ts`、`lib/page-content.ts`、`industry/selection.ts`、`industry/prompts/`）与 `@mozilla/readability` + `linkedom` + `cheerio` + `sanitize-html`，抓取多类信源（`rss`/`atom`/`json`/`web`）与多行业分类（`AI`、`工程与开源`、`金融与政策`），抽取原网页完整图文正文，按分级门槛（`T1 >= 60`、`T2 >= 76`）调用 OpenAI 兼容模型生成答案前置中文摘要与可选正文中文翻译（默认使用 GLM 国内版 Token Plan：`https://open.bigmodel.cn/api/coding/paas/v4` 与 `glm-5.3-flash`，配置 `AIHOT_LLM_API_KEY` 或 `GLM_API_KEY`，可选 `AIHOT_LLM_BASE_URL` 与 `AIHOT_LLM_MODEL`），聚簇生成 `source/_data/news-hot.json` 热点榜并写入 `source/_data/news.json`（静态生成 `/news/` 三视图与 `/news/<id>/` 详情页）。支持 `--dry-run`、`--no-llm`、`--backfill-content`、`--rebuild-hot`、`--industry=...`、`--kind=...`、`--hours=72` 与 `--max-new=15`。
- 采集器轮流评估各行业的候选快讯，行业内优先评估 T1 信源，再按发布时间从新到旧排列。在默认 500 条容量下，每个行业优先保留最多 30 条已有快讯，余下名额按时间填充。macOS 本地同步脚本使用 `tmp/news-sync-worktree` 作为工作树，将信源轮询状态保存在 `tmp/news-sync-state.json`。
- `node tools/add-benchmark.js --id=<slug> --name="<名称>" --category="<分类>" --unit="%"`：在 `source/_data/benchmarks/` 下快速新增一个声明式评测基准 JSON 文件，[scripts/models.js](scripts/models.js) 构建时会自动发现并聚合渲染到 `/models/`（支持五大领域加权校准榜单、价格与上下文视图、帕累托性价比斩杀线、`¥ / $` 一键切换，以及联动 `/news/` 相关动态的静态 `/models/<slug>/` 模型详情页）。
- `node tools/sync-benchmarks.js`（由 [.github/workflows/sync-benchmarks.yml](.github/workflows/sync-benchmarks.yml) 每日定时触发）：自动同步公开基准（`SWE-bench Verified`、`LiveCodeBench`）以及 OpenRouter 实时 API 价格与上下文窗口至 `source/_data/models-catalog.json`。支持 `--dry-run` 与 `--bench=swe-bench-verified,livecodebench,openrouter-catalog`。
- `npm run news:digest`（`tools/generate-news-digest.js`）：基于 `source/_data/news.json` 生成每日新闻摘要文章。
- `tools/update-news-hourly.js`：抓取国内外公开资讯源并按 URL 与标题时间去重写入 `source/_data/news.json`。

---

## 测试

`tests/` 目录（超过 `200` 个测试文件）覆盖文章布局、TOC 滚动定位、音频播放器控制、主题/语言切换、RSS 生成与交互行为，包含 Jest 用例与基于 Node 原生 `node:test` 的用例：

```bash
# 运行 package.json 配置的 Jest 测试套件
npm test

# 运行基于 Node 原生 node:test 的布局与 UI 回归测试
node --test tests/article-layout.test.js tests/ui/*.test.js
```

---

## 目录结构

- [\_config.yml](_config.yml)：Hexo 主配置文件（站点 URL、`evan` 主题、Utterances 评论、RSS）
- [DEV.md](DEV.md)：主题样式踩坑记录（代码块双容器问题与表格宽度规范）
- `source/_posts/`：已发布文章 Markdown 源码
- `source/uploads/`：文章图片与音频资源
- `source/_data/`：站点结构化数据（含 `news.json` 与 `aihot-sources.json`）
- `themes/evan/`：自定义 Hexo 主题（`layout/`、`source/css/`、`source/js/`、[themes/evan/\_config.yml](themes/evan/_config.yml)）
- `scripts/`：Hexo 辅助脚本、过滤器、RSS 增强、搜索索引与站点地图生成器
- `tools/`：发布、音频生成与新闻采集脚本（[publish\_article.py](tools/publish_article.py)、[generate\_audio.py](tools/generate_audio.py)、[auto\_generate\_audio.py](tools/auto_generate_audio.py)、[aihot-sync.js](tools/aihot-sync.js)、[generate-news-digest.js](tools/generate-news-digest.js)、[update-news-hourly.js](tools/update-news-hourly.js)）
- `tests/`：布局、UI、RSS 与交互回归测试集合
- `video/`：配套 Remotion 视频工程（[video/README.md](video/README.md)）
- [.github/workflows/deploy.yml](.github/workflows/deploy.yml) 与 [.github/workflows/sync-aihot-news.yml](.github/workflows/sync-aihot-news.yml)：GitHub Pages 自动构建部署与 AIHOT 定时精选新闻同步工作流

---

## 部署

推送到 `master` 或 `main` 分支（或手动触发 `workflow_dispatch`）后，[.github/workflows/deploy.yml](.github/workflows/deploy.yml) 会依次执行：

1. 若仓库 Actions Secrets 中配置了 `MINIMAX_API_KEY`，[tools/auto\_generate\_audio.py](tools/auto_generate_audio.py) 会自动检查本次新增或修改的 `source/_posts/` 文章（自动跳过 `test-*`、`news-midday-summary-*`、已有 `audio` 字段或设置 `skip_audio: true` 的文章），生成播客导读音频并自动提交回当前分支；也支持通过 `workflow_dispatch` 的 `post` 与 `force_audio` 参数手动指定单篇文章补生成或重生成。
2. 在 Node.js 20 环境安装依赖、执行 `npx hexo generate` 构建 `./public`，并自动发布至 GitHub Pages。
