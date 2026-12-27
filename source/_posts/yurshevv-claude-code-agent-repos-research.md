---
title: "7 个必备的 AI Agent 与 Claude Code 开源仓库"
date: "2026-12-05 00:54:26"
updated: "2026-12-05 00:54:26"
permalink: 2026/12/05/yurshevv-claude-code-agent-repos-research/
description: "中文翻译。原作者 yurshev。原文：https://x.com/yurshevv/status/2128895717314101508"
tags:
  - "中文翻译"
  - "AI"
  - "Agent"
  - "Claude Code"
  - "开源"
categories:
  - 翻译
audio: /uploads/yurshevv-claude-code-agent-repos-research/audio.mp3
audio_mode: podcast
audio_duration: "06:43"
---
中文翻译｜原作者 [yurshev](https://x.com/yurshevv)

原文：<https://x.com/yurshevv/status/2128895717314101508>

这简直是宝藏。上个月为了做一个业余项目，我花了整整 4 天人工啃完了 20 篇研究论文。昨天我克隆了 7 个 GitHub 仓库，把同样那堆论文丢进去，然后就去吃午饭了。45 分钟后回来，一个能跑的 Demo 已经出来了。

Anthropic 在他们交付的所有产品中都采用了“编排器-子 Agent”（orchestrator-subagents）模式。一个主控 Agent 读取你的任务，并行派生出 4 到 5 个执行 Agent，再将它们带回的结果合并。我原本 4 天的阅读量，就这样浓缩成了一顿午饭的工夫。

而你却还在 Fable 5.2 里一次只开一个对话框，让它“总结一下这份 PDF”。

这套完整的技术栈就是下面这 7 个公开仓库，全部免费：

1. anthropics/claude-code
Claude Code 本体。从 v2.1.198 版本起，子 Agent 默认并行运行。这就是核心引擎。
https://github.com/anthropics/claude-code

2. anthropics/claude-cookbooks
官方 Notebook 示例库，涵盖编排器-子 Agent 模式、异步多 Agent 以及托管 Agent。这就是 Anthropic 官方博客背后的原版代码。
https://github.com/anthropics/claude-cookbooks

3. anthropics/skills
Anthropic 自家团队加载到 Claude 中的 skills 技能目录。覆盖 PDF、文档、幻灯片、电子表格。让你的 Agent 从这里起步，而不是从一个空白对话框开始。
https://github.com/anthropics/skills

4. VoltAgent/awesome-claude-code-subagents
100+ 个专精不同领域的子 Agent，只需丢进 .claude/agents 目录即可直接启用。涵盖各类编程语言、框架、测试、DevOps 和数据领域。
https://github.com/VoltAgent/awesome-claude-code-subagents

5. crewAIInc/crewAI
53K+ Star。如果你想走基于角色、任务和工具的 Python 路线，这是目前最流行的多 Agent 框架。
https://github.com/crewAIInc/crewAI

6. langchain-ai/langgraph
28K+ Star。图编排、状态机、长时运行工作流。搭配 Claude 作为底层模型时衔接得非常干净利落。
https://github.com/langchain-ai/langgraph

7. modelcontextprotocol/servers
适配 Google Drive、Slack、Postgres、Puppeteer 的 20+ 个 MCP Server。将任意一个接入子 Agent，就能让它真正动手干活，而不只是空想。
https://github.com/modelcontextprotocol/servers

99% 的人会继续每月花 200 美元购买只讲其中某一个仓库的 AI 课程。而那 1% 的人今晚就会把它们 Fork 下来，并在本周把产品交付上线。

![视频封面图 1](/uploads/yurshevv-claude-code-agent-repos-research/img-01.jpg)

### 引用的上下文（@yurshevv）

> https://x.com/i/article/2115876743416258561
