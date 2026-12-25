---
title: "演示 Rex 中的首批非终端 Block"
date: "2026-12-22 06:25:10"
updated: "2026-12-22 06:25:10"
permalink: 2026/12/22/mitchellh-first-non-terminal-blocks-in-rex/
description: "中文翻译。原作者 Mitchell Hashimoto。原文：https://x.com/mitchellh/status/2135139540893577598"
tags:
  - "中文翻译"
  - "开发工具"
  - "终端"
  - "软件工程"
categories:
  - 翻译
cover: /uploads/mitchellh-first-non-terminal-blocks-in-rex/media-01.jpg
audio: /uploads/mitchellh-first-non-terminal-blocks-in-rex/audio.mp3
audio_mode: podcast
audio_duration: "06:48"
---
中文翻译｜原作者 [Mitchell Hashimoto](https://x.com/mitchellh)

原文：<https://x.com/mitchellh/status/2135139540893577598>

![](/uploads/mitchellh-first-non-terminal-blocks-in-rex/media-01.jpg)

演示 Rex 中的首批非终端 Block！这段视频展示了完全使用 Block SDK 实现的文件系统浏览器和数据查看器。Rex 的服务端与客户端事先对它们一无所知，它们都是在运行时注册的。当然，一切体验起来都如同在 localhost 本地一样。

我知道这些 Block 看起来很像终端，但其实并不是。让我来解释一下！这里没有 pty，没有 shell，也没有子进程。

首先，Rex 中的自定义 Block 可以对外声明多种 UI 范式。Rex 中的 Block 既可以支持终端 UI（比如视频里这些），也可以支持完全图形化的 UI（即将推出）。这让客户端或用户可以选择他们想要看到的范式。同时，这也让将现有应用移植到 Rex 生态系统中变得非常容易（例如，如果你现在有一个 TUI 应用，无需终端就能相当轻松地将它移植到 Rex 中）。

在视频中你很快就会看到，自定义 Block 能够做到许多如今单靠终端本身根本无法做到的事，比如打开原生窗口元素、进行跨主机拖放、暴露自定义的结构化 API 方法等等。而且……这仅仅是个开始。

很快，自定义 Block 就将能够创建自定义上下文菜单、多窗口、音视频流，以及远不止于此的更多功能。这一切都将通过原生 UI 实现（即便是在终端范式下也是如此，例如上下文菜单会直接使用操作系统提供的原生 UI）。

在 2026 年，人们把 Rex 拿来与终端以及 tmux 这类工具作比较。我想几年后再回头看这些比较，一定会很有意思。永远别忘了，只要有足够的时间，速度上的微小差异终将带来位置上的巨大差距。

分野由此开始。先是渐渐地，然后突然之间。
