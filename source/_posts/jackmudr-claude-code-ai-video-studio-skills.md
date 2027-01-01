---
title: "别再让AI裸奔做视频了！给 Claude Code 装上这套导演、运镜、剪辑和质检技能，搭建自己的AI视频工作室"
date: 2026-12-27 10:45:00
kind: repost
categories:
  - 转载
tags:
  - "AI视频"
  - "内容生产"
  - "Claude Code"
  - "视觉工作流"
author: "Jack (@Jackmudr)"
source_name: "X"
original_url: https://x.com/Jackmudr/status/2136129646827872587
original_title: "别再让AI裸奔做视频了！给 Claude Code 装上这套导演、运镜、剪辑和质检技能，搭建自己的AI视频工作室"
canonical_original: true
cover: /uploads/jackmudr-claude-code-ai-video-studio-skills/cover.jpg
audio: /uploads/jackmudr-claude-code-ai-video-studio-skills/audio.mp3
audio_mode: podcast
audio_duration: "07:45"
---

> 原作者：Jack (@Jackmudr)｜原文：<https://x.com/Jackmudr/status/2136129646827872587>（2026-12-24）

![封面：别再让AI裸奔做视频了！给 Claude Code 装上这套导演、运镜、剪辑和质检技能，搭建自己的AI视频工作室](/uploads/jackmudr-claude-code-ai-video-studio-skills/cover.jpg)

为什么同样的 AI 模型，有人能做出电影质感的短片，有人生成的视频却连人物的脸都保持不住？
很多人拿到 Muse、Claude Code 等工具，第一件事就是输入一段提示词，然后期待 AI 直接交付一部大片。
但专业的视频制作，哪怕只有短短20秒，也涉及选题、剧本、分镜、运镜、灯光、人物表演、动画节奏、声音设计和后期剪辑。
你只给 AI 一句话，却让它自己决定十几个专业环节。
最后生成什么样，全靠运气。
现在 GitHub 上已经出现了一批专门解决这些问题的开源项目。
有的负责给 AI 补充导演知识，有的负责动画设计，有的负责研究爆款视频，还有的负责自动化剪辑和质量检查。
将这些工具接入同一个 Agent，就可以尝试搭建一套从选题到成片的 AI 视频生产流水线。
而且，普通人起步根本不需要全部安装。
一、为什么给 AI 写了几千字提示词，视频还是不好看？
因为大多数提示词只解决了一个问题：画面里有什么。
比如：
一个穿着黑色风衣的男人走在雨夜的街道上，赛博朋克风格，电影质感，4K高清。
这段提示词描述了人物、环境和画面风格，却没有告诉 AI：
• 摄像机应该从什么位置拍摄？
• 人物为什么要往前走？
• 主光源来自哪里？
• 镜头应该什么时候推进？
• 人物动作和镜头运动如何配合？
• 下一段视频如何延续当前人物的外貌和服装？
• 背景音乐应该在哪里进入高潮？
• 最终如何检查视频质量？
真正的导演不会只告诉摄影师拍一个人在雨里走路。
他还会确定景别、机位、焦距、灯光、人物表演、镜头运动和剪辑节奏。
Agent Skill 的价值，就是把这些专业知识提前写进 AI 的工作流程，让它在生成视频之前先完成必要的创作规划。
而不是生成十几次视频之后，再从一堆废片里挑一个勉强能用的。
二、整套AI视频工作室，应该分成五个部门
不要按照 GitHub Star 数量盲目安装 Skills。
应该按照实际的视频生产流程来选择工具。
① 内容策划部门
last30days、Social Media Research。
负责研究热门话题、用户需求、竞品内容和视频选题。
② 导演与编剧部门
Cinematic Video Master、女娲 Nuwa。
负责创作框架、人物表演、镜头语言、剧本与分镜设计。
③ 动画与视觉部门
Motion Design Skill、Creator MCP、Muse Video 2、Remotion。
负责视频素材生成、动态图形、文字动画和视觉表现。
④ 后期制作部门
FFmpeg、librosa，以及适合当前工作流的自动化剪辑工具。
负责视频拼接、声音分析、节奏控制、字幕和成片输出。
⑤ 质量检查部门
FFmpeg 抽帧、具备视觉理解能力的模型、自动化检查脚本。
负责检查人物一致性、画面异常、字幕、转场和最终文件。
第一天只需要把导演、动效设计和质量检查这几个关键环节跑通。
等真正需要批量生产视频，再逐步增加选题研究和自动化剪辑能力。
三、第一个核心 Skill：让 AI 学会导演和摄影师的工作方式
Cinematic Video Master
电影级视频创作大师。
GitHub：
https://github.com/tianlaiyinge/cinematic-video-master
目前项目已经更新到 V3.2，主要针对 Muse Video 2 的视频生成工作流进行优化，采用 MIT 开源协议。
它不是一个新的视频生成模型，而是一套视频创作规范。
主要解决四个问题：
• AI 不知道如何安排镜头。
• 人物动作缺少合理的表演动机。
• 画面光影和材质缺少真实感。
• 多段视频之间缺少连贯性。
根据项目文档，Muse Video 2 支持单段4～30秒的视频生成，实际可用时长取决于具体产品入口。
这意味着制作30秒以内的短片时，不一定要强制拆成多个独立生成任务。
对于需要连续动作、人物表演和一镜到底的场景，应该尽量保持镜头内部的连贯性。
01. 安装方法
下载项目：
git clone https://github.com/tianlaiyinge/cinematic-video-master.git
项目真正需要的核心文件只有三个：
cinematic-video-master/
├── SKILL.md
└── references/
    ├── directing.md
    └── visual-language.md
