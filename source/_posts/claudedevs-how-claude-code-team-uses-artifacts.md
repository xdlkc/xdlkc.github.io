---
title: "Claude Code 团队如何使用 Artifacts"
date: "2026-12-18 03:07:00"
updated: "2026-12-18 03:07:00"
permalink: 2026/12/18/claudedevs-how-claude-code-team-uses-artifacts/
description: "中文翻译。原作者 ClaudeDevs。原文：https://claude.com/resources/articles/how-the-claude-code-team-uses-artifacts"
tags:
  - "中文翻译"
  - "AI"
  - "Claude Code"
  - "工程实践"
categories:
  - 翻译
cover: /uploads/claudedevs-how-claude-code-team-uses-artifacts/cover-og.jpg
audio: /uploads/claudedevs-how-claude-code-team-uses-artifacts/audio.mp3
audio_mode: podcast
audio_duration: "06:21"
---
中文翻译｜原作者 [ClaudeDevs](https://x.com/ClaudeDevs)

原文：<https://claude.com/resources/articles/how-the-claude-code-team-uses-artifacts>

原推：<https://x.com/ClaudeDevs/status/2133640119160598638>

![](/uploads/claudedevs-how-claude-code-team-uses-artifacts/cover-og.jpg)

有些 Artifact 只在短期内发挥作用，而另一些则会成为团队反复回访的长期工具。本文将介绍 Claude Code 团队如何区分这两类 Artifact，并让那些长期使用的工具始终保持最新状态。

10 月份，Claude Code 团队创建并共享了一个“项目追踪器”（Project Tracker）Artifact，用来承载团队的总体目标、里程碑、负责人和各项规则。同一天，我们还让 Claude 生成了另一个 Artifact——一份帮助我们为项目第一阶段做准备的会议简报。自那次会议之后，我们就再也没有打开过那份会议简报，但却一直在持续更新和查阅那个追踪器。它是一个持续更新的权威事实源（living source of truth）。

展示团队目标、里程碑、负责人和规则的项目追踪器 Artifact。

在让 Claude 为我们构建 Artifact 之前，我们会先问自己：它的实用价值能持续多久？一个供团队依赖的常青 Artifact（living artifact）需要明确的负责人和日常维护，我们通常会通过例行任务（routine，即 Claude 按计划定期运行的任务）把这项维护工作委托给 Claude。至于下周就没人会再打开的临时 Artifact（ephemeral artifact），则不需要投入这种程度的精力。

用于筹备项目第一阶段的会议简报 Artifact。

本文将介绍我们团队创建的两类 Artifact 及其各自的实际案例、如何利用例行任务和实时数据让常青 Artifact 保持最新状态，以及在丢弃临时 Artifact 之前值得从中保留哪些内容。

## 先问问这个 Artifact 的实用价值能持续多久

Artifact（在新标签页中打开）是 Claude 为你创建的任何内容。它可以是一份文档、一个数据看板、一个原型，或是一个小型交互工具。虽然你可以创建许多不同类型的 Artifact，但我们发现它们通常可以归为两类：

1. 临时 Artifact：仅在较短的一段时间内有用，后续不再维护，随着时间推移便会被搁置一旁。
2. 常青 Artifact：在很长一段时间内持续提供持久价值，会被频繁维护或接入实时数据，并且经常被查阅或引用。

要快速判断某个 Artifact 属于哪一类，只需问一句：“这个 Artifact 的实用价值能持续多久？”

这两类 Artifact 我们都会大量创建，有时某个 Artifact 起初属于其中一类，后来又逐渐演变成另一类。下表展示了两者的区别：

临时 Artifact 与常青 Artifact 的对比

| | 临时 Artifact | 常青 Artifact |
| --- | --- | --- |
| 用途 | 支持某个特定时刻，例如一次会议或评审 | 支持持续进行的工作，例如一个项目或一次产品发布 |
| 谁会打开它 | 在那个时间节点上的你和少数相关人员 | 会有人持续回访，哪怕只有你自己 |
| 数据 | 快照 | 通过 Claude Data 接入实时数据，或由例行任务定期刷新，并显示最后刷新时间 |
| 日常维护 | 无 | 指定专人负责，或交由例行任务维护 |
| 何时结束 | 有人据此采取行动之后 | 该 Artifact 所支持的专项工作结束时 |
| 示例 | 会议简报或页面、上线时间线、评审简报、视觉原型稿 | 专项或项目追踪器、常驻数据看板、参考资料页 |

## 临时 Artifact 服务于短期目的

我们会为了单一且通常较为短暂的目的创建临时 Artifact，比如验证某个假设，或是向评审人做简要说明。以下是几个具体例子：

### 验证假设

我们团队的一位工程师想了解产品逐步上线期间时间都花在了哪里。Claude 构建了一个时间线 Artifact 来辅助进行可视化分析。图表中有些条形明显比其他的长得多，这促使这位工程师提出了一个假设；但当让 Claude 去验证该假设时，结果证明它并不成立。

Claude 在验证假设时对这个 Artifact 进行了一次刷新，它的使命便就此结束。

展示产品上线期间时间分配情况的时间线 Artifact。

### 临时的信息收集箱

10 月份，我们在办公室招待了一些 Claude Code 社区成员。我们希望直接听取用户的声音，了解他们是如何使用 Claude Code 的，以及产品在哪些方面还可以改进。每当嘉宾提出反馈意见时，我们就让 Claude 将其添加到同一个 Artifact 中。到当晚活动结束时，所有反馈都已汇总在一处，并按类别整理妥当，方便我们从中识别共性主题并着手采取行动。

用于收集社区活动反馈的 Artifact。

我们在 Claude Meetings（Beta 版）中使用白板时也是如此。当我们与 Claude 一起参加通话会议时，会让它开启一块白板，以便将正在进行的讨论可视化，并记录大家的集体思路。通常这块白板会成为下一场工作讨论的原始输入材料，一旦处理完毕，我们就会将它丢弃。

在通话过程中将讨论内容可视化的 Claude Meetings（Beta 版）白板。

### 评审简报

有时我们会让 Claude 构建一个 Artifact，专门用来解释一批提交待审的代码变更。它会从第一性原理出发介绍这些变更，方便那些往往缺乏甚至完全没有背景上下文的评审人理解。一旦这批变更合并入库，这个 Artifact 就会被丢弃。

将一批变更内容可视化的评审简报。

### Midput：介于输入与输出之间的中间产出

我们的用户研究（UXR）团队把 Claude 在输入（input）与输出（output）之间生成的半成品称为“Midput”（中间产出）。

在软件开发中，输入通常是一个想法或假设，Midput 是一个原型 Artifact；如果原型经得起检验，最终输出就是一份正式的 CR。

帮助团队测试想法的原型 Midput。

在开发一个存在大量开放性设计选项的功能之前，我们团队的一位工程师让 Claude 把所有待定的设计决策都汇总到一个 Artifact 中。每一项决策都附有说明、示意图、示例，以及 Claude 给出的推荐方案和支撑依据。

第二天早上，这位工程师提交了自己的选择，否决了其中几项 Claude 的建议，随后 Claude 便开始在代码仓库中动手实现。这个 Midput 完成了它的使命，而且这位工程师非常喜欢这种形式，于是让 Claude 将其保存为一项日后可重复运行的 Skill（技能）。

包含 Claude 对每个选项所作建议的设计决策 Artifact，后来被保存为一项 Skill。

## 常青 Artifact 让人有理由反复回访

有些 Artifact 只要其所支持的工作还在继续，就会一直保持实用价值。下面的每一个例子，都通过例行任务或来自连接器的实时数据保持最新状态。

### 持续更新的文档

当团队讨论某个项目或专项工作的进展时，大家都会直接查看对应的追踪器。成员们会按编号引用其中的待办事项，并在每周总结中附上指向它的链接。Claude Tag 中的例行任务会让它保持最新状态，同时我们会记录每一次变更，从而留存事态随时间演变的完整历史。

### 常驻数据看板

每当我们发布一款产品时，数据科学团队就会用 Claude Data 创建一个数据看板 Artifact。该看板通过连接器拉取实时数据，方便我们追踪关键绩效指标（KPI）和趋势线。这个数据看板 Artifact 会成为团队了解产品表现的基准参考，我们也会不断回访它。每当需要追踪新的指标时，我们只需让 Claude 添加进去即可。

通过连接器拉取实时数据的常驻数据看板 Artifact。

### 个人评审队列

我们有一位负责评审大量关键变更的工程师，维护着一个专门列出所有待审变更的 Artifact。这个 Artifact 会展示每项变更修改前后的状态对比，包括交互体验（UX）流程的短视频。Claude 通过定时任务（原名“例行任务”，目前处于研究预览阶段）让它始终保持最新。

展示每项变更修改前后状态的个人评审队列。

### 让常青 Artifact 保持最新状态

- 同一链接。每次发布的更新（在新标签页中打开）都会在同一个 URL 下生成新版本，而且全新的会话也可以直接更新已有的 Artifact。
- 实时数据。每次有人访问时，Artifact 都可以调用连接器（在新标签页中打开）。默认情况下，这些调用使用的是每位访问者自己的连接器，而非发布者的连接器。
- 存储数据。Artifact 可以在多次访问之间保存信息（在新标签页中打开），既可以仅对每位访问者个人可见，也可以在团队成员之间共享。默认存储上限为 100MB。如果你需要更大的空间，我们建议你使用独立的后端服务，并通过连接器将其暴露出来。
- 定时任务（原名“例行任务”）。你可以将定时任务（在新标签页中打开）指向一个已发布的 Artifact，使其保持最新状态。在云端运行例行任务（在新标签页中打开），这样即使负责人的笔记本电脑合上，任务也能继续运行。

在付费订阅方案下，上述大部分功能均可同时在 Claude Code 以及网页端和桌面端的 Claude 应用中使用。

## 在丢弃临时 Artifact 之前，先保存提示词或布局

在上文列举的几个例子中，虽然这些 Artifact 本身的使用寿命有限，但我们把其中的部分内容保留了下来，以便日后复用。

那位让 Claude 把所有设计决策汇总到一个 Artifact 中的工程师（见上文“Midput”一节），将该格式保留为一项可重复运行的 Skill。还有一位用户研究员构建了一个用于探索开放式文本问卷回答的 Artifact。它起初只是一个快照，但其中的主题列表和筛选器很有保留价值，于是第二天这些内容就被迁移到了团队的常驻研究工具中。

用于按主题探索开放式文本问卷回答的 Artifact。

在你丢弃一个临时 Artifact 之前，不妨先检查一下它的提示词（Prompt）或布局是否值得保留。

## 快速上手

要创建一个 Artifact，只需向 Claude 提出请求并描述你想看到的内容即可。拿到第一版之后，你可以直接用日常语言要求它进行修改。

如果你从未创建过，可以从这里开始：

```typescript
创建一个展示 [你想看到的内容] 的 Artifact。
```

常青 Artifact 还需要日常维护。你可以通过以下两种方式来进行设置：

- 连接器可以在每次有人打开 Artifact 时引入实时数据（在新标签页中打开）。
- 定时任务可以让 Claude 按固定周期更新 Artifact（在新标签页中打开）。

请求创建一个常青 Artifact 的方式如下：

```text
创建一个可供我们团队每天使用的 Artifact。从 [连接器] 拉取实时数据，并显示数据的最后刷新时间。
```

如果你的团队也在创建 Artifact，欢迎告诉我们你们保留了哪些、丢弃了哪些，以及我们还能做些什么，让 Artifact 更好地服务于你和你的团队。

感谢 Erik Olesund、Jane Leibrock、Celeste Ridlen、JB Lau、Euan Lau 和 Lily Zhao 允许我在文中分享他们的工作实践，并感谢 Aleksandra Todorova、Addy Osmani 和 Lydia Hallie 对本文的审阅。

本博客中的所有图片仅供示意说明，不包含真实数据或信息。

© 2026 Anthropic PBC
