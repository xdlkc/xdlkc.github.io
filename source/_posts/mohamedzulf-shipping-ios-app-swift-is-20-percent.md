---
title: "上线一款 iOS 应用，写 Swift 只占 20%"
date: "2026-12-21 00:30:01"
updated: "2026-12-21 00:30:01"
permalink: 2026/12/21/mohamedzulf-shipping-ios-app-swift-is-20-percent/
description: "中文翻译。原作者 Mohamed Zul Fakhar。原文：https://x.com/mohamedzulf/status/2134687778088661079"
tags:
  - "中文翻译"
  - "iOS"
  - "独立开发"
categories:
  - 翻译
audio: /uploads/mohamedzulf-shipping-ios-app-swift-is-20-percent/audio.mp3
audio_mode: podcast
audio_duration: "07:51"
---
中文翻译｜原作者 [Mohamed Zul Fakhar](https://x.com/mohamedzulf)

原文：<https://x.com/mohamedzulf/status/2134687778088661079>

没人提醒过我，上线一款 iOS 应用，写 Swift 只占 20%，其余 80% 全是别的事。

当我不再停留在做原型，而是真正开始把应用上架到 App Store 后，踩过坑才明白这些事：

1. 你的前 50 位用户根本不在乎你的架构、整洁的 MVVM 目录结构，也不在乎你的 SwiftUI 动画有多巧妙。
2. App Store 截图转化的用户，几乎比你花三个周末写出来的任何功能都要多。
3. 用户在前 15 秒内就会决定是否删掉你的应用——如果在看到价值之前要先过 6 屏新手引导，他们直接就走了。
4. 触觉反馈、快速冷启动和零卡顿，能让一款独立应用用起来像 Apple 自家出品的一样。大多数应用把这三点全跳过了。
5. 在沙盒环境中测试 StoreKit，会比任何编译器报错都更快磨平你的傲气。
6. 只发一条“我上线了！”的动态，然后祈祷 App Store 自然搜索能带来流量，好应用就是这样死在 12 次下载量上的。
7. 一款稍微有点丑、但能解决一个恼人日常痛点的应用，每次都会胜过一款外观惊艳却没有明确用途的应用。

替自己省下几个月时间吧，围绕上线交付去优化，而不是追求完美。

关于上线应用，有哪件事是没人提醒过你的？
