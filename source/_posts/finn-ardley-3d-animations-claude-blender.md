---
title: "如何用 Claude + Blender 制作顶尖 1% 水准的 3D 动画（附 50+ 免费提示词）"
date: "2026-12-07 15:07:27"
updated: "2026-12-07 15:07:27"
permalink: 2026/12/07/finn-ardley-3d-animations-claude-blender/
description: "中文翻译。原作者 Finn。原文：https://x.com/finnardley/status/2129835160669446371"
tags:
  - "中文翻译"
  - "AI视频"
  - "3D动画"
  - "Finn"
categories:
  - 翻译
cover: /uploads/finn-ardley-3d-animations-claude-blender/cover-2129479157524402176.jpg
audio: /uploads/finn-ardley-3d-animations-claude-blender/audio.mp3
audio_mode: podcast
audio_duration: "06:28"
---

中文翻译｜原作者 [Finn](https://x.com/finnardley)

原文：<https://x.com/finnardley/status/2129835160669446371>

![](/uploads/finn-ardley-3d-animations-claude-blender/cover-2129479157524402176.jpg)

现在大多数尝试用 Claude 做 3D 动画的人，还停留在扁平的 HTML / Three.js 视觉效果上。这套做法一个月前还挺管用，我自己当时也在发这类内容：

> 嵌入帖：[https://x.com/i/status/2120993184561995884](https://x.com/i/status/2120993184561995884)

问题是，现在已经有 500 个账号在发一模一样的扁平画风了。而如果你改用 AI 视频生成工具，一旦开始跑自动化流程、为了刷出能用的画面反复重抽镜头，成本就会贵得离谱（更别提画面里的文字容易扭曲变形，生成的片段也始终没法稳定做出干净利落的爆发式运镜）。

过去两周里，我花掉了超过 2000 美元的额度，打磨出一套能直接操控 Blender 的 Claude Skill 和 50 个提示词模板，让你可以在本地直接制作真正的 3D 动画——无论是做 Shorts、TikTok 短视频、科普解说、产品宣传片，还是完整的 YouTube 长视频都不在话下。看看现在正在各大信息流里霸屏的 3D 视觉风格吧：

![原帖视频预览图](/uploads/finn-ardley-3d-animations-claude-blender/body-01-2129479840675880960.jpg)

> （友情提示：这篇指南干货极多，建议现在就先收藏，免得之后找不到。无论你是做不出镜账号、Shorts、TikTok、商业接单剪辑，还是产品三维动画，这套方案都能帮你省下苦学几个月 Blender 的时间，也不用再拿真金白银去烧 AI 视频额度。）

如果你从这篇内容里有所收获，随手给原帖点个赞、转发或引用都会帮上大忙。我花了几个星期搭建工具、又花了好几个小时整理成文，而你只需要花 2 秒钟。

---

## 7 分钟一次性配置

你只需要在 Claude Desktop 里配置这一次即可：

1. 下载 Blender（免费）并安装 Blender MCP 插件。制作过程中保持 Blender 处于打开状态。

2. 通过文末的免费资源包链接，下载 **finn-x-blender-mcp.zip** Skill 文件（不要解压）。

3. 依次打开 Claude -> Plugins -> Add -> Upload Plugin -> 直接把 zip 压缩包拖进去。

4. 在 Claude 中接入一个图像生成工具，用来生成参考静帧（任何平台都能原生兼容，也可以直接拖入你自己的参考图）。

5. 当 Claude 首次请求控制 Blender 时，点击 Allow（允许）。

6. 输入 **/finn-x-blender-mcp**，再用两句话描述你想要的 3D 镜头即可。

```
/finn-x-blender-mcp 6-second living x-ray shot of a shark using Shark.blend with thin white callout lines
```

![](/uploads/finn-ardley-3d-animations-claude-blender/body-02-2129480300019224576.jpg)

---

## 这 50 个 3D 模板里到底有什么

这 50 个模板几乎涵盖了大家在 Shorts、TikTok、YouTube 以及客户定制剪辑中真正会用到的所有 3D 风格，而且你可以把主体替换成任何产品、物件或话题。从风格化的短视频，到机械剖面拆解，再到暗调 3D 科普解说一应俱全：

![](/uploads/finn-ardley-3d-animations-claude-blender/body-03-2129480367325216768.jpg)

- **3D 科普解说与剖面展示：** 动态 X 光透视镜头、暗色工作台上的机械/产品爆炸拆解图、神经网络、DNA 双螺旋、多米诺骨牌连锁、微缩房间

- **商业、金融与 SaaS：** 3D 攀升柱状图、股票折线图、成堆现金、雕像价格分段展示、时间轴轨道、人群统计数据、正面对决对比

- **故事叙事与视觉钩子：** 纸页滑开露出蓝图的侦探案卷桌、HUD 扫描界面、发光灯箱台、报纸头条特写、复古电视机画框、带白色引线标注的暗调核心物件

- **地图、地球仪与世界场景：** 棋子可移动的战术指挥沙盘、发光地图路线轨迹、玻璃质感地球仪、地形飞越镜头、3D 照片视差效果

- **3 秒留存小组件与动态图形：** 指纹扫描、地图扫描、6 位数字验证码、手机屏幕样机、碎裂玻璃标题卡

![原帖视频预览图](/uploads/finn-ardley-3d-animations-claude-blender/body-04-2129480521172348928.jpg)

---

## 值得拆解学习的 12 个 3D 灵感 YouTube 频道（以及各自最值得借鉴的亮点）

在运行你的第一条提示词之前，建议先花 15 分钟看看最顶尖的 3D 频道是如何把控剪辑节奏、设计运镜构图，并在前 3 秒抓住观众注意力的。下面就是我自己在用的灵感参考清单（从总播放量超 840 亿的 Shorts 巨头，到仅靠 10 条视频就杀出重围的黑马小号）：

![](/uploads/finn-ardley-3d-animations-claude-blender/body-05-2129480600734019585.jpg)

**爆款风格化 3D 与 2.5D Shorts 短视频：**

- **[Zelva](https://www.youtube.com/@zelvastudio)**（19 条视频，1260 万次播放）：风格化的漫画/手绘感打光 + 极具戏剧张力的镜头角度，一眼就能从千篇一律的普通 3D 画面中脱颖而出。

- **[Ricks Clips](https://www.youtube.com/@ricksclips3000)**（23.1 万订阅，4.85 亿次播放）：将简单的 2D 角色放进生动的 3D Blender 世界中（单条铁轨主题的 Short 就拿下了 3300 万次播放）。

- **[Zack D. Films](https://www.youtube.com/@zackdfilms)**（2990 万订阅，848 亿次播放）：重点研究他如何从第 1 帧就直接切入动作高潮，毫无废话铺垫。非常适合搭配 Living X-Ray（动态 X 光透视）和 Exploded View（爆炸拆解图）模板。

**暗调氛围感 3D 叙事与长视频节奏：**

- **[fern](https://www.youtube.com/@fern-tv)**（580 万订阅，7.74 亿次播放）：暗黑氛围感打光与缓慢 3D 推镜头的黄金标杆。可直接搭配 Station Nine、Case File（案卷桌）和 Detective HUD（侦探 HUD）模板使用。

- **[LEMMiNO](https://www.youtube.com/@LEMMiNO)**（590 万订阅，6.88 亿次播放）：重点学习他极简的白色引线标注、档案纸质幻灯片切换，以及干净利落的暗色地图。完美契合 Light Table（发光灯箱台）和 Map Route Trace（地图路线轨迹）模板。

- **[MagnatesMedia](https://www.youtube.com/@MagnatesMedia)**（190 万订阅，1.95 亿次播放）：商业故事叙事、报纸头条特写、钞票堆叠以及 3D 照片视差效果的最佳参考范本。

**3D 剖面拆解、硬核科普与地图：**

- **[Jared Owen](https://www.youtube.com/@JaredOwen)**（450 万订阅，5.5 亿次播放）：全 YouTube 最干净利落的机械爆炸拆解图与带标注的 3D 剖面动画。

- **[neo](https://www.youtube.com/@neoexplains)**（300 万订阅，4.18 亿次播放）：重点研究他的玻璃质感地球仪、地形飞越镜头，以及发光的边界线与路线轨迹。

**作品不到 15 条的黑马小频道（借鉴它们的切入角度，而不是照搬选题）：**

- **[Dig Deep 3D](https://www.youtube.com/@digdeep3d)**（11 条视频，1790 万次播放）：主打“一个 [平平无奇的东西] 是如何变成 [疯狂大工程] 的”叙事模式。

- **[PivotAndPinion](https://www.youtube.com/@pivotandpinion)**（8 条视频，1060 万次播放）：切入小众蓝海语种（泰米尔语）的 3D 机械原理解说。

- **[cove3D](https://www.youtube.com/@cove3d)**（9 条视频，610 万次播放）：专做让人看完立刻想转发到群聊里的“日常错误习惯”类 3D 科普。

- **[BuildUp 3D](https://www.youtube.com/@thebuildup3d)**（10 条视频，290 万次播放）：城市历史变迁与地标建筑的延时搭建动画（如拉斯维加斯大道、纽约时代广场）。

---

## 额外彩蛋：finn-x-blender-mcp.zip 里还打包了什么

为了省去你来回折腾 5 个不同下载包的麻烦，我把自己整套 3D 与动画制作技术栈直接整合进了 **finn-x-blender-mcp.zip** 里——只需上传一次，Claude 就能自动路由到对应的引擎：

- **4K Blender MCP + 50 个镜头模板：** 涵盖 X 光透视、爆炸拆解图、地球仪、3D 图表、地图、UI 小组件，外加完整的搭建手册与问题排查指南。

- **[Ricks Clips](https://www.youtube.com/@ricksclips3000)** **2.5D/3D Studio（4.85 亿次播放 · ricks-clips-studio/）：** 完整的 Claude + Three.js + Remotion 迷你动画工作室，内置 20 个绑定好骨骼的角色、1930 年代市中心街区与杂货店 3D 场景、镜头语言规范、自动构图检查，以及 Lite / Full 两档灯光配置。

- **Roblox 3D Blender 与 Minecraft 3D Blender 工作流：** 零成本的 Claude Code x Blender 故事动画完整工作流——那些斩获 4 亿+ 播放量的 Roblox 故事频道，以及仅靠前 9 条视频就突破 1000 万+ 播放量的全新 Minecraft 3D Shorts 频道，背后用的正是这套同款流程。

- **爆款纯代码动画工作流：** **[Kurzgesagt](https://www.youtube.com/@kurzgesagt)**（40 亿次播放）、**[The Infographics Show](https://www.youtube.com/@TheInfographicsShow)**（70 亿次播放）同款风格、火柴人（Stickman）代码动画以及地图科普解说（Map Explainers），全部直接集成在 **/finn-x-blender-mcp** 中统一路由调度。

---

## 免费获取全合一 Skill + 50 个提示词模板

在这里免费获取 **finn-x-blender-mcp.zip**（所有工具已打包进同一个 Claude 插件）以及完整的 50+ 提示词库：
