---
title: "Google 设计团队开源 DESIGN.md 与整套设计技能库"
date: 2026-12-04 08:26:48
kind: repost
categories:
  - 转载
tags:
  - "AI"
  - "设计"
  - "Google"
  - "Gemini"
author: "edisonZ"
source_name: "X"
original_url: https://x.com/ai_edisonZ/status/2128647170140336174
original_title: "Google 设计团队开源 DESIGN.md 与整套设计技能库"
canonical_original: true
audio: /uploads/ai-edisonz-google-design-md-skills-library/audio.mp3
audio_mode: podcast
audio_duration: "07:14"
---
卧槽……Google 设计团队居然把这套压箱底的 DESIGN.md 和整套设计技能库全放出来了

这一套直接塞进 Gemini 4 Neon / Antigravity，前端和动效水平瞬间拉到顶级 UI 工作室级别。

真别谢我。
你甚至不用自己学，直接把这条推文甩给你的 Antigravity，就能一步到位：

规范、Skill、提示词、网页动效、生图、视频，全齐了 👇

【01 先立规矩 · 让 AI 懂你的审美】

1 → DESIGN.md 规范
告诉 AI 你的品牌配色、字体、间距和组件标准
https://github.com/google-labs-code/design.md/blob/main/docs/spec.md

2 → Atmospheric Glass 官方案例
Google 官方写好的完整 DESIGN.md，直接抄作业改
https://github.com/google-labs-code/design.md/blob/main/examples/atmospheric-glass/DESIGN.md

3 → /extract-design-md（必装）
丢进任意网站链接或代码，自动反推出一份 DESIGN.md
https://github.com/google-labs-code/stitch-skills/tree/main/plugins/stitch-design/skills/extract-design-md

【02 写页面与动效 · 告别廉价 AI 味】

4 → /gemini-frontend-design（必装）
Google 官方前端设计 Skill，评委盲测 75% 胜率碾压常见方案
https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design

5 → /enhance-prompt
把你一句模糊想法，自动扩写成专业级设计提示词
https://github.com/google-labs-code/stitch-skills/tree/main/plugins/stitch-utilities/skills/enhance-prompt

6 → /modern-web-guidance
Chrome 官方现代前端指南：页面过渡、滚动动画、现代 CSS
https://github.com/GoogleChrome/modern-web-guidance

【03 上线前验收 · 干掉低级 UI 硬伤】

7 → /a11y-debugging
Chrome DevTools 官方技能，自动查对比度、触控热区和键盘焦点
https://github.com/ChromeDevTools/chrome-devtools-mcp/tree/main/skills/a11y-debugging

【04 补素材 & 练内功 · 按需取用】

8 → Nano Banana 指南
Google 官方 AI 生图提示词公式
https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana

9 → Veo 3.1 指南
Google 官方 AI 视频提示词公式
https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1

10 → Google AI 时代视觉升级
官方拆解十年来最大一次品牌视觉迭代思路
https://design.google/library/google-ai-era-visual-identity

11 → Learn Responsive Design
http://web.dev 官方响应式多端适配课程
https://web.dev/learn/design

别让 AI 再凭感觉瞎画前端了。
先收藏，直接甩给你的 Antigravity 或 Claude Code，去做一个真正让人愿意滑下去的页面。

### 引用原帖（edisonZ @ai_edisonZ）

> 很多人试过 Antigravity，但其实连它一半的能力都没用出来。
> 
> 想把 Gemini 4 Neon 真正跑满，核心全在这三招：
> - 日常开 Orchestrator，让大小模型自动接力省配额
> - 大活开 /swarm 并行加异构质检，顺手用 Subagent 调本地 Codex
> 
> 附可直接放进项目的实战配置： https://x.com/i/article/2127294941781274624

> 原帖链接：<https://x.com/ai_edisonZ/status/2127305248041754920>
