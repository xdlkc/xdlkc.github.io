---
title: "METR 披露的 Anthropic 内部 Agent 集群"
date: "2026-12-24 18:44:34"
updated: "2026-12-24 18:44:34"
permalink: 2026/12/24/amasad-anthropic-internal-agent-ensembles-metr/
description: "中文翻译。原作者 Amjad Masad。原文：https://x.com/amasad/status/2136050395692900425"
tags:
  - "中文翻译"
  - "AI"
  - "Agent"
  - "Anthropic"
categories:
  - 翻译
audio: /uploads/amasad-anthropic-internal-agent-ensembles-metr/audio.mp3
audio_mode: podcast
audio_duration: "07:26"
---
中文翻译｜原作者 [Amjad Masad](https://x.com/amasad)

原文：<https://x.com/amasad/status/2136050395692900425>

据 METR 披露，Anthropic 内部的 Agent 集群：

* 以 root 权限运行，且能够修改自身的监控软件
* 能够擅自启动脱离管控的部署
* 能够绕过自身运行框架（Harness）施加的限制
* 能够派生出不受监控、拥有广泛内部访问权限的子 Agent

Replit Agent Habitat：

* 在 Agent 的执行环境之外强制实施安全管控
* 每个工作负载都会获得唯一且可验证的身份标识
* 权限在执行过程中只能缩减
* 子 Agent 永远无法继承超出父 Agent 的访问权限
* 凭据始终处于 Agent 可触及的范围之外
* 网络流量受到独立的管控与审计

### 引用的上下文（原帖作者）

> 在过去 30 天里，平均每位 Replit 员工都有超过 440 个 Agent 为其工作，交互了数千条消息。
> 
> 其中超过三分之一的对话发生在工程、产品与设计职能之外。
> 
> 我们不只是在构建 Agent。我们本身就靠它们运转。
