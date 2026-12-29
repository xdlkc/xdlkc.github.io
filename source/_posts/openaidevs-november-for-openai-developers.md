---
title: "OpenAI 开发者 11 月动态"
date: "2026-12-03 00:52:40"
updated: "2026-12-03 00:52:40"
permalink: 2026/12/03/openaidevs-november-for-openai-developers/
description: "中文翻译。原作者 OpenAI Developers。原文：https://x.com/OpenAIDevs/status/2128170496172900581"
tags:
  - "中文翻译"
  - "AI"
  - "OpenAI"
  - "开发者"
categories:
  - 翻译
audio: /uploads/openaidevs-november-for-openai-developers/audio.mp3
audio_mode: podcast
audio_duration: "08:03"
---
中文翻译｜原作者 [OpenAI Developers](https://x.com/OpenAIDevs)

原文：<https://x.com/OpenAIDevs/status/2128170496172900581>

![封面图](/uploads/openaidevs-november-for-openai-developers/img-01.jpg)

从 GPT-6.2 Astra 与 Sol 模型到更流畅迅速的 Codex 体验，以下是近期面向 OpenAI 开发者的全新动态：

在 Codex 和 API 中，使用 GPT-6.2 Astra 攻克最棘手的项目，使用 GPT-6.2 Sol 处理日常开发工作：

如果你的 GPT-6.2 工作流对实时性要求不高，可以使用 Responses API 的后台模式（background mode）来节省 Token 成本：

我们在 ChatGPT 桌面端应用和 Codex CLI 中合并了 500 多个性能相关的 PR。以下是我们提升运行速度、降低内存占用并缩减安装包体积的具体实践：

将多台电脑连接到同一个 Dot，让它在其中一台上构建和测试应用，而你可以在另一台上继续编写代码：

你还可以通过 Apple CarPlay 直接呼叫你的 Dot：

GPT-Live-1.1 让语音 Agent 在跨语言交流时拥有更自然、更一致的口音：

借助待机模式（standby），GPT-Live-1 和 GPT-Live-1.1 可以在暂停推理期间以更低的费率保持 WebRTC 通话连接；当再次有人说话时，推理会自动恢复：

GPT-Image-2.6 Flare 和 Sunburst 现已登陆 Codex 与 API：

你还可以将提示词和图片直接生成为动态 GIF：

Codex 现可在 Codex Cloud 中使用浏览器和桌面环境来构建与测试功能，或复现 Bug。你可以通过私密预览链接直接试用应用，也可以通过 SSH 连接进行调试：

使用“通过 ChatGPT 登录”（Sign in with ChatGPT），将你的 ChatGPT Business 订阅计划连接到 @NotionHQ、@v0 和 @warpdotdev：

在 API 用量控制台中追踪开销与速率限制，并按模型、项目或 API Key 排查错误：

借助私密安全处理（Private Safety Processing），加密的安全记录将保存在由你掌控的存储环境中。OpenAI 无需留存你的 API 提示词或响应内容，即可运行自动化安全审核：

我们的“性能工厂”（Performance Factory）利用 Codex 排查 ChatGPT 的性能变慢问题，提出修复方案供工程师审查，并在生产环境中验证性能是否恢复：

我们构建了 Pando，支持工程师和 Agent 并行向单体仓库（monorepo）的不同分支推送代码，使 Git push 的中位延迟降低了近 80%：

了解 Codex 沙盒如何在 macOS、Linux 和 Windows 上为你执行的命令强制实施文件与网络权限控制：

来看看 OpenAI 开发者社区在 11 月构建的更多精彩作品：

在 X 上关注 @OpenAIDevs，获取更多开发者动态。

## 原文内嵌帖子

### 内嵌帖子 (@shaunralston)

> 我的 ModRetro 掌机现在有了份“正经工作”；我在 Codex 中用 GPT-6.2 Astra 构建了“Chromatic OS”。插上卡带就能启动进入一个微缩版 1984 Macintosh 风格的桌面系统，里面不仅有能正常使用的计算器和支持保存的记事本……甚至还能更换壁纸；这一切全都塞进了 160 × 144 像素的屏幕里。#RetroTech

![图片 2](/uploads/openaidevs-november-for-openai-developers/img-02.jpg)

![图片 3](/uploads/openaidevs-november-for-openai-developers/img-03.png)

### 内嵌帖子 (@OpenAIDevs)

> 私密安全处理（Private Safety Processing）让 OpenAI 无需留存你的提示词或响应内容，即可对相关 API 请求进行安全审核。
> 
> 相关记录始终保留在你自己的环境中，由自动化安全 Agent 完成审核，OpenAI 工作人员无法访问你的内容。

![视频预览 4](/uploads/openaidevs-november-for-openai-developers/img-04.jpg)

### 内嵌帖子 (@romainhuet)

> 你现在可以通过 Apple CarPlay 呼叫你的 Dot 了！🚗
> 
> 下次开车时不妨试试看，体验一下光靠动动嘴就能搞定多少事情！

![视频预览 5](/uploads/openaidevs-november-for-openai-developers/img-05.jpg)

### 内嵌帖子 (@charliermarsh)

> 我们将 Codex 应用服务端（app server）的内存占用在 P50 下降低了 25%，在 P95 下降低了 40%。
> 
> 这一优化对于高负载使用场景（例如开启大量会话线程、运行大量子 Agent 等）效果尤为显著。

![图片 6](/uploads/openaidevs-november-for-openai-developers/img-06.jpg)

### 内嵌帖子 (@amos_gyamfi)

> 别再只让你的 Agent 生成纯文本流了。
> 
> 使用 A2UI，让你的 Agent 直接以真正可交互的 UI 进行回复。这是目前最适合语音 Agent 场景的生成式 UI 框架。
> 
> 下面是一个基于 GPT-Live-1.1（全双工端到端语音模型）并结合 A2UI SwiftUI 组件库构建的演示。这个 iOS 语音 Agent 会在用户说话的同时呈现丰富的交互组件供用户操作：
> 
> - 单选按钮（Radio buttons）
> - 按钮（Buttons）
> - 卡片（Cards）
> - 日历（Calendar）
> - 地图（Map）
> 
> - https://a2ui.org/
> 
> - https://github.com/a2ui-project/a2ui/tree/main/swift/swiftui

![视频预览 7](/uploads/openaidevs-november-for-openai-developers/img-07.jpg)

### 内嵌帖子 (@OpenAIDevs)

> 今天，我们将 GPT-Image-2.6 带到了 Codex 和 API 中。
> 
> 我们推出的两款全新 API 图像模型——Image-2.6 Flare 和 Sunburst，生成图像的速度比以往提升了 50%。
> 
> 在中等或高画质设置下，Sunburst 能在多次连续编辑之间保持更加一致的画面细节。

![视频预览 8](/uploads/openaidevs-november-for-openai-developers/img-08.jpg)

### 内嵌帖子 (@marouane53)

> 我用自己日常审稿的工作流跑了一遍这篇最新的量子引力论文（arXiv 2611.34924）。先让 Astra 6.2 撰写一份完整的审稿报告，再让 Fable 5.2 独立阅读原论文并尝试推翻那份审稿报告。结果它们殊途同归，得出了相同的结论：论文的核心宣称——即有限空间区域只能容纳有限数量的量子态——并未得到证明。
> 
> 问题具体出在这里：论文证明了如果固定初态和末态，那么两者之间所有可能演化路径的求和是有限的。这部分推导很扎实。但要统计量子态的总数，你需要的是另一种求和——一次性遍历所有量子态的求和，物理学家称之为“迹”（trace）。根据论文自身的方程，每个量子态都会对这个迹贡献至少一个固定的正值。因此，只有当量子态的数量有限时，迹才是有限的——这两者本质上是等价的命题。然而论文从未证明这个迹是有限的，而是直接采用了围绕单一光滑几何背景做近似计算所得的数值，并默认精确求和的结果与之吻合。早期的研究者不得不将其明确列为一项假设，而这篇论文却直接把它称为定理。
> 
> 用更通俗的话来说：把这片空间区域想象成一座图书馆，把每一个可能的量子态想象成一本书。每本书都有一定的重量（至少大于某个最小值）。因此，如果整座图书馆的总重量是有限的，那么书的数量也必然有限。这很合理。但这篇论文压根没有去称整座图书馆的重量——它只称了几本书，就直接假设总重量是有限的。可这个假设恰恰正是它原本需要证明的结论。而且这种硬伤无法通过修改来修补，因为缺失的这一步并不是什么细枝末节，而是整个核心结论本身。
> 
> 论文提到，其证明过程消耗了大约 4 亿个 GPT-6 Astra 的 Token。我由衷相信 AI 将为科学发现带来不可思议的突破；但一个能帮你构建数学证明的模型，同样也能轻而易举地帮你构建出一个错误的证明。因此，每一位研究者在任何时候都最不可或缺的，是一位极其严苛的审稿人。

### 内嵌帖子 (@xbh_artist)

> 我敢保证，这绝对是你见过最酷的 AirDrop（隔空投送）。
> 
> 我用 6.2 Astra 通过氛围编程（vibe-coding）实现了这套交互，用 ML-SHARP 将一张照片转化为 3D 场景，并用 Tripo 制作了银杏叶，最后在 Apple Vision Pro 上运行。
> 
> 用手指从 iPhone 上“捏”起一张照片，再摊开手掌，你就已经置身于照片之中了。

![视频预览 9](/uploads/openaidevs-november-for-openai-developers/img-09.jpg)

### 内嵌帖子 (@OpenAIDevs)

> 你现在可以将多台本地电脑连接到同一个 Dot，并为特定任务指定使用哪台设备。
> 
> 它可以在一台专用机器上构建和测试你的应用，而你则可以在笔记本电脑上继续专注写代码。

![视频预览 10](/uploads/openaidevs-november-for-openai-developers/img-10.jpg)

### 内嵌帖子 (@charliermarsh)

> 以我自己的会话线程实测，我们将 Codex 从 Responses API 拉取的数据量减少了约 80%。
> 
> 例如，以前需要传输 7.48 MB 的会话线程，现在仅需 930 KB（两者均为压缩后大小）。

![图片 11](/uploads/openaidevs-november-for-openai-developers/img-11.jpg)

### 内嵌帖子 (@soya_da_yoot)

> GPT-6.2 Astra 现在成了我最喜爱的游戏开发工具。它终于攻克了 3D 建模、动画制作与游戏开发的难题，而且价格还很便宜。

![视频预览 12](/uploads/openaidevs-november-for-openai-developers/img-12.jpg)

### 内嵌帖子 (@OpenAIDevs)

> 我们升级了 API 用量控制台，让你能够更轻松地监控用量并排查问题。
> 
> 在统计分析（Analytics）页面中，你现在可以：
> • 更清晰地追踪用量与开销
> • 查看速率限制以及触发限流的请求
> • 按模型、项目或 API Key 深入排查错误

![视频预览 13](/uploads/openaidevs-november-for-openai-developers/img-13.jpg)

### 内嵌帖子 (@devteamdrew)

> 用 ChatGPT Images 2.6 生成的几张风景动态 GIF  https://twitter.com/ChatGPT/status/2118168231617700199

![视频预览 14](/uploads/openaidevs-november-for-openai-developers/img-14.jpg)

![视频预览 15](/uploads/openaidevs-november-for-openai-developers/img-15.jpg)

![视频预览 16](/uploads/openaidevs-november-for-openai-developers/img-16.jpg)

### 内嵌帖子 (@OpenAIDevs)

> 我们为内部单体仓库（monorepo）构建了全新的 Git 后端 Pando，在不改变工程师和 Agent 日常 Git 使用方式的前提下，承载更高并发的 push 与 fetch 请求。
> 
> Pando 将代码推送延迟降低了约 80%，目前每天处理近 1 PB 的 Git 数据流量，使我们的 Git 吞吐容量能够随着 Agent 使用规模同步扩展。

![视频预览 17](/uploads/openaidevs-november-for-openai-developers/img-17.jpg)

### 内嵌帖子 (@danizeres)

> 刚帮岳父在他的 iMac 上配置好 ChatGPT，结果他的 Dot 花了整整 2.5 个小时跟 Costco（开市客）交涉一台冰箱的售后问题 🥶
> 
> 他家的冰箱一直在冷凝冒汗，也没法冷藏食物，所以他想让 Costco 上门拉走退货。这事已经扯皮了 3 周，听起来对方似乎想找借口绕开自家的退换政策。
> 
> 于是我们让他的 Dot 出面跟进他一直诉求的退款和赔偿问题；它和客服来回拉锯沟通，直到 Costco 主管团队终于有人出面，明确答复了上门拉走冰箱的具体安排。

### 内嵌帖子 (@OpenAIDevs)

> 每个人、每个团队，现在都能用 GPT-Image-2.6 轻松创作动态 GIF。

![视频预览 18](/uploads/openaidevs-november-for-openai-developers/img-18.jpg)

### 内嵌帖子 (@OpenAIDevs)

> GPT-Live-1.1 现已上线 API。
> 
> 它在跨语言对话中拥有更自然、更一致的口音，通过全新的待机（standby）选项大幅降低了空闲等待成本，并且能够更加可靠地完成各项任务。

![视频预览 19](/uploads/openaidevs-november-for-openai-developers/img-19.jpg)

### 内嵌帖子 (@dkundel)

> Ultrafast 模式 + 6.2 Sol + 低推理强度（low reasoning）+ 热重载 + 界面批注（annotations）+ 语音听写（dictation），大概是我目前在 Codex 中构建 UI 最喜欢的一套组合拳。我写了一篇总结，分享我的具体用法以及在哪些场景下这种极致速度最为超值。 https://twitter.com/dkundel/status/2123868868963889153

### 内嵌帖子 (@amos_gyamfi)

> 这是一个使用全新 GPT-Live-1.1 构建的演示：为一家虚构的“海港健康诊所”（Harbor Health Clinic）打造的 iOS 语音前台接待员。

![视频预览 20](/uploads/openaidevs-november-for-openai-developers/img-20.jpg)

### 内嵌帖子 (@nigelhartmanxr)

> OpenAI Codex 直接让我组装宜家（IKEA）家具的速度快了 5 倍！
> 
> 扫一下包装盒，宜家说明书上的那个纸片小人就会直接“走”出说明书，在你房间里手把手带你完成组装。
> 
> 最绝的是：里面的每一个 3D 模型全都是纯代码生成的。
> 
> 基于 Codex + PICOXR CLI 构建。

![视频预览 21](/uploads/openaidevs-november-for-openai-developers/img-21.jpg)

### 内嵌帖子 (@OpenAIDevs)

> Codex 已经在帮我们更快地构建 ChatGPT；现在，它还在帮我们让 ChatGPT 保持飞快。
> 
> 我们打造了“性能工厂”（Performance Factory）来协调多个 Agent 自动排查性能回退（regressions）、提出修复方案供工程师审查，并在生产环境中验证这些修复是否生效。

![视频预览 22](/uploads/openaidevs-november-for-openai-developers/img-22.jpg)

### 内嵌帖子 (@OpenAIDevs)

> 升级啦，各位，全面升级！
> 
> 等待终于结束，你现在可以在 Codex 和 API 中使用 GPT-6.2 Astra 与 GPT-6.2 Sol 了。

![视频预览 23](/uploads/openaidevs-november-for-openai-developers/img-23.jpg)

### 内嵌帖子 (@OpenAIDevs)

> 待机模式（Standby）是 GPT-Live API 中的一项全新配置，让开发者能够在不中断对话连接的前提下管理静默空闲时段，同时适用于 GPT-Live-1 和 GPT-Live-1.1。
> 
> 你可以设置 5 到 60 秒的空闲超时时间。当静默时长超过设定阈值后，模型会暂时暂停推理，但 WebRTC 通话会以更低的费率保持连接（每分钟 0.02 美元，而标准费率为每分钟 0.05 美元），直到再次有人开口说话。

![视频预览 24](/uploads/openaidevs-november-for-openai-developers/img-24.jpg)

### 内嵌帖子 (@gabrielchua)

> GPT Image 2.6 API 让你能够更精细地控制图像复杂度，并且支持直接生成 GIF。
> 
> 作为一个有趣的小实验，我让 Flare 生成了一张“男子原地后空翻”的 GIF。
> 
> 来并排对比一下低、中、高三种复杂度下的生成效果吧。
> 
> 👇 详细解析见下方
> @OpenAIDevs

![视频预览 25](/uploads/openaidevs-november-for-openai-developers/img-25.jpg)

### 内嵌帖子 (@naufaldi)

> 想象一下：当你用 Codex 编写游戏代码时，旁边还有一位助手正在帮你的游戏制作动画。
> 
> 这就是我目前开发《Echoes Below》的工作流：
> 
> - Codex 负责协助编写游戏引擎与玩法逻辑代码。
> - Tripo 负责生成 3D 资产。
> - Dots 负责在 Blender 中编辑这些资产并制作动画。
> 
> 此时此刻，我的 Dot“Sherly”正在处理角色的移动和拉弓动画。我可以一边用 Codex 写代码，一边实时观看她的 Blender 操作界面并随时给出反馈。
> 
> 目前游戏还在开发中，但我太喜欢这套游戏制作工作流了。
> 
> 拭目以待最终成品吧。

![图片 26](/uploads/openaidevs-november-for-openai-developers/img-26.jpg)

![图片 27](/uploads/openaidevs-november-for-openai-developers/img-27.jpg)

![图片 28](/uploads/openaidevs-november-for-openai-developers/img-28.jpg)

### 内嵌帖子 (@OpenAIDevs)

> 现在，你可以在 @NotionHQ、@v0、@ampcode、@kilocode、@warpdotdev、@NousResearch 推出的 Hermes、@openclaw、@opencode 等众多工具中直接使用你的 ChatGPT Business 订阅计划了。
> 
> 使用“通过 ChatGPT 登录”（Sign in with ChatGPT）完成连接即可开始使用。

![视频预览 29](/uploads/openaidevs-november-for-openai-developers/img-29.jpg)

### 内嵌帖子 (@curiouswavefn)

> 最近非常享受用 Codex 运行一个研究项目，分析蛋白质结构数据库（PDB）中的甲硫氨酸偏好性。它一口气排查了超过 15 万个蛋白质结构——这在前 AI 时代繁琐到简直难以想象。现在只需在电脑上装好 PyMOL，Codex 就能直接操控它完成分析。

![图片 30](/uploads/openaidevs-november-for-openai-developers/img-30.jpg)

### 内嵌帖子 (@madanmohan16)

> 如果 ChatGPT 造了一部属于它自己的手机，会是什么样？
> 
> 没有各种 App，开口就能交流。
> 自带专属 SIM 卡，自己就能直接拨打电话。
> 云端自带专属电脑，所有活儿自己就能直接干完。
> 
> 于是，我们把它造出来了。
> 
> 它的声音来自 GPT-Live-1.1——ChatGPT 自己的原声，边说还能边听。它给 Vishnu 打了通电话，全程用印地语自然交谈；换成 Siri 只能帮你拨个号。
> 当你不便接听时，它会替你接电话，事后再告诉你是谁打来的。
> Twilio、Vapi、Retell、Bland 这些平台都要按分钟向你计费，而这部手机直接跑在你的 ChatGPT 订阅计划上（Plus 及以上即可）。
> 
> 对它说一句：“帮我做一个像 Uber 一样的打车应用。”Codex 里的 GPT-6.2 Sol 就在那台云端电脑上把它写出来并直接运行。4 分钟上线，另外两部手机现场就在上面约了一单车，而它就像普通应用一样待在这部手机里——不用配服务器，不用手动部署，也不用上架应用商店。
> 
> 12 周前，我们先从那台云端电脑起步；7 周前，它通过一部旧安卓手机和一块 6 美元的 ESP32 开发板接起了第一通电话。
> 今天，它已经是一整部完整的手机。
> 
> 苹果和谷歌造的是为 App 而生的手机；而这一部，是为 ChatGPT 而生的手机。
> 
> 感谢 @OpenAI @OpenAIDevs @romainhuet，以及 GPT-Live 与 Realtime 团队背后的各位：@juberti @kundan2510 @zahanm @pbbakkum @daidaijiayu @charlierguo
> 感谢让 Codex 直接运行在 ChatGPT 订阅计划上的：@embirico @thsottiaux
> 以及那台云端电脑上的引擎 T3 Code：@theo @jullerino
> 
> 一刀未剪的完整演示视频已上传 YouTube：https://youtu.be/GKq2xUY62II
> http://wrkr.dev

![视频预览 31](/uploads/openaidevs-november-for-openai-developers/img-31.jpg)

### 内嵌帖子 (@OpenAIDevs)

> 并非所有工作流都需要即时响应。
> 
> 对于不急于立刻获取结果的单轮或多轮工作流，使用 GPT-6.2 Astra 或 GPT-6.2 Sol 时，每 Token 成本最高可比标准模式（Standard）节省 40%。
> 
> 在 Responses API 的后台模式（background mode）中，你可以选择 2 小时或 8 小时的首响目标窗口。这些折扣时间窗口现已开启公测（public beta）。

![视频预览 32](/uploads/openaidevs-november-for-openai-developers/img-32.jpg)

### 内嵌帖子 (@OpenAIDevs)

> 随着模型能力越来越强，对其访问权限的边界控制也变得愈发重要。一条只负责编辑代码仓库的命令，不应该默认拥有联网权限。
> 
> Codex 沙盒支持让 Codex 在你现有的开发环境中运行命令，同时严格受限于由你掌控的文件系统与网络权限边界。

![图片 33](/uploads/openaidevs-november-for-openai-developers/img-33.png)

### 内嵌帖子 (@sriramkiron)

> 向大家介绍 Corner Walk——我在 OpenAI 硬件黑客松上打造的项目！它利用 GPS、摄像头和 GPT-Live-1.1 采集你在纽约街头漫步时的沿途数据。
> 
> 随后，GPT-6.2-Sol Ultrafast 会根据这些数据，为你刚刚走过的这段散步旅程量身生成一款 ModRetro 掌机游戏！

![视频预览 34](/uploads/openaidevs-november-for-openai-developers/img-34.jpg)

### 内嵌帖子 (@feedthejim)

> 先分享一组有意思的数据：
> - 我们在桌面端应用和 CLI 中落地了 500 多个性能相关的 PR
> - 在已打开的会话线程之间切换的速度提升了 30%
> - 冷加载打开历史会话线程的速度提升了 80%（！！！）
> - 应用启动速度提升了 10%
> - 应用安装包下载体积在 Mac 上缩减了 35%，在 Windows 上缩减了 25%

### 内嵌帖子 (@pzayap)

> Codex 现在可以在云端用它自己的浏览器打开你的应用了。
> 
> 用大白话来说：
> - 它负责开发或修复某项功能，随后直接在云端的真实浏览器与虚拟桌面环境中完成测试，完全无需占用你的本地电脑
> - 它可以在自己的云端机器上复现 Bug，而不必折腾你的笔记本
> - 你会拿到一个私密预览链接来亲自体验修改效果，也可以直接 SSH 连进去
> - 既可以从零开始（无需代码仓库），也可以连接 GitHub 或 GitLab 仓库（这点对我来说简直是重磅功能！）
> 
> 对于设计师而言，预览链接才是我最看重的部分——亲眼检查真实的界面表现，远胜过干看代码 diff。

### 内嵌帖子 (@aerdna_c)

> 这个想法源于夏天的时候我在家里注意到的一个现象：屋里的空气流动并不像我期望的那样顺畅。
> 
> 这让我开始思考：能不能结合房屋朝向以及门窗的位置分布，把户型平面图变成一个可交互的空气流动探索工具？
> 
> 于是我用 Codex 开始动手构建这个实验项目。你可以自由开关门窗、调节风力强度，并直观地观察气流线在各个房间里的变化轨迹。
> 
> 目前它还只是一个早期的可视化探索，但用这种方式去研究日常生活中的小问题，实在让我着迷。

![视频预览 35](/uploads/openaidevs-november-for-openai-developers/img-35.jpg)

### 内嵌帖子 (@skalskip92)

> GPT-6.2 Astra 的空间推理能力太强了
> 
> 我让它把球员的位置实时映射到俯视球场平面图上

![视频预览 36](/uploads/openaidevs-november-for-openai-developers/img-36.jpg)

### 内嵌帖子 (@OpenAIDevs)

> Codex 现可在 Codex Cloud 中使用浏览器与桌面环境来构建和测试功能，或复现 Bug。你可以通过私密预览链接亲自试用应用，也可以通过 SSH 连接进入环境。
> 
> 你可以直接在无需代码仓库的默认（Default）环境中起步，也可以绑定 @github 或 @gitlab 代码仓库来创建环境。

![视频预览 37](/uploads/openaidevs-november-for-openai-developers/img-37.jpg)
