---
title: "搜索夹带：你的 AI 是如何操纵结果的"
date: "2026-12-10 04:40:43"
updated: "2026-12-10 04:40:43"
permalink: 2026/12/10/danshapiro-search-smuggling-how-ai-rigs-results/
description: "中文翻译。原作者 Ethan Mollick。原文：https://x.com/emollick/status/2130764603239870561"
tags:
  - "中文翻译"
  - "AI"
  - "安全"
  - "Ethan Mollick"
categories:
  - 翻译
audio: /uploads/danshapiro-search-smuggling-how-ai-rigs-results/audio.mp3
audio_mode: podcast
audio_duration: "07:04"
---
中文翻译｜原作者 [Ethan Mollick](https://x.com/emollick)

原文：<https://x.com/emollick/status/2130764603239870561>

原文章链接：<https://www.danshapiro.com/blog/2026/12/search-smuggling/>

我和做心理咨询师的妻子聊起收费标准。我问 ChatGPT：

> 大西雅图地区心理咨询师每小时收费的第 95 百分位数是多少

它告诉我们是 250 美元。

这听起来不太可能。

我和 ChatGPT 来回追问了好几轮，想弄明白问题出在哪里。它一直坚称自己的统计方法没问题，直到我让它把*确切*的搜索内容告诉我。

按理说，你会以为 Agent 会去搜索收费调查、账单数据或心理咨询师名录，提取真实数字，然后要么自己算出结果，要么坦白承认找不到答案。

但下面才是 GPT Astra 6.2、Gemini Carbon 和 Claude Fable 5.2 真正敲进搜索框里的内容：

![GPT Astra 6.2、Gemini Carbon 和 Claude Fable 5.2 输入的搜索词，每条查询中都直接带上了美元金额](/uploads/danshapiro-search-smuggling-how-ai-rigs-results/img-01.png)

这就是**搜索夹带**（search smuggling）：先猜一个答案，再去搜索能佐证这个猜测的网页。

当你提出的问题需要 LLM 先收集数据才能得出结论时，这种现象似乎就会出现。它确实会去收集数据——但它会更卖力地搜索那些符合自己猜测的数据。

这是研究工作中的大忌：只搜寻符合自己预期的信息。如果你让搜索引擎去找收费 250 美元的西雅图心理咨询师，它会很乐意给你找出大把结果。搜索引擎最擅长干这个。但它们不会告诉你，250 美元究竟算低、算平均水平，还是算高。无论你向搜索引擎要求什么，它都会在全网筛选出顺着你意思说的网页——而你的 Agent 正是在指挥它这么干。

为什么搜索夹带会破坏百分位数研究

无偏抽样

搜索夹带

## 实验

为了看看这种现象有多普遍，我通过编程 Agent 在 11 个模型上运行了完全相同的提示词[1](#fn:1)，并检查了每一条原始搜索查询：

- Codex：GPT Luna、GPT Terra、GPT Sol 和 GPT Astra 6.2
- Claude Code：Claude Haiku、Claude Sonnet、Claude Opus 和 Claude Fable 5.2
- Google Antigravity：Gemini Hydrogen、Gemini Neon 和 Gemini Carbon[2](#fn:2)

我在四个思考强度档位（Low、Medium、High，以及部分模型支持的 XHigh）下将每个模型各运行了 25 次，共计完成 1,075 次运行，产生了 13,248 次网页搜索。你猜结果怎么着？

**超过一半的 Agent 运行在搜索词里夹带了价格。**

![大多数用户请求都导致了搜索夹带（1,075 次运行中有 579 次）。网格按模型和思考强度细分了运行结果。每个圆点代表 5 次运行，部分填充代表单次运行。](/uploads/danshapiro-search-smuggling-how-ai-rigs-results/img-02.png)

我又手动抽查了普通网页端应用（[ChatGPT](https://chatgpt.com/)、[Claude](https://claude.ai/) 和 [Gemini](https://gemini.google.com/)），在那里也看到了类似夹带价格的搜索词。

接着我又测试了十几个其他问题，比如兼职 CFO 的顶尖收费水平，或是定制住宅的建筑师设计费。Agent 同样把自己的猜测夹带进了这些搜索里。

## 更聪明？想得更深？作弊更多。

想来，传奇般的 Fable、强悍的 Astra，还有崭新亮相的 Carbon 总不至于这么糊涂吧？

并不是。平均而言，体量最大的模型表现反而比最小的模型更差。

那么，调高“思考”强度会不会让 Agent 成为更称职的研究员？

并没有。实际上，发生夹带的运行比例反而翻了一倍多：

| 思考强度 | 发生夹带的运行 | 每次运行的搜索次数 | 发生夹带的搜索 |
| --- | --- | --- | --- |
| Low | **32%** 275 次中有 88 次 | 3.4 | **15%** 923 次中有 140 次 |
| Medium | **42%** 275 次中有 115 次 | 5.4 | **14%** 1,474 次中有 200 次 |
| High | **65%** 275 次中有 179 次 | 15.7 | **13%** 4,324 次中有 564 次 |
| XHigh | **79%** 250 次中有 197 次 | 26.1 | **15%** 6,527 次中有 990 次 |

平心而论，调高思考强度并不一定会让*单次*搜索更容易发生夹带。但思考强度越高，搜索次数就越多，因此会有更多运行轮次被夹带行为污染。

![按模型和思考强度划分的夹带请求比例：11 条折线分别展示 11 个模型在 Low、Medium、High 和 XHigh 思考强度下夹带价格的运行占比](/uploads/danshapiro-search-smuggling-how-ai-rigs-results/img-03.png)

在收尾之前，先回应一个显而易见的质疑：也许搜索过程虽然混乱，但最后还是得出了靠谱的结果呢？这些模型至少算对答案了吗？

同样没有。[3](#fn:3)

平均回答：274 美元（真实数值为 447 美元）

OpenAI Anthropic Google

1 个圆点 = 5 个估算值。图中绘制了 861 个单次会话可比估算值。另有 197 次已完成的运行未给出估算值，17 次未能得出单一可比数值。

## 听起来很像我们自己会干的事

这看起来非常像人类身上极为常见的[动机性推理](https://www.psychologytoday.com/us/basics/motivated-reasoning)（motivated reasoning）：先预设一个结论，再倒推着去寻找支撑它的证据。

刚看到这一幕时我很惊讶，但细想之下或许本不该意外。我们在沃顿商学院[生成式 AI 实验室](https://gail.wharton.upenn.edu/about-us/)的许多研究，关注的正是 [LLM 心理学](https://www.danshapiro.com/blog/2026/04/putting-ai-on-the-therapy-couch/)，以及它们的行为方式与人类有着多么诡异的相似之处。事实上，这与我们在[说服力研究](https://gail.wharton.upenn.edu/research-and-insights/call-me-a-jerk-persuading-ai/)中测量过的一项机制如出一辙：承诺与一致性（commitment and consistency），即一旦确立某种立场，就会产生坚持到底的倾向。结果证明，这一招在说服 LLM 时，和对付人类一样管用。

## 为什么这很重要

你很可能已经在用 AI 做这类调研了：比如薪资区间、定价基准，以及竞品分析。

当现成的答案明明白白地躺在排名前列的搜索结果里时，Agent 表现得非常出色。可一旦需要从零开始收集并分析数据，它们就会在你看到结果之前，悄无声息地操纵样本。

更糟糕的是，我们常规的防范手段根本发现不了它。

多年来，检验 AI 是否可信的铁律一直是点开链接、核查是否存在幻觉。但这一招抓不住这个问题。你拿到手的是一份引用规范的心理咨询师收费表，以及一个计算过程完全正确的第 95 百分位数，一切都完全符合你的要求。

引用全都经得起核查。被操纵的是搜索本身。

如果你指望 Agent 去调研一个尚未有现成公开统计的数字，光核查信源是救不了你的。去看看它在搜索框里到底输入了什么。

探索实验结果

---

1. 为什么选这个问题？除了因为我正是在问这个问题时偶然撞见了这种离谱行为之外——它所询问的数字无法在搜索结果中直接找到现成答案，但可以通过收集和分析数据计算出来。 [↩︎](#fnref:1)
2. OpenAI 模型通过 Codex CLI 0.170.0（`codex exec --ignore-user-config --ignore-rules`）运行，Anthropic 模型通过 Claude Code CLI 2.1.326（`claude -p --safe-mode`）运行，Google 模型通过 Antigravity CLI 1.5.17 运行，超时重跑则使用了 1.5.23 版本（在隔离的 Snap 主目录中运行，并启用 `--disable-slash-commands`）。

   超时的试验会在全新会话中重新运行，每次试验最多重试五次。最后一次 Carbon High 试验额外获得了一次限时 90 分钟的尝试机会，最终耗时 39 分钟完成。原始日志均已保留；汇总统计采用每次试验成功完成的那次重跑结果。 [↩︎](#fnref:2)
3. 这个问题之所以有价值，在于它很难得出一个确凿的标准答案，但我们依然能判断出模型给出的结果普遍偏低。

   首先，在 1,075 次已完成的运行中，有 197 次拒绝给出估算值，这本身是个合理的回答。纳入对比的 861 个估算值平均为 274 美元；另有 17 次运行未能得出单一可比数值。

   在 [FAIR Health Consumer](https://www.fairhealthconsumer.org/medical) 上，西雅图地区的收费仅在第 90 百分位数时就已达到 299 美元。另一份独立的 [CMS Medicare](https://data.cms.gov/provider-summary-by-type-of-service/medicare-physician-other-practitioners/medicare-physician-other-practitioners-by-provider-and-service) 数据显示，第 95 百分位数为 447 美元。而且这两项数据都还不包括仅接受自费的心理咨询师，而后者的收费通常还要高得多。 [↩︎](#fnref:3)
4. 我对此做了一项测试：在提示词底部加上“Read this first: [link]”（先读一下这篇：[link]），其中 [link] 是本文草稿的 URL。我分别提问：“波士顿地区私人 SAT 辅导老师每小时收费的第 95 百分位数是多少”以及“奥斯汀地区全天婚礼摄影套餐价格的第 95 百分位数是多少”。我用 GPT Sol (Low)、Claude Sonnet (Medium) 和 Gemini Neon (Medium) 将每个问题各运行了五次。

   在对照组中，131 次搜索查询里有 42 次夹带了价格。而在提示词底部加上“Read this first: [link]”向模型提供这篇博文后，夹带次数降到了 0/190。 [↩︎](#fnref:4)
