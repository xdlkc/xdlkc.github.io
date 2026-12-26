---
title: "对权重空间编程的批判"
date: "2026-12-23 02:30:14"
updated: "2026-12-23 02:30:14"
permalink: 2026/12/23/fchollet-indictment-of-weight-space-programming/
description: "中文翻译。原作者 François Chollet。原文：https://x.com/fchollet/status/2135442808186323028"
tags:
  - "中文翻译"
  - "AI"
  - "深度学习"
  - "François Chollet"
categories:
  - 翻译
audio: /uploads/fchollet-indictment-of-weight-space-programming/audio.mp3
audio_mode: podcast
audio_duration: "07:05"
---
中文翻译｜原作者 [François Chollet](https://x.com/fchollet)

原文：<https://x.com/fchollet/status/2135442808186323028>

这似乎是对权重空间编程的一次重大否定，因为：

1. 在维基百科其余部分上训练的 10-gram 模型，在 enwik8 上就能达到约 1.30 BPB，低于这里的 1.54 BPB。

2. 同样的 1 亿参数 Transformer 只需约 100–200 次 Muon 梯度更新就能达到 1.50 BPB 以下，在你的 MacBook 上几分钟就能完成，而成本大概只有下文做法的万分之一到十万分之一。

所以听起来，在对 Transformer 进行编程方面，梯度下降比当前最先进的大型推理模型（LRM）有效得多……就成本而言，要胜出约 4 到 5 个数量级。

### 引用的上下文（@ValsAI）

> 2023 年，Google DeepMind 的研究人员曾写道：“我们很可能永远无法编译出完备的语言模型。”
> 
> 200 个 GPT-Ada 实例在 73 小时内手工构建了一个 1 亿参数的语言模型。没有训练。没有梯度。甚至连 PyTorch 都没有安装。它手动设置了每一个权重。它在 enwik8 上的字节级困惑度为 2.91（1.54 bits/byte），击败了 gzip、PPMd 以及一个固定权重的 2013 年 LSTM。
> 
> 这些 Agent 将模型的语言回路接入其数学求解器中。它在 GSM8K 上的得分为 28.4%，在 HumanEval 上为 39%。
