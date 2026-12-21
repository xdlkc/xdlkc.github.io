# AGENTS.md — `xdlkc.github.io` 仓库 Agent 协作与发文指南

本仓库是 **Evan Zhang** 的个人技术博客源码（基于 **Hexo 7.3** + 自定义主题 **`themes/evan`**），部署于 GitHub Pages（`master` 分支推送后由 `.github/workflows/deploy.yml` 自动构建发布）。

当用户要求任何 AI Agent（Claude Code、Codex、OpenClaw、Hermes、Antigravity 等）在本仓库**发布、同步或修改文章**时，请严格遵循以下约定。

---

## 1. 三类文章来源规范（原创 / 译文 / 转载）

站点通过 `scripts/helpers/post-origin.js` 自动区分三类文章，决定首页曝光、正文署名卡、SEO Canonical 与 AI 语音导读视角：

| 类型 | 适用场景 | 识别条件（满足任一即可） | 首页展示 | SEO Canonical 默认 | AI 语音导读 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **原创 (`original`)** | 博主本人撰写的技术长文与实践手记 | 默认（未命中译文/转载条件） | 展示（主打卡片 + 时间线） | 本站文章 URL | 自动生成 |
| **译文 (`translate`)** | 海外博客 / 推文 / 论文的中文翻译 | `kind: translate` 或 `categories: [翻译]` 或 `tags` 含 `中文翻译` / `Translate` | **不展示**（仅在归档/分类/搜索） | 本站文章 URL | 自动生成（译文分享视角） |
| **转载 (`repost`)** | 经授权或出于学习归档全文转载的第三方文章 | `kind: repost` 或 `categories: [转载]` 或 `tags` 含 `转载` / `Repost` | **不展示**（仅在归档/分类/搜索） | **指向 `original_url` 原文** | 自动生成（转载共读视角） |

---

## 2. 发布「转载」文章的标准做法

### 方式 A：使用发布脚本一键导入（推荐）

如果手头已有外部 Markdown 草稿（如 Obsidian 笔记或抓取整理的 `.md` 文件，支持自动拷贝本地相对路径图片到 `source/uploads/<slug>/`）：

```bash
./tools/publish_article.py "<草稿.md>" \
  --repost \
  --slug "<english-kebab-slug>" \
  --date YYYY-MM-DD \
  --author "<原作者名称>" \
  --source-name "<来源站点或公众号名称>" \
  --original-url "<原文完整 http(s) 链接>" \
  --repost-note "<可选：博主按 / 推荐理由>" \
  --tag "<标签1>" --tag "<标签2>" \
  --commit --push
```

> 说明：`--push` 会自动探测本机 `127.0.0.1:6789` 代理；若本机代理未开启（如在云端沙盒或直连环境），会自动回退为直连 `git push origin master`，也可显式传 `--no-proxy` 或 `--proxy http://...`。

### 方式 B：直接写入 `source/_posts/<slug>.md`

若由 Agent 直接生成 Markdown 文件，请写入 `source/_posts/<slug>.md`（文件名必须使用英文小写 kebab-case slug），Front-matter 模板如下：

```yaml
---
title: "文章标题"
date: 2026-12-21 10:00:00
kind: repost
categories:
  - 转载
tags:
  - Agent
  - Architecture
author: "原作者姓名或团队"
source_name: "来源站点 / 公众号名称"
original_url: https://example.com/original-article
original_title: "Original Title（可选）"
license: "经授权转载 / CC BY 4.0（可选）"
repost_note: "推荐理由或阅读批注（可选，会渲染在正文顶部的『博主按』卡片中）"
canonical_original: true
---

（此处直接写正文即可，**无需**在 Markdown 开头重复手写“原作者 / 原文链接”引用块，`themes/evan/layout/post.ejs` 会在正文顶部自动渲染统一的「来源信息卡」，并在文末自动渲染转载版权声明。）
```

### 资源与语音注意事项

1. **图片资源**：文章引用的本地图片统一放在 `source/uploads/<slug>/<filename>`，Markdown 中使用绝对路径 `![alt](/uploads/<slug>/<filename>)`。
2. **AI 语音导读与「核心要点速览」（`agy + Carbon`）**：
   - **默认开启**：**不要**给普通转载文章加 `skip_audio: true`（除非用户明确要求不生成音频）。推送到 `master` 后，GitHub Actions 中的 `tools/auto_generate_audio.py` 会自动调用 MiniMax 生成播客导读 MP3 并回写 `audio` / `audio_mode` / `audio_duration`。
   - **核心要点速览（`highlights`）优先由 `agy` + `Gemini 4 Carbon` 生成**：
     - 本机装有并已登录 `agy` CLI 时，`publish_article.py` 与 `generate_audio.py` 会默认调用无头模式 `agy -p ... --model gemini-4-carbon-high --output-format json --json-schema ...`，将 5 条 `「核心命题：机制取舍与论据」` 结构化要点写入 `source/uploads/<slug>/audio-meta.json`（GitHub Actions 后续合成 MP3 时会自动保留该 `highlights`）。
     - 单独用 `agy + Carbon` 生成或强制刷新某篇（或全部）音频文章的核心要点（无需重跑 TTS）：
       ```bash
       npm run audio:highlights -- source/_posts/<slug>.md --highlights-provider agy --agy-model carbon --force
       # 或批量刷新全部带音频文章：
       npm run audio:highlights -- --all --highlights-provider agy --agy-model carbon --force
       ```
   - 若本机已配置 `MINIMAX_API_KEY` 且希望本地一次生成音频 + 核心要点，可运行：`npm run audio:generate -- source/_posts/<slug>.md`。

---

## 3. 发布前本地验证命令

修改或新增文章、模板、脚本后，建议在提交前执行：

```bash
# 1. 验证 Hexo 静态构建无报错
npx hexo generate

# 2. 若修改了主题模板、Helper 或脚本，运行回归测试
node --test tests/repost-support.test.js tests/audio-highlights.test.js tests/article-layout.test.js tests/lang-toggle.test.js
```