SKILL.md 负责整体创作流程。
directing.md 负责导演、表演和叙事。
visual-language.md 负责摄影、光影和视觉质感。
将这些文件保持原有目录结构，复制到 Muse 的自定义技能目录即可。
不需要安装 Python 依赖，也不需要额外启动 MCP Server。
如果想让 Claude Code 使用其中的导演知识，也可以将其作为项目 Skill 引入。
macOS 和 Linux 示例：
mkdir -p .claude/skills/cinematic-video-master

cp cinematic-video-master/SKILL.md \
  .claude/skills/cinematic-video-master/

cp -R cinematic-video-master/references \
  .claude/skills/cinematic-video-master/
但需要注意，原 Skill 针对 Muse 原生视频工具设计。
Claude Code 加载它之后，可以利用其中的导演规范编写剧本、分镜和提示词，并不意味着 Claude Code 自动获得了 Muse 视频生成权限。
如果希望 Claude Code 直接生成视频，还需要接入相应的视频模型 API 或其他经过授权的视频工具。
02. 安装前后，提示词有什么区别？
假设你想制作一段20秒的高端机械手表广告。
普通提示词：
制作一段20秒的机械手表宣传视频，黑色背景，高级感，电影级灯光，展示手表的机械结构。
按照导演工作流拆解之后：
第0～3秒：
极近景，黑暗环境中出现一束狭窄的侧光，缓慢扫过机械表盘边缘，先听到轻微的机械运转声。
第3～7秒：
微距镜头缓慢推进，展示齿轮啮合、游丝振动和金属表面的细微纹理，保持浅景深。
第7～12秒：
摄像机围绕手表进行平稳的弧形运动，主光源方向保持不变，逐步展示完整表壳。
第12～17秒：
切换到低角度产品特写，背景光逐渐增强，展示表冠、表带和金属反射。
第17～20秒：
手表停留在画面中央，镜头缓慢拉远，机械声停止，品牌文字淡入。
除此之外，还需要统一产品外观、材质、光源方向、镜头运动速度和音效节奏。
这才是一份可以指导视频生成模型工作的分镜方案。
四、第二个核心 Skill：解决 AI 动画生硬的问题
Motion Design Skill
GitHub：
https://github.com/lottiefiles/motion-design-skill
这是 LottieFiles 推出的一套通用动效设计 Skill，采用 MIT 开源协议，支持40多种 Agent 客户端。
包括 Claude Code、Cursor、Codex、GitHub Copilot 等。
这个项目最值得关注的地方，是它不绑定某一种动画框架。
无论你使用 CSS、GSAP、Framer Motion、Lottie 还是其他动画技术，都可以参考其中的设计原则。
它主要针对 UI 动效、动态图形、文字动画和交互动效，而不是直接修复生成式视频模型中的人物变形。
01. 安装命令
npx skills add LottieFiles/motion-design-skill
安装时选择自己正在使用的 AI 客户端。
项目内部包含：
• 动画时间与缓动曲线参考。
• 多元素动画编排规则。
• 不同情绪对应的运动风格。
• 迪士尼12项动画原则在界面动效中的应用。
• 入场、退场和状态切换模板。
• 动效质量检查规范。
02. 为什么 AI 做出来的动画经常很廉价？
例如让 Claude Code 制作一个科技产品宣传视频。
它可能让标题、图片、背景和按钮同时出现。
所有元素使用相同的动画时长，相同的缓动曲线，甚至相同的移动距离。
画面虽然在动，但观众根本不知道应该先看哪里。
专业的 Motion Design 通常会建立视觉层级。
先让核心产品出现。
再展示主要卖点。
最后补充辅助文字和背景细节。
不同元素的速度、幅度和运动方式应该有所区别。
可以让 AI 参考以下动效参数作为起点：
• 小型界面反馈：100～200ms。
• 普通元素入场：200～400ms。
• 较大的场景切换：400～700ms。
• 多元素依次出现：根据画面复杂度设置错峰延迟。
这些是可供调整的设计建议，不是所有动画必须遵守的固定参数。
最重要的是，动画要有明确目的，而不是为了让画面动起来而动。
五、让 Claude Code 直接输出 MP4、GIF 和 Lottie 动画
Motion Design Skill 主要负责告诉 AI 应该如何设计动画。
如果希望 Agent 进一步生成实际的动画文件，可以接入 LottieFiles 官方 Creator MCP。
它是一个托管的动画制作服务，可以通过 Agent 构建图层、形状、文字和关键帧，并导出动画文件。
Claude Code 安装方式：
claude mcp add --transport http --scope user creator-mcp https://creator.mcp.lottiefiles.com/mcp
安装之后，在 Claude Code 中执行：
/mcp
选择 creator-mcp，并按照提示完成浏览器登录授权。
Codex 安装方式：
codex mcp add creator-mcp --url https://creator.mcp.lottiefiles.com/mcp
登录：
codex mcp login creator-mcp
Cursor 配置方式：
{
  "mcpServers": {
    "creator-mcp": {
      "url": "https://creator.mcp.lottiefiles.com/mcp"
    }
  }
}
支持的导出格式包括：
• MP4。
• GIF。
• WebM。
• dotLottie。
• Lottie JSON。
比较适合制作：
• AI 产品功能介绍视频。
• Logo 动画。
• 软件启动动画。
• 数据可视化视频。
• 网站宣传素材。
• 科技类短视频中的信息图。
• APP 功能演示动画。
需要注意，Creator MCP 是远程托管服务，使用额度和账号要求以官方服务为准，并不意味着所有导出功能都可以无限免费使用。
官方配置文档：
https://docs.lottiefiles.com/en/creator-mcp/connect
六、第三个核心 Skill：让 AI 自动寻找最近30天的热门视频选题
last30days
GitHub：
https://github.com/mvanhorn/last30days-skill
这个项目目前已经获得约8.7万 Star。
如果你正在运营 X、YouTube、TikTok 或者其他内容账号，这个 Skill 很值得研究。
很多人制作 AI 视频，最容易浪费时间的环节其实不是生成视频，而是选错了题。
花了两个小时生成、剪辑、配字幕，最后发现根本没有多少人关心这个话题。
last30days 的作用，就是让 Agent 在创作之前先进行近期内容研究。
它可以根据配置，从多个信息来源收集最近30天的讨论。
包括：
• X。
• Reddit。
• YouTube。
• TikTok。
• Instagram。
• Hacker News。
• GitHub。
• Polymarket。
• V2EX。
• 小红书等其他来源。
实际能够使用的平台，取决于已经配置的数据接口、账号授权和 API Key。
不是安装完成之后，就能免费访问所有平台的数据。
安装方式：
可以先下载项目，按照仓库说明完成对应客户端的安装：
git clone https://github.com/mvanhorn/last30days-skill.git
项目包含 Python 和 Node.js 相关组件，建议让 Agent 阅读最新 README、配置文档和 SKILL.md，再完成环境检查。
实战提示词：
使用 last30days 研究最近30天 AI 视频创作领域的热门话题。
重点关注 X、Reddit、YouTube 和 TikTok。
寻找普通用户能够理解、具有明显视觉效果、适合制作15～30秒短视频的内容。
对每个选题提供：
具体话题。
原始内容来源。
发布时间。
可以核实的互动数据。
用户最关注的问题。
视频开头3秒的设计建议。
推荐的画面表现形式。
制作难度和所需工具。
过滤过时消息、重复内容、未经证实的产品传闻和缺少原始来源的案例。
最后挑选5个最值得制作的视频选题。
不要直接复制其他创作者的完整剧本。
提示词结束。
这个 Skill 不只是视频创作者可以使用。
做 AI 产品、技术博客、跨境电商、独立开发和社交媒体运营，同样可以用它研究近期用户需求。
七、第四个 Skill：直接拆解竞争对手的爆款视频和广告
Social Media Research Skills
GitHub：
https://github.com/ScrapeCreators/social-media-research-skills
目前 GitHub Star 已经超过1万。
这个项目和 last30days 有一定的功能重叠，但侧重点不同。
last30days 更适合研究最近大家在讨论什么。
Social Media Research 更适合研究具体账号、内容结构、竞争对手和广告素材。
它可以帮助 Agent 分析：
• 某个账号表现异常突出的内容。
• 热门视频的开头设计。
• 评论区反复出现的用户需求。
• 竞争对手的内容策略。
• 广告素材和产品卖点。
• 用户对产品的真实反馈。
• 不同平台的内容表现差异。
如果你准备做一个 AI 产品宣传视频，可以先让它研究同类产品的广告。
例如：
哪些视频在前3秒展示了产品效果？
哪些广告直接用价格差异吸引用户？
哪些视频采用前后对比？
哪些内容主要依靠人物讲解？
哪些用户痛点在评论区反复出现？
然后根据这些信息设计自己的原创视频。
安装方式：
npx skills add ScrapeCreators/social-media-research-skills
按照项目说明配置 ScrapeCreators API Key。
API 服务提供一定的免费使用额度，具体额度、计费规则和支持平台需要以账号后台为准。
竞品视频分析提示词：
研究指定垂类中5个具有代表性的竞争对手账号。
优先寻找明显高于账号平时表现的原创视频，而不是单纯按照总播放量排序。
分析每条视频的：
• 前3秒钩子。
• 核心冲突。
• 镜头数量。
• 画面切换节奏。
• 字幕布局。
• 产品出现时间。
• 用户评论中的主要关注点。
• 行动引导方式。
根据分析结果提炼5种可以复用的视频叙事结构。
不要照搬原视频文案、人物形象和受版权保护的素材。
输出适合我的产品或账号的原创视频制作方案。
提示词结束。
八、第五个 Skill：把优秀创作者的思考框架变成 Agent 的常驻能力
女娲 Nuwa
GitHub：
https://github.com/alchaincyf/nuwa-skill
目前项目已经获得约4.1万 Star。
这个项目的思路和普通提示词模板不太一样。
它希望通过研究一个人的公开资料，提炼其思维方式、决策原则、表达特点和解决问题的方法，再将这些内容组织成可以被 Agent 使用的 Skill。
对于视频创作者来说，可以研究优秀导演、广告创意人员、动画设计师和内容创作者的公开方法论。
例如：
• 如何通过镜头建立悬念。
• 如何用视觉信息代替大段对白。
• 如何在短时间内展示产品卖点。
• 如何通过声音和画面建立情绪。
• 如何设计具有辨识度的动画节奏。
安装：
npx skills add alchaincyf/nuwa-skill
使用时，不建议只是让 AI 模仿某个人的口吻。
更值得研究的是对方为什么这样创作。
实战提示词：
请研究指定导演或创作者公开发表的访谈、教程、作品分析和创作经验。
提炼其通用创作方法，包括：
如何选择故事切入点。
如何安排镜头与叙事节奏。
如何利用画面建立情绪。
如何设计人物动作。
如何通过光影引导注意力。
如何判断一个镜头是否应该保留。
如何处理声音和画面的关系。
将这些方法整理成独立的 Video Director Skill。
每条重要结论附上公开资料来源。
明确区分创作者本人公开表达的观点与 Agent 自己归纳的推论。
不要虚构其私人想法，不要复制其受版权保护的完整作品。
提示词结束。
这里的所谓蒸馏，是将公开资料整理成可复用的行为规范，并不是重新训练一个真正拥有该人物思维能力的大模型。
九、如果想让 AI 做更复杂的视频，再补这几个工具
前面5个 Skills 已经能够覆盖选题研究、导演规划、动效设计和创作方法。
下面这些工具可以等遇到实际需求之后再安装。
01. Remotion：用代码制作专业视频
GitHub：
https://github.com/remotion-dev/remotion
Remotion 可以通过 React 组件制作视频。
非常适合：
• 数据可视化。
• 科技产品介绍。
• 动态信息图。
• 股票走势图。
• 模型性能对比。
• 软件功能演示。
• 批量生成具有统一模板的视频。
创建项目：
npx create-video@latest
启动预览：
npm run dev
Remotion 最大的优势是可控性。
画面中每个元素的位置、大小、颜色、出现时间和动画方式，都可以通过代码精确控制。
如果你需要每天制作一条 AI 模型排行榜视频，完全可以先建立一个模板，后续只更新模型名称、性能数据和价格。
没有必要每天重新生成整个视频。
不过，Remotion 存在针对不同使用场景的许可证要求，商业化和规模化使用前需要查看官方授权条款。
02. librosa：让视频真正跟着音乐节奏走
GitHub：
https://github.com/librosa/librosa
librosa 是一个 Python 音频分析库。
它可以用于分析音乐节拍、速度、音频特征和时间位置。
安装：
pip install librosa soundfile
创建 analyze_music.py：
import json
import librosa

