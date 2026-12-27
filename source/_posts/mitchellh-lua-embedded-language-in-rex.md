---
title: "将 Lua 作为 Rex 的嵌入式语言"
date: "2026-12-24 03:45:14"
updated: "2026-12-24 03:45:14"
permalink: 2026/12/24/mitchellh-lua-embedded-language-in-rex/
description: "中文翻译。原作者 Mitchell Hashimoto。原文：https://x.com/mitchellh/status/2135824068561801706"
tags:
  - "中文翻译"
  - "开发工具"
  - "Lua"
  - "Mitchell Hashimoto"
categories:
  - 翻译
audio: /uploads/mitchellh-lua-embedded-language-in-rex/audio.mp3
audio_mode: podcast
audio_duration: "06:29"
---
中文翻译｜原作者 [Mitchell Hashimoto](https://x.com/mitchellh)

原文：<https://x.com/mitchellh/status/2135824068561801706>

Lua 是 Rex 所采用的嵌入式语言，用于配置、脚本编写、自定义块*、事件处理等诸多场景。开销更低的 Lua 意味着更强的响应式能力。因此，自 1.0 版本以来，我们一直专注于全面优化它的性能与资源占用。而且我们确实下了大功夫。

附图展示了自 1.0 版本以来我们取得的各项改进。

注：对于自定义块，你完全可以使用任何语言，因为它们属于外部插件；但也不妨看看我之前的帖子，因为你同样可以直接使用纯 Lua 来实现。

Lua 非常棒，因为 Agent 很擅长编写它，无需编译，支持运行时重载，而且很容易与他人分享。在 Rex 中使用 Lua 这类语言来构建功能原型，开发效率高得惊人——哪怕你打算后续将其移除，改用更原生的方式来实现。

Lua 也非常安全（相对而言）。它是一门沙盒化的语言，运行在另一门内存安全语言之中。此外，我们通过外部进程来运行 Lua 代码，而该进程本身又会根据操作系统的能力，采用多种方式做进一步的沙盒隔离（例如在 Linux 上，若可用则会启用 cgroups）。

我们（目前还）没听说有人在实际使用场景中遇到过 Lua 的性能问题，我们也希望继续保持这种状态，尤其是在自定义块即将推出之际。

我之前就说过，操作系统和编译原理是我在计算机本科阶段修过的两门最重要的课程，它们在实际工作中总是能派上用场。人们总爱玩梗说自己受过的计算机专业教育没什么价值，但眼前正是它发挥作用的又一个例子（到目前为止，我在职业生涯中少说也实现过 10 个以上的虚拟机了……）。

真是有趣的工程实践！

![配图 1](/uploads/mitchellh-lua-embedded-language-in-rex/img-01.jpg)

![配图 2](/uploads/mitchellh-lua-embedded-language-in-rex/img-02.jpg)

![配图 3](/uploads/mitchellh-lua-embedded-language-in-rex/img-03.jpg)

![配图 4](/uploads/mitchellh-lua-embedded-language-in-rex/img-04.jpg)
