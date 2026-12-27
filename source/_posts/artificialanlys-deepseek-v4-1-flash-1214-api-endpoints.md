---
title: "28 个 API 端点上的 DeepSeek V4.1 Flash 1214"
date: "2026-12-23 06:10:55"
updated: "2026-12-23 06:10:55"
permalink: 2026/12/23/artificialanlys-deepseek-v4-1-flash-1214-api-endpoints/
description: "中文翻译。原作者 Artificial Analysis。原文：https://x.com/ArtificialAnlys/status/2135498344424452109"
tags:
  - "中文翻译"
  - "AI"
  - "DeepSeek"
  - "模型评测"
categories:
  - 翻译
audio: /uploads/artificialanlys-deepseek-v4-1-flash-1214-api-endpoints/audio.mp3
audio_mode: podcast
audio_duration: "07:19"
---
中文翻译｜原作者 [Artificial Analysis](https://x.com/ArtificialAnlys)

原文：<https://x.com/ArtificialAnlys/status/2135498344424452109>

DeepSeek V4.1 Flash 1214 现已上线来自 20 家服务商的 28 个 API 端点，各端点在单任务耗时（Time per Task）上相差最高约 10 倍，在单任务成本（Cost per Task）上相差最高约 34 倍。

@deepseek_ai 上周发布了 DeepSeek V4.1 Flash 1214，并以 MIT 许可证开放了模型权重。该模型总参数量为 552B（激活参数 16B），支持 1M token 上下文窗口，以及文本和图像输入。DeepSeek V4.1 Flash 1214 (max) 在 Artificial Analysis 智能指数（Intelligence Index v5.1）中得分为 38 分。

基准测试核心要点：
➤ 单任务耗时介于 3.6 分钟至 35.4 分钟之间，DeepSeek 官方第一方 API 为 17.2 分钟：@databricks (FAST) 耗时最短，速度约为 DeepSeek API 的 4.8 倍。紧随其后的是 @lithos_ai (ULTRA CHAT)（3.9 分钟）、@FireworksAI_HQ (ULTRAFAST)（4.4 分钟）、@inco_ai (FAST)（5.0 分钟）和 @baseten (FAST)（5.8 分钟）。

➤ 单任务成本介于 0.33 美元至 11.22 美元之间，DeepSeek API 为 0.97 美元：@makora_ai 价格最低，其次是 @SiliconFlowAI（0.34 美元），两者成本均约为 DeepSeek API 的三分之一。Fireworks (ULTRAFAST) 成本为 1.00 美元，Databricks (FAST) 为 7.23 美元，而 LithosAI (ULTRA CHAT) 最为昂贵，单任务成本达 11.22 美元。

➤ 缓存命中率介于 76% 至约 100% 之间，DeepSeek API 为 98%：28 个端点中有 17 个缓存了 99% 及以上的输入 token。Verda 的命中率最低，在输入和输出定价相同的情况下，其单任务成本达 4.36 美元，约为 DeepSeek API 的 4.5 倍。

![配图 1](/uploads/artificialanlys-deepseek-v4-1-flash-1214-api-endpoints/img-01.jpg)