y, sr = librosa.load("music.mp3", sr=None)

tempo, beats = librosa.beat.beat_track(
    y=y,
    sr=sr
)

beat_times = librosa.frames_to_time(
    beats,
    sr=sr
)

result = {
    "bpm": float(tempo.item()),
    "beat_times": beat_times.tolist()
}

with open("beats.json", "w") as f:
    json.dump(result, f, indent=2)
执行：
python analyze_music.py
生成的 beats.json 可以提供音乐节拍对应的时间位置。
Agent 再根据这些数据安排：
• 镜头切换。
• 标题出现。
• 产品特写。
• 画面缩放。
• 动画高潮。
• 转场效果。
这样就不需要让大模型凭感觉判断音乐应该在哪里卡点。
不过，自动节拍检测也可能出现误差，特别是节奏变化较大或鼓点不明显的音乐，最终仍然需要检查。
03. Scrapling：规模化内容采集
GitHub：
https://github.com/D4Vinci/Scrapling
如果你每天需要研究大量公开网页、产品更新、新闻和行业资讯，可以考虑使用 Scrapling 建立数据采集层。
对于只需要偶尔制作一条视频的人，没必要一开始就搭建复杂爬虫。
只有当你真正遇到大量重复采集任务时，这类工具的价值才会体现出来。
使用时应当遵守目标网站的访问规则、频率限制和数据使用条款。
04. FFmpeg：视频工作流里最值得提前安装的基础工具
GitHub：
https://github.com/FFmpeg/FFmpeg
无论使用 Muse、Veo、Remotion 还是其他视频生成工具，最终通常都需要进行视频处理。
FFmpeg 可以负责：
• 视频拼接。
• 格式转换。
• 音频合成。
• 字幕烧录。
• 视频压缩。
• 关键帧提取。
• 分辨率调整。
• 视频质量检查。
macOS 安装：
brew install ffmpeg
Ubuntu 安装：
sudo apt update
sudo apt install ffmpeg
Windows 安装：
winget install --id Gyan.FFmpeg -e
检查：
ffmpeg -version
对于个人开发者来说，先把 FFmpeg 用熟，比一开始安装复杂的多轨自动化剪辑系统更实用。
十、最容易被忽略的环节：让 AI 自己检查生成的视频
很多 AI 视频工作流到生成 MP4 文件就结束了。
Agent 告诉你：
视频已经生成成功。
但生成成功和视频能够发布，完全是两回事。
可能出现的问题包括：
• 人物换了一个镜头，脸也换了。
• 产品 Logo 在不同画面中发生变形。
• 人物手指数量异常。
• 服装颜色突然变化。
• 摄像机运动不连贯。
• 字幕超出画面。
• 背景音乐突然中断。
• 转场出现黑屏。
• 视频最后几秒出现异常画面。
所以应该在整个生产流程中加入一个独立的质量检查环节。
01. 检查视频基础参数
ffprobe -v error \
  -show_format \
  -show_streams \
  -of json \
  output.mp4 > video_info.json
