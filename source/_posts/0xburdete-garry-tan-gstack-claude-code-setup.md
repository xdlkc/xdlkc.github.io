---
title: "Garry Tan 开源了他的 Claude Code 配置方案（gstack）"
date: "2026-12-17 00:10:12"
updated: "2026-12-17 00:10:12"
permalink: 2026/12/17/0xburdete-garry-tan-gstack-claude-code-setup/
description: "中文翻译。原作者 Burdete。原文：https://x.com/0xBurdete/status/2133233238004957316"
tags:
  - "中文翻译"
  - "AI"
  - "Claude Code"
  - "开源工具"
categories:
  - 翻译
audio: /uploads/0xburdete-garry-tan-gstack-claude-code-setup/audio.mp3
audio_mode: podcast
audio_duration: "07:21"
---
中文翻译｜原作者 [Burdete](https://x.com/0xBurdete)

原文：<https://x.com/0xBurdete/status/2133233238004957316>

这简直太疯狂了。Y Combinator CEO Garry Tan 刚刚开源了他的 Claude Code 配置方案——靠这套方案，他在几周内就重新搭建了自己当年耗资 1000 万美元打造的初创项目，而且该项目在 GitHub 上的 Star 数已经超过了 Ruby on Rails：

“事实证明，让 Agent 真正干活的方式，和人类一直以来协作的方式如出一辙：组建一支有角色分工、有流程规范、有审查机制的团队。三周前我开发了 GStack，把这套机制写成了代码，如今它的 GitHub Star 数已经超过了 Ruby on Rails。

我基本上把当年自己的初创项目 Posterous 完整重做了一遍——而当年打造这个产品，足足花了 2 年时间、1000 万美元和 10 名工程师。现在的瓶颈根本不在于模型的智力。外层脚手架应该薄到极致：轻框架，重技能（thin harness, fat skills）。”

在不到 2 分钟的时间里，这位 YC CEO 解释了为什么原始编程模型容易跑偏并把代码搞崩，以及如何通过将单个 Agent 改造成具备专业技能的结构化团队来解决这个问题。

原始模型 → 代码跑偏 → 轻量框架（Thin Harness） → 专业技能（Specialist Skills） → 完整的 AI 工程团队

你不再需要 10 名工程师的团队和 1000 万美元的融资了。你只需要一个轻薄的框架（Harness），并在 Agent 周围配齐合适的技能（Skills）。

以下是把 Claude Code 打造成一支完整 AI 工程团队所需的全部工具与资源，完全免费：

GStack（Garry Tan 为 Claude Code 打造的开源 AI 工程团队）
http://github.com/garrytan/gstack

Conductor（可视化并行运行多个 Claude Code 与 GStack Agent）
http://conductor.build

Claude Code 文档与快速入门
http://docs.anthropic.com/en/docs/claude-code

Anthropic Skills（官方技能示例与规范）
http://github.com/anthropics/skills

Awesome Claude Code（社区 Skills、Hooks 与工作流合集）
http://github.com/hesreallyhim/awesome-claude-code

MCP（将你的 Agent 团队连接到 Gmail、GitHub 及各类应用）
http://modelcontextprotocol.io

开箱即用的 MCP Server
http://github.com/modelcontextprotocol/servers

Playwright MCP（让你的 QA Agent 在真实浏览器中点击并测试应用）
http://github.com/microsoft/playwright-mcp

E2B（面向并行编程 Agent 的云端沙箱）
http://github.com/e2b-dev/e2b

OpenHands（开源编程 Agent 平台）
http://github.com/OpenHands/openhands

构建高效 Agent（Anthropic 工程指南）
http://anthropic.com/engineering/building-effective-agents

多 Agent 研究系统（Anthropic 工程指南）
http://anthropic.com/engineering/multi-agent-research-system

所有这一切，成本都是 0 美元。

大多数人至今还在像带初级实习生一样，靠提示词指挥单个编程 Agent。而 YC CEO 刚刚以开源的形式，把一整支完整的工程团队直接交到了你手上。

想了解一个人如何将角色分工、技能和审查闭环串联进一套真正的 Agent 框架（Harness），请阅读下方指南 ↓

![视频封面图 1](/uploads/0xburdete-garry-tan-gstack-claude-code-setup/img-01.jpg)

### 引用的上下文（@0xPontiuz）

> https://x.com/i/article/2129200852183207937
