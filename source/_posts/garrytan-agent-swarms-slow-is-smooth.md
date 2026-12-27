---
title: "无论在 Agent 蜂群还是生活中：慢即是稳，稳即是快"
date: "2026-12-25 05:58:10"
updated: "2026-12-25 05:58:10"
permalink: 2026/12/25/garrytan-agent-swarms-slow-is-smooth/
description: "中文翻译。原作者 Garry Tan。原文：https://x.com/garrytan/status/2136219911873855935"
tags:
  - "中文翻译"
  - "AI"
  - "Agent"
  - "创业"
categories:
  - 翻译
audio: /uploads/garrytan-agent-swarms-slow-is-smooth/audio.mp3
audio_mode: podcast
audio_duration: "06:04"
---
中文翻译｜原作者 [Garry Tan](https://x.com/garrytan)

原文：<https://x.com/garrytan/status/2136219911873855935>

无论在 Agent 蜂群还是生活中：慢即是稳，稳即是快。

昨天我同时运行了 165 个编程 Agent 线程。今天，只有 24 个。

GBrain 合并的变更量丝毫不减：在相同的 17 小时内完成了 87 项变更（对比 86 项），而测试运行次数却减少了 69%（237 次 vs 775 次）。

昨天，我不得不砍掉 Agent 蜂群里的官僚主义，让我的软件工厂在运转方式上回归创始人模式。

截至今天，我当前的配置：

- 硬性上限：10 个活跃线程。
- 谁写的变更谁负责合入，不做交接。
- 有超过 10 项已完成的变更在排队等待？谁也不能开启新变更。
- 失控蜂群检测器：当 Agent 只烧 Token 却没有工作落地时，自动叫停新 Agent。即将加入 gstack。
- 更简短的指令：驱动我的 Agent 运行的页面从 27KB 精简到了 6KB。
- 删掉产出抵不上成本的 Skill：移除了 3 个，共 23,869 行。
- 仅在可能造成不可逆损害时，才增加额外的 AI 审查。
- particle-1 负责编写小型修复，Opus 只审阅一遍。前 3 项合入总成本不到 7 美元（YC 是 Particle 的投资方）。
- particle-1 负责埋头做调研，再由更强的模型阅读笔记。
- 日常常规工作对比测试 Sonnet 与设为 low 档的 Opus。3 天后出结果。

更多的 Agent 只是让人感觉快。更少的 Agent 交付了同样的产出，内耗更少，而且便宜得多。

对你来说，目前最前沿的实践是怎样的？