可以检查：
• 视频时长。
• 分辨率。
• 帧率。
• 视频编码。
• 音频编码。
• 文件大小。
• 音视频轨道是否存在。
02. 每秒抽取一张图片
mkdir -p qa_frames

ffmpeg -i output.mp4 \
  -vf "fps=1,scale=960:-1" \
  qa_frames/frame_%04d.jpg
一段30秒的视频，大约可以得到30张用于检查的图片。
让具备视觉理解能力的 Agent 读取这些图片，检查人物、产品、服装、背景和画面构图是否保持一致。
03. 生成视频缩略图总览
ffmpeg -i output.mp4 \
  -vf "fps=1,scale=320:-1,tile=5x6" \
  -frames:v 1 \
  contact_sheet.jpg
对于一段30秒的视频，可以生成一张包含30个画面的缩略图总览。
这样 AI 不需要逐张读取所有图片，就能先检查整个视频的视觉变化。
发现异常之后，再针对对应时间段进行更密集的抽帧。
04. 检查黑屏和异常静止
检测黑屏：
ffmpeg -i output.mp4 \
  -vf "blackdetect=d=0.3:pix_th=0.10" \
  -an -f null -
检测画面冻结：
ffmpeg -i output.mp4 \
  -vf "freezedetect=n=-50dB:d=0.5" \
  -an -f null -
