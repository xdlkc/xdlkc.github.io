---
title: "模型越聪明、任务时间越长：重新思考 Claude Code 协作与验收方式"
date: 2027-01-01 10:21:00
kind: repost
categories:
  - 转载
tags:
  - "AI"
  - "智能体"
  - "Claude Code"
author: "宝玉 (@dotey)"
source_name: "X"
original_url: https://x.com/dotey/status/2134211770386407852
original_title: "模型越聪明、任务时间越长：重新思考 Claude Code 协作与验收方式"
canonical_original: true
cover: /uploads/dotey-rethinking-claude-code-best-practices/img-01.jpg
---

> 原作者：宝玉 (@dotey)｜原文：<https://x.com/dotey/status/2134211770386407852>（2026-12-19）

模型越聪明，任务时间也越来越长，Claude Devs 的这篇文章就是讲模型变聪明后，我们要怎么调整与模型协作的方式。

最根本性的变化就是不再依赖于提示词，不需要再加很多“必须…”、“绝不允许…”这样的提示词，也不需要一直盯着 AI 干活，重点要放在搭建安全护栏和自动验收上面，把主要精力放到两头：
1. Agent  开始干活前要设定清楚验收标准和边界
2. Agent 干完后要按照风险高低把关验收

这篇文章是 Anthropic 负责 Claude Code 开发者关系的 Lydia Hallie 前些天的一期演讲视频整理而来的，她分享了一些很实用的经验：

1. 规则不要依赖提示词，改用配置和程序拦截

项目说明（如 CLAUDE.md）只留代码里看不出的背景和测试命令，删掉目录介绍与“务必/严禁”等口头要求。思考深度直接调模型参数，发版等固定步骤单独存成按需读取的 Skill。

必须遵守的规则直接写进工具配置：在设置文件（settings.json）和系统沙箱里禁读密码文件、禁删未保存代码，用自动脚本（Hooks）在交差前跑检查，并在 GitHub 设好检查流水线（CI）与关键文件审批人。

![配图 1](/uploads/dotey-rethinking-claude-code-best-practices/img-01.jpg)

2. 开启自动审批，长任务放进云端独立环境跑

日常操作开启自动审批（Auto mode），在全局配置里写明信任的代码库和域名。按“做错一次能不能撤回”划分权限：能退回的代码改动直接放行，删数据、推生产环境等收不回来的动作加进权限黑名单。

耗时几小时的任务直接放到云端环境里跑，只开放必要的域名白名单，外部接口密钥交给云端后台代填，不让 AI 直接接触明文密钥。

3. 写代码前先让 AI 写验收测试，人审完标准再开工

动手改代码前，先让 AI 站在真实用户视角写好验收测试，并备好一份启动应用自检的操作说明（verify Skill）。

人花几分钟审完测试后提交，把测试目录设为禁止 AI 修改。接着再让 AI 写代码，靠交差前的自动脚本跑测试验收，不过就打回重改（设最多重试 3 次）。

![配图 2](/uploads/dotey-rethinking-claude-code-best-practices/img-02.jpg)

4. Agent 写完后另开新会话审代码，真人按风险分级把关

代码提交后另开一个全新的 AI 会话专门挑错，再交回原会话修改。仓库里放一份简短的审阅说明（REVIEW.md），写明核心故障红线，并规定排版命名等小毛病最多提 5 条。

自动检查和 AI 审阅通过后，真人按改动风险分级验收：改文档文案免审自动合并，普通功能 1 人审阅，涉及核心安全与数据的改动由 2 人审批。

 5. 用一个主会话当“总管”拆任务、派活

同时跑多个任务时，开一个主会话当总管（如 Claude Code Projects），只交代目标、验收标准和边界，由它拆分任务并在云端派发多个子会话并行处理，跑通检查后再把代码推给你。

原文末尾附了一段现成的配置提示词，发给 Claude Code 就能自动扫描项目还缺哪些护栏并一步步补齐。

原文：https://t.co/SX83NIaKIf
演讲视频：https://t.co/EdE4u0tsXz
