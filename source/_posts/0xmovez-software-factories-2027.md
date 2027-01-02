---
title: "我对天发誓，2027 年如果你这样搭建自己的软件工厂，你将获得远超 90% AI 开发者的可怕优势"
date: 2027-01-02 10:48:00
kind: repost
categories:
  - 转载
tags:
  - "中文翻译"
  - "AI"
  - "智能体"
author: "Movez (@0xMovez)"
source_name: "X"
original_url: https://x.com/0xMovez/status/2138386783520112996
original_title: "i swear to God, if you build your Software Factories like this in 2027, you'll g"
canonical_original: true
audio: /uploads/0xmovez-software-factories-2027/audio.mp3
audio_mode: podcast
audio_duration: "07:20"
---

> 中文翻译（由 agy 译制）｜原作者：Movez (@0xMovez)｜原文：<https://x.com/0xMovez/status/2138386783520112996>（2026-12-30）

我对天发誓，2027 年如果你这样搭建自己的软件工厂，你将获得远超 90% AI 开发者的可怕优势

OpenAI 工程师分享了一套内部系统 + 20 个 GitHub 仓库，让你在一夜之间搭建起软件工厂

这是一套 5 层架构系统，能帮你组建一支全自主的智能体团队，每月省下 2 万美元：

• 第 1 层 → 规则（RULES）：

大多数智能体之所以失败，是因为代码仓库从未告诉过它们该如何工作：

→ 你在每次对话里反复解释同一件事

→ 智能体全靠猜测试命令

→ 明天你还得把同样的错误再修一遍

打开 Codex，粘贴下面这段话：

“为这个仓库编写 AGENTS.md。不要猜测命令：先实际运行，再把它写下来。添加一个 Factory（工厂）章节：一张工单、一个 worktree、一个 PR。如果遇到阻塞，将工单挂起并附上说明。”

接着把其余这些交给它：

→ agents.md - 智能体最先阅读的 README
https://t.co/eqVolms1if

→ harness-engineering - Ryan Lopopolo（前 OpenAI）的实战指南
https://t.co/hWQRThZFOp

→ openai-cookbook - 目标设定与修复循环的实战配方

https://t.co/fj5fhSyGOp

→ plugins - 将 Codex 连接到 GitHub、Linear 等工具
https://t.co/JRRBya9eZi

→ agent-scripts - Peter Steinberger 适用于所有仓库的共享规则与技能
https://t.co/bgmSMo5Pua

• 第 2 层 → 编排（ORCHESTRATE）：

别再像保姆一样守着聊天窗口了，去管理工单。粘贴下面这段话：

“你是工头。拆分工作，确保不会有两个构建者触碰相同的文件。将每张工单分配给一名构建者，并明确其负责的文件、对应的测试以及停止规则。只信证据，不信总结。工作最多打回两次，之后就将其挂起。”

→ GPT-6.3 Astra 负责规划与分派任务

→ GPT-6.2 Sol 负责构建，最多同时并行 6 个

→ GPT-6 Luna 负责整理队列

→ symphony - 盯紧你的任务看板，每张工单都会获得一次独立的 Codex 运行

https://t.co/0OQTTz1FdJ

更喜欢自己写代码组建团队？

→ Python https://t.co/raxHqjmFMz

→ TypeScript https://t.co/0Sm8Pm8r5P

想让一个智能体驱动另一个智能体？

→ acpx https://t.co/WzQP1lSHmR

• 第 3 层 → 构建（BUILD）：

一张工单、一个 worktree、一个独立沙箱。两个智能体挤在同一个文件夹里，只会互相破坏对方的工作

→ codex - 处于整个体系核心的编程智能体
https://t.co/ZhPLGkDu14

→ codex-universal - 在你本地机器上高度还原 Codex 云端运行环境
https://t.co/DIkb77grgS

→ crabbox - 供每个智能体运行测试的一次性沙箱
https://t.co/MofNyouPva

→ mcporter - 从 shell 直接调用任意 MCP 服务器
https://t.co/eb21dINY5r

• 第 4 层 → 审查（REVIEW）：

没有证据，“已完成”就毫无意义。在每次合并前粘贴下面这段话：

“这段代码不是你写的。阅读 diff、工单、测试输出和截图。如果涉及身份认证、计费、数据或数据迁移：立即停下，列出必须由人工核查的事项。否则予以批准，或返回确切的修复方案。”

→ Skills - 4 个只读智能体同时围攻你的 diff，由 Thomas Ricouard 开发
https://t.co/Qj96BIvLCC

→ codex-security - 在单个 diff 中发现并验证安全漏洞
https://t.co/B49rqowFEJ

→ openai-cua-sample-app - 像真实用户一样点击遍历你应用的智能体
https://t.co/osFbVtDyWE

→ oracle - 来自另一个模型的第二意见
https://t.co/bQdzrkY6LP

• 第 5 层 → 交付（SHIP）：

一觉醒来，你只需看一份报告：哪些已就绪、哪些已挂起、花了多少成本

→ codex-action - 让 Codex 在 GitHub Actions 中审查每一个 PR
https://t.co/bA23VS4Trg

→ clawsweeper - 梳理积压待办（backlog），只关闭有确凿证据的任务
https://t.co/TTL7z02doM

→ CodexBar - 显示你的额度上限，避免夜班跑到一半停摆
https://t.co/LmqaLNWZj6

只有你能按下合并按钮。在第 1 层和第 4 层跑通之前，先别开启夜间自动运行

• OpenAI 的实战成果：

5 个月产出约 1,000,000 行代码，手写代码为 0

一支起步时只有 3 名工程师的团队，合并了约 1,500 个 PR

每名工程师每天平均 3.5 个 PR

接入 Symphony 的前 3 周，部分团队落地合入的 PR 数量增长了 +500%

把这套配置发给 Codex，让它为你搭建专属的软件工厂

完整的软件工厂架构图见下方 ↓
