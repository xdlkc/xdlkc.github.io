---
title: "我在 Mac 上的 GPT-6.3 Astra 3D 工作室（完整指南）"
date: "2026-12-26 10:31:03"
updated: "2026-12-26 10:31:03"
permalink: 2026/12/26/dipper-gpt-6-3-astra-3d-studio-mac-guide/
description: "中文翻译。原作者 0xDipper（@Dipper_pol）。原文：https://x.com/Dipper_pol/status/2136144368545239407"
categories:
  - 翻译
tags:
  - "中文翻译"
  - "AI"
  - "GPT-6.3 Astra"
  - "3D"
  - "Codex"
cover: /uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/cover.jpg
audio: /uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/audio.mp3
audio_mode: podcast
audio_duration: "07:48"
---
中文翻译｜原作者 [0xDipper](https://x.com/Dipper_pol)

原文：<https://x.com/Dipper_pol/status/2136144368545239407>

![封面（中文译图）](/uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/cover.jpg)

嗨，我是 0xDipper。

**OpenAI 用 GPT-6.3 Astra 制作了它自己的发布视频。**

Astra 编写了动画代码，并在 Blender 中构建了 3D 模型。[几乎所有工作都在同一个 Codex 线程中完成。](https://community.openai.com/t/gpt-6-3-astra-for-developers-four-demos-with-romain-huet/1442266/1)

> 嵌入帖：[https://x.com/i/status/2131466959531442389](https://x.com/i/status/2131466959531442389)
我一直在自己的 M3 Mac 上用同一个模型制作 3D 动画。

下面分享我的环境配置、用来调度镜头的提示词，以及我如何决定何时租用 GPU。我还会拆解两个项目所花费的时间、Token 和积分。

## 01. Astra 能做什么

[OpenAI 于 12 月 11 日发布了 GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/)。在 Codex 中，我可以要求它搭建场景、运行代码、检查单帧画面并进行修改。

它还能[同时追踪动态与声音](https://x.com/OpenAI/status/2131478217202823298)。OpenAI 给它提供了一段模拟网球对打的单一视角视频。Astra 追踪网球并听取每一次击球声，以此估算球在 3D 空间中的轨迹，甚至在俯视图中展示了球的弹跳。

在针对小时级长视频的问答测试 LVBench 上，[OpenAI 报告称](https://openai.com/index/introducing-gpt-6-3-astra/#lvbench-accuracy)，带感知能力的 6.3 取得了 **90.6% 的准确率，每次回答成本 0.26 美元**。渲染费用另计。

![图1（中文译图）](/uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/img-03.jpg)

*01 · LVBench*

**持久模式**

当我想让 Codex 连续完成多轮预览和修复时，就会用到这个模式。它会消耗更多 Token，因此我会明确告诉它在哪里停下。

在 [ChatGPT 桌面应用](https://learn.chatgpt.com/docs/long-running-work)中，开启 **设置 → 通用 → 持久模式**。选择 GPT-6.3 Astra，并点击推理滑块旁边的 **∞**。

![图2（中文译图）](/uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/img-05.jpg)

*02 · 持久模式*

在受支持的 [Codex CLI](https://learn.chatgpt.com/docs/changelog) 对话中，输入 **/persistent**。你也可以使用 **/goal**，后面跟上你的请求。

## 02. 我如何配置自己的 Mac

我随 Whitevale 项目一起在 [GitHub 上发布了配置指南](https://github.com/DipperPol/3D-Studio-Astra-6.3)。四个世界，32 个脚步，20 秒。

> 嵌入帖：[https://x.com/i/status/2135815926524313745](https://x.com/i/status/2135815926524313745)
我使用的是 [Movez 在他的演示教程中附上](https://x.com/0xMovez/status/2133949526553567667)的 [Astra 3D Studio 套件](https://github.com/0xCodez/astra-3d-studio)。其中包含了项目文件。我的指南补充了制作 Whitevale 时用到的 Blender 提示词和时间编排。

安装 [T3 Code](https://t3.codes/download) 和 [Blender](https://www.blender.org/download/)。将 Blender 放入 Applications 文件夹并打开一次。我使用 [Homebrew](https://brew.sh/) 安装 Git 和 FFmpeg。在终端中运行以下命令。

```python
brew install git ffmpeg
git clone --depth 1 https://github.com/0xCodez/astra-3d-studio.git
cd astra-3d-studio
```

在同一文件夹中运行以下命令，检查 Blender 和工作室适配器。确认输出中出现 **CYCLES READY** 以及 study.py 的帮助文本。

```python
BLENDER="/Applications/Blender.app/Contents/MacOS/Blender"
"$BLENDER" -b --factory-startup --python-exit-code 1 \
  --python-expr "import bpy; bpy.context.scene.render.engine='CYCLES'; print('CYCLES READY')" \
  --python adapters/blender/study.py -- --help
```

在 T3 Code 中打开工作室文件夹，登录 Codex 并选择 GPT-6.3 Astra。下面是我交代镜头需求的方式。

> *跟拍一名身穿蓝色连衣裙的女孩穿过四个场景。每走八步切换一次场景。保持她的步伐连贯。向我展示每次切镜前后的各三帧画面。在完整渲染前停下。*

**我如何使用第二个智能体**

拿到预览后，我会让 Astra [启动第二个智能体](https://developers.openai.com/codex/subagents/)，只把预览发给它，并附上这条说明。

> *以正常速度观看这段剪辑。给出你跟丢主体的时间戳，并告诉我是什么挡住了视线。不要改动任何文件。*

Astra 拿到时间戳后，会修复该镜头，并再次向我展示同一帧画面。

![图3（中文译图）](/uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/img-07.jpg)

*03 · T3 Code 与审阅流程*

## 03. Astra 中的动画制作

制作动态图形时，我使用 Three.js。安装好 [Node.js 24](https://nodejs.org/en/download) 后，运行以下命令即可配置 Web 工具，并在 **work/island/** 中创建一份简报。

```python
npm ci
npm run doctor
npm run brief -- "A vase turns into a floating island" --slug island
```

初始场景中包含一个陀螺仪。下面是我发给 Astra 用来替换它的提示词。

> *读取 work/island/BRIEF.md。用同一组点构建花瓶和浮岛。为每个点设定目标位置和延迟时间。向我展示起始、解体和落定画面。*

我的版本使用了 **58,140 个点**。着色器中的这行代码控制着每个点已经移动的距离。

```
float t = smoothstep(
  .016 + delay, .526 + delay, u
);
```

随着 **u** 从 0 变化到 1，每个点会在略微不同的时间启动。调整延迟值，就能改变花瓶解体的快慢。

![图4（中文译图）](/uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/img-11.jpg)

*04 · Three.js 点动画*

等 Astra 搭建好场景后，[抓取第 2 秒处的画面](https://github.com/0xCodez/astra-3d-studio/blob/main/docs/capture.md)。

```
npm run render -- work/island --time 2 --out ../island-v1
```

打开 **island-v1** 中的 **final.png**、**clay.png** 和 **wire.png**。修改之后，保留 **--time 2**，并使用像 **../island-v2** 这样的新文件夹。

对于更大的场景，我会从摄像机入手。看看这个《火影忍者》示例中的屋顶、村落中心和悬崖。据 @EHuanglu 反馈，他用 Astra 6.3 花了七个小时完成搭建。

> 嵌入帖：[https://x.com/i/status/2132033447434895560](https://x.com/i/status/2132033447434895560)
## 04. 一张图、五艘飞船、六个镜头

Flight 130 始于一张太空飞船的照片。

> 嵌入帖：[https://x.com/i/status/2135071986267430939](https://x.com/i/status/2135071986267430939)
“GPT-Ada mode”是我为 Astra 6.3 编写的那套提示词的名称。

为了体现这艘货运飞船的体量感，我加入了四艘护航艇。其中一艘掠过船体，摄像机随之转移焦点并跟拍它。

![图5（中文译图）](/uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/img-10.jpg)

*05 · Flight 130 镜头列表*

制作 4:5 版本时，我保留了飞行轨迹，只更改了摄像机。下面这段调度指令我以后还会沿用。

> 保持飞船在原有航线上飞行。针对 4:5 画幅重新构图超越镜头。向我展示两个版本的第 126 帧，以便我对比飞船之间的距离。

## 05. 我如何编排场景时间

在 @teddyaisi 制作的港口场景中，船只爬升 20 米进入高架运河。注意看那座桥：它保持静止，因此你能判断出船只上升了多高。Teddy 在 Mac 上用 C++ 和自定义 Metal 光线追踪器编写了这个场景。

> 嵌入帖：[https://x.com/i/status/2133562241014509798](https://x.com/i/status/2133562241014509798)
在 Whitevale 中，我用脚步来决定何时切镜。在 24 fps 下，一步需要 15 帧。**八步正好给我五秒钟。**

在这五秒内，世界从白模变为线框，再到材质与灯光。每次过渡持续 12 帧。

![图6（中文译图）](/uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/img-04.jpg)

*06 · Whitevale 时间编排*

在我的第一版剪辑中，线框消失得太快了。我让它停留了整整一秒，并让女孩继续行走。到了 0:05，她的下一步落在了新的世界里。

## 06. 如何连接 Higgsfield GPU

我会在本地检查构图。遇到更繁重的 Blender Cycles 渲染工作时，我会连接 [Higgsfield GPU](https://higgsfield.ai/gpu)。

在 [T3 Code → Settings → Tools](https://t3.codes/docs/tools) 中，添加一个名为 **higgsfield** 的远程 MCP 服务器。粘贴这个[官方地址](https://higgsfield.ai/mcp)，并在出现提示时登录。

```
https://mcp.higgsfield.ai/mcp
```

> *列出适用于 Blender Studio 的可用 GPU、显存、每小时费率和额外费用。向我展示你需要哪些文件。在上传任何内容或开始租用之前，先等待我的批准。*

批准之后，在全分辨率和所需全部渲染通道下测试一帧典型画面的耗时，再乘以总帧数。

假设 480 帧中每帧需要 5 秒。按每小时 71 积分计算，总计为 **47.33 积分**。[Higgsfield 按秒计费](https://higgsfield.ai/blog/higgsfield-gpu-harness)，因此也要为环境配置和文件传输留出预算。

![图7（中文译图）](/uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/img-09.jpg)

*07 · GPU 费用估算*

下载并检查序列帧，停止机器运行，并确认租用状态显示为 **Ended**。

## 07. Whitevale 的制作成本

算上审阅在内，我在这段 20 秒的成片上花了 **1 小时 43 分钟**。我当时已经有了一个可用的场景。一次 L40S 租用花费了 **66.43 Higgsfield 积分**，其中包含了机器自动关机前的空闲时间。

Codex 计数器显示，主控与审阅者的调用共消耗 **1.0574 亿 Token**，其中 1.0477 亿为[缓存输入](https://developers.openai.com/api/docs/guides/prompt-caching)。

![图8（中文译图）](/uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/img-06.jpg)

*08 · Whitevale 用量*

其余为 793,306 个未缓存输入 Token 和 168,289 个输出 Token。计数器会累加每一次调用。GPU 租用费用单独计费。

## 08. 我如何制作 Neon Reach · Pursuit

我的最新项目是一段 15 秒的警车追逐戏。前六秒，探照灯扫过桥面，摄像机跟拍 03 号出租车。一辆跑车从左侧驶入。07 号和 12 号巡逻车从相对的两侧进入画面。

摄像机跟随它们驶向隧道，随后沿弧线拉回开场视角，完成循环。

![图9（中文译图）](/uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/img-02.jpg)

*09 · Neon Reach · Pursuit*

在 **10.5 秒**处，审阅者发现一辆快递车在 12 号车转弯时挡住了它。我保留了摄像机和两辆巡逻车的原有轨迹。将这辆快递车及其音效推迟 1.37 秒后，视线遮挡就消除了。

![图10（中文译图）](/uploads/dipper-gpt-6-3-astra-3d-studio-mac-guide/img-08.jpg)

*10 · 第 630 帧*

租用的 RTX PRO 6000 负责计算光照贴图、反射效果以及 121 帧的广告牌动画。我 M3 Mac 上的自定义 Metal 渲染器绘制了全部 **900 帧最终画面**。

这一版耗时 96 分钟。Codex 统计共消耗 5871 万 Token，其中包含 5779 万缓存输入 Token。租用的 GPU 我使用了约 3 分 40 秒，花费 **6 积分**。

## 09. 搭建你自己的 3D 工作室

从一个镜头开始。挑出那个必须成立的关键时刻，并在提示词里加上这句话。

**“修改后把同一帧画面展示给我看。”**

在第 630 帧的第一版里，你几乎看不见那辆警车。而在第二版里，你能看清它车顶上的字样。

收藏这份指南，并获取[我的环境配置、提示词和时间编排表](https://github.com/DipperPol/3D-Studio-Astra-6.3)。

关注 [@Dipper_pol](https://x.com/Dipper_pol) 查看更多 Astra 项目。我会分享镜头画面、代码以及每个项目的花费。
