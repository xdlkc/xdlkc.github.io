---
title: "OpenAI 的 GPT-Ada 让 AMD MI355X 在内核优化上击败 NVIDIA"
date: "2026-12-22 00:17:53"
updated: "2026-12-22 00:17:53"
permalink: 2026/12/22/semianalysis-gpt-ada-amd-mi355x-beats-nvidia/
description: "中文翻译。原作者 SemiAnalysis。原文：https://x.com/SemiAnalysis_/status/2135047112945459497"
tags:
  - "中文翻译"
  - "AI"
  - "AMD"
  - "OpenAI"
  - "芯片"
categories:
  - 翻译
audio: /uploads/semianalysis-gpt-ada-amd-mi355x-beats-nvidia/audio.mp3
audio_mode: podcast
audio_duration: "08:59"
---
中文翻译｜原作者 [SemiAnalysis](https://x.com/SemiAnalysis_)

原文：<https://x.com/SemiAnalysis_/status/2135047112945459497>

🚨🚨突发新闻🚨🚨 OpenAI 的 GPT-Ada 刚刚让 AMD MI355X 在每美元 Token 产出（tokens/$）上击败了目前最佳的公开 NVIDIA GB300 NVL72 实现方案，领先优势最高达 2.09 倍！

不过对 AMD 来说不幸的是，GPT-Ada 同样懂得如何优化 NVIDIA GPU。

在 500 tok/s/user 的速率下，GPT-Ada 的单 GPU 吞吐量达到了目前最佳公开 GB300 实现方案的 4.64 倍，在 tokens/$ 上甚至以 2.14 倍的优势击败了目前最佳的公开 Vera Rubin NVL72 技术栈。

据 OpenAI 估算，在承载相同流量的情况下，原本 1 亿美元的硬件账单最低可缩减至 2800 万美元，具体取决于目标生成速度。

我们在 SemiAnalysis AgentX 1.0 上对 @OpenAI 的 Kimi K3.1 Pro 结果进行了基准测试与验证。(1/5)🧵 
https://x.com/OpenAI/status/2135014448427565210

![配图 1](/uploads/semianalysis-gpt-ada-amd-mi355x-beats-nvidia/img-01.jpg)

### 引用的上下文（@OpenAI）

> 我们正通过全新计划 OpenAI Voyager 将 AI 的前沿拓展至实验室之外，让企业和研究人员能够获取实现下一次重大飞跃的 AI 能力，以攻克长期存在的难题，并达成以往不可能实现的成果。
> 
> 该计划的首款模型是 GPT-Ada。在早期测试中，它已经在多个领域展现出变革性的影响，包括：
> - 芯片设计
> - 内核优化
> - 软件工程
> - 动画与游戏开发
> - 物理工程
> - 预测与量化研究
> - 宇宙学
> - 粒子物理学
> ……以及更多领域。
> 
> 为了帮助合作伙伴在其最重要的项目上取得突破，我们将向他们开放新兴的 AI 能力，并与他们并肩合作，共同开发全新的能力。我们非常期待在众多现实应用场景中对其进行探索。
> 
> 我们以 19 世纪数学家 Ada Lovelace 的名字为 GPT-Ada 命名——她曾设想，一台专为算术而设计的机器有朝一日也能谱写音乐。她的探索精神体现了我们希望通过这款模型所加速推进的目标。
> 
> Voyager 建立在迭代部署的原则之上。随着研究的推进，我们将持续为 Voyager 合作伙伴带来新的模型与能力。我们将利用从这些合作中汲取的经验，尽可能快速、安全地推动面向所有人开放的模型不断演进。
> 
> https://openai.com/index/voyager
