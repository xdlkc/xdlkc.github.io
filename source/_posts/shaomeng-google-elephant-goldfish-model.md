---
title: "Google 开源 Elephant-Goldfish Model：大象写规格，金鱼无记忆多阶段评审"
date: 2026-12-31 10:11:00
kind: repost
categories:
  - 转载
tags:
  - "AI编程"
  - "Code Review"
  - "Google"
author: "meng shao (@shao__meng)"
source_name: "X"
original_url: https://x.com/shao__meng/status/2130110455905648913
original_title: "Google 开源 Elephant-Goldfish Model：大象写规格，金鱼无记忆多阶段评审"
canonical_original: true
cover: /uploads/shaomeng-google-elephant-goldfish-model/cover.jpg
---

> 原作者：meng shao (@shao__meng)｜原文：<https://x.com/shao__meng/status/2130110455905648913>（2026-12-08）

![封面：Google 开源 Elephant-Goldfish Model：大象写规格，金鱼无记忆多阶段评审](/uploads/shaomeng-google-elephant-goldfish-model/cover.jpg)

Google 开源的 Elephant-Goldfish Model：用「大象」带着项目上下文写设计规格，「金鱼」在无对话记忆下做多阶段评审

Elephant-Goldfish Model (EGM) 是一套给 coding Agent 用的插件，把 SDD 做成可安装的 Skills 与评审人格。口号是：Design with an elephant. Review with a goldfish. 理念来自 Dave Rensin 的文章；架构文档作者包括 Jim Quinn、Elise Ewing 与 Dave Rensin。

https://t.co/Hvcf4bfAzy

# 三个角色怎么分工

Elephant 带着项目上下文、需求和先前决策，探索问题并起草规格。Goldfish 只看文档和它引用的源码材料，不带更早对话，专门找未说清的假设、含糊需求和实现风险。你 拍板架构取舍、批准规格，再决定做什么。内置起草与设计评审主要面向软件规格；其他文档可用 /egm-review-loop 自选评审者与标准。Bootstrap 和 drift 报告面向软件代码库。

维护者自己写过一个对比两周仓库 star 增长的仪表盘设计，作者和起草 Agent 都觉得可以了；没有先前对话的评审者写出 11 条发现。例如计划用 npm run build 验收，但那次构建不会打包含变更的 Cloudflare Worker；只读文档的评审者又指出，某天有重复或无效采样时该用哪条 star 数——设计后来改成每天取最新有效样本。EGM 评审不替代代码审查和测试；自动化 PR 评审后来还抓到图表丢了标准操作、改了受保护样式表等问题。

# 主流程与八类 Skill

不用死跟全流程，按当前卡点选 Skill。主线大致是：
1. /egm-brainstorm： 澄清想法，再拉多视角 Goldfish 围攻假设，产出 concepts_brief.md。
2. /egm-draft： 把 brief 或笔记写成 design_draft.md，按节暂停等你反馈。
3. /egm-review： 用全新上下文的子 Agent 做多阶段评审。阶段产物包括 zoom out、comprehension、critic、implementation readiness 等报告，最后可合成 consolidated_review_report.md；完整五阶段至少会起大约 10 个评审子 Agent，耗时和 token 都不少。每阶段写完会停下来，由你决定继续、先改文档还是暂停。
4. 人审与实现： 用 /egm-resolve 消化发现，规格进 PR 给人看；通过后再让 Agent 按文档实现。已有设计、README 或 PR 计划也可以直接 /egm-review，不必先走完整起草。

Brainstorm 阶段还会起大约 7 个视角的 Goldfish 围攻假设。另外还有：/egm-bootstrap 自下而上给已有代码库补 README 上下文；/egm-drift-report 对照 docs/designs/ 与当前源码写差异报告，官方建议大约每周跑一次；/egm-lite 给小改动、改规格、重构和修 bug 的快车道；/egm-review-loop 按任务配置一组评审者。

架构文档把要解决的失败模式写得很直白：同一条长对话又访谈又设计又写码，容易自我证实幻觉；Agent 爱立刻改附近文件、跳过架构和复用；长文塞进聊天污染上下文；kickoff 规格随后漂移。所以 EGM 坚持 artifact-first：长产出都落成文件，规格进 docs/designs/，评审必须能开出 fresh subagent，宿主做不到就停，不强行同会话假评审。
