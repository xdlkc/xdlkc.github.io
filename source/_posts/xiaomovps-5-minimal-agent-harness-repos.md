---
title: "读懂 Agent Harness 源码，拆解这 5 个极简开源库最快"
date: 2026-11-30 17:42:27
kind: repost
categories:
  - 转载
tags:
  - "AI"
  - "Agent"
  - "开源"
  - "源码学习"
author: "小墨同学"
source_name: "X"
original_url: https://x.com/xiaomovps/status/2127337455141753237
original_title: "读懂 Agent Harness 源码，拆解这 5 个极简开源库最快"
canonical_original: true
cover: /uploads/xiaomovps-5-minimal-agent-harness-repos/media-01.jpg
audio: /uploads/xiaomovps-5-minimal-agent-harness-repos/audio.mp3
audio_mode: podcast
audio_duration: "06:46"
---
![](/uploads/xiaomovps-5-minimal-agent-harness-repos/media-01.jpg)

读懂 Harness 源码，拆解这 5 个极简库最快🔥

很多人想搞懂 Agent 底层怎么转，一上来就去啃几十万行的大框架，看半天目录就劝退了

其实大模型只管思考，外面的 Agent Harness 无非就是死循环调工具、管上下文和卡权限，把核心骨架拆开也就一两百行代码

挑了 5 个专门帮新手祛魅的开源项目，前两个自带完整中文教程和图解：

1、learn-claude-code｜17 节课从零搭出完整外壳

GitHub 上已经冲到 8.1 万多 Star，自带中文文档，专门讲怎么围绕一个 while 循环搭出类 Claude Code 的运行环境

它把工具分发、权限拦截、Hooks、子 Agent、Skill 按需加载、上下文压缩和独立验收拆成了 s01 到 s17 共 17 节递进小课，每节课只加一个机制，顺着往下读毫无压力

https://github.com/shareAI-lab/learn-claude-code

2、learn-agent-architecture｜把 4 套主流工具扒开横比

这个 1300 Star 的项目自带简体中文教程和循环动图，直接把 Claude Code、Hermes Agent、mini-swe-agent 和国产 deepseek-harness 摆在一起拆了 24 层

每层代码都放在独立目录里，不配 API Key 也能跑离线测试，拿前后两个目录对比一下，就能看懂每加一层功能到底改了哪几行代码

https://github.com/hardness1020/awesome-agent-architecture

3、mini-swe-agent｜只靠一个终端工具跑赢大厂

普林斯顿和斯坦福 SWE-bench 团队做的极简基准，已经拿到 1 万多 Star，核心的 Agent 类只有约 100 行 Python

它砍掉了所有花哨接口，全程只留一个 bash 工具和纯线性对话历史，每步用独立进程跑命令，结果在 SWE-bench Verified 上照样拿下超过 74% 的通过率

https://github.com/SWE-agent/mini-swe-agent

4、PocketFlow｜用 100 行零依赖代码替代重型框架

相比动辄 40 万行代码的传统框架，这个 1.1 万 Star 的库核心只有 100 行代码、不到 60KB，而且做到了零第三方依赖和中文文档支持

仓库里把 RAG、MCP、Agent Skills、后台心跳监控和评审循环全做成了入门食谱，特别适合拿来练手拆解工作流

https://github.com/The-Pocket/PocketFlow

5、mini-harness｜一个下午能通读完的教学样本

作者专门为了教学写的实战库，约 1400 行 Python、只依赖 anthropic 和 mcp 两个包，在 Terminal-Bench 2.1 跑分里配 DeepSeek Flash 也能排进前四

麻雀虽小五脏俱全，把服务端压缩、只追加不改历史的缓存保活、Jev 权限裁判和带独立审查员的 /goal 模式全塞进去了，但是目前只支持 Anthropic 消息格式的接口

https://github.com/phuryn/mini-harness

建议大家千万别一口气把 5 个库全克隆下来吃灰，纯新手只盯第一个 learn-claude-code，按顺序翻完前 8 节课，工具循环和上下文压缩就彻底通透了

顺便提两个看源码的小坑，翻 learn-claude-code 记得认准根目录的 s01 到 s17，别点进 docs 里的旧版目录，另外像 mini-swe-agent 说只有 100 行指的是核心类，算上沙盒环境和命令行完整仓库大约有 4000 行
