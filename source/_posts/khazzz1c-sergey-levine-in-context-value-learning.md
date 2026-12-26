---
title: "Sergey Levine 论文笔记：上下文价值学习"
date: "2026-12-17 12:17:42"
updated: "2026-12-17 12:17:42"
permalink: 2026/12/17/khazzz1c-sergey-levine-in-context-value-learning/
description: "中文翻译。原作者 Chonghan Liu。原文：https://x.com/khazzz1c/status/2133416320825995517"
tags:
  - "中文翻译"
  - "AI"
  - "强化学习"
  - "论文解读"
categories:
  - 翻译
audio: /uploads/khazzz1c-sergey-levine-in-context-value-learning/audio.mp3
audio_mode: podcast
audio_duration: "06:22"
---
中文翻译｜原作者 [Chonghan Liu](https://x.com/khazzz1c)

原文：<https://x.com/khazzz1c/status/2133416320825995517>

读了 Sergey Levine 关于上下文价值学习（In-Context Value Learning）的新论文 https://arxiv.org/abs/2611.35388 ，老实说，这是目前梳理 RL 后训练三难困境最清晰的框架：PPO Critic vs GRPO vs In-Context Value。

本质上，所有方案都只是在以不同方式权衡偏差、方差和信用分配：

1. GRPO / MC rollout
理论上无偏，这也是为什么只要堆上超大 batch size，它的扩展效果就非常好。但代价是极其恐怖的方差，以及序列级的信用分配。哪怕你生成了一段长达 4000 token、堪称杰作的证明，只要在第 3999 个 token 处漏掉一个负号，整条轨迹都会遭到无差别的重罚。

2. 传统的 PPO Critic
通过 GAE 和自举（bootstrapping）实现了低方差，纸面上能做到 token 级。但在实践中，Critic 偏差和策略滞后会让你吃尽苦头。一旦 batch size 大到足以压平方差，Critic 的近似误差就会主导梯度噪声，悄无声息地把你的策略带下悬崖。

3. 上下文价值函数（In-Context Value Function）
把多条同源 rollout（sibling rollouts）及其奖励作为特权信息塞进上下文里。这样一来，模型不再需要靠权重去死记硬背你那不断变化的策略，因此偏差随之下降，准确度也会随着上下文中 rollout 数量的增加而提升。最妙的地方在于反事实的 token 级信用分配。你本质上是在让注意力机制在成功轨迹与失败轨迹之间玩“找不同”，无需人工标注就能获得 PRM 级别的粒度。

当然，RL 系统里没有免费的午餐。

这只是把“Critic 训练与泛化的头疼问题”换成了“长上下文 prefill 税”。当单条 CoT 本身就已经达到 8k 到 16k token 时，把 K 条 rollout 打包塞进同一个上下文窗口，意味着 prefill FLOPs 和 KV cache 马上就要成为你最爱的新瓶颈了。