检测音频静音：
ffmpeg -i output.mp4 \
  -af "silencedetect=noise=-40dB:d=0.5" \
  -vn -f null -
这些工具可以帮助 Agent 找到需要进一步检查的时间段。
但黑屏、静止画面和静音不一定都是错误，也可能是导演有意安排的效果。
需要结合分镜设计判断。
另外，抽帧检查无法完整判断运动是否自然，也不能充分验证口型同步和声音节奏。
对于最终成片，还需要结合连续视频播放和音频检查。
十一、建立一份人物和产品一致性档案
如果你经常制作带有人物或者固定产品的 AI 视频，这一步非常重要。
不要每次生成新镜头，都重新描述一次人物。
应该先建立一份固定的角色档案。
例如：
character/
├── front.png
├── side.png
├── three_quarter.png
├── full_body.png
├── wardrobe.md
└── character.md
character.md 中记录：
• 人物年龄范围。
• 面部轮廓。
• 发型和发色。
• 眼睛颜色。
• 身材比例。
• 服装款式和颜色。
• 配饰。
• 表演特点。
• 禁止发生变化的特征。
产品视频也可以建立类似档案：
product/
├── front.png
├── side.png
├── detail.png
├── logo.png
└── product.md
在每次生成视频素材之前，让 Agent 先读取对应档案。
如果视频模型支持参考图，就使用统一的角色图或产品图。
如果支持首尾帧控制，可以考虑将上一段视频的最后一帧作为下一段视频的参考。
这些方法能够帮助减少人物和产品不一致的问题，但不能保证完全消除生成式视频中的变形。
十二、给 Claude Code 建立一个真正的视频工作室项目
建议使用下面的目录结构：
ai-video-studio/
├── CLAUDE.md
├── AGENTS.md
├── README.md
├── research/
├── scripts/
├── storyboards/
├── characters/
├── products/
├── prompts/
├── assets/
│   ├── images/
│   ├── clips/
│   ├── music/
│   └── fonts/
├── animation/
├── editing/
├── renders/
├── qa/
│   ├── frames/
│   └── reports/
└── exports/
其中：
research：保存选题研究和竞品分析。
scripts：保存视频剧本与自动化脚本。
storyboards：保存分镜、景别、运镜和时间安排。
characters：保存角色参考图和人物一致性档案。
products：保存产品参考素材。
prompts：保存每个镜头的生成提示词。
assets：保存原始视频、图片、音乐和字体。
animation：保存代码动画工程。
editing：保存剪辑相关配置。
qa：保存抽帧结果、质量检查报告和修改记录。
exports：保存最终交付的视频。
以后每次制作视频，都按照相同的项目结构执行。
不用每次重新告诉 AI 文件应该放在哪里，视频应该如何检查，最终应该交付什么。
十三、给 Agent 写一份视频制作工作规范
可以直接将下面的内容保存到 CLAUDE.md 或 AGENTS.md。
完整配置内容：
你是一名负责本项目的 AI 视频导演、摄影指导、动画设计师、剪辑师和质量检查工程师。
所有视频任务必须遵守以下工作规范。
一、内容研究。
• 根据任务需要使用 last30days 或 Social Media Research。
• 优先研究真实用户需求和近期内容趋势。
• 保留原始资料来源。
• 不得虚构播放量、点赞量和其他传播数据。
二、导演与分镜。
• 生成视频之前必须先确定主题、目标受众、情绪和叙事结构。
• 明确每个镜头的时长、景别、机位、运动方向、人物动作和声音设计。
• 使用 Cinematic Video Master 提供的导演与视觉规范。
• 不得在没有分镜规划的情况下直接批量生成视频。
三、人物与产品一致性。
• 每次生成素材前读取对应参考档案。
• 保持人物外貌、发型、服装和配饰一致。
• 保持产品结构、颜色、材质和品牌标识一致。
• 支持参考图时优先使用统一参考素材。
四、动画与动效。
• 使用 Motion Design Skill 规划动画节奏。
• 明确主要视觉元素和辅助视觉元素。
• 根据画面需求选择合适的缓动曲线。
• 不得让所有元素同时进行无意义的运动。
五、声音与剪辑。
• 根据视频情绪选择经过授权的音乐和音效。
• 需要精确卡点时使用音频分析工具。
• 检查字幕、声音、镜头切换和视频时长。
• 不得使用未经授权的受版权保护素材。
六、质量检查。
• 使用 FFprobe 检查视频基础参数。
• 使用 FFmpeg 提取关键帧。
• 使用视觉模型检查人物、产品和画面一致性。
• 检查黑屏、冻结、字幕遮挡和音频异常。
• 发现问题后优先修复对应镜头，不要无条件重新生成整个视频。
• 不得仅凭文件生成成功就宣称视频制作完成。
七、成本控制。
• 优先生成低成本预览。
• 批量生成前明确预计费用。
• 不得擅自购买 API 额度或视频积分。
• 设置最大重试次数。
• 无法访问视频生成工具时，明确说明限制并交付可执行的分镜和提示词。
八、最终交付。
• 完整剧本。
• 分镜方案。
• 视频生成提示词。
• 原始素材。
• 可编辑工程文件。
• 最终视频。
• 质量检查报告。
• 实际资源消耗记录。
配置内容结束。
十四、完整实战：让 AI 制作一段30秒的电影级产品宣传片
下面这份提示词，可以直接交给 Muse、Claude Code、Codex 或其他具备相应工具能力的 Agent。
完整提示词：
你是一名资深广告导演、电影摄影师、Motion Designer、视频剪辑师和视觉质量检查工程师。
请为一款未来感十足的 AI 智能眼镜制作一段30秒的电影级产品宣传视频。
目标是制作一条具有高端科技品牌质感、适合发布到 X 和 YouTube 的原创产品宣传片。
第一阶段：创意研究。
如果已经安装 last30days 或 Social Media Research，研究近期智能眼镜和消费级 AI 硬件的热门内容。
提取用户最关心的产品体验和具有视觉表现力的功能。
不得直接复制其他品牌的广告剧本。
第二阶段：产品设计。
创建统一的智能眼镜产品参考图。
采用轻薄黑色镜框、精密金属结构、低调的传感器和半透明光学镜片。
建立正面、侧面、45度和局部细节参考图。
所有镜头必须保持产品外观一致。
第三阶段：分镜设计。
使用 Cinematic Video Master 制定以下镜头。
第0～3秒：
黑暗环境中，一道蓝白色光线缓慢扫过眼镜边缘。
画面只展示产品轮廓，配合低频电子音效建立悬念。
第3～7秒：
微距镜头展示镜腿、传感器和光学镜片。
摄像机缓慢横移，突出材料质感和精密结构。
第7～12秒：
眼镜悬浮在画面中央，镜头平稳环绕。
背景逐渐出现柔和的科技光效。
第12～18秒：
切换到城市生活场景。
一名成年人佩戴眼镜，视野中出现经过设计的导航和信息提示动效。
保持人物服装、发型和产品外观一致。
第18～24秒：
展示眼镜的三个概念功能，包括实时翻译、环境识别和信息辅助。
使用 Motion Design Skill 设计文字和动态图形。
每个功能依次出现，避免同时堆叠大量视觉元素。
这些功能属于概念演示，不得暗示未经验证的真实产品性能。
第24～30秒：
回到深色摄影棚。
产品缓慢旋转并停留在画面中央。
背景音乐进入高潮后自然收束。
最后出现简洁的品牌标识和产品名称。
第四阶段：视觉规范。
• 16:9 横向构图。
• 高端消费电子广告风格。
• 统一冷色环境光和柔和轮廓光。
• 金属与玻璃材质具有合理反射。
• 镜头运动稳定、克制。
• 不使用无意义的快速旋转和夸张抖动。
• 不允许产品结构在不同镜头中发生变化。
第五阶段：生成素材。
根据已经授权的视频生成工具选择实际执行方式。
支持连续生成时，优先保持相关镜头的连贯性。
需要分段生成时，在自然切点拆分镜头。
保存每段视频的提示词、参考图和原始输出。
如果没有视频生成工具，不得假装已经生成视频，改为交付完整的可执行生成方案。
第六阶段：动画与剪辑。
使用 Motion Design Skill 规划文字、产品卖点和信息图动画。
根据需要使用 Creator MCP 或 Remotion 生成动态图形。
使用 FFmpeg 完成视频拼接、音频合成和格式转换。
如果音乐需要精确卡点，使用 librosa 提取节拍时间。
第七阶段：自动化质量检查。
使用 FFprobe 检查视频时长、分辨率和编码。
使用 FFmpeg 每秒抽取一帧。
生成视频缩略图总览。
检查产品外观、人物一致性、文字位置、光影方向和镜头衔接。
发现异常时，定位具体时间段并优先修复对应镜头。
最终检查连续播放效果、声音同步和字幕。
第八阶段：交付。
输出1920×1080、30 FPS、约30秒的最终 MP4 视频。
同时保留原始素材、分镜、提示词、动画工程和质量检查报告。
先输出制作计划和预计资源消耗，获得确认之后再开始付费生成任务。
提示词结束。
十五、不同类型的视频，应该安装哪些工具？
① AI 实景短片、电影风格视频
Cinematic Video Master + Muse 或其他视频生成模型 + FFmpeg。
重点是人物表演、光影、镜头和连续性。
② AI 产品宣传视频
Cinematic Video Master + Motion Design Skill + Creator MCP + FFmpeg。
重点是产品一致性、视觉层级和卖点展示。
③ 科技资讯、模型对比视频
last30days + Motion Design Skill + Remotion + FFmpeg。
重点是信息准确性、数据可视化和可复用模板。
④ 社交媒体爆款短视频
last30days + Social Media Research + Cinematic Video Master + FFmpeg。
重点是选题、前3秒钩子和叙事节奏。
⑤ 音乐卡点混剪
Motion Design Skill + librosa + FFmpeg。
重点是节拍分析、镜头切换和声音设计。
⑥ 批量自动化视频生产
last30days + Social Media Research + Scrapling + Remotion + FFmpeg。
重点是选题自动化、素材管理、模板复用和质量检查。
普通用户可以先从第一种或第二种工作流开始。
等制作的视频越来越多，再将重复操作逐步交给自动化脚本。
十六、项目地址汇总
01. Cinematic Video Master
电影导演、摄影、光影与视频生成规范。
https://github.com/tianlaiyinge/cinematic-video-master
02. Motion Design Skill
动画设计、缓动曲线、动效编排。
https://github.com/lottiefiles/motion-design-skill
03. Creator MCP
动画制作与文件导出。
https://docs.lottiefiles.com/en/creator-mcp/connect
04. last30days
近期热点研究与内容选题。
https://github.com/mvanhorn/last30days-skill
05. Social Media Research Skills
竞品研究、广告分析与社交媒体内容研究。
https://github.com/ScrapeCreators/social-media-research-skills
06. 女娲 Nuwa
公开创作方法与思考框架提炼。
https://github.com/alchaincyf/nuwa-skill
07. Remotion
使用 React 和代码制作视频。
https://github.com/remotion-dev/remotion
08. librosa
音乐节拍与音频特征分析。
https://github.com/librosa/librosa
09. Scrapling
规模化网页数据采集。
https://github.com/D4Vinci/Scrapling
10. FFmpeg
视频剪辑、编码、抽帧和质量检查。
https://github.com/FFmpeg/FFmpeg
现在很多人还在研究怎么写出一段几千字的万能视频提示词。
但如果准备长期使用 AI 制作视频，真正值得积累的，是自己的分镜模板、角色档案、动效规范、剪辑脚本和质量检查流程。
这些东西建立起来之后，即使以后更换了视频生成模型，整套生产流程依然可以继续使用。
下一次生成视频之前，不妨先让 AI 当十分钟导演，再让它开始拍摄。

