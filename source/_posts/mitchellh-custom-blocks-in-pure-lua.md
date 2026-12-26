---
title: "使用纯 Lua 创建自定义块"
date: "2026-12-22 07:06:40"
updated: "2026-12-22 07:06:40"
permalink: 2026/12/22/mitchellh-custom-blocks-in-pure-lua/
description: "中文翻译。原作者 Mitchell Hashimoto。原文：https://x.com/mitchellh/status/2135149987374027048"
tags:
  - "中文翻译"
  - "开发工具"
  - "Lua"
  - "Mitchell Hashimoto"
categories:
  - 翻译
audio: /uploads/mitchellh-custom-blocks-in-pure-lua/audio.mp3
audio_mode: podcast
audio_duration: "06:51"
---
中文翻译｜原作者 [Mitchell Hashimoto](https://x.com/mitchellh)

原文：<https://x.com/mitchellh/status/2135149987374027048>

你也可以使用纯 Lua 来创建自定义块。这是快速上手非终端块最简单的方式，而且它们的功能非常强大！支持自定义方法、响应事件、快捷键绑定、绘制 UI、跨重启持久化的状态保存等等。

块协议“只是”基于 HTTP 的 JSON，因此你可以用任何语言来创建块（针对特定数据流还配有一些自定义二进制协议）。后续我们会完善协议文档，并陆续推出多种语言的 SDK，但 Lua 很有趣，因为用它来快速实现点东西实在太轻松了。

在底层实现上，我非常喜欢它的运作方式：我们会启动一个独立进程，由它负责通过块协议进行通信并持有 Lua VM。因此，尽管是用 Lua 编写的，它的行为表现却和一个“普通的”外部二进制块插件无异。非常巧妙利落。

顺带提醒一下，这项功能将在 Rex Server 1.1 中推出。该版本目前尚未正式发布，但预览版现已公开可用（在你的包管理器或客户端中选择预览通道即可）。

![配图 1](/uploads/mitchellh-custom-blocks-in-pure-lua/img-01.jpg)

![配图 2](/uploads/mitchellh-custom-blocks-in-pure-lua/img-02.jpg)

![配图 3](/uploads/mitchellh-custom-blocks-in-pure-lua/img-03.jpg)
