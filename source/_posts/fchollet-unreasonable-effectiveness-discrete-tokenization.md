---
title: "离散分词不可思议的有效性"
date: "2026-12-23 10:53:08"
updated: "2026-12-23 10:53:08"
permalink: 2026/12/23/fchollet-unreasonable-effectiveness-discrete-tokenization/
description: "中文翻译。原作者 François Chollet。原文：https://x.com/fchollet/status/2135569365575844226"
tags:
  - "中文翻译"
  - "AI"
  - "深度学习"
  - "François Chollet"
categories:
  - 翻译
audio: /uploads/fchollet-unreasonable-effectiveness-discrete-tokenization/audio.mp3
audio_mode: podcast
audio_duration: "06:17"
---
中文翻译｜原作者 [François Chollet](https://x.com/fchollet)

原文：<https://x.com/fchollet/status/2135569365575844226>

离散分词不可思议的有效性，是神经语言模型的一大未解之谜。

Transformer 相当擅长学习各种模式，所以你自然会觉得它应该能从原始字节序列中学习，对吧？当然，它确实可以；但在实践中，其他条件完全相同的情况下，要达到给定的 BPB，从字节学习所需的算力是从 Token 学习的 7 到 10 倍。

考虑到分词本身如此简单，这个差距着实惊人。基于信息论规则将数据切分为离散符号（而非学习得到的向量），这其中确实有某种神奇之处。

那么如果……这一神奇的原理可以推广到……第一层之外呢？🤔
