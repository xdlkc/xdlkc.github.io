---
title: "让 Grok bot 每天早上定时出一个 AI 早报的视频"
date: 2026-10-08 18:52:49
kind: repost
categories:
  - 转载
tags:
  - "Grok Bot"
  - "AI 早报"
  - "提示词"
  - "视频"
author: "歸藏(guizang.ai) (@op7418)"
source_name: "X"
original_url: https://x.com/op7418/status/2108148604447883464
original_title: "让 Grok bot 每天早上定时出一个 AI 早报的视频"
canonical_original: true
cover: /uploads/op7418-grok-bot-ai-morning-video-prompt/poster.jpg
---

> 原作者：歸藏(guizang.ai) (@op7418)｜原文：<https://x.com/op7418/status/2108148604447883464>｜发布时间：2026-10-08 18:52（北京时间）

让 Grok bot 每天早上定时出一个 AI 早报的视频，没想到效果还真挺不错的！

全程都没用我本地电脑，全跑在它的云端虚拟机上，包括内容收集、写代码和视频渲染。

我写了个提示词，直接复制过去的话，你的 Grok bot 也能执行这些任务

提示词太长放下面了

<video src="/uploads/op7418-grok-bot-ai-morning-video-prompt/video.mp4" poster="/uploads/op7418-grok-bot-ai-morning-video-prompt/poster.jpg" controls></video>

提示词：

把里面的 @<你的用户名> 和"其他来源"换成对方自己的

请帮我搭一套「AI 早报 + 讲解视频」流程：每天整理前一天的 AI 资讯，出一份文字简报，再做成一条约 90 秒的中文讲解视频。先装好环境，用昨天的内容试跑一期，交给我验收。

【一、安装 skill（在你自己的电脑上）】
把下面三个公开仓库克隆到 ~/.claude/skills/ 下，每个都完整读一遍 SKILL.md 和它引用的文件：
- https://github.com/op7418/guizang-product-video-skill （视频制作流程：React + GSAP 搭画面，Playwright 逐帧渲染，FFmpeg 合成）
- https://github.com/op7418/guizang-social-card-skill （版式：瑞士风，纸白底，安全橙 #FF6B35）
- https://github.com/op7418/Humanizer-zh （旁白去 AI 腔）
按 skill 的环境检查把缺的依赖装齐（Node、Playwright + Chromium、FFmpeg、Python 等）。另外装 edge-tts 做中文配音，可以先用 zh-CN-YunxiNeural，语速 +20%；有更稳定的 TTS 也可以换。

【二、采集资讯（日期 Y = 我所在时区的昨天）】
- 时间窗口用我所在时区的完整一天，换算成 UTC 再查，不要直接用 UTC 零点。
- 来源：我的 X 收藏、我自己在 Y 当天发的推文（按 赞 + 2×评论 + 2×收藏 取前 3，附上评论区里有实质内容的观点），以及我下面列出的其他来源。
- 我的 X 账号：@<你的用户名>
- 其他来源（可选）：<比如某个 newsletter 的发件邮箱、某个网页>
- 某个来源读不到时，如实写"没读到"，和"没更新"分开写。

【三、文字简报】
- 把相关内容归成 5–7 条主线，每条一句话标题，加一两句要点，带上关键数字。
- 每条都要附原推链接 https://x.com/<用户名>/status/<id>，补过背景的再附一个官方来源。
- 价格、跑分、融资额这类数字要回官方页核对。传言标"未证实/社区传言"。绝不编造数字、引用、链接或用户名，评论作者按推文 id 回填。

【四、讲解视频】
- 完全按 Product Video skill 的流程做：先写 DIRECTION.md，再搭镜头，最后渲染。画面的字体、配色和排版沿用社交卡片 skill。
- 结构：片头（AI 早报 + 日期 + 今日条数）→ 每条新闻一屏（标题、1–2 个橙色关键数字、来源账号）→ X 雷达一屏 → 片尾。总长 60–90 秒，默认横屏 1920×1080。
- 旁白中文口语化，先用 Humanizer-zh 过一遍。每句单独合成配音并量出时长，镜头、字幕和动作时间都按实际配音时长来对齐。字幕烧录进画面，人声出现时把音乐压低。
- 视频里只放简报里已经有的事实，不新增内容。
- 导出后跑 skill 自带的交付检查，抽帧逐屏看：文字不能溢出、重叠或截断，中文不能缺字，整片色调要统一。有问题先改完再交。

【五、交付】
发给我：文字简报全文、成片 mp4、旁白稿、3–4 张关键帧，再加一句话说明哪些步骤还不稳定。不要替我发任何消息或帖子。

试跑我满意之后，再帮我建一个每天早上 9 点自动跑的定时任务。

你也可以直接在这里 @ 你的 bot，让它加入到你的每日任务

还有个邪修玩法：<https://x.com/op7418/status/2108162381000093893>

再分享个邪修用法：

在 Agent 的云电脑里装个 Pi 或者 DeepSeek Harness 这类编程 Agent，把你其他 Code plan 用不完的额度配进去。

然后让 Grok Bot 调这些 token 去写代码、渲染视频，闲着的额度也就不浪费了
