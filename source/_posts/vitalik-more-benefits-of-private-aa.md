---
title: "隐私账户抽象的更多优势"
date: "2026-12-22 23:15:31"
updated: "2026-12-22 23:15:31"
permalink: 2026/12/22/vitalik-more-benefits-of-private-aa/
description: "中文翻译。原作者 vitalik.eth。原文：https://x.com/VitalikButerin/status/2135393806660833338"
tags:
  - "中文翻译"
  - "以太坊"
  - "隐私"
  - "Vitalik Buterin"
categories:
  - 翻译
audio: /uploads/vitalik-more-benefits-of-private-aa/audio.mp3
audio_mode: podcast
audio_duration: "07:09"
---
中文翻译｜原作者 [vitalik.eth](https://x.com/VitalikButerin)

原文：<https://x.com/VitalikButerin/status/2135393806660833338>

隐私账户抽象（Private AA）的更多优势：

* 完全隐藏你的账户策略，包括你使用的是单签还是多签、哪些签名者处于活跃状态、采用的是 leanSPHINCS 还是基于格（lattice-based）的方案等等
* 守护人无法看到你资产的社交恢复
* 无论你的策略有多复杂，都能享受超低的 Gas 成本（使用 leanPCS 约为 20-40k，最终使用 leanSTARK 或许只需 5k）
* 这也是一个契机，让同一把密钥也能控制参与该机制的 L2 上的账户与票据（notes）

同时兼顾强大的隐私性、安全性与用户体验。

值得注意的是，这只是在 EIP-8141 和 EIP-8288 之上顺理成章的附加扩展，正是这两项提案的通用性让你能够直接做到这一点（从技术上讲，你还需要稍微调整一下近期根的处理，将状态根存入缓冲区以使其对 8141 mempool 友好，但仅此而已）。

### 引用的上下文（@VitalikButerin）

> 隐私账户抽象将在 I*（当 EIP-8288 到来时）成为可能。
> 
> https://ethresear.ch/t/private-account-abstraction/26517
> 
> 位于同一位置的一套策略，即可控制你所有的以太坊账户以及（兼容的）隐私协议票据——因此，举例来说，你可以让自己的主多签控制你所有的 Tornado/PP/RG 票据（如果这些协议实现兼容），并且只需一次操作就能为你所有的资产更换密钥，而全程不会将你的各个账户与票据彼此关联起来。
> 
> 同时兼顾强大的隐私性、安全性与 UX——当然还有极低的 Gas 成本与 PQAI 特性。
> 
> ERC 草案（WIP）：
> 
> https://github.com/ethereum/ERCs/pull/2413
> 
> （与 @ncsgy 合作完成）
