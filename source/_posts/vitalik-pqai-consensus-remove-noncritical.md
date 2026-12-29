---
title: "核心开发者一致同意在通往后量子（PQ）共识的道路上移除非关键组件"
date: "2026-12-10 23:38:03"
updated: "2026-12-10 23:38:03"
permalink: 2026/12/10/vitalik-pqai-consensus-remove-noncritical/
description: "中文翻译。原作者 vitalik.eth。原文：https://x.com/VitalikButerin/status/2131050822008263015"
tags:
  - "中文翻译"
  - "以太坊"
  - "后量子"
  - "Vitalik Buterin"
categories:
  - 翻译
audio: /uploads/vitalik-pqai-consensus-remove-noncritical/audio.mp3
audio_mode: podcast
audio_duration: "07:26"
---
中文翻译｜原作者 [vitalik.eth](https://x.com/VitalikButerin)

原文：<https://x.com/VitalikButerin/status/2131050822008263015>

在刚刚结束的 ACD（核心开发者会议）上，核心开发者一致同意从 H* 中移除非关键 EIP，为通过快速通道升级至 PQAI 共识扫清障碍。

我们还花了大量时间讨论该升级详细规范的首个重要提案： https://ethereum-magicians.org/t/the-fastest-path-to-pqai-consensus-pq-orbit/30718

问题所在：

* BLS 聚合已死，因为它不具备抗量子安全性
* 基于 leanVM 的 STARK 聚合尚不成熟，究竟何时才能成熟到足以在价值 2000 亿美元的网络上正式投入使用，仍存在很大不确定性（大家似乎都认同会在 2027 年，问题在于具体是哪个月）
* 未经聚合的基于哈希的签名体积很大，我们无法在每个 slot 处理约 100 万 / 32 = 3.2 万个这样的签名（如果我们只是简单直接地替换算法，就会面临这种情况）——那将意味着区块大小达到 64 MB

解决方案：

重启 2024 年提出的一个单 slot 最终性（Single-Slot Finality）构想——Orbit，并采用其大幅简化的版本。

如果验证者的 ETH 余额高于某个更高的最低门槛（例如设为 2048 ETH，或者采用动态机制，取余额最高的例如前 4000–8000 名），那么他们会像以前一样对每个区块进行见证（attest）。

否则，验证者仅在被随机选中时才进行见证。

这两类验证者都会继续获得与如今相近的奖励，且同样可被罚没（slashable）；经济最终性则仅来自第一组验证者。

小额质押者依然能够正常参与运行并获得奖励。链上开销得以封顶（例如按总计 8000 名验证者计算，每个 slot 约有 256 个，因此每个区块的签名开销约为 500 kB）。主要的缺点在于，经济最终性仅由一部分验证者提供。我个人认为这是一个可以接受的代价，我们现有的经济安全性远超实际所需。

这样做的收益在于，我们将有望在与执行层完全相同或非常接近的时间线上，让共识层也彻底实现 PQAI 安全（!!）。

规范定稿以及搭建 devnet 的工作已经启动。
