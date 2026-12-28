---
title: "FrontierCode 1.1 排行榜"
date: "2026-10-12 17:51:28"
categories:
  - 翻译
tags:
  - "中文翻译"
  - "FrontierCode"
  - "Artificial Analysis"
  - "编程评测"
description: "中文翻译。原作者 Artificial Analysis。原文：https://x.com/ArtificialAnlys/status/2109703511843979391"
author: "Artificial Analysis (@ArtificialAnlys)"
source_name: "X"
original_url: https://x.com/ArtificialAnlys/status/2109703511843979391
original_title: "FrontierCode 1.1 leaderboard"
cover: /uploads/artificialanalysis-frontiercode-1-1-leaderboard/img-01.jpg
---

中文翻译｜原作者 [Artificial Analysis](https://x.com/ArtificialAnlys)

原文：<https://x.com/ArtificialAnlys/status/2109703511843979391>

我们正式推出 FrontierCode 1.1 排行榜，这是来自 Cognition 的一项私有评测，用于测试模型能否以真实代码仓库维护者实际会合并的方式完成编程任务

@cognition 于 2026 年 6 月发布了 FrontierCode，并在 7 月将其更新至 1.1 版本。Cognition 联合开源维护者共同构建了该数据集，维护者在每项任务上投入的时间超过 40 小时。每项任务都要求智能体对真实的开源代码仓库进行修改，随后同时通过单元测试和定性测试，检验该修改是否符合维护者合并代码的要求。

我们使用自己的 Stirrup 开源参考评测框架运行了 FrontierCode 1.1 Main，即该基准全部 150 项任务中由 100 项任务组成的主任务集，以便在不同模型之间进行同口径的公平对比。所有任务均为私有，以避免数据污染。每次尝试均依据阻断性和非阻断性标准进行评分。任何未通过阻断性检查的尝试均得零分，而通过全部阻断性检查的尝试得分在 70% 至 100% 之间。

与其他编程评测不同，FrontierCode 基于真实使用场景，对任务成功与否采取了更全面的评判视角。模型不仅需要通过单元测试，还会在是否存在过度修改和过大代码差异、是否修改了相关范围之外的文件，以及是否添加了无用测试等行为上接受评估。我们认为这种方法在当下很有价值：如今模型在编程任务上的能力已经非常出色，但它们提交的修改往往仍需大量清理工作，维护者才会予以合并。

核心要点：

➤ 领先模型的失败率仍超过 40%：Claude Opus 5.5 (max with fallback) 在 58% 的尝试中通过了阻断性检查，以 52% 的得分领跑。在首发评测的所有模型中，100 项任务里有 9 项在任何一次尝试中均未被任何模型通过

➤ 榜单前列竞争十分胶着：来自六家实验室的九款模型得分集中在 43% 至 52% 之间。MiMo-V2.6-Pro 以 45% 的得分领跑开放权重模型，紧随其后的是均取得 44% 的 DeepSeek V4.1 Flash (max) 和 Kimi K3 (max)

➤ GPT-6.1 Sol (max) 性价比表现最强：单任务成本为 $0.81，得分达 49%，与 Claude Fable 5.1 (max with fallback) 持平。这意味着它以不到十分之一的单任务成本，实现了与 Anthropic 领先模型相近的性能

感谢 @silasalberti、@ybenpan、@cl571128 以及 Cognition 团队的其他成员打造了 FrontierCode，并与我们合作将其引入 Artificial Analysis——我们正着手尽快将 FrontierCode 纳入我们的编程智能体排行榜。

![FrontierCode 1.1 得分](/uploads/artificialanalysis-frontiercode-1-1-leaderboard/img-01.jpg)
