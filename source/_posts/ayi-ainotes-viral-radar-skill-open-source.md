---
title: "0 成本全网自媒体爆款雷达 Skill 开源：覆盖 YouTube/TikTok/Reddit/X/小红书/抖音"
date: 2026-12-31 10:15:00
kind: repost
categories:
  - 转载
tags:
  - "内容生产"
  - "开源工具"
  - "智能体"
author: "AYi (@AYi_AInotes)"
source_name: "X"
original_url: https://x.com/AYi_AInotes/status/2137728486328713219
original_title: "0 成本全网自媒体爆款雷达 Skill 开源：覆盖 YouTube/TikTok/Reddit/X/小红书/抖音"
canonical_original: true
---

> 原作者：AYi (@AYi_AInotes)｜原文：<https://x.com/AYi_AInotes/status/2137728486328713219>（2026-12-29）

全体起立！！0 成本全网自媒体爆款雷达skill开源了！！

覆盖YouTube、TikTok 和 Reddit ，以及 X、小红书、抖音！
铁汁们，这套 0 成本全网爆款雷达终于跑通了，
封装成 Skill 直接给大家开源，
实测连跑 10 次跨平台接口实扣 $0.0000。

不用写一行爬虫，不用折腾 Cookie 封号，
也不用花几百上千块包月买监控软件，

跟 Claude Code或者Codex 说句话就能免费扒穿 
YouTube、TikTok 逐字稿和 Reddit 痛点，
直出 X、小红书、抖音三端改写看板。

这套 OmniViral Radar 我拿 Claude Code 实测跑了一轮，

以前人工翻外网视频加听写整理，随手就是两三个小时。

这次 8.4 秒拉回一条 65 万播放、3 小时 18 分的 YouTube 全英文大课完整逐字稿。

顺手扒出 TikTok 一条 223.5 万播放爆款带时间轴的前 8 秒原声开头，

一上来就拿上条视频 6 播放对比这条 260 万播放抓人眼球。

再去 Reddit 抓回老哥扒了 8 周日志的吐槽热帖，

97.6% 的 Token 全耗在重复重读旧聊天，真正写代码只占 0.36%，

不到一分钟浏览器直接弹出排好版的本地 HTML 看板。
底层接的是 Monid 刚开放的 Free Social API，

把 Reddit、TikTok、YouTube 的搜索、评论和视频语音转写全做成了 $0.00 一次，没有月租。

以前真正拦住人用通用接口网关的不是不会装，

主要是怕 Agent 抽风误调付费接口偷跑余额，

所以我直接把防扣费规矩焊进了 Skill 里：

→ 代码级 $0 白名单硬锁：

默认只放行 Reddit、TikTok、YouTube 17 个免费接口，碰付费接口直接物理拦截 

→ 三种模式一句切换：
拆百万播前 3 秒钩子、吞英文长课加 Reddit 交叉打假、挖评论区真实买单痛点，全自动出看板 

→ 同一个 Key 按次破国内爬虫关：

真要抓抖音低粉爆款榜、小红书高赞笔记或 X 搜索，

Monid 里 5200 多个按次接口也就几厘钱，必须先报价确认才放行

最后跟大家说点实在的，
免费档每个工作区每天限 200 次、每小时 50 次，

免费范围只包 Reddit、TikTok、YouTube 的公开内容，
批量矩阵号的高并发我还没拿它跑过，
但个人每天拆爆款筛选题完全够用。

做内容最亏的活是拿自己的时间去替 AI 搬运字幕，
终端一行命令就能装进 Claude Code 或Codex、 Cursor以及豆包工作、workbudy等agent都可以：

npx skills add ayi-ai/omniviral-radar

开源仓库、免费 API 领取入口和两步上手命令，
全放一楼评论区了，老规矩大家自取👇
