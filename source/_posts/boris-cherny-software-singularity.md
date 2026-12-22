---
title: "我们正在进入软件奇点"
date: "2026-12-21 08:00:00"
updated: "2026-12-21 08:00:00"
permalink: 2026/12/21/boris-cherny-software-singularity/
description: "中文翻译。原作者 Boris Cherny。原文：https://borischerny.com/ai/2026/12/21/software-singularity.html"
tags:
  - 中文翻译
  - Boris Cherny
  - AI
categories:
  - 翻译
audio: /uploads/boris-cherny-software-singularity/audio.mp3
audio_mode: podcast
audio_duration: "06:21"
---

中文翻译｜原作者 [Boris Cherny](https://borischerny.com/)

原文：[*We are entering the software singularity*](https://borischerny.com/ai/2026/12/21/software-singularity.html)（原发布日期：2026 年 12 月 21 日）

1948 年，软件时代拉开了序幕。从机器码开始，我们不再像此前几十年那样依赖物理穿孔卡片和开关，而是通过将虚拟指令加载到计算机内存中来进行编程。随后，我们构建了第一批高级语言，并在接下来的几十年里使其日趋精密成熟：从 COBOL 到 Prolog，再到 Python、Haskell、Java，以及其间的每一个语言家族。如今，我们编写提示词，由模型据此生成源代码。

如果我们按语言[绘制程序世界的分布图](https://claude.ai/code/cshk_01VZTty4Yxz4ZChr33PmboDWT8MSEt2pkYuJSayKAV7jby)，就可以对比不同时期表达同一个程序需要多少代码。横轴代表该语言问世的年份。

![展示不同时期表达各类程序所需字符数的图表](/uploads/boris-cherny-software-singularity/01-dots-zh.png)

这是衡量我所谓的*摩擦力*（或者经济学家所说的*交易成本*）的一个虽不完美却颇具代表性的指标：即从人的意图到机器付诸执行之间的额外开销。从这一视角来看，软件编程经历了三个截然不同的时代：

1. 机器码与汇编语言（1948–1957）
2. 高级语言（1957–2024）
3. 用提示词驱动 AI（2024–至今）

相比计算机硬件的 0 和 1，高级语言更接近英语。从汇编语言迈向高级语言，将一个程序从想法变为现实所需的摩擦力下降了一个数量级：构建可用软件不仅所需的击键次数更少，对专门教育和领域专业知识的要求也更低了。通过将一部分繁重的工作交给编译器，程序员的生产力得以提升。与此同时，更高的抽象层级让更多人得以进入这一领域。这推高了对程序员的需求，也让全球软件规模急剧膨胀，进而使人们更容易把软件作为解决更广泛问题的手段。在大半个世纪的时间里，软件从一项主要服务于政府和科研的小众技术，成长为驱动现代生活方方面面的基础设施——涵盖交通、金融、医疗保健、商业与娱乐。即便如此，绝大多数本可以用软件解决的问题依然未被解决，因为全世界的程序员数量相对而言仍然太少。在很多时候，开发软件的成本实在太高，并不划算。

![以行星大小可视化展示不同时期全球能够编程的人口数量](/uploads/boris-cherny-software-singularity/02-planets-zh.png)

几年前，随着大语言模型变得足够强大，使我们能够通过提示词而非手写源代码来创建程序，摩擦力*再次*开始下降，而且又下降了一个数量级。这种摩擦力仍在持续降低：今天编写一个程序所需的提示词比一年前更少。以熟练人类所需的时间来衡量，模型能够独立完成的任务时长在 2025 年 3 月还只有[约 50 分钟](https://arxiv.org/html/2503.14499v1)，如今已达到[约 30 至 40 小时](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)，而在实际应用中往往还要长得多。我们已经从硬件，走向机器码，走向高级语言，走向智能体，并进一步走向[管理智能体的智能体](https://code.claude.com/docs/en/claude-projects)。

模型编写代码的能力越来越强，因此在整个行业中，它们编写的代码占比也在不断攀升。2025 年 2 月 Claude Code 刚发布时，在 Anthropic 合并的代码中，由 Claude 编写的比例还只有个位数的低水平。十五个月后，这一比例超过了 80%。如今它已接近 [100%](https://www.youtube.com/watch?v=Ghu6Od2nCuA)，而我已经有一年多没有亲手写过一行代码了。在 Google，由 AI 编写的新代码占比在大约一年半的时间里[增长至原来的三倍，达到四分之三](https://www.semafor.com/article/04/24/2026/google-ceo-says-75-of-companys-new-code-is-ai-generated)。由大语言模型编写更多代码，已[日益](https://techcrunch.com/2026/02/12/spotify-says-its-best-developers-havent-written-a-line-of-code-since-december-thanks-to-ai/)[成为](https://www.fool.com/earnings/call-transcripts/2026/05/05/shopify-shop-q1-2026-earnings-transcript/)[遍及](https://techcrunch.com/2026/05/08/airbnb-says-ai-now-writes-60-of-its-new-code/)[整个](https://www.carscoops.com/2026/04/gm-ai-autonomy-code/)[行业](https://cointelegraph.com/news/over-95-of-coinbases-code-is-now-written-with-ai)的常态。

随着编写代码的摩擦力下降，软件开发的节奏也随之加速。在 Anthropic，如今一名产品工程师的产出相当于几年前 [10 到 100 名](https://www.sec.gov/Archives/edgar/data/2130357/000162828026068676/anthropicpbc-sx1ax1.htm#:~:text=the%20preceding%20quarter.-,Operating,-Efficiency)工程师的产出，而且产出的增长率本身也在加速（这里说的并非[模型研究](https://www.anthropic.com/institute/recursive-self-improvement)的加速，而是我们为自身及客户构建产品的开发速度）。尽管我们产出了更多代码，上线缺陷却已[大幅减少](https://claude.dev/blog/solving-code-review-at-anthropic/)，可靠性和性能也随之提升。过去一年里，我们中的许多人已经不再手动编写、调试和优化代码；我们还将护送代码上线生产环境的流程越来越高度地自动化了。Claude Code 是用 Claude 编写的，我们将代码发布到生产环境的工具链同样如此。

走到这一步并非一帆风顺。今年 3 月，我上线了一个导致 [Claude 变得健忘](https://www.anthropic.com/engineering/april-23-postmortem)长达两周的程序缺陷，那次改动绕过了我们所有的人工与自动化检查。事后，当我们在展示全部相关代码的情况下重放这次代码审查时，Opus 4.6 依然漏掉了它，而十周后发布的 Opus 4.7 则抓住了这个问题。在从高级语言迈向提示词的道路上，我经历过许多类似的失误；每一次失败都是一个测试用例，我会对其进行剖析、迭代，并将解决方案自动化，以确保同类问题不再发生。

![从语言，到印刷机，再到软件，直至人工智能](/uploads/boris-cherny-software-singularity/03-leverage-zh.png)

产品开发的加速，一部分源于我们在[设计](https://claude.com/product/design)、[编码](https://claude.com/product/claude-code)、[权限提示](https://claude.com/resources/articles/auto-mode-default-in-claude-code)、[代码审查](https://claude.com/product/code-review)、[代码合并](https://code.claude.com/docs/en/approvals)、[安全审查](https://support.claude.com/en/articles/11932705-automated-security-reviews-in-claude-code)及其他流程中不断识别并消除瓶颈。由于我们的基础设施本身就是用代码表达的，模型便发挥了双重杠杆效应：它不仅编写业务代码，还通过打造更好的基础设施，让向用户交付代码的过程变得更快、成本更低。很大一部分提速也来自文化层面：在 Anthropic，个人被赋予充分的自主权去尝试新想法，提出并负责庞大的产品领域与业务线，并在几乎没有不必要繁文缛节和官僚主义的环境中开展工作。因此，单个人所负责的工作范围正在迅速扩大：往往一两名工程师就能负责以往需要几十甚至上百名工程师才能支撑的产品与功能。规模极小的团队——有时只有一两个人——正在构建全新的[编程语言](https://github.com/anthropics/rattle)、[浏览器](https://github.com/senko/swb)和[操作系统](https://omarchy.org/)（这些都是整个软件行业有史以来构建过的最复杂的软件类型）。在越来越多的领域里，我们不得不持续寻找更难的问题交给模型去解决。

随着构建软件的摩擦力不断降低，完成工作所需的时间正在急剧压缩。过去，我参与的软件项目往往以周、月乃至年为单位来衡量。大型新产品、重大基础设施迁移以及全新系统——这些项目有时需要数百甚至数千名工程师耗费多年才能完成。如今，耗时如此之长的项目已凤毛麟角。过去需要数百名工程师耗时数年的工作，现在只需寥寥数名工程师花上[几个月](https://www.anthropic.com/research/migrating-api-to-rust)即可完成。从想法到上线投产的距离仍在不断缩短。我在自己的工作和同事的工作中都亲眼见证了这一点，也在与朋友、[客户](https://www.salesforce.com/news/stories/how-engineering-became-agentic/)和各位[首席技术官（CTO）](https://claude.com/office-hours)的交流中频频听到同样的反馈。

当然仍有一些例外：部分大型基础设施项目依然需要数月才能完成；影响大量用户或需要跨多个团队协同的重大产品变更，也仍然可能耗时良久。在大多数情况下，进度放缓源于与非工程职能部门、其他团队和组织的协调，或是公司自身的流程限制。在某些情况下，仍需投入大量人力来引导模型产出正确的代码、连贯的系统以及好用的产品——这也是我目前仍感棘手的地方，但我预计更先进的模型很快就会改善这一状况。

![正在接近事件视界](/uploads/boris-cherny-software-singularity/04-inside.png)

看清前方的道路正变得越来越难。我刚组建 Claude Code 团队时，我们曾制定为期六个月的路线图来规划产品的发展方向。第一份路线图花了 4 到 6 个月完成；下一份花了 2 到 3 个月；再后来只花了一个月；自那以后，我们便放弃了制定长期路线图，转而专注于改进我们持续迭代以及探索下一步构建方向的*流程*。作为一个团队，我们设定目标并就共同的方法达成一致，随后便交由个人和子团队自主决定如何实现目标。我越来越深刻地体会到，构建软件的大部分工作已不再是编写代码，而是*清晰地阐述*应该构建什么：产品要解决的问题、高层系统设计，以及验证假设的流程。一旦能够把这些阐述清楚，我们就可以把具体执行交给 Claude 去构建，同时构思下一个重大创意。

我常常忍不住思考，未来的软件会是什么模样。试想向 1950 年的程序员解释 Chromium 浏览器，或者向 20 世纪 70 年代的游戏开发者解释《侠盗猎车手》——由于当时的抽象层级尚未充分建立，加上软件开发是一个缓慢而繁琐的过程，人们很难想象出如此大规模的应用，更不用说预见到市场对更多互联网应用和家用电子游戏的庞大需求了。我也会想，如果向我的祖父——一位活跃于六七十年代的程序员——解释如今非工程师只需通过提示词就能在转瞬之间写出自己想要的软件，他会作何感想。随着我们沿着抽象阶梯不断向上攀登，我们拥有了一种表达代码的全新高级语言，而它竟然就是英语（或者日语、西班牙语……）！在几十年前，这两种想法听起来一定都像是天方夜谭。那么，十年后会出现什么在今天的我们听来同样不可思议的事物呢？

作为程序员，我们很容易陷入日常琐事之中；但退后一步审视，过去这两年已经发生了一次相变。一个小团队能够以快一个数量级的速度，完成多出一个数量级的工作，去攻克那些最艰巨的软件项目——而在过去，如果团队规模太小，或者缺乏相应的教育背景与经验，这些项目根本无从企及。看清前方正变得越来越难，因为每当我们能够想象出某样东西时，我们往往就已经可以直接把它构建出来了。每一天，我都感觉限制我们的已不再是代码——而是我自己想象下一步可能性的能力。

我们正在进入软件奇点：在这个临界点上，构建软件的速度超过了规划软件的速度。与[古德（Good）](https://gwern.net/doc/ai/1966-good.pdf)、[文奇（Vinge）](https://edoras.sdsu.edu/~vinge/misc/singularity.html)、[库兹韦尔（Kurzweil）](https://www.thekurzweillibrary.com/images/SingularityisNear_Chapter1.pdf)和[汉森（Hanson）](https://spectrum.ieee.org/economics-of-the-singularity)所提出的奇点相比，这是一个更狭义的概念。它并不要求机器比人类更聪明，只需要机器将想法转化为可用软件的速度，超过我们决定下一步做什么的速度。而这，或许正是通用奇点正在孕育的第一个明证。

接下来会发生什么？这取决于我们每一个人。
