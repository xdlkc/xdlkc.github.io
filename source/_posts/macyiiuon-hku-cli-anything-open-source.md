---
title: "别再逼 AI 截图点鼠标了：港大开源 7.6 万 Star 的 CLI-Anything，正在把所有图形软件变成命令行"
date: 2027-01-01 10:34:00
kind: repost
categories:
  - 转载
tags:
  - "AI"
  - "智能体"
  - "开源工具"
author: "爱喝牛奶 (@MacYiiuon)"
source_name: "X"
original_url: https://x.com/MacYiiuon/status/2137363642328994201
original_title: "别再逼 AI 截图点鼠标了：港大开源 7.6 万 Star 的 CLI-Anything，正在把所有图形软件变成命令行"
canonical_original: true
cover: /uploads/macyiiuon-hku-cli-anything-open-source/cover.jpg
---

> 原作者：爱喝牛奶 (@MacYiiuon)｜原文：<https://x.com/MacYiiuon/status/2137363642328994201>（2026-12-28）

![封面：别再逼 AI 截图点鼠标了：港大开源 7.6 万 Star 的 CLI-Anything，正在把所有图形软件变成命令行](/uploads/macyiiuon-hku-cli-anything-open-source/cover.jpg)

很多人第一次看 AI 操作电脑的演示，都会觉得很酷：模型截一张图、识别按钮坐标、移动鼠标点击、再截下一张图。
但只要你真拿这套流程干过活，很快就会发现三个绕不开的痛点：
慢：每点一步都要截图、视觉理解、推理坐标，一个 10 步操作能跑半分钟。
贵：连续传高分辨率截图，Token 消耗非常夸张。
脆：弹窗挡一下、窗口缩放一下、软件更新改了个按钮位置，整条自动化流程直接中断。
说白了，图形界面（GUI）本来就是为“人类的眼睛和鼠标”设计的，而不是为大模型设计的。让擅长读写代码和结构化文本的 AI 去硬学人类点屏幕，多少有点舍近求远。
最近在 GitHub 上冲到 7.6 万 Star 的开源项目 CLI-Anything（由港大数据智能实验室 HKUDS 开源，Apache-2.0 协议），走的正是完全相反的路：
别逼 AI 适应图形软件，把图形软件改成 AI 顺手的命令行（CLI）。
它具体怎么把图形软件“变成”命令行？
CLI-Anything 本质上是一套专门给编程智能体（如 Claude Code、Cursor 等）用的自动化构建流水线。你把一个软件的本地路径或 GitHub 仓库交给它，它会按 7 个阶段自动完成改造：
分析源码：弄清楚界面里的每个操作，背后实际调用的是哪段代码。
设计结构：规划命令分组、状态模型和输出格式。
生成 CLI：用 Python（Click）写出完整的命令行工具，并自带交互式 REPL 和撤销/重做机制。
结构化与自描述：所有命令统一支持 --json 输出，让 AI 直接解析结果；同时自带 --help 和 SKILL.md，智能体可以自己读文档、发现功能并串联多步任务。
自动写测试、补文档、打包发布：确保不是写完就跑不通的玩具脚本。
最关键的一点是：它调用的是真实软件本身（比如真 Blender 渲染、无头 LibreOffice 导 PDF），而不是拿大模型去“假装模拟”结果。
普通人怎么快速上手？
如果你不想自己从源码生成，项目配套了现成的工具市场 CLI-Hub，社区和官方已经封装好了一批高频软件，包括：
设计与 3D：Blender、GIMP、Inkscape、ComfyUI、Draw.io
音视频与直播：Audacity、OBS Studio、Kdenlive、Shotcut
办公与效率：LibreOffice、Obsidian、Calibre、QGIS、Zoom 等
安装方式也很简单，装好 Python 环境后执行：
pip install cli-anything-hub
再用 cli-hub install <软件名> 就能把对应的 CLI 装进环境，交给你的 AI 智能体直接调用。
举个实际场景：以前你想让 AI 批量处理一批音频降噪、剪掉静音再导出，用视觉点鼠标基本必翻车；换成 CLI 封装后，智能体只需要几条带参数的命令就能稳稳跑完，而且出错了有明确的报错信息，可以自动重试。
说句实在话：它的边界在哪？
7.6 万 Star 很亮眼，但没必要神话它。上手之前有三个现实边界要先清楚：
最适合开源软件或开放接口的工具：因为核心流程依赖分析源码或调用无头模式/API，像 Blender、LibreOffice、OBS 这类软件效果最好；如果是纯闭源、没有任何外部接口的传统商业客户端，依然没法靠它“一键 CLI 化”。
不同软件的封装质量有差异：社区贡献的工具覆盖度参差不齐，冷门功能可能还需要你自己用 /cli-anything:refine 二次补全。
有一定门槛：目前还是面向会用命令行、装了 Python 和编程智能体的用户，不是点开就能用的小白桌面 App。
为什么这个方向值得关注？
过去一年大家一直在争论：AI 接管工作流，未来到底是靠“看屏幕点鼠标”的 GUI Agent，还是靠厂商一个个去接 MCP？
CLI-Anything 给出了第三种非常务实的答案——Agent-Native（智能体原生）。只要软件有一层干净、带 JSON 输出和自描述文档的命令行外壳，任何模型、任何智能体框架都能零摩擦接入，而且稳定、省 Token、可组合。
对于靠 AI 提效甚至做自动化副业的人来说，这其实是一个很明确的信号：别只盯着新模型发了什么，把你每天重复用的工具“命令行化”，才是把 AI 变成稳定生产力的关键一步。
项目地址：github.com/HKUDS/CLI-Anything
你觉得未来 AI 操作电脑的主流，会是视觉点屏幕、MCP，还是这种彻底 CLI 化？欢迎在评论区聊聊。
