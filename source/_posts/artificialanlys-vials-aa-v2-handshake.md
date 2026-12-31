---
title: "与 Handshake AI 联合推出 VIALS-AA v2"
date: "2026-12-23 06:49:15"
updated: "2026-12-23 06:49:15"
permalink: 2026/12/23/artificialanlys-vials-aa-v2-handshake/
description: "中文翻译。原作者 Artificial Analysis。原文：https://x.com/ArtificialAnlys/status/2135507990325174478"
tags:
  - "中文翻译"
  - "AI"
  - "模型评测"
categories:
  - 翻译
audio: /uploads/artificialanlys-vials-aa-v2-handshake/audio.mp3
audio_mode: podcast
audio_duration: "06:40"
---
中文翻译｜原作者 [Artificial Analysis](https://x.com/ArtificialAnlys)

原文：<https://x.com/ArtificialAnlys/status/2135507990325174478>

我们与 Handshake AI 合作推出 VIALS-AA v2，新增 50 项私有任务，构成共 211 项任务的生命科学评测。

@joinHandshakeAI 的 VIALS 要求模型解读凝胶印迹、流式细胞术图谱、质粒图谱和系统发育树等科研图表资料，并从中分别得出具体的科学结论。

VIALS-AA v2 在现有 161 项公开任务集的基础上进行了扩展，新增了与 Artificial Analysis 独家共享的 50 项私有任务。私有任务集在子领域和问题类型上均与公开任务集保持一致。我们采用相同的核心得分指标（pass^3）汇总报告全部 211 项任务的总成绩，同时也分别报告模型在公开集和私有集上的评测结果。

核心要点：

➤ Gemini 4 Neon 以微弱优势领跑，前四名模型相差仅约 2 个百分点：Gemini 4 Neon 得分为 71%，GPT-6.3 Astra 以 70% 紧随其后，Claude Fable 5.2 和 Claude Sonnet 5.6 以 69% 并列；以上模型均采用各自的最高推理强度设置。

➤ 私有任务进一步拉大了领先模型与其他模型之间的差距：得分最高的 10 个模型在私有任务上的平均得分高出约 12 个百分点，而其余 14 个模型则平均低了约 1 个百分点。共有 6 个模型在私有集上得分更低，其中 DeepSeek V4.1 Flash 1017 (max) 和 Qwen4 Max 各自下降了约 10 个百分点。

➤ OpenAI 模型以少得多的工作量便取得了相应成绩：GPT-6.3 Astra 平均每项任务生成 3.6k 输出 token，进行 9 轮交互和 10 次工具调用，耗时 1.0 分钟。Claude Sonnet 5.6 消耗约 7 倍的输出 token，耗时不到 3 分钟；Gemini 4 Neon 消耗约 15 倍，耗时 8.0 分钟；Claude Fable 5.2 消耗约 20 倍，耗时 11.3 分钟。

感谢 @joinHandshakeAI 团队打造这一评测基准，并与我们合作将 VIALS-AA v2 独家带到 Artificial Analysis！

![配图 1](/uploads/artificialanlys-vials-aa-v2-handshake/img-01.jpg)
