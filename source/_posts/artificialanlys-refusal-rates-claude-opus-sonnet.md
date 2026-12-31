---
title: "Claude Opus 5.6 与 Sonnet 5.6 拒答率上升"
date: "2026-12-23 04:02:04"
updated: "2026-12-23 04:02:04"
permalink: 2026/12/23/artificialanlys-refusal-rates-claude-opus-sonnet/
description: "中文翻译。原作者 Artificial Analysis。原文：https://x.com/ArtificialAnlys/status/2135465918801084454"
tags:
  - "中文翻译"
  - "AI"
  - "Claude"
  - "模型评测"
categories:
  - 翻译
audio: /uploads/artificialanlys-refusal-rates-claude-opus-sonnet/audio.mp3
audio_mode: podcast
audio_duration: "06:40"
---
中文翻译｜原作者 [Artificial Analysis](https://x.com/ArtificialAnlys)

原文：<https://x.com/ArtificialAnlys/status/2135465918801084454>

在 Artificial Analysis 智能指数（Intelligence Index）中，Claude Opus 5.6 和 Sonnet 5.6 的拒答率均有所上升；但在 Artificial Analysis 编程 Agent 指数（Coding Agent Index）中，Opus 5.6 的拒答率有所下降。

我们在评测中会追踪模型拒绝执行任务的频率。发生这种情况时，要么由另一个模型代为回答（回退，fallback），要么本次尝试直接终止（拦截，blocked）。在最高强度（max effort）下，与 5.5 系列模型相比：

➤ 智能指数：Opus 从 3.0% 上升至 3.9%，Sonnet 从 0.3% 上升至 2.9%
➤ 编程 Agent 指数：Opus 从 8.8% 下降至 6.7%，Sonnet 从 4.5% 上升至 5.4%

这些拒答率独立于 Artificial Analysis 安全指数（Safety Index），后者用于测试模型如何响应有害请求和无害请求。

![配图 1](/uploads/artificialanlys-refusal-rates-claude-opus-sonnet/img-01.jpg)
