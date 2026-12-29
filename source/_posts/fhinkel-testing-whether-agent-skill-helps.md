---
title: "测试 Agent Skill 是否真的有用"
date: "2026-12-02 01:48:29"
updated: "2026-12-02 01:48:29"
permalink: 2026/12/02/fhinkel-testing-whether-agent-skill-helps/
description: "中文翻译。原作者 Franziska Hinkelmann, PhD。原文：https://x.com/fhinkel/status/2127822156524290256"
tags:
  - "中文翻译"
  - "AI"
  - "Agent"
  - "评测"
categories:
  - 翻译
audio: /uploads/fhinkel-testing-whether-agent-skill-helps/audio.mp3
audio_mode: podcast
audio_duration: "07:10"
---
中文翻译｜原作者 [Franziska Hinkelmann, PhD](https://x.com/fhinkel)

原文：<https://x.com/fhinkel/status/2127822156524290256>

![封面图](/uploads/fhinkel-testing-whether-agent-skill-helps/img-01.jpg)

前几天，我问大家平时是如何测试新的 Agent Skill 和 MCP Server 的。大多数回复听起来都很耳熟。所有人都建议使用评测框架，但大家实际动手跑评测的程度却各不相同。理论上，人人都知道评测才是正解（就像对代码来说，集成测试显然是标准答案一样……）。但一旦要评测云端部署这类需要身份隔离、MCP 认证以及资源清理的复杂场景，事情就会变得非常棘手。Staff Engineer @vladkol 开源了我们在 Google 内部使用的一个 Skill——在内部，它是我们一套更大规模评测套件的一部分，专门用于评测面向 Google Cloud 的各类 Skill 和插件。

如果你想深入了解评测，可以先从本地入手，体验一下 Google 关于使用开源框架评测 Agent Skill 的 Codelab。它会在启用和不启用 Skill 的情况下分别运行本地 Docker 任务，以便你对比通过率和输出结果。

真实的云端任务要难得多，因为 Mock 会漏掉 IAM 权限传播延迟、API 错误以及残留资源等问题。Harbor（别和 CNCF 的同名容器镜像仓库搞混了！）是一个用于在容器环境中评测和优化 Agent 及模型的框架，Terminal-Bench 背后使用的正是它。

@vladkol 构建了一个 Skill，用来在真实的 Google Cloud 项目上安全地运行 Harbor 任务。Agent 永远看不到原始凭据。一个元数据服务器 Sidecar 会负责分发权限已缩减至你所选角色的 Token。这是一个独立于 Google Cloud 官方产品之外的开源社区项目。

你可以直接安装这个 Skill 并交由你的 Agent 代劳，也可以按照 SKILL.md 中列出的步骤手动执行。如果某次测试运行中途意外终止，兜底的安全网机制会将一切妥善关闭。可选的 Google 远程 MCP Server（如 Developer Knowledge、Cloud Run、Logging 等）均经过一个负责注入凭据的代理，因此每次运行时都可以按需开启或关闭。

了解到可以借助 Skill 轻松评测真实部署环境之后，下次往你的 Harness 中添加 Skill 时，你真正把评测落实到底的可能性是更大了，还是更小了？
