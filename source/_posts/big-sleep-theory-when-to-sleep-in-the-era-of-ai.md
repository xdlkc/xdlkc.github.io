---
title: "大睡眠理论：AI 时代何时入睡？"
date: "2026-12-26 19:11:37"
updated: "2026-12-26 19:11:37"
permalink: 2026/12/26/big-sleep-theory-when-to-sleep-in-the-era-of-ai/
description: "中文翻译。论文《The Big Sleep Theory: When to Sleep in the Era of AI?》（arXiv:2612.38354v1），作者 Zhiyang Liu（新加坡国立大学）、Rui Zheng（新加坡科技设计大学），2026-12-23 提交。原帖：https://x.com/liumengxinfly/status/2136476457341980849"
categories:
  - 翻译
tags:
  - "中文翻译"
  - "AI"
  - "论文"
  - "博弈论"
  - "科研决策"
cover: /uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/fig_bigsleep.png
math: true
audio: /uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/audio.mp3
audio_mode: podcast
audio_duration: "06:52"
---

中文翻译｜原作者 Zhiyang Liu（新加坡国立大学，NUS）、Rui Zheng（新加坡科技设计大学，SUTD）

论文原文：<https://arxiv.org/abs/2612.38354v1>（arXiv:2612.38354v1，提交于 2026-12-23）

原帖推荐：[@liumengxinfly](https://x.com/liumengxinfly/status/2136476457341980849)（发布于 2026-12-25 22:57 北京时间）

## 摘要

大睡眠理论是一种流行的观点：AI 进步如此之快，人们应当停止埋头苦干，干脆去睡觉，等待下一代 AI 来完成工作。我们将这一观点转化为模型，并在公开数据上加以检验。我们发现，该理论对部分工作确实成立，但仅在有限时间内有效：聪明的睡眠者知道何时醒来。AI 的确在变得更强、更便宜，固定能力的价格每 2.5 个月便减半，但并非所有付出都会白费：在我们收集的 2026 年案例中，问题表述、经验证的证明以及数据能够沿用到新模型上（可迁移工作），而训练好的权重则不能（绑定型工作）。为了阐明何时入睡才划算，我们将这一理论转化为一条定理。大睡眠定理指出，独立开展工作的团队应当一直睡到更强的 AI 将其项目缩减至某一阈值规模，然后再启动。该阈值取决于 AI 的进步速度、工作与初始模型的绑定程度，以及工作投入的成本高低。在其他条件相同的情况下，可迁移工作应比绑定型工作更早启动，因为即便在启动之后，它仍能从更强的 AI 中获益。在 34 条价格历史数据上，该规则对绑定型工作可捕获最大可能节省的 71–82%，而预先固定启动日期仅能达到 27–47%。在围绕可迁移工作的竞赛中，如果团队仍像独立工作时那样睡得那么久，就会输给更早起步的竞争对手；因此双方都会提前启动，而他们额外付出的投入，其成本几乎可能高达获胜本身的价值。按以往 AI 的进步速度，我们的建议是：对于使用现有工具需耗时约七个月以上的绑定型工作，应当先入睡等待；而对于数据与评测等可迁移工作，除非工作投入成本较高，否则应立即启动。

![图 1（中文译图）](/uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/fig_bigsleep.png)

*图 1：**何时醒来。** 三个团队面对同一项任务——使用当今 AI 需要 12 个月完成的工作；虚线标示在一个典型模拟未来中更强 AI 的发布时间。浅色条表示睡眠，实心条表示工作。绑定型工作（$\theta=1$）始终停留在启动时所用的 AI 上；可迁移工作（$\theta=0$）则从后续每一次模型发布中获益。总成本等于完成月份加上工作投入单价 $\kappa$ 乘以实际工作月数（最低者以粗体标出）。一旦某次发布将任务规模缩减至定理 2 给出的阈值，睡眠者便会醒来：绑定型工作为 7.2 个月（$\kappa=0$）或 3.6 个月（$\kappa=1$）；可迁移工作在 $\kappa=1$ 时为 5.7 个月，在 $\kappa=0$ 时则应立即启动。此处第 4.4 个月的模型发布将任务缩减至 3.5 个月。在 (a) 中，睡眠者于第 $4.4+3.5=7.9$ 个月完成，当 $\kappa=1$ 时成本为 $7.9+3.5=11.4$。在 (b) 中，第 6.6 个月的发布还将剩余工作量从 1.3 个月缩减至 0.2 个月，因此睡眠者于第 $6.6+0.2=6.8$ 个月完成，当 $\kappa=1$ 时成本为 $6.8+2.4=9.2$。*

## 1. 引言

2026 年末，一种名为“大睡眠理论”的观点从中国社交媒体传到了硅谷 [3]。该观点认为，如今 AI 进步如此神速，最好的策略就是照顾好身体、去睡上一觉，等待下一代模型来完成工作。它起初只是一个网络梗，但人们真的开始付诸行动。12 月，Claude Code 的创建者写道，他团队中的成员正在“把工作推迟到未来”，将一些功能搁置一两个月，因为能力更强的模型届时会更快、更好地将它们构建出来 [20]。如果这一理论是对的，当下的许多努力都是在白费力气；如果它是错的，奉行它的人就会掉队。迄今为止，这一说法主要靠轶事传播。本文为其提供实证依据。

这一理论背后的问题由来已久：当工具不断进步时，究竟应该现在动手还是等待？在 A. E. 范·沃格特 1944 年的小说《遥远的半人马座》中，宇航员在长达数百年的航行中沉睡，结果却发现，后来搭乘更快飞船出发的人早已先行抵达。1999 年，天文学家为计算机算出了答案：在硬件速度每 18 个月翻一番的情况下，任何耗时超过约 26 个月的计算都应当等待，因为稍后购入的更快机器反而能更早完成任务 [34]。文献 [58] 将这一“等待计算”引入了 AI 领域，文献 [63] 则建议研究人员推迟偏重工程的项目。如今的新变化在于速度。固定 AI 能力的价格现在每 2.5 个月就会减半（第 3 节），因此这一问题已经延伸到日常科研与工程之中。

在这样的速度下，选择入睡的理由是真实存在的。2024 年，伦敦帝国理工学院的 Kevin Buzzard 及其同事启动了一项为期五年、由公共资金资助的项目，旨在向 Lean 证明检查器传授费马大定理的现代证明 [16]。2026 年 9 月，即项目启动约两年后，Anthropic 的一个 AI 模型在 11 天内生成了完整的计算机验证证明 [7]。两个月后，Claude Fable 5.2 仅用 30 小时便再次完成了证明 [6]。AI 比该项目资助期结束提前了约三年完工（图 2a）。然而，人类的前期工作并未白费：AI 的证明复用了其中的部分成果 [7]。

其他领域也呈现出同样的两面性。一方面进步迅猛：在 Claude Fable 5.1 与 Fable 5.2 相隔的十周内，模拟机器人任务得分从 28% 跃升至 65%，计算机辅助设计得分从 44 升至 84，真实付费自由职业项目得分从 18% 升至 41% [6]。在保罗·埃尔德什问题集收录的 68 个未解问题中，2026 年 8 月最强的 AI 还一个也解不出，到 12 月已能解决 37% [1, 28]。但另一方面，早期工作也并非总是白费：在我们的 2026 年故事（第 2 节）中，部分工作得以沿用到新 AI 上，部分则未能沿用。

差异在于工作本身的性质。有些工作与启动时所用的模型相绑定，例如存储在训练权重中的机器人策略，无法从下一代模型中获得任何收益。另一些工作则是可迁移的，例如由提示词和工具构成的脚手架：它可以迁移到每一个新模型上，甚至在推进过程中也能从每次新发布中获益。在我们的故事中，可迁移工作得以沿用，而绑定型工作则不能。此外，究竟是只看完成日期，还是每工作一个月都要耗费资金，也至关重要。在图 1 中，三个团队面对同一项耗时 12 个月的任务：早起者今天便动手，睡眠者小睡至更强的 AI 问世，而贪睡者则小睡一年。对于绑定型工作，睡眠者最先完工，且在工作投入有成本时总支出也最低（图 1a）。对于工作投入无成本的可迁移工作，小睡只会造成拖延；而当工作投入有成本时，睡眠者虽然完工更晚，但总支出更低（图 1b）。

那么，究竟哪些工作应当等待，又该等多久？我们证明了一条规则，并在公开数据上进行了检验。

> **我们的答案**
>
> 大睡眠理论对部分工作确实成立，但仅在一段时间内适用。对于存储在模型权重中或绑定于固定硬件的工作，如果使用当今工具需耗时约七个月以上，就应当先入睡等待，待更强的 AI 将其规模缩减到足够小之后再醒来动手。对于脚手架、数据和评测等可迁移工作，除非工作投入成本较高，否则应立即启动。

**本文贡献。** 我们将一种流行观点转化为理论，并在数据上加以检验。

- **何时等待的模型**（第 4 节）。早期的等待计算大多假设工作始终绑定于启动时所使用的工具。我们在此基础上纳入了可部分或全部迁移至新模型的工作、有成本的工作投入，以及以版本发布形式逐步提升的 AI。
- **大睡眠定理**（定理 1 和定理 2）。我们证明了独立工作的团队应当一直睡到更强的 AI 将项目缩减至某一阈值规模，并给出了该阈值的计算方法。按以往 AI 的进步速度，等待一个月平均可节省绑定型项目约 14% 的工作量，因此当仅关注完成日期时，该阈值约为七个月。
- **来自公开数据的实证**（第 2–5 节）。我们测算了 AI 变便宜的速度，以及专门的编程工作有多少能够沿用到新模型上。在 34 条价格历史数据上，我们的规则对绑定型工作可捕获最大可能节省的 71–82%，而固定启动日期仅能捕获 27–47%。
- **竞赛理论**（第 6.2 节，定理 3）。我们证明，竞争几乎不会改变绑定型工作的结论；但在可迁移工作上，竞争对手会提前启动，其投入成本几乎可能高达获胜本身的价值。
- **行动指南**（第 6 节）。我们将研究结果整理为一张对照表，用以告知团队何时启动项目。

证明、数值检验及更多结果见附录。

**相关工作。** *等待计算。* 当工具持续进步时，晚些动手反而可能更早完工。文献 [34] 表明，在摩尔定律下，耗时超过 26 个月的计算任务应当等待更快的计算机。文献 [46] 和 [36] 就发射星际探测器提出了同样的问题，文献 [68] 和 [26] 则运用类似推理给出了 AI 训练运行时长的上限。在这些研究中，工作大多沿用启动时的工具，尽管文献 [68] 也考虑了在训练中途更换硬件的情形。我们的模型允许任意比例的工作迁移至新模型，纳入了有成本的工作投入，并让 AI 以版本发布的形式进步。

*新技术采纳。* 当企业预期更好的技术即将问世时，可能会推迟采纳现有技术 [66, 11]。后续模型允许新技术在随机时间到达 [31] 或以变化的速率到达 [35]。相关研究还探讨了等待的期权价值 [24] 以及采纳者之间的博弈 [65, 32]。这些模型追问的是企业应于何时切换到一项新技术；我们追问的则是团队应于何时启动一个随 AI 进步而不断缩小的项目，因此我们的答案是一个项目规模。

*等待更强的 AI。* 文献 [58] 和 [63] 讨论了何时等待更好的 AI 更为合理，但未建立形式化模型。文献 [73] 对一家可选择立即部署 AI 系统、开展试点或继续等待的企业进行了建模，表明若系统能够充分吸纳后续的 AI 进展，企业便应立即部署。这一条件与本文的可迁移工作相近，但该文仅使用了示意性数值，且未对竞争对手的决策建模。我们追问何时应当入睡、何时应当醒来，并在历史 AI 价格数据上对答案进行了检验。

*竞赛。* 我们的竞赛模型建立在研发竞赛 [52, 23, 45] 与全支付竞赛 [38, 12, 17, 69, 47] 的基础之上，有关复制的结果则基于消耗战 [37, 14]。在我们的模型中，竞争的影响取决于有多少工作能够沿用到新模型上。

## 2. 2026 年的大睡眠故事

![图 2（中文译图）](/uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/fig_stories.png)

*图 2：**用数据看 2026 年的三则故事。** (a) 在 Lean 中形式化费马大定理：一项为期五年的受资助项目始于 2024 年 [16]；一个 AI 模型于 2026 年 9 月在 11 天内完成了证明 [7]，Claude Fable 5.2 又于 11 月在 30 小时内完成 [6]。(b) 按发布日期排列，各模型在 Lean 中证明或证伪 68 个未解埃尔德什问题的比例（每题单次尝试预算 300 美元）；折线表示截至当时的最佳水平（Gemini 4 Neon 为 7%，图中未标注；GPT-Ada 为受限预览版）[1, 29, 28]。(c) 在真实 Franka 机械臂上完成 266 条家务指令的比例；橙色为专门训练的策略，蓝色为未经机器人训练的通用模型 [8]。*

**表 1：2026 年的六则大睡眠故事。** 在每则故事中，人类或专用系统先对问题展开工作，随后通用 AI 模型完成了该任务。最后一列为通用模型所使用的早期工作部分。

| 领域 | 人们先做了什么 | 通用模型后来做了什么 | 得以沿用的内容 |
| --- | --- | --- | --- |
| 数学：证明验证 | 2024 年：一项为期五年的受资助项目，旨在用 Lean 形式化费马大定理 [16] | 2026 年 9 月：一个内部 Claude 模型在 11 天内写出完整证明；2026 年 11 月：Claude Fable 5.2 在 30 小时内完成 [7, 6] | 该项目的部分成果，以及 Mathlib 库 |
| 数学：未解问题 | 自 1931 年起由埃尔德什等人提出的问题；测试集包含截至 2026 年 8 月仍未解决的 68 个问题 | 2026 年 9 月：GPT-6 Astra 解决了测试集中的 3%，并在测试外的额外尝试中证伪了埃尔德什 1931 年的“第一个严肃问题”；2026 年 12 月：GPT-6.3 Astra 解决了 31%，GPT-Ada 解决了 37% [1, 29, 28] | 问题清单及其 Lean 表述（后来成为测试集） |
| 物理学 | 2003 年建立但因过于繁琐而未能完成的小宇宙黑洞计算 | 2026 年 11 月：Claude Fable 5.2 基本上独立完成了该计算 [6] | 2003 年对该问题的表述 |
| 机器人学：触觉 | 2026 年 7 月：$N_0$-TWAM，一种在 128 块 H800 GPU 上预训练并按任务训练的触觉机器人模型 [59] | 2026 年 9 月：权重冻结的 GPT-6 Astra 在相同五项模拟任务上取得 93.8% 的平均成绩，高于前者的 84.6% [76] | 每项任务 40 条汇总为文本的专家示范 |
| 机器人学：真实机械臂 | 2025–2026 年：在机器人数据上训练的策略，如 $\pi_{0.5}$ [64] | 2026 年 12 月报告：GPT-6.2 Astra 完成了 266 项真实任务中的 81%，而最佳训练策略为 68%，$\pi_{0.5}$ 为 52% [8] | 机械臂、相机与运动控制器 |
| 医学 | 基于精选医学文献构建的临床 AI 工具（OpenEvidence、UpToDate Expert AI） | 2026 年：三个通用模型在 500 道考试题以及 100 条真实医生问询的盲评中均取得更高分数 [75] | 研究中未予报告 |

在表 1 的六个案例中，通用 AI 模型都完成了此前由人类或专用系统率先开展的工作。它的追赶速度有多快？早期工作又还剩下多少价值？

*追赶仅耗时数月。* 触觉机器人模型 $N_0$-TWAM 发布于 2026 年 7 月下旬。不到六周后发布的 GPT-6 Astra 在权重冻结的情况下，就在相同的五项模拟任务上击败了它 [76]。在真实机械臂上，9 月发布的 GPT-6 Astra 完成了 52% 的任务；11 月发布的 GPT-6.2 Astra 完成了 81%，超越了所有专门训练的策略（图 2c）。对于 68 个未解埃尔德什问题，9 月前发布的模型一个也未能解决；而到 12 月 21 日，最强的模型已解决了其中的 37%（图 2b）。

*问题表述、经验证的证明与数据得以沿用；训练权重则未能沿用。* 费马大定理的 AI 证明改编了人类项目的部分内容，并建立在 Mathlib 库的基础之上 [7]。Claude Fable 5.2 的 30 小时运行则以早期 AI 证明中的 60 条目标命题和 47 条已证引理为起点 [6]。由人工收集并用 Lean 编写的埃尔德什问题，成为了检验每一个新模型的测试集 [1]。GPT-6 Astra 的触觉策略则由每项任务 40 条专家示范提供引导 [76]。这些成果都不专属于某一个模型，因此下一代模型可以原样使用：它们正是图 1 中的可迁移工作。专门训练的机器人策略则恰恰相反：其价值封存在模型权重之中，而超越它们的通用模型并未使用这些权重。这就是绑定型工作。

*追赶进程并不均衡。* 在灵巧机械手上，GPT-6 Astra 的尝试成功率仅为 19%，而大多数专门训练的策略可达 37–61% [82]。在触觉任务上，$N_0$-TWAM 的姊妹模型 $N_0$-VTLA 仍以 96.2% 对 93.8% 保持领先 [76]。在包含多个步骤的机器人任务上，没有任何自主系统的完成率超过约 37% [8]。不同通用模型之间也存在差异：Claude Fable 5.2 仅解决了 3% 的埃尔德什问题，在真实机械臂上的表现也低于最佳训练策略。对一个团队而言，真正重要的是 AI 在该团队自身所从事的那类工作上进步有多快。

以上都是个案故事，之所以入选是因为它们足够引人注目，而且其中部分数据出自模型开发者自身。它们把两个问题留给了数据去回答：AI 工具的进步速度究竟有多快（第 3 节），以及项目何时才算足够小、可以启动（第 4 节）？

## 3. AI 工具的进步速度有多快？

要规划一次睡眠等待，团队需要知道在等待期间其项目规模缩减得有多快。目前没有公开数据集直接测量这一指标，因此我们采用三个替代指标：固定能力的价格、AI 能完成的任务时长，以及 AI 未能解决的真实软件问题比例（图 3、表 2；数据来源见附录表 5）。我们将价格减半解读为完成同一任务所需的时间减半。这一假设最契合受 AI 预算约束的团队，因为此时同样的资金每月能买到两倍的工作量；对于其他团队，这是一种近似。

**固定能力的价格。** 每当有更便宜的模型达到某一给定技能水平，该技能的价格就会下降。例如，GPT-4 在 MMLU 知识测试上的得分水平，在 2023 年 3 月 GPT-4 发布时每百万 token 耗资 37.50 美元，而到 2025 年 2 月使用 Gemini 2.0 Flash 时仅需 0.18 美元，降至原来的 1/208 [22]。我们收集了包含 119 次降价的 34 条此类价格历史：其中 14 条来自 Epoch AI，12 条来自 Aider 编程排行榜上一次完整运行的成本 [33]，8 条来自 mini-SWE-agent（一个仅 100 行代码、可运行任意模型的智能体）在 SWE-bench Verified 上一次完整运行的成本 [41, 72]。我们追踪每条价格历史直至其数据源截止（介于 2024 年 12 月至 2026 年 2 月之间）。综合全部 34 条历史，价格每 2.5 个月减半（95% 区间为 2.2–2.8）：今天耗资 100 美元的任务，一年后大约只需 3.50 美元。Epoch AI 自身于 2026 年基于单次运行成本开展的研究则发现降幅较慢：每季度下降 47%，即每 3.3 个月减半。一项能力在刚出现时降价最快（每季度下降 66%），两年后则放缓至每季度下降 32% [27]。

![图 3（中文译图）](/uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/fig_growth.png)

*图 3：**AI 工具的进步速度。** (a) 来自四个数据源的 34 条价格历史中，固定能力相对于其初始价格的价格走势（每条历史均追踪至其数据截止）；虚线为长期趋势。(b) 模型有一半概率能够完成的任务时长（METR，26 个模型）；黑色点为发布时创下纪录的模型；直线分别为对 2019–2026 年及 2024 年以来纪录模型的拟合。(c) 通用智能体（mini-SWE-agent）在 SWE-bench Verified 上未能解决的问题比例（按模型发布日期排列）；深色点为创纪录模型。*

**表 2：AI 工具的进步速率。** $n$：价格历史条数，或创下纪录的模型数量。$g$ 与 $g_J$：每月的平滑速率与阶梯速率。括号内为 95% 自助法区间；对于价格数据，由于同一基准测试下的多条历史共享模型，重抽样以整个基准测试为单位进行。

| 度量指标 | $n$ | $g$ | 减半或翻倍月数 | 降价间隔月数 | 价格保留比例 | $g_J$ |
| --- | --- | --- | --- | --- | --- | --- |
| 价格，全部历史 | 34 | 0.28 (0.24–0.31) | 2.5 | 3.8 | 47% | 0.14 (0.12–0.16) |
| Epoch AI | 14 | 0.31 | 2.2 | 3.7 | 44% | 0.15 |
| Aider polyglot | 8 | 0.28 | 2.4 | 4.9 | 39% | 0.12 |
| Aider editing | 4 | 0.19 | 3.7 | 6.4 | 45% | 0.09 |
| SWE-bench | 8 | 0.27 | 2.5 | 2.5 | 59% | 0.16 |
| 任务时长（METR），2024 年以来 | 13 | 0.20 (0.19–0.22) | 3.4 | – | – | – |
| 任务时长（METR），2019–2026 年 | 18 | 0.12 (0.10–0.17) | 6.0 | – | – | – |
| 未解决问题比例（SWE-bench） | 11 | 0.09 (0.06–0.11) | 7.5 | – | – | – |

**价格呈阶梯式下降。** 价格并非平滑下滑，而是在更便宜的模型发布时呈阶梯式下跌。在我们的历史数据中，平均每 3.8 个月（3.1–4.8）出现一次降价，降价后保留原价的 47%。团队每多等待一个月，平均会遇到 0.26 次降价，每次削减 53%，因此预期可节省约 14%。我们称之为*阶梯速率*，即每月 $g_J=0.14$（0.12–0.16）。它低于长期趋势的*平滑速率* $g=0.28$，因为它对所有可能的未来情形取了平均，其中也包括长时间没有更便宜模型发布的不利情形。鉴于模型确实是呈阶梯式分批发布的，做规划时应当采用阶梯速率。

**速度是否在加快？** 如果 AI 的进步越来越快，单一的平均速度就可能产生误导。据一项统计，Anthropic 在 2026 年上半年每 46 天发布一个前沿模型，而在 7 月至 9 月下旬期间每 26 天就发布一个，尽管真正全新的旗舰模型之间的发布间隔几乎没有变化 [71]。在价格历史中，只有当一次发布使某项给定技能变得更便宜时，才会被计入。为了追踪 2026 年 2 月之后的价格走势，我们将 Epoch AI 的 token 价格替换为其 2026 年研究中的单任务成本 [27]，从而得到截至 2026 年 7 月的 43 条价格历史（表 3；附录 D.1）。降价在 2024 年平均每 3.2 个月发生一次，2025 年为 4.4 个月，2026 年为 3.7 个月，每次将价格削减一半或略多。对于出现时间相同的技能，降价速度每年变化 $-3$%（95% 区间为 $-29$ 至 $+46$%）。因此，我们并未观察到加速现象，但也无法排除其可能性。METR 的更新报告同样未发现明显的加速趋势 [56]。2024 年以来的阶梯速率为 0.13，与我们从 34 条历史中测得的 0.14 十分接近，本文其余部分将采用后者。

**表 3：不同时期的降价速度**，基于截至 2026 年 7 月 11 个基准测试上的 43 条价格历史。最后一列为 $1/g_J$：当工作为绑定型且仅关注完成日期时，团队应当入睡等待的项目规模阈值（以月为单位，见第 4 节）。括号内为按完整基准测试重抽样得到的 95% 区间。

| 时期 | 降价次数 | 降价间隔月数 | 降价幅度 | $g_J$ | 超过此时长则入睡（月） |
| --- | --- | --- | --- | --- | --- |
| 2024 年 | 35 | 3.2 | 58% | 0.18 (0.14–0.23) | 5.5 (4.4–7.1) |
| 2025 年 | 66 | 4.4 | 50% | 0.11 (0.09–0.14) | 8.8 (7.4–11.0) |
| 2026 年 1–7 月 | 34 | 3.7 | 51% | 0.14 (0.08–0.20) | 7.3 (4.9–12.7) |
| 2025 与 2026 年 | 100 | 4.1 | 50% | 0.12 (0.10–0.15) | 8.3 (6.8–10.0) |
| 2024 年以来全部 | 135 | 3.9 | 52% | 0.13 (0.12–0.15) | 7.5 (6.6–8.1) |

**AI 能做什么。** METR 的时间跨度是指模型有一半概率能够完成的任务时长（按人类专家所需小时数计）[48, 57]；我们使用了 2019 年至 2026 年 4 月间的 26 个模型。在发布时创下纪录的模型中，该指标自 2024 年以来每 3.4 个月翻一番。METR 自身在 2026 年 11 月纳入新任务与更新模型后的更新报告测得的结果为 3.6 个月（95% 区间为 2.1–4.9）[56]。在 SWE-bench Verified 上，mini-SWE-agent 未能解决的真实 GitHub 问题比例每 7.5 个月减半。

**这对睡眠者意味着什么。** 这三项指标的变化周期均以月而非年计，但它们并未指向同一个速度，第 2 节中的故事同样如此。AI 在团队自身所从事的那类工作上进步越慢，该团队应当立即启动的项目规模就越大。因此，第 6 节的行动指南将这三项指标并列展示。

## 4. 等待何时划算？

我们首先将这一问题转化为一次比较，随后分别针对每天稳步提升一点的 AI（定理 1）和以版本发布方式分步提升的 AI（定理 2）求解该问题，并在历史价格数据上检验所得结论。

**三个数值。** 第一个是项目的*规模* $W$：使用当今工具完成该项目需要多少个月。第二个是项目的*锁定度* $\theta$：工作在多大程度上绑定于启动时所使用的工具。存储在模型权重中或在固定硬件上运行的工作具有 $\theta=1$，因为一旦启动，它就无法从后续模型中获益。能够零成本迁移至每一个新模型的工作具有 $\theta=0$。许多工作介于两者之间，而在推进过程中能让团队边做边学的工作则具有 $\theta<0$。第三个是*投入成本* $\kappa$：一个月的工作投入相当于多少个月的延期。如果只有完工日期重要，则 $\kappa=0$；如果工作一个月与晚一个月完工的代价相当，则 $\kappa=1$。任何 $\kappa\ge0$ 都是可能的；我们的示例采用 0、0.5 和 1。

**一次比较。** 尚未启动的团队总可以再多等一个月。这会付出延期一个月的代价；作为回报，更好的工具会缩减任务量。记 $G$ 为多等待这一个月平均节省的工作月数。其中每节省一个月都价值 $1+\kappa$ 个月，因为团队不仅能提前一个月完工，还能少付出一个月的工作投入。由此便得到如下规则。

> **唤醒规则**
>
> 只要多等一个月所节省的价值大于其代价，就继续睡眠：
> 
> 
> $$
> \underbrace{(1+\kappa)\,G}_{\text{value of the work saved}\vphantom{pg}}\;>\;\underbrace{\vphantom{(1+\kappa)\,G}\;1\;}_{\text{the month spent waiting}\vphantom{f}} \tag{1}
> $$
> 
> 
> 否则，立即启动。大任务通过等待节省的工作量多于小任务，因此该规则最终归结为一个规模阈值：一旦更好的工具将任务缩减至唤醒规模 $W^*$，便立即启动（定理 1 和定理 2）。

以图 1 中耗时 12 个月的任务为例，假设 AI 按第 3 节测算的速度进步。如果任务是绑定型的，等待一个月平均可节省 1.7 个月的工作量，因此即便只有完工日期重要，团队也应当睡眠。一旦任务缩减至 7.2 个月，再等一个月仅能节省一个月的工作量，此时团队就应当启动。如果任务是可迁移的，等待一个月仅能节省 0.7 个月，因为团队即使边做边迁移到新模型，无论如何也能获得大部分收益。若只有完工日期重要，团队应当立即启动；若工作投入的代价与延期相当，那么节省半个月就已足够划算，团队应当睡眠至任务缩减到 5.7 个月为止。

**模型。** 我们首先考虑速率为 $g$ 的平滑进步情形。时间 $t\ge0$ 以月为单位。

> **假设 1（工具）。**
>
> 
> 前沿工具的生产率为 $A(t)=e^{gt}$，其中 $g>0$；翻倍时间为 $\tau=\ln2/g$。

> **假设 2（项目与锁定度）。**
>
> 
> 一个项目需要 $W>0$ 个单位的工作量，其中 1 个单位定义为使用 0 时刻的工具工作一个月的工作量。在 $s\ge0$ 时刻启动的团队，以速率 $q(t;s)=\exp(g[t-\theta(t-s)])$（$t\ge s$）推进工作，其中锁定度 $\theta\le1$，并在 $T(s)=\inf\{T:\int_s^Tq(t;s)\,dt\ge W\}$ 时刻完工。

> **假设 3（目标函数）。**
>
> 
> 在 $s$ 时刻启动的成本相当于 $C(s)=T(s)+\kappa\,(T(s)-s)$ 个月的延期，其中投入成本 $\kappa\ge0$ 给出了一个月的工作相对于一个月延期的计价。

当 $\theta=1$ 时，团队始终沿用启动当日的工具；当 $\theta=0$ 时，团队随每次新工具问世而迁移，并保留已有进度。到时刻 $s$ 时，处于等待中的项目按届时工具衡量已缩减为 $w(s)=We^{-gs}$ 个月的工作量。

> **定理 1（大睡眠定理）。**
>
> 
> 在假设 1–3 下，令 $z=gW(\theta+\kappa)$。若 $z\le1$，则 $C$ 严格递增，最优启动时刻为 $s^*=0$。若 $z>1$，则 $C$ 严格凸，且具有唯一极小值点
> 
> 
> $$
> s^*=\tfrac1g\ln\big(gW(\theta+\kappa)\big), \tag{2}
> $$
> 
> 
> 在该时刻，项目已缩减至 $w(s^*)=W^*=1/(g(\theta+\kappa))$。执行时长 $R^*=T(s^*)-s^*$ 与 $W$ 无关：其取值为 $\ln\!\big(\tfrac{1+\kappa}{\theta+\kappa}\big)\big/\big(g(1-\theta)\big)$（若 $\theta<1$）以及 $1/(g(1+\kappa))$（若 $\theta=1$）。

该定理正是规则 (1) 的具体推导结果。在团队等待期间，一项为期 $w$ 个月的任务每月缩减 $gw$ 个月。绑定型任务能将这部分缩减全部省下，因此 $G=gw$。如果工作是部分可迁移的，团队在推进过程中无论如何也能享受到一部分技术进步，因此等待仅能节省 $G=gw/(1+g(1-\theta)w)$。令 $(1+\kappa)\,G=1$，即得临界规模

$$
W^*=\frac{1}{g\,(\theta+\kappa)}\,. \tag{3}
$$

睡眠的结束取决于项目规模而非日历日期；而且一旦团队醒来开工，其工作时长与项目最初有多大无关。图 4 将该定理应用于图 1 中耗时 12 个月的任务。若任务是绑定型的，当投入无成本时，睡眠者小睡 3.7 个月，而当一个月的工作成本与一个月的延期相当时，则小睡 8.7 个月；若任务是可迁移的，睡眠者在第一种情形下立即启动，在第二种情形下小睡 3.7 个月。当 $\theta=1$、$\kappa=0$ 且翻倍时间为 18 个月时，$W^*=\tau/\ln2\approx26$ 个月，即 [34] 提出的 26 个月规则。当 $\theta+\kappa\le0$ 时（例如边做边学能给团队带来足够多的成长时），团队永远不该等待（推论 1）。更快的技术进步并不总是意味着更长的睡眠：等待时间 $s^*$ 随 $g$ 增大仅发生在 $z<e$ 阶段，此后反而随之缩短（命题 1）。

**当 AI 以版本发布方式进步时。** 定理 1 假设 AI 每天都提升一点。现实中的技术进步则是阶跃式的，发生在新模型发布之时，而且团队并不知道下一代模型何时会到来。此时的权衡比较保持不变，改变的只是 $G$。将假设 1 替换为如下假设。

> **假设 4（版本发布）。**
>
> 
> 新模型在随机时刻发布，到达率为每月 $\lambda$ 次（泊松过程）。每次发布使工具生产率乘以一个独立抽取自同一分布的倍数 $J>1$，因此尚未启动的任务仅保留原有工作量的 $1/J$。$A(t)$ 为截至时刻 $t$ 所有已发布版本的倍数之积。在时刻 $s$ 启动的团队以速率 $q(t;s)=A(s)^{\theta}A(t)^{1-\theta}$（其中 $0\le\theta\le1$）工作：若工作完全绑定，则速率为 $A(s)$；若完全可迁移，则速率为 $A(t)$。团队能观测到过去的版本发布，但无法预知未来的发布。

> **定理 2（版本发布模式下的大睡眠定理）。**
>
> 
> 在假设 2–4 下，记 $V(w)$ 为立即启动的一项 $w$ 个月任务的期望执行时长，并令
> 
> 
> $$
> G(w)=\lambda\,\big(V(w)-\mathbb{E}[V(w/J)]\big) \tag{4}
> $$
> 
> 
> 为多等一个月平均节省的执行时长。假设满足 $(1+\kappa)\,G(w)\le1$ 的任务恰好是规模不超过某一阈值 $W_J^*$ 的那些任务。那么，当团队在剩余工作量不超过 $W_J^*$ 的第一个时刻（无论是现在还是某次新版本发布时）启动时，期望成本最低。

1. *绑定型工作*（$\theta=1$）：该条件成立，因为 $G(w)=g_Jw$，其中 $g_J=\lambda(1-\mathbb{E}[1/J])$。因此 $W_J^*=1/(g_J(1+\kappa))$。
2. *可迁移工作*（$\theta=0$）：该条件成立，因为 $G$ 从 $0$ 单调递增趋向于 $1$，但永不达到它。若 $\kappa=0$，应立即启动。若 $\kappa>0$，则有 $1/(g_J(1+\kappa))\le W_J^*\le1/(g_J\kappa)$。

*在我们的数据中*，平均每 3.8 个月出现一次版本发布，每次可省去 53% 的工作量。因此对于绑定型工作，等待一个月平均能节省任务量的 $g_J=14\%$。对于一项 7.2 个月的任务，这相当于节省一个月的工作量（即 $\kappa=0$ 时的唤醒规模）；对于一项 3.6 个月的任务，则相当于节省半个月的工作量（即 $\kappa=1$ 时的唤醒规模）。对于可迁移工作，无论任务有多大，等待一个月所节省的工作量始终不足一个月，因此在投入无成本时睡眠永远不划算；当 $\kappa=1$ 时，唤醒规模为 5.7 个月。对于介于两者之间的工作，定理的条件在基于我们数据测试的每一个锁定度下均成立；在 $\theta=0.5$ 时，对应的规模分别为 13.9 个月和 4.7 个月。该条件在我们尝试过的其他所有发布模式下（甚至是罕见但跨度巨大的发布，见附录 C）也同样成立，但我们尚未证明它总是成立。

![图 4（中文译图）](/uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/fig_bigsleep_smooth.png)

*图 4：**AI 平滑进步时何时醒来。** 任务、团队与成本设定同图 1，但此处如定理 1 所述，AI 按每月 $g=0.14$ 的速率每天稳步提升一点。一旦任务缩减至 $W^*$，睡眠者便醒来启动——该规模为 $7.2$ 个月工作量（$\theta+\kappa=1$ 时）或 $3.6$ 个月（$\theta+\kappa=2$ 时），因此每种投入成本单列一行；当 $\theta=\kappa=0$ 时则立即启动。粗体标出最低成本。*

*如何选用定理。* 两个定理各有独立的证明，并在发布幅度小且频率高时趋于一致。与平均速度相同的平滑进步相比，版本发布模式会在任务规模更大时便结束睡眠，这是因为 $g_J\le\lambda\,\mathbb{E}[\ln J]$：睡眠者可能运气不佳，迟迟等不到下一代模型。在能够逐次观测到版本发布的场景（如价格历史）中，我们使用定理 2；在仅掌握长期趋势的场景（如 METR 的任务长度）以及竞赛分析（第 6.2 节）中，我们使用定理 1。

*当进步速度本身发生变化时。* 两个定理均假定 AI 的平均进步速度保持稳定。如果速度加快或放缓，只需代入当下的速度，平滑规则依然适用：一旦绑定型任务缩减至 $1/((1+\kappa)\,g(t))$ 个月，便立即启动，其中 $g(t)$ 为该时刻的进步速度（命题 2）。只要进步速度本身的增速慢于 AI 自身的提升速度，该结论就成立；按每月 14% 计算，进步速度在一年内即便增长约五倍也仍在此范围内。因此，团队无需预测未来的进步速度，只需在等待期间重新测量即可。在版本发布模式下，持续加快的进步速度会使最优唤醒规模略微变小，因为未来等待的回报比今天更高。如果在未来三年内降价频率每年翻一番，那么在投入无成本时，绑定型工作今天的唤醒规模将从 7.2 个月降至 6.0 个月。

图 1 描绘了版本发布模式下的一种未来演化路径。我们利用第 3 节中的发布频率和 119 次降价幅度模拟了 100,000 种未来情形。在其中 47% 的情形下，单次发布便会使任务量一次性跌破图注中的所有三个规模阈值；图 1 展示的是这类情形中最接近所有模拟中位数的那一条路径。它的首次发布发生在第 4.4 个月，将任务量从 12 个月直接削减至 3.5 个月，因此睡眠者在各种情形下都在同一时刻醒来。$\kappa=0$ 的可迁移工作应当像早起鸟那样立即启动；图 1b 中的睡眠者遵循的是 $\kappa=1$ 的策略。相关证明见附录 B。

![图 5（中文译图）](/uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/fig_replay.png)

*图 5：**基于真实价格的演算实例。** 左图：使用能解决至少 60% 问题的最便宜模型完成一次完整 SWE-bench Verified 运行的成本。右图：一项绑定于启动时所用模型的 12 个月任务。先行团队于 2025 年 5 月启动；睡眠者遵循定理 2，于 12 月醒来（两图中的虚线所示）。*

**演算实例。** 假设在 2025 年 5 月，一个团队面临一项使用当时能解决 60% SWE-bench Verified 问题的最便宜模型需要 12 个月才能完成的任务，且该任务绑定于启动时的模型（例如团队需要对其进行微调）。该模型的价格是一段真实历史（图 5）：完整运行一次的成本在 2025 年 5 月使用 Claude 4 Sonnet 时为 186 美元，8 月使用 GPT-5 时为 140 美元，12 月使用 DeepSeek V3.2 时降至 14 美元。利用其他数据源拟合得到的 $g_J$ 计算，当任务缩减至 7.5 个月时便足够小，可以启动。5 月时任务为 12 个月：睡眠；8 月时为 9.1 个月：继续睡眠；12 月时降至 0.9 个月：醒来。睡眠者在 2025 年 12 月底便告完工，比 5 月就启动的团队提前了将近五个月，而实际付出的工作量仅为后者的十三分之一。在这段历史中，没有任何其他启动日期能取得更好的结果。在全部 34 条价格历史中，该规则使一项 12 个月绑定型任务的完工时间中位数缩短了 37%。

**历史回测。** 我们在全部 34 条价格历史上重复上述实例，涵盖从两周到三年不等的 11 种项目规模、三种锁定度（$\theta=0$、0.5 和 1）以及三种投入成本（$\kappa=0$、0.5 和 1）。若价格在团队启动前减半，任务耗时也随之减半；而在启动之后，只有可迁移的那部分工作仍能继续加速。我们将以下四种规则与立即启动进行对比：

- *始终等待*下一个更便宜的模型：字面意义上的大睡眠理论。
- *固定日期*：一直睡到第一天选定的定理 1 日期 $s^*$。
- *平滑规则*：结合长期趋势速率 $g$，在达到定理 1 给出的规模时启动。
- *发布规则*：结合观测到的降价幅度，在达到定理 2 给出的规模时启动。

进步速率参数仅来自其他数据源，绝不使用当前被测的价格历史本身。我们根据每种规则能捕获多少比例的理论最大节省量（即事后视角下最优启动时刻所能实现的节省量）来为其评分。在最后一次观测之后，价格被保持不变，这一处理有利于立即启动策略。附录表 6 和表 7 给出了全部具体数值。

![图 6（中文译图）](/uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/fig_backtest.png)

*图 6：**在 34 条价格历史上对各规则的检验。** (a) 在仅关注完工日期的绑定型工作中，相对于立即启动的完工日期平均变化。(b) 各规则所捕获的理论最大节省量占比；细线表示对完整基准重抽样得到的 95% 置信区间。(c) 在 $\kappa=0$ 的绑定型工作中，发布规则按数据源划分的表现；括号内为价格历史条数。*

**对小任务而言，始终等待是错误的。** 以仅关注完工日期的绑定型工作为例（图 6a）。平均而言，始终等待下一代模型的团队完成一个 1 个月项目所花的时间是立即启动的 4.6 倍，完成一个 4 个月项目也要多花 50% 的时间。该策略在项目规模约为 8 个月时达到盈亏平衡，并能使 12 个月项目提前 19% 完工。相比之下，发布规则会立即启动所有不超过 6 个月的项目；它能使 12 个月项目提前 30% 完工（理论最优为 39%），使三年期项目提前 71% 完工（理论最优为 73%）。

**按规模唤醒优于按日期唤醒。** 对于绑定型工作，发布规则能捕获 71–82% 的理论最大节省量，而固定日期规则仅能捕获 27–47%，因为后者无视实际已经发布的模型：它可能在一次重大发布之后仍继续沉睡，也可能恰好在一次发布前夕醒来（图 6b）。在 92% 的案例中，发布规则的表现至少不逊于立即启动。当仅关注完工日期时，其余 8% 的案例是规模在 8 至 16 个月之间、但下一个更便宜的模型来得太晚的项目；在这些案例中，团队完工时间的中位数推迟了 20%。发布规则在全部四个数据源上均取得了正收益（图 6c），但在 Aider 代码编辑历史上的捕获率仅为 23%，原因是该数据源的价格下降速度慢于其他数据源所预测的水平。

**证据较弱之处。** 对于投入有成本的可迁移工作，发布规则捕获了 52–70% 的最大节省量，而平滑规则捕获了 61–73%。平滑规则睡得更久，而在这些历史数据上，多睡确实带来了回报。但对于绑定型工作，同样的习性却令平滑规则变得不可靠：在投入无成本时，它仅捕获 55%，且 95% 置信区间宽达 0 至 80%，而发布规则的区间为 56% 至 78%。此外，前述速率估计还用到了被测历史起点之后的部分价格数据。如果团队在每个时间点仅知道截至当日已观测到的价格，那么在启动时其他基准已累计出现至少十次降价的 21 条价格历史上，发布规则对绑定型工作仍能捕获 74–84% 的最大节省量，而使用全量数据时的这一比例为 77–86%。

## 5. 专用化工作过时有多快？

只要团队知道自身的锁定度 $\theta$，上述定理就能告诉它何时醒来。本节在公开编程基准上测量：专用化工作能在通用 AI 面前保持多久的领先优势，以及其中有多少成果能够迁移至下一代模型。

**度量方法。** SWE-bench Verified 要求系统修复 500 个真实的 GitHub 问题。我们将该基准作者用来搭配众多模型运行的小型智能体 mini-SWE-agent 称为*通用智能体*，而将其他所有提交结果称为*专用系统*。其中大多数是*脚手架*（scaffold），即团队围绕厂商模型构建的提示词、工具和工作流；其余则是拥有独立权重的*微调*模型。一个系统的*保质期*定义为从其提交之日起，到首个在通用智能体内部解决至少同等数量问题的模型发布之日止。例如，Anthropic 为 Claude 3.7 Sonnet 构建的脚手架在 2025 年 2 月解决了 63% 的问题，而同年 5 月发布的 Claude 4 Sonnet 在通用智能体内部便解决了 65% 的问题：保质期为 2.9 个月（图 7a 中的黑色箭头）。我们统计了自 2024 年 11 月（通用智能体搭配运行的首个模型发布之时）以来提交的 91 个系统，其中包括来自 52 个团队的 76 个脚手架，以及来自 12 个团队的 15 个微调系统。

![图 7（中文译图）](/uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/fig_shelflife.png)

*图 7：**SWE-bench 上的专用化工作在数月内便会过时，但脚手架可迁移至新模型。** (a) 专用系统（圆点、三角形）与通用智能体截至当时的最高得分（折线）。箭头标出两个保质期示例。(b) 尚未被通用智能体追平的系统占比：脚手架对比搭配任意模型的通用智能体，微调系统则对比搭配开放权重模型的通用智能体；展示中位数及 95% 置信区间。(c) 同一模型下，脚手架与通用智能体各自未解决的任务占比（均相对于该脚手架在各模型上的平均水平）。在对角线上，更好的模型对两者的帮助完全相同（$\theta=0$）。*

**专用系统的保质期为两到四个月。** 脚手架被追平的中位时间为 2.8 个月（95% 置信区间为 2.2–3.4；图 7b）。六分之一的脚手架在提交当天就已被追平；另有四个在我们的数据于 2026 年 2 月截止时仍保持领先，Kaplan–Meier 估计法对此已作纳入处理 [44]。微调系统被开放权重模型追平的中位时间为 1.8 个月（0.4–4.2）；如果把闭源模型也算在内，15 个微调系统中有 13 个在问世当天就已被追平。若纳入 2023 年以来的全部 133 个系统，两类中位时间分别为 3.8 和 3.9 个月；即便将追平标准提高两个百分点，或仅计入通用智能体的早期版本，中位时间仍保持在 1.8 至 3.8 个月之间。排行榜榜首纪录更为短暂：半数在 11 天内即被打破。

**脚手架能换来领先起步优势。** 在使用同一模型时，中位水平的脚手架能解决通用智能体未能解决问题的 19%（14–25%）。按照第 3 节测算的进步速度，单靠模型升级只需 2.3 个月就能让通用智能体达到同等水平，因此保质期短暂也在情理之中。即便如此，构建脚手架或许依然划算：我们并不知道开发它花费了多长时间。不过，其中一部分收益可能源于针对基准测试的调优，因为当由他人来运行这些智能体时，这种优势大多会消失。在 Terminal-Bench 2.0 上，五个智能体相对于 mini-SWE-agent 的中位领先优势约为零 [55]；METR 发现 Claude Code 和 Codex 均未超越其默认脚手架 [42]；而在横跨七个模型的评测中，没有任何一个智能体能稳定保持领先 [51]。

**脚手架可迁移至新模型，而权重不能。** 锁定度 $\theta$ 是后续技术进步中无法惠及已启动工作的那部分比例；对于脚手架，我们可以直接测量它。如果一切都能沿用，那么一个能将通用智能体失败率减半的新模型，同样也能将脚手架的失败率减半；如果完全无法沿用，脚手架的失败率则会停留在原地。我们在不同模型间对比同一个脚手架：包括 SWE-bench Verified 上的 7 个脚手架（17 次运行），以及由 Terminal-Bench 2.0 作者亲自运行的 5 个智能体（29 次运行）。在两组数据中，能将通用智能体失败率降低 10% 的模型，同样也将脚手架的失败率降低了约 10%（图 7c；斜率为 1.04，区间为 0.74–1.25）。因此，我们对脚手架锁定度的最佳估计值为零，数据所允许的上限也至多约为四分之一；实操指南中采用了谨慎取值 $\theta=0.25$。在两项已发表的编程测试中，针对某一模型调优的脚手架原封不动地迁移到其他模型家族后，仍能带来 3 至 10 个百分点的提升，尽管针对新模型重新构建通常效果更好 [50]。相反，微调后的模型权重完全无法迁移：换用更好的基座模型意味着必须重新训练，因此 $\theta=1$，只有数据和训练配方能够沿用。

**这一结论在多大程度上可信。** 通用智能体诞生于 2025 年 7 月，因此更早时间点上的追平反映的是当时可能达到的水平，而非当时已有人实际做到的结果。从未搭配通用智能体运行过的模型无法被计为追平，这会使保质期看起来偏长。另一方面，前沿模型在训练中已经见过 SWE-bench 的问题，且 OpenAI 在其审查的 138 道难题中发现有 59% 存在缺陷 [62]，这又可能使新模型表现显得过好、保质期看起来偏短。此外，各团队还会自行挑选要提交的运行结果。在编程领域之外，我们只有若干因展现该效应而被选入的案例：在附录表 10 的 13 个案例中（从 2021 年的 Codex 到 2026 年的机器人策略），通用 AI 均超越了专门构建的系统，耗时中位数为六个月。

**表 4：何时睡眠：实操指南。** 以当前工具所需工作月数衡量的唤醒规模：若项目小于该规模则立即启动，否则等待技术进步将其缩减至该规模。价格：结合实测降价幅度的定理 2。2024 年以来的 METR 任务长度（$g=0.20$）与 SWE-bench 未解决比例（$g=0.09$）：定理 1。脚手架的锁定度：取第 5 节中的谨慎估计值。最后一列：在投入无成本的情况下，价格指标对一个 12 个月项目的建议。

| | | 价格 | | METR 长度 | | SWE-bench | | |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 工作类型 | $\theta$ | $\kappa=0$ | $\kappa=1$ | $\kappa=0$ | $\kappa=1$ | $\kappa=0$ | $\kappa=1$ | 一个 12 个月的项目 |
| **存储于权重或绑定于硬件**：微调领域模型、训练机器人策略、预训练任务 | 1 | 7.2 | 3.6 | 4.9 | 2.4 | 10.8 | 5.4 | 睡眠等待一到两次降价（$\approx$4 个月）；期间收集数据 |
| **智能体脚手架或运行框架**：围绕厂商模型构建的提示词、工具与工作流 | $\le 0.25$ | 23.3 | 5.2 | 19.5 | 3.9 | 43.3 | 8.7 | 立即启动；将脚手架迁移至每一个新模型 |
| **半绑定**：在可迁移流水线中嵌有微调组件的产品 | 0.5 | 13.9 | 4.7 | 9.8 | 3.3 | 21.7 | 7.2 | 接近临界线：立即启动，或在下次发布时启动 |
| **数据、评测、技能**：基准测试、标注数据集、团队专有经验 | $\le 0$ | 立即启动 | 5.7 | 立即启动 | 4.9 | 立即启动 | 10.8 | 立即启动 |

## 6. 何时睡眠

### 6.1 独立工作团队的实操指南

表 4 将定理转化为具体建议。使用该表时，团队只需回答三个问题。

1. *用当今的工具完成该项目需要多长时间？* 将其记为 $W$（以月为单位）。
2. *工作是否绑定于启动时所用的模型？* 训练得到的权重是绑定的（$\theta=1$）。数据、测试集和经机器检验的证明则不是（$\theta=0$）。脚手架至多有四分之一是绑定的（第 5 节）。
3. *工作投入是否昂贵？* 如果只有完工日期重要，则 $\kappa=0$。如果团队工作一个月的代价与延期一个月相当，则 $\kappa=1$。

随后该表便给出一个规模阈值。如果 $W$ 小于该规模，立即启动。如果大于该规模，则进入睡眠，并在每次重大版本发布后重新回答第一个问题，一旦所得答案低于该规模便立即启动。存储于模型权重或绑定于固定硬件的工作，若耗时超过约七个月（按较快的 METR 指标为五个月，按较慢的 SWE-bench 指标为十一个月），就应当等待；若工作投入的代价与延期相当，则该阈值减半。脚手架、数据、评测和技能类工作应当立即启动，除非工作投入昂贵。该规模阈值无需分毫不差：对于一项 12 个月的绑定型任务，唤醒规模偏大或偏小四分之一，平均只会使完工时间推迟不到一周；即便偏离到正确规模的一半或一点五倍，额外代价也不足一个月。

下面以四个假设团队为例——它们各自规划一项按当今工具需耗时 12 个月的任务——说明如何解读这张表。

**一家机器人初创公司。** 该公司计划训练自己的机器人策略。策略存储在模型权重中（$\theta=1$），且只有产品上线日期重要（$\kappa=0$）。12 个月超过了全部三个指标下的唤醒规模（7.2、4.9 和 10.8），因此团队应当睡眠。按照过去的降价速度，任务量通常会在首次降价时（中位时间约四个月后）缩减至足够小，团队平均在九个月后即可完工，而非十二个月。这段睡眠期并非闲置无为：机器人数据、示范轨迹和测试任务都能沿用到后续出现的任何模型上——正如触觉示范数据在 GPT-6 Astra 上发挥的作用那样（第 2 节）——因此团队可以先着手准备这些内容。同时，团队还应设定一个截止期限。按过去的速度，连续九个月没有出现任何一次降价的概率仅约为十分之一；一旦经历如此漫长的沉寂，技术进步很可能已经放缓，团队就应当启动。

**一家软件公司。** 该公司计划基于厂商模型开发一款编程智能体。其脚手架是可迁移的（即便采用谨慎的 $\theta=0.25$，只要项目规模不超过 23 个月都应立即启动），因此应当立即启动。同时，公司还应将脚手架迁移到每一个新发布的模型上：在 SWE-bench 上，中位水平的脚手架在提交后三个月内便被通用智能体追平。

**一个研究课题组。** 该课题组计划构建一个高难度问题基准测试。一套优秀的测试会随着模型能力提升而吸引更多用户，直到模型使其趋于饱和：包含研究级难题的 FrontierMath Tier 4 目前在最新模型上的得分已达 100% [29]；而构建测试集时全数悬而未决的 68 道 Erdős 问题至今仍能有效区分不同模型——最强模型目前已解决了其中的 37% [28]。课题组应当立即启动，并把题目设计得足够难，以使其经久耐用。

**一名博士生。** 这名学生必须将一个大型科学计算程序迁移到新的编程语言。改写后的新代码可与未来的任何模型配合使用，因此这项工作是可迁移的（$\theta=0$），但花在这上面的每一个月都会挤占一个月科研时间（$\kappa=1$）。12 个月大于 5.7 个月，因此该学生应当先做科研并等待，中位等待时间约为五个月。与立即启动相比，该学生平均会晚约两个月完工（第 8.5 个月而非第 6.4 个月），但实际花在这项迁移任务上的工作时间仅为 2.2 个月，而非 6.4 个月。

### 6.2 为什么竞赛中的团队睡得更少

选择睡眠的团队还承担着另一重风险：别人可能会抢先完成。2026 年 8 月底，在素数间隙问题上潜心钻研了约两年的 Julia Stadlmann 发布了一份证明，将一项纪录上界从 246 推进至 240。然而在大约三天之内，两个借助 AI 的团队便先后将该上界压低到了 212 和 186 [54]。2024 年，并非职业数学家的 Wouter van Doorn 特意休假六个月专攻数学研究，部分原因正是他看到了 AI 进步的速度有多快：“如果我想完成这些项目，而且希望它们真正属于我自己，现在就是时候了” [43]。

假设两家完全相同的实验室竞相争夺同一成果的首发权，且拔得头筹的价值相当于 $P$ 个月的延期。每家实验室秘密选择启动时刻（可能采用随机策略），实验室 $i$ 的收益为

$$
u_i=P\Big[\mathbf 1\{T(s_i)<T(s_j)\}+\tfrac12\mathbf 1\{T(s_i)=T(s_j)\}\Big]-C(s_i). \tag{5}
$$

为什么它们不能双双睡到单家实验室独立工作时的最优启动时刻 $s^*$ 呢？因为倘若如此，任意一方只需稍微提前一点醒来，便能以几乎为零的代价稳赢。另一方随后便会更早醒来，如此循环往复，直到抢跑付出的代价与首发奖励的价值相当为止。不过这种抢跑存在一个极限。记 $s_0$ 为能实现最早完工时刻的启动时间（即 $\kappa=0$ 时的定理 1），因此 $s_0\les^*$。在 $s_0$ 之前启动的实验室所使用的工具过于孱弱，反而会更晚完工。选择在 $s\in[s_0,s^*]$ 启动而非睡到 $s^*$，需要付出*抢跑代价* $x(s)=C(s)-C(s^*)$；而*抢跑预算* $m=C(s_0)-C(s^*)$ 则是仍能使完工时间提前的最大抢跑代价。

> **定理 3（竞赛使所有人都过早醒来）。**
>
> 
> 设 $\kappa>0$ 且 $s^*>0$。竞赛博弈 (5) 存在唯一的对称均衡 [12, 17]：(a) 若 $m\ge P$，抢跑代价 $x$ 在 $[0,P]$ 上服从均匀分布；(b) 若 $P/2\le m<P$，它在 $[0,2m-P]$ 上具有概率密度 $1/P$，并带有一个权重为 $2(1-m/P)$、位于 $m$ 处（即在 $s_0$ 处启动）的概率原子；(c) 若 $m<P/2$，两家实验室均在 $s_0$ 处启动。在情形 (a) 和 (b) 中，每家实验室的期望抢跑代价均为 $P/2$，收益均为 $-C(s^*)$，即其独立工作且无奖励时的收益：奖励被抢跑消耗殆尽。在所有情形下，各实验室均几乎必然在 $s^*$ 之前启动。

证明过程（附录 B）表明，这场竞赛等价于一场全支付拍卖，其中每家实验室的出价就是它提前多久在较弱的工具上启动（引理 2）。以图 4 中 $\kappa=1$ 时的 12 个月任务为例。对于绑定型工作，独立实验室会在第 8.7 个月启动，最早完工时刻对应的启动时间为第 3.7 个月，抢跑预算为 2.2 个月。如果拔得头筹的价值超过 4.4 个月的延期，两家实验室都会在第 3.7 个月启动。如果其价值低于 2.2 个月，它们会在两者之间的随机时刻启动，且两家抢跑代价之和的均值恰好等于奖励的价值。对于可迁移工作，启动时间则会从第 3.7 个月提前，最早可至当下立即启动。而在投入无成本（$\kappa=0$）时，成本最低的启动时刻本就是完工最早的时刻，因此竞赛不会带来任何改变。

![图 8（中文译图）](/uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/fig_race.png)

*图 8：**在版本发布模式下，参与竞赛的实验室会抢跑可迁移工作，但几乎不会抢跑绑定型工作。** 两家实验室围绕图 1 中 $\kappa=1$ 的 12 个月任务展开竞赛。(a) 平均启动月份；圆点表示单家实验室独立工作的情形。(b) 两家实验室的抢跑总代价占奖励价值的比例。实线：按实测发布速率进行数值求解的版本发布模式。虚线：取 $g=0.14$（同图 4）的定理 3 结果。*

**在版本发布模式下，竞赛主要影响可迁移工作。** 定理 3 假定技术平滑进步，此时实验室总能比竞争对手稍微早醒一点。而在版本发布模式下，两次发布之间没有任何变化，因此更早醒来意味着要提前整整一次版本发布、在更弱的工具上启动。我们针对同一任务和实测降价数据对该竞赛进行了数值求解（图 8；附录 C）。*绑定型工作*从抢跑中获益甚微：在模拟的未来情形中，今天立即启动的实验室仅有 29% 的概率能比一直睡到任务缩减至 3.6 个月才启动的实验室更早完工。因此，两家实验室通常会在同一次版本发布时醒来。即便拔得头筹相当于一年的延期价值，它们的平均启动时间也仅从约第 8 个月微移至第 7.3 个月，抢跑仅消耗掉奖励价值的约 1%。*可迁移工作*则截然不同，因为先启动的实验室必定先完工。单家实验室独立工作时平均在第 6.3 个月启动。而在竞赛中，若拔得头筹价值两个月，参与竞赛的实验室平均在第 4.9 个月启动；若价值达到 4.5 个月，双方都会立即启动，此时抢跑将消耗掉奖励价值的 94%。

**哪些因素会使竞赛缓和或恶化。** 附录 A 给出了平滑进步模式下的另外四项结果。*速度*：一旦 AI 进步快到连实现最早完工都需要一定睡眠，更快的进步反而会压缩抢跑预算，较小的奖励就足以使两家实验室一路抢跑至 $s_0$（命题 3；图 9）。*保密性*并非根源：即便每家实验室都能看到对方是否已经启动，双方的收益依然与定理 3 相同；当奖励较小时，一家实验室会提前启动，另一家则一直睡到 $s^*$（定理 4）。*共享*能够缓和竞赛：落败方可通过论文、开放权重或人员流动回收获胜方的部分工作成果（定理 5）。*模仿复制*则会造成相反的损害：如果跟随者能够复制先行者的成果，双方就会互相等待，导致两家都启动得过晚（定理 6）。

### 6.3 建议的局限性

- *总得有人保持清醒。* 我们将 AI 的进步视为既定事实。对于单个团队而言这很合理，但睡眠者所等待的技术进步正是由那些醒着的人创造的：他们训练模型、编写测试、收集数据。如果所有人都去睡觉，就没有任何东西可等了。我们的规则是给单个团队的建议，而非给整个领域的建议。
- *工作本身能带来学习。* 团队在实践中学习（干中学）[9]，企业也必须先围绕新技术积累技能与数据，而后技术才能带来回报 [15]。用本文的术语来说，学习相当于负的锁定度。它会缩短睡眠时间，而足够强的学习效应会彻底终结睡眠（推论 1）。
- *技术进步可能停滞*，正如在 Aider 代码编辑历史上所发生的那样。正因如此，选择睡眠的团队需要设定截止期限，例如连续九个月未出现降价。
- *通用 AI 未必能在所有领域追赶上来。* 在灵巧机械手控制上，它目前仍落后于专门训练的策略（第 2 节）。我们的规则要求等到任务量实际发生缩减时才启动，因此在从未发生缩减的领域，只有截止期限能结束睡眠。
- *规模阈值建立在并不完美的数据之上。* 排行榜成绩由提交者自行报告，许多系统从未提交参评，基准测试可能泄露进训练数据，若干机器人与科学实验结果仅来自单次运行或出自模型开发者自身，而且我们挑选那些故事本就是因为它们足够引人注目。这些偏差会改变我们估计值的具体高低，但“以月为单位”这一数量级在每一个数据源上都成立。
- *模型本身较为简单。* 技术进步要么平滑发生，要么以相互独立的版本发布形式到来，且除命题 2 外我们均假定进步速度恒定；锁定度和投入成本是团队必须自行估计的单一数值；参与竞赛的实验室也被假定为完全相同。

## 7. 结论

大睡眠理论认为，AI 进步如此之快，我们或许只需睡上一觉，静候其成。对于某些工作、在一段时间之内，这一说法是对的。AI 已经能够做到的事情，其成本每 2.5 个月便减半一次；因此，基于当今 AI 构建的大型项目，如果团队先睡上一阵，反而能够更早完工。

但该理论没有说明何时应当醒来。大睡眠定理给出了回答，而且它的答案是一个规模，而非一个日期：当任务太大时继续睡眠，一旦更好的 AI 将其缩减到足够小时便立即启动。在 34 条价格历史上，这一规则为绑定型工作捕获了 71–82% 的理论最大节省量，而固定日期策略仅能捕获 27–47%。决定这一规模的是两个问题。*工作是否绑定于当今的 AI？* 按照过去的进步速度，耗时超过约七个月的绑定型工作应当等待。问题陈述、经检验的证明、数据以及大多数脚手架都能沿用到下一代模型，因此应当立即启动。*工作投入是否昂贵？* 如果工作一个月与延期一个月的代价相当，绑定型工作的唤醒规模将减半，就连大型的可迁移工作也应当等待。竞赛主要会缩短可迁移工作的睡眠时间，因为在这类工作上，先启动的团队必定先完工。

有三件事可能会改变上述答案。AI 的进步可能会放缓，因此选择睡眠的团队需要设定截止期限。我们仅对编程脚手架测量了锁定度；对于机器人、实验室及其他领域，我们只有具体案例而无定量测量。此外，我们将 AI 的进步速度视为既定条件，尽管这一速度实际上是由那些醒着的人设定的。我们公开了数据与代码，以便这些规模阈值随 AI 的进步而持续更新。睡眠可以是一个好计划——只要设定闹钟的是任务的规模，而不是日历。

## 致谢与 AI 使用声明

作者使用了 AI 助手（Anthropic 的 Claude）协助收集和分析数据、编写分析代码、推导并对证明进行数值检验、检索文献以及起草文本。作者审阅了全部内容，并对其承担全部责任。

## 参考文献

[1] Tom Adamczewski and Thomas F. Bloom. {FrontierMath Erdős}. arXiv:2609.25050, 2026.

[2] Saaket Agashe, Kyle Wong, Vincent Tu, Jiachen Yang, Ang Li, and Xin Eric Wang. Agent {S2}: A compositional generalist-specialist framework for computer use agents. arXiv:2504.00906, 2025.

[3] {AI Era}. Viral “{Big Sleep Theory}” in {Silicon Valley}. 36Kr, 21 December 2026. URL <https://eu.36kr.com/en/p/4120443324682242>.

[4] {AlphaProof and AlphaGeometry teams}. {AI} achieves silver-medal standard solving {International Mathematical Olympiad} problems. Google DeepMind blog, 25 July 2024. URL <https://deepmind.google/discover/blog/ai-solves-imo-problems-at-silver-medal-level/>.

[5] {Anthropic}. Introducing {Claude Sonnet 4.5}, 2025. URL <https://www.anthropic.com/news/claude-sonnet-4-5>.

[6] {Anthropic}. {Claude Fable 5.2} and {Claude Mythos 5.2}, 9 November 2026{a}. URL <https://www.anthropic.com/news/claude-fable-and-mythos-5-2>.

[7] {Anthropic}. Formalizing {Fermat's Last Theorem}, 4 September 2026{b}. URL <https://www.anthropic.com/research/formalizing-fermats-last-theorem>.

[8] Sergey Arkhangelskiy, Dmitry Matov, Vladimir Yakunin, and Alexander Sobol. {PhAIL}: Real-robot policy benchmarking from first principles. arXiv:2612.16633, 2026.

[9] Kenneth J. Arrow. The economic implications of learning by doing. *The Review of Economic Studies*, 29(3):155–173, 1962.

[10] Omid Bagherieh, Naveen Nikamanth Appiah Balaji, Chen Chen, et al. On agentic manipulation policies. arXiv:2611.09892, 2026.

[11] Yves Balcer and Steven A. Lippman. Technological expectations and adoption of improved technology. *Journal of Economic Theory*, 34(2):292–318, 1984.

[12] Michael R. Baye, Dan Kovenock, and Casper G. de Vries. The all-pay auction with complete information. *Economic Theory*, 8(2):291–305, 1996.

[13] Michael R. Baye, Dan Kovenock, and Casper G. de Vries. Contests with rank-order spillovers. *Economic Theory*, 51(2):315–350, 2012.

[14] Patrick Bolton and Christopher Harris. Strategic experimentation. *Econometrica*, 67(2):349–374, 1999.

[15] Erik Brynjolfsson, Daniel Rock, and Chad Syverson. The productivity {J}-curve: How intangibles complement general purpose technologies. *American Economic Journal: Macroeconomics*, 13(1):333–372, 2021.

[16] Kevin Buzzard et al. Fermat's last theorem: an ongoing project to formalise a proof in the {Lean} theorem prover, 2024. URL <https://imperialcollegelondon.github.io/FLT>. Funded by EPSRC grant EP/Y022904/1 until September 2029.

[17] Yeon-Koo Che and Ian L. Gale. Caps on political lobbying. *The American Economic Review*, 88(3):643–651, 1998.

[18] Mark Chen, Jerry Tworek, Heewoo Jun, Qiming Yuan, et al. Evaluating large language models trained on code. arXiv:2107.03374, 2021.

[19] Tianxing Chen, Yue Chen, Zixuan Li, et al. {RoboDojo}: A unified sim-and-real benchmark for comprehensive evaluation of generalist robot manipulation policies. arXiv:2607.04434, 2026.

[20] Boris Cherny. Post on “tech credit”. X, 17 December 2026. URL <https://x.com/bcherny/status/2133385146942529738>.

[21] Yuan Shih Chow, Herbert Robbins, and David Siegmund. *Great Expectations: The Theory of Optimal Stopping*. Houghton Mifflin, 1971.

[22] Ben Cottier, Ben Snodin, David Owen, and Tom Adamczewski. {LLM} inference prices have fallen rapidly but unequally across tasks. Epoch AI data insight, 12 March 2025. URL <https://epoch.ai/data-insights/ai-inference-price-trends>.

[23] Partha Dasgupta and Joseph Stiglitz. Uncertainty, industrial structure, and the speed of {R&D}. *The Bell Journal of Economics*, 11(1):1–28, 1980.

[24] Avinash K. Dixit and Robert S. Pindyck. *Investment under Uncertainty*. Princeton University Press, 1994.

[25] Luke Emberson. The length of time spent training notable models is growing. Epoch AI data insight, 16 August 2024. URL <https://epoch.ai/data-insights/training-length-trend>.

[26] Luke Emberson and Yafah Edelman. Frontier training runs will likely stop getting longer by around 2027. Epoch AI data insight, 25 July 2025. URL <https://epoch.ai/data-insights/longest-training-run>.

[27] Luke Emberson and David Roodman. The plunging price of thought. Epoch AI, 22 September 2026. URL <https://epoch.ai/publications/the-plunging-price-of-thought>.

[28] {Epoch AI}. {GPT-Ada}: benchmark results, 2026{a}. URL <https://epoch.ai/models/gpt-ada>. Accessed 22 December 2026.

[29] {Epoch AI}. {GPT-6.3 Astra}: benchmark results, 2026{b}. URL <https://epoch.ai/models/gpt-6-3-astra>. Accessed December 2026.

[30] {Epoch AI}. Trends in {AI}, 5 November 2026{c}. URL <https://epoch.ai/research/ai-and-compute>.

[31] Yeganeh H. Farzin, Kuno J. M. Huisman, and Peter M. Kort. Optimal timing of technology adoption. *Journal of Economic Dynamics and Control*, 22(5):779–799, 1998.

[32] Drew Fudenberg and Jean Tirole. Preemption and rent equalization in the adoption of new technology. *The Review of Economic Studies*, 52(3):383–401, 1985.

[33] Paul Gauthier. Aider {LLM} leaderboards, 2025. URL <https://aider.chat/docs/leaderboards/>. Data from <https://github.com/Aider-AI/aider>.

[34] Chris Gottbrath, Jeremy Bailin, Casey Meakin, Todd Thompson, and J. J. Charfman. The effects of {Moore's} law and slacking on large computations. arXiv:astro-ph/9912202, 1999.

[35] Verena Hagspiel, Kuno J. M. Huisman, and Cl{\'a}udia Nunes. Optimal technology adoption when the arrival rate of new technologies changes. *European Journal of Operational Research*, 243(3):897–911, 2015.

[36] Ren{\'e} Heller. Relativistic generalization of the incentive trap of interstellar travel with application to {Breakthrough Starshot}. *Monthly Notices of the Royal Astronomical Society*, 470(3):3664–3671, 2017.

[37] Ken Hendricks, Andrew Weiss, and Charles Wilson. The war of attrition in continuous time with complete information. *International Economic Review*, 29(4):663–680, 1988.

[38] Arye L. Hillman and John G. Riley. Politically contestable rents and transfers. *Economics & Politics*, 1(1):17–39, 1989.

[39] Anson Ho, Tamay Besiroglu, Ege Erdil, David Owen, Robi Rahman, Zifan Carl Guo, David Atkinson, Neil Thompson, and Jaime Sevilla. Algorithmic progress in language models. arXiv:2403.05812, 2024.

[40] Thomas Hubert, Rishi Mehta, Laurent Sartran, et al. Olympiad-level formal mathematical reasoning with reinforcement learning. *Nature*, 651(8106):607–613, 2026. doi:10.1038/s41586-025-09833-y.

[41] Carlos E. Jimenez, John Yang, Alexander Wettig, Shunyu Yao, Kexin Pei, Ofir Press, and Karthik Narasimhan. {SWE}-bench: Can language models resolve real-world {GitHub} issues? In *International Conference on Learning Representations*, 2024. arXiv:2310.06770.

[42] Nikola Jurkovic. Measuring time horizon using {Claude Code} and {Codex}. METR, 13 February 2026. URL <https://metr.org/notes/2026-02-13-measuring-time-horizon-using-claude-code-and-codex/>.

[43] Konstantin Kakaes. Why the legendary {Erdős} problems are falling to {AI}. Quanta Magazine, 3 August 2026. URL <https://www.quantamagazine.org/how-ai-tore-through-a-mathematical-community-20260803/>.

[44] E. L. Kaplan and Paul Meier. Nonparametric estimation from incomplete observations. *Journal of the American Statistical Association*, 53(282):457–481, 1958. doi:10.1080/01621459.1958.10501452.

[45] Michael L. Katz and Carl Shapiro. {R&D} rivalry with licensing or imitation. *The American Economic Review*, 77(3):402–420, 1987.

[46] Andrew Kennedy. Interstellar travel: The wait calculation and the incentive trap of progress. *Journal of the British Interplanetary Society*, 59(7):239–246, 2006.

[47] Kai A. Konrad. *Strategy and Dynamics in Contests*. Oxford University Press, 2009.

[48] Thomas Kwa, Ben West, Joel Becker, Amy Deng, Katharyn Garcia, Max Hasin, Sami Jawhar, Megan Kinniment, Nate Rush, Sydney Von Arx, et al. Measuring {AI} ability to complete long software tasks. In *Advances in Neural Information Processing Systems*, 2025. arXiv:2503.14499.

[49] Xianzhi Li, Samuel Chan, Xiaodan Zhu, Yulong Pei, Zhiqiang Ma, Xiaomo Liu, and Sameena Shah. Are {ChatGPT} and {GPT-4} general-purpose solvers for financial text analytics? {A} study on several typical tasks. In *Proceedings of the Conference on Empirical Methods in Natural Language Processing: Industry Track*, 2023.

[50] Qi Liu, Yao Yu, Yulin Wang, Xiaoyang Yuan, Zhi Huang, Bangjie Deng, et al. Harness transferability in {LLM} agents: What transfers, across what, and how should we measure it? arXiv:2612.33451, 2026.

[51] Yangze Liu and Zhongyi Han. What does a harness buy? {Tokens}, mostly. arXiv:2610.04433, 2026.

[52] Glenn C. Loury. Market structure and innovation. *The Quarterly Journal of Economics*, 93(3):395–410, 1979.

[53] Thang Luong and Edward Lockhart. Advanced version of {Gemini} with {Deep Think} officially achieves gold-medal standard at the {International Mathematical Olympiad}. Google DeepMind blog, 21 July 2025. URL <https://deepmind.google/blog/advanced-version-of-gemini-with-deep-think-officially-achieves-gold-medal-standard-at-the-international-mathematical-olympiad/>.

[54] Dana Mackenzie. A human set a new mathematical record. {Then} {AI} came for it. Science News, 11 September 2026. URL <https://www.sciencenews.org/article/human-math-record-twin-primes-openai>.

[55] Mike A. Merrill, Alexander G. Shaw, Nicholas Carlini, Boxuan Li, Harsh Raj, Ivan Bercovich, et al. {Terminal-Bench}: Benchmarking agents on hard, realistic tasks in command line interfaces. arXiv:2601.11868, 2026.

[56] {METR}. {AI R&D}-relevant model capabilities are improving rapidly and are getting harder to measure, 20 November 2026{a}. URL <https://metr.org/blog/2026-11-20-q4-2026-capability-update/>.

[57] {METR}. Time horizon 1.1 benchmark results (data file), 2026{b}. URL <https://metr.org/assets/benchmark_results_1_1.yaml>.

[58] Ethan Mollick. The lazy tyranny of the wait calculation. One Useful Thing (blog), 16 January 2024. URL <https://www.oneusefulthing.org/p/the-lazy-tyranny-of-the-wait-calculation>.

[59] {NeoteAI Team} and {Fudan TEAI Team}. {$N_0$}-{TWAM}: Scaling tactile-native world-action model for contact-rich manipulation. arXiv:2607.23783, 2026.

[60] Harsha Nori, Yin Tat Lee, Sheng Zhang, et al. Can generalist foundation models outcompete special-purpose tuning? {Case} study in medicine. arXiv:2311.16452, 2023.

[61] {OpenAI}. {GPT-4} technical report. arXiv:2303.08774, 2023.

[62] {OpenAI}. Why {SWE-bench Verified} no longer measures frontier coding capabilities, 23 February 2026. URL <https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/>.

[63] Daniel Paleka. You should delay engineering-heavy research in light of {R&D} automation. LessWrong, 7 January 2025. URL <https://www.lesswrong.com/posts/fsLpvRiLt76pcCcPD/you-should-delay-engineering-heavy-research-in-light-of-r>.

[64] {Physical Intelligence}. $\pi_{0.5}$: a vision-language-action model with open-world generalization. arXiv:2504.16054, 2025.

[65] Jennifer F. Reinganum. On the diffusion of new technology: A game theoretic approach. *The Review of Economic Studies*, 48(3):395–405, 1981.

[66] Nathan Rosenberg. On technological expectations. *The Economic Journal*, 86(343):523–535, 1976.

[67] Sheldon M. Ross. *Introduction to Stochastic Dynamic Programming*. Academic Press, 1983.

[68] Jaime Sevilla, Tamay Besiroglu, Owen Dudney, and Anson Ho. The longest training run. Epoch AI, 17 August 2022. URL <https://epoch.ai/publications/the-longest-training-run>.

[69] Ron Siegel. All-pay contests. *Econometrica*, 77(1):71–92, 2009.

[70] Karan Singhal, Tao Tu, Juraj Gottweis, et al. Towards expert-level medical question answering with large language models. arXiv:2305.09617, 2023.

[71] Mark Sullivan. Why {AI} model releases feel nonstop. Fast Company, 23 September 2026. URL <https://fastcompany.com/91611158/why-ai-model-releases-feel-nonstop>.

[72] {SWE-agent team}. mini-{SWE}-agent: The 100-line {AI} agent that solves {GitHub} issues, 2025. URL <https://github.com/SWE-agent/mini-swe-agent>.

[73] Gaurav Tewari. Pilot early, commit late: A real-options model of enterprise {AI} adoption under rapid technological progress. arXiv:2609.15919, 2026.

[74] J. Craig Venter, Mark D. Adams, Eugene W. Myers, Peter W. Li, Richard J. Mural, et al. The sequence of the human genome. *Science*, 291(5507):1304–1351, 2001. doi:10.1126/science.1058040.

[75] Krithik Vishwanath, Anton Alyakin, Mrigayu Ghosh, Ali Hage, Sean N. Neifert, Cordelia Orillac, Nataniel J. Mandelberg, Hammad A. Khan, Jin Vivian Lee, Jie J. Yao, William Robert Small, Aakaash Varma, D. Brock Hewitt, Yindalon Aphinyanaphongs, Daniel Alexander Alber, and Eric Karl Oermann. General-purpose large language models outperform specialized clinical {AI} tools on medical benchmarks. *Nature Medicine*, 32(7):2405–2409, 2026. doi:10.1038/s41591-026-04431-5.

[76] Ziyong Wang, Yupei Lin, Runxuan Huang, Liang Lin, Dongyu Zhang, and Guangrun Wang. {GPT-6-Astra} understands touch and outperform vision–tactile–language–action models. arXiv:2610.28457, 2026.

[77] Shijie Wu, Ozan Irsoy, Steven Lu, et al. {BloombergGPT}: A large language model for finance. arXiv:2303.17564, 2023.

[78] Tianbao Xie et al. {OSWorld}: Benchmarking multimodal agents for open-ended tasks in real computer environments. arXiv:2404.07972, 2024.

[79] {XLANG Lab}. Introducing {OSWorld-Verified}, 2025. URL <https://xlang.ai/blog/osworld-verified>.

[80] {Yutori}. {OSWorld-Verified} leaderboard, 2026. URL <https://yutori.com/leaderboards/osworld-verified>. Accessed December 2026.

[81] Wenbo Zhang, Kaixuan Wang, Yutao Ouyang, Xiaoyu Huang, Liyang Li, Kailun Su, Weiyang Jin, Wenhao Chai, Haotian Liang, Zhiyang Dou, Yue Chen, and Tianxing Chen. An unexpected robot policy: Early evaluations of {GPT-6 Astra} on {RoboDojo} and beyond. arXiv:2609.24170, 2026.

[82] Youwei Zhou, Bohan Hou, Yankai Fu, et al. Large multimodal models for direct robot control: {GPT-6} as a beginning. arXiv:2610.28259, 2026.

—

## 附录 A. 模型的进一步结果

本附录给出正文中用到的若干辅助结论。设技术进步是平滑的（假设 1–3）。在第 $s$ 个月启动的团队剩余 $w(s)=We^{-gs}$ 个月的工作量，在第 $T(s)$ 个月完工，并付出成本 $C(s)$。贯穿本附录的算例为图 4 中的任务：一项为期 12 个月的绑定型工作，其中 $\kappa=1$，每月进步率 $g=0.14$。相关证明见附录 B，数值检验见附录 C。

第一个结论将启动时的剩余任务量折算为实际工作月数。如果团队的工作部分可迁移，那么它在工作过程中仍会不断提速，因此所需时间少于 $w$ 个月。

> **引理 1（完工时间）。**
>
> 
> 在时刻 $s$ 启动的团队实际工作 $T(s)-s=\rho(w(s))$ 个月，其中当 $\theta<1$ 时 $\rho(w)=\ln(1+g(1-\theta)w)/(g(1-\theta))$，当 $\theta=1$ 时 $\rho(w)=w$。

### A.1 单独行动的团队

对于单独行动的团队，只要项目规模足够大，且工作受初始工具绑定或投入成本高昂，等待就能带来收益。

> **推论 1（何时应当等待）。**
>
> 
> 单独行动的团队选择等待，当且仅当 $\theta+\kappa>0$ 且 $W>W^*=1/(g(\theta+\kappa))$。(i) 当 $\theta=1$、$\kappa=0$ 且工具性能每 18 个月翻一番时，$W^*$ 为 26 个月，即 [34] 提出的法则。(ii) 投入无成本的可迁移工作（$\theta=\kappa=0$）从不等待。(iii) 如果动手工作能为团队带来足够多的学习增益，使得 $\theta\le-\kappa$，则无论项目多大都不应等待。

更大的任务规模、更强的锁定效应以及更高昂的投入成本都会延长睡眠时间。更快的进步则具有双重作用：每等待一个月能省下更多工作量，但任务也会更早缩减到合适的启动规模。

> **命题 1（什么会延长睡眠时间）。**
>
> 
> 设 $z=gW(\theta+\kappa)>1$。则 $s^*$ 关于 $W$、$\theta$ 和 $\kappa$ 严格递增，且 $\partials^*/\partial g=(1-\ln z)/g^2$：当 $z<e$ 时，更快的进步会延长睡眠时间；当 $z>e$ 时则会缩短睡眠时间。在所有 $g$ 下，最长睡眠时间为 $W(\theta+\kappa)/e$。运行时长 $R^*$ 关于 $g$ 和 $\kappa$ 严格递减。

在该算例中，任何进步速度下的最长睡眠时间为 $24/e=8.8$ 个月，而实际观测速度下的睡眠时间（8.7 个月）已十分接近这一上限。对于这项任务而言，更快的 AI 进步反而意味着更短的睡眠时间。

技术进步的步伐本身也可能在团队等待期间发生变化。下一个结论允许平滑进步率 $g(t)$ 随时间变化，从而有 $A(t)=\exp\int_0^tg(u)\,du$。

> **命题 2（当进步速度本身变化时）。**
>
> 
> 设 $g(t)>0$ 可微，满足 $\int_0^\infty g=\infty$，且对所有 $t$ 有 $g'(t)/g(t)<g(t)$：进步速度既可以放缓，也可以以低于工具本身进步的速度增长。

1. *绑定型工作*：最佳启动时机是剩余工作量至多为 $1/((1+\kappa)\,g(s))$ 个月的首个时刻 $s$，即按当日进步速度计算的定理 1 阈值规模。
2. *可迁移工作*：若 $\kappa=0$，立即启动。若 $\kappa>0$，则在运行期间的累计进步 $\int_s^{T(s)}g$ 至多为 $\ln((1+\kappa)/\kappa)$ 的首个时刻 $s$ 启动。只要团队选择了等待，启动时的项目规模就介于按运行期间最高速度与最低速度分别计算的 $1/(\kappa g)$ 之间。
3. *版本发布下的绑定型工作*（假设 4），设发布率 $\lambda(t)$ 有界：令 $g_J(t)=\lambda(t)(1-\mathbb{E}[1/J])$。若 $\lambda$ 从不上升，则最佳启动时机是剩余工作量至多为 $1/((1+\kappa)\,g_J(s))$ 的首个时刻 $s$。若 $\lambda$ 可能上升，则在该时刻之前启动绝不会更优。

### A.2 竞赛

现在考虑 $\kappa>0$ 时的竞赛模型 (5)。回顾前文，$s_0$ 是实现最早完工的启动时刻，在 $s$ 而非 $s^*$ 启动需付出抢跑投入 $x(s)=C(s)-C(s^*)$，而抢跑预算为 $m=C(s_0)-C(s^*)$。参与竞赛的实验室绝不会在 $s_0$ 之前或 $s^*$ 之后启动，因为两者之间的某个启动时刻完工不会更晚且成本更低。这就将竞赛转化为一场落败者同样需要付费的拍卖。

> **引理 2（竞赛是一场全支付拍卖）。**
>
> 
> 区间 $[s_0,s^*]$ 之外的启动时间均被严格占优；在 $[s_0,s^*]$ 上，$T$ 递增而 $C$ 递减。以抢跑投入 $x(s)$ 作为出价，该竞赛等价于一场奖励为 $P$、出价范围为 $[0,m]$ 的双人全支付拍卖。

一场竞赛能将各实验室推到多远，取决于 AI 的进步速度。

> **命题 3（抢跑预算）。**
>
> 
> 设 $gW(\theta+\kappa)>1$，使得单独行动的实验室会选择睡眠。若 $gW\theta>1$，即便是为了最早完工也需要先睡眠一段时间，则 $m=M(\theta,\kappa)/g$，其中
> 
> 
> $$
> M(\theta,\kappa)=\ln\tfrac{\theta}{\theta+\kappa}+\tfrac{1+\kappa}{1-\theta}\ln\tfrac{\theta+\kappa}{\theta(1+\kappa)}\quad(0<\theta<1),\qquad M(1,\kappa)=\kappa-\ln(1+\kappa), \tag{6}
> $$
> 
> 
> 因此更快的进步会压缩抢跑预算，且对于任何高于 $2M/g$ 的奖励，两家实验室都会在 $s_0$ 启动。若 $gW\theta\le1$，则 $s_0=0$ 且 $m=C(0)-C(s^*)$；该预算在 $g=1/(W(\theta+\kappa))$（即睡眠开始变得划算的速度）处从零起步。

图 9a 展示了这两种情形。对于算例中的绑定型任务，抢跑预算在 $g=1/12$ 时达到最大值 3.7 个月，而在实际观测速度下为 2.2 个月。对于可迁移工作，实际观测速度下的抢跑预算为 0.5 个月。图 9b 针对定理 3 的每种情形各取一个奖励水平，展示了实验室的启动时间分布。

![图 9（中文译图）](/uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/fig_rush.png)

*图 9：**竞赛会将两家实验室推到多远。** 一项 $\kappa=1$ 的 12 个月任务。(a) 抢跑预算 $m$（命题 3）。若奖励高于 $2m$，两家实验室都会一路抢跑至 $s_0$。(b) 在 $g=0.14$ 的绑定型工作中，当奖励分别相当于 1、3 或 6 个月延迟时（对应定理 3 的情形 a、b 和 c），一家实验室已经启动的概率。单独行动的实验室在第 8.7 个月启动。*

竞争对手增多并不会造成更多的总浪费。只要抢跑预算不低于奖励，无论有多少家实验室参与，它们合起来消耗的抢跑投入都恰好等于奖励本身。

> **命题 4（$N$ 家实验室）。**
>
> 
> 当有 $N$ 家实验室且 $m\ge P$ 时，存在一个对称均衡，其中每家实验室的抢跑投入在 $[0,P]$ 上服从分布 $(x/P)^{1/(N-1)}$ [38, 12]。总期望抢跑投入为 $P$，每家实验室平均为 $P/N$，获胜者的期望抢跑投入为 $PN/(2N-1)$。

如果各实验室能够互相观察，它们会减少抢跑吗？不会。假设任一实验室一旦启动，另一家就能立刻观察到。在 $[s_0,s^*]$ 内率先启动的实验室不可能被反超，因此另一家实验室已经落败，其最优选择是继续睡眠至 $s^*$。由此，在时刻 $t$ 率先启动的收益为 $L(t)=P-C(t)$，跟随者的收益为 $F=-C(s^*)$，而在时刻 $t$ 同时启动的收益为 $B(t)=P/2-C(t)$。

> **定理 4（观察对手不改变结果）。**
>
> 
> 在启动可观测且采用 [32] 的策略框架下：(a) 若 $m\ge P$，一家实验室在满足 $x(t_P)=P$ 的时刻 $t_P$ 启动，另一家在 $s^*$ 启动；(b) 若 $P/2<m<P$，两家实验室在 $s_0$ 处进行随机化：在每一轮中，仍在等待的每家实验室各自以概率 $2(1-m/P)$ 启动，直至至少有一家启动为止；(c) 若 $m\le P/2$，两家实验室均在 $s_0$ 启动。各情形下的期望收益均与定理 3 相同。

大模型的训练是完全绑定型工作的一个常见例子，因为一次训练运行自始至终沿用其启动时的芯片与算法。

> **命题 5（训练运行时长）。**
>
> 
> 设 $\theta=1$ 且 $gW>1$。单独行动的实验室成本最低的运行时长为 $1/(g(1+\kappa))$，完工最早的运行时长为 $1/g$。竞赛中的运行时长介于两者之间；若 $P>2(\kappa-\ln(1+\kappa))/g$，则所有运行的时长均为 $1/g$。

![图 10（中文译图）](/uploads/big-sleep-theory-when-to-sleep-in-the-era-of-ai/fig_openness.png)

*图 10：**共享缓和竞赛，复制拖延各方。** (a) 当落败者能回收获胜者抢跑投入的 $\sigma$ 份额时，每家实验室保留的奖励份额及其期望抢跑投入（定理 5）。(b) 对于 $\kappa=1$、$g=0.14$ 的 12 个月绑定型任务，当跟随者可复制 $\lambda$ 份额的工作时，尚无任何团队启动的概率（定理 6）。三角形：对双方整体最优的首家团队启动时刻。*

对于大规模训练运行，$1/g$ 约为 8 个月：AI 芯片的每美元性能每年提升 49% [30]，而将语言模型训练至给定水平所需的算力大约每 8 个月减半 [39]，两者合起来使每月进步率达到 $g=0.12$。[68] 最早提出了这一论点，当时基于较慢的进步速度得出了 14 至 15 个月的上限；Epoch AI 目前则预计训练运行时长将在约 9 个月处停止增长 [26]。这些上限并不能用来检验我们的结论，因为它们建立在相同的推导之上。现实中的训练运行要更短：GPT-4、Gemini 1.0 Ultra、Llama 3.1-405B 和 Grok 3 的训练各耗时约 3 个月 [25]。

### A.3 共享与复制

抢跑会留下可供落败者利用的成果：论文、开放权重、数据集以及流动的人员。假设落败的实验室能够回收获胜者抢跑投入中的 $\sigma$ 份额 [13]。这样落败的损失就会减轻，各实验室也会减少抢跑。

> **定理 5（共享缓和竞赛）。**
>
> 
> 设 $0<\sigma\le1$。(a) 秘密启动，且 $m\ge\bar x_\sigma:=P(1-e^{-\sigma})/\sigma$：在对称均衡中，抢跑投入在 $[0,\bar x_\sigma]$ 上服从分布 $H_\sigma(x)=-\sigma^{-1}\ln(1-\sigma x/P)$。每家实验室保留 $P-\bar x_\sigma$（随 $\sigma$ 递增），其期望抢跑投入为 $P(\sigma-1+e^{-\sigma})/\sigma^2$（随 $\sigma$ 递减）。(b) 可观测启动，且 $m\ge P/(1+\sigma)$：首家实验室在 $x=P/(1+\sigma)$ 处启动，每家实验室保留 $\sigma P/(1+\sigma)$。(c) 对任意 $\sigma$，均有 $\sigma P/(1+\sigma)>P-\bar x_\sigma$：如果能够互相观察，各实验室保留的收益更多。

如果落败者能全部回收（$\sigma=1$），则在秘密启动下，期望抢跑投入从 $P/2$ 降至 $P/e$，即奖励的 37%；而在可观测启动下，每家实验室都能保留一半的奖励（图 10a）。因此，开放性具有双重助益：共享成果能够缓和竞赛；而一旦成果得以共享，公开谁已启动又能让各实验室保留更多奖励。

复制则起到相反的作用。假设率先完工并无奖励，且观察到对手启动的团队可以复用对手的工作成果，从而将自身项目规模缩减至 $W_\lambda=(1-\lambda)W$。例如，Celera 在对人类基因组进行测序时，就将自身数据与公共项目的数据结合起来使用 [74]。此时，每个团队都更愿意第二个动手。

> **定理 6（复制拖延各方）。**
>
> 
> 设 $P=0$、$0<\lambda<1$ 且 $s^*>0$，并设启动可观测。存在一个具有如下性质的对称子博弈精炼均衡。(a) 在 $s^*$ 之前没有任何团队启动。在 $s^*$ 之后，只要另一方尚未启动，每个团队都以速率
> 
> 
> $$
> h(t)=\frac{C'(t;W)}{C(t;W)-C(t;W_\lambda)}, \tag{7}
> $$
> 
> 
> 启动；一旦其中一个团队启动，另一个团队立即跟进。(b) 每个团队的收益均为 $-C(s^*;W)$，就如同根本无法复制一样：等待耗尽了复制所节省的全部成本。(c) 首次启动几乎必然发生在 $s^*$ 之后，而使双方总成本最小化的首家团队启动时刻则在 $s^*$ 之前。

在算例中，单独行动的团队在第 8.7 个月启动。如果跟随者可以复制 20% 至 80% 的工作，首次启动平均会推迟到第 11.3 至 13.6 个月，尽管从双方整体最优来看，首家团队本应在对应的第 7.9 至 5.0 个月启动（图 10b）。竞赛使团队睡得太少；复制则使团队睡得太多。

## 附录 B. 证明

**引理 1 的证明。** 当 $\theta<1$ 时，$\int_s^{s+R}q(t;s)\,dt=e^{g\theta s}\int_s^{s+R}e^{g(1-\theta)t}\,dt=e^{gs}\big(e^{g(1-\theta)R}-1\big)/(g(1-\theta))$。令其等于 $W$，即得 $R=\rho(We^{-gs})$。当 $\theta=1$ 时，$q=e^{gs}$，故 $R=We^{-gs}$。于是 $C=T+\kappa R=s+(1+\kappa)R$。 $\square$

**定理 1 的证明。** 由 $w=We^{-gs}$，有 $dw/ds=-gw$ 且 $\rho'(w)=1/(1+g(1-\theta)w)$，因此

$$
C'(s)=1-(1+\kappa)G(w),\qquad G(w)=\frac{gw}{1+g(1-\theta)w}.
$$

$G(w)$ 为每等待一个月所节省的运行时间。它关于 $w$ 严格递增，而 $w$ 关于 $s$ 严格递减，故 $C'$ 严格递增，$C$ 严格凸。$(1+\kappa)G(w)=1$ 当且仅当 $gw(\theta+\kappa)=1$。若 $\theta+\kappa\le0$，则对任意 $w$ 均有 $(1+\kappa)G(w)<(1+\kappa)/(1-\theta)\le1$，故 $C'>0$ 且 $s^*=0$。否则存在唯一根 $W^*=1/(g(\theta+\kappa))$，在 $s=\ln(gW(\theta+\kappa))/g$ 处达到。若 $z\le1$，则 $W\le W^*$，从而 $C'(0)\ge0$ 且 $s^*=0$；若 $z>1$，则该根为正，且为极小值点。最后，$R^*=\rho(W^*)=\ln(1+(1-\theta)/(\theta+\kappa))/(g(1-\theta))$；当 $\theta=1$ 时，$R^*=W^*$。 $\square$

**定理 2 的证明。** 令 $w_s=W/A(s)$ 表示尚未启动的团队在时刻 $s$ 按当日工具折算的剩余工作月数。它在两次发布之间保持不变，并在每次发布时降至 $w_s/J$。在时刻 $s$ 启动的团队，其运行时间 $R$ 满足 $\int_s^{s+R}(A(t)/A(s))^{1-\theta}dt=w_s$。时刻 $s$ 之后的发布独立于过去且以相同速率到来，因此在给定过去的条件下，期望运行时间为 $V(w_s)$。工具绝不会退化，故 $V(w)\le w$。启动时刻是关于发布过程的一个停时 $\sigma$；不妨取 $\mathbb{E}[\sigma]<\infty$，因为否则成本为无穷大。期望成本为 $\mathbb{E}[\sigma+(1+\kappa)V(w_\sigma)]$。

*决策法则。* 发布以速率 $\lambda$ 将 $V(w_s)$ 变为 $V(w_s/J)$，因此 $V(w_s)+\int_0^sG(w_u)\,du$ 是一个鞅。在 $\sigma$ 之前它至多为 $W(1+\lambda\sigma)$，于是由可选停时可得 $\mathbb{E}[V(w_\sigma)]=V(W)-\mathbb{E}\int_0^\sigma G(w_s)\,ds$，且

$$
\mathbb{E}[C(\sigma)]=(1+\kappa)V(W)+\mathbb{E}\int_0^\sigma\big[1-(1+\kappa)G(w_s)\big]\,ds . \tag{8}
$$

方括号内的项是多等待片刻的期望成本。根据假设，它恰在 $w_s\le W_J^*$ 时大于等于 $0$。由于 $w_s$ 只降不升，方括号内的项在 $w_s\le W_J^*$ 首次成立之前为负，在此之后从不为负，因此团队在该时刻停止等待可使积分最小。（这就是最优停时中的单调情形；[chow1971,ross1983]。）由于 $w_s$ 仅在发布时刻发生变化，该时刻要么是现在，要么是某次发布之时。

*(a) 绑定型工作。* 此时 $V(w)=w$，故 $G(w)=\lambda w(1-\mathbb{E}[1/J])=g_Jw$，该函数递增，并在 $w=1/(g_J(1+\kappa))$ 处等于 $1/(1+\kappa)$。

*$V$ 的斜率。* 在团队工作期间，其剩余工作量每月减少 1 个月，并在每次发布时除以 $J^{1-\theta}$，因此

$$
V(0)=0,\qquad V'(w)=1-\lambda\big(V(w)-\mathbb{E}[V(w/J^{1-\theta})]\big), \tag{9}
$$

由此可从 $w=0$ 向上求出 $V$，进而求得 $G$。对于给定的发布日期，令 $T_w$ 表示在时刻 $0$ 启动的一项 $w$ 个月任务的完工时间。在末尾多加一点工作量时，每多一个月工作需耗时 $1/A(T_w)^{1-\theta}$ 个月，因此亦有 $V'(w)=\mathbb{E}[A(T_w)^{-(1-\theta)}]$。$T_w$ 随 $w$ 上升，故 $V'$ 从 $V'(0)=1$ 开始下降，$V$ 为凹函数。

*(b) 可迁移工作。* 当 $\theta=0$ 时，式 (9) 化为 $V'=1-G$，故 $G(w)=1-\mathbb{E}[1/A(T_w)]$。由于 $V$ 连续，$G$ 亦连续。对于给定的发布日期，$1/A(T_w)$ 绝不随 $w$ 上升，且更大的任务以正概率多遇上一次发布，因此 $G$ 严格递增。最后，$G(0)=0$，对任意 $w$ 均有 $G(w)<1$，且当 $w\to\infty$ 时 $G(w)\to1$，因为此时几乎必然有 $T_w\to\infty$ 且 $A(T_w)\to\infty$。因此，若 $\kappa=0$，式 (8) 方括号内的项恒为正，团队立即启动；若 $\kappa>0$，则存在唯一规模满足 $G(W_J^*)=1/(1+\kappa)$。至于上下界，由于 $V$ 为凹函数，其在 $[0,w]$ 上的斜率介于 $V'(w)=1-G(w)$ 与 $1$ 之间，故 $w(1-\mathbb{E}[1/J])(1-G(w))\le V(w)-\mathbb{E}[V(w/J)]\le w(1-\mathbb{E}[1/J])$，即 $g_Jw(1-G(w))\le G(w)\le g_Jw$。在 $G(w)=1/(1+\kappa)$ 处，上式即为 $g_Jw\kappa\le1\le g_Jw(1+\kappa)$。

*与定理 1 的联系。* 由于对 $x>0$ 有 $1-1/x\le\ln x$，故 $g_J\le\lambda\,\mathbb{E}[\ln J]$。若每次发布将生产率乘以 $J=e^{g/\lambda}$，则当 $\lambda\to\infty$ 时，我们得到 $A(t)\to e^{gt}$，$V\to\rho$（引理 1），且 $G(w)\to gw\rho'(w)=gw/(1+g(1-\theta)w)$，即定理 1 中的 $G$。 $\square$

**推论 1 的证明。** 由定理 1，$s^*>0$ 当且仅当 $z>1$，这要求 $\theta+\kappa>0$，且在此条件下即为 $W>W^*$。对于 (i)，$g=\ln2/18$ 给出 $W^*=18/\ln2\approx26.0$。(ii) 和 (iii) 均属于 $\theta+\kappa\le0$ 的情形。 $\square$

**命题 1 的证明。** 记 $K=W(\theta+\kappa)$，则 $s^*=\ln(gK)/g$ 关于 $K$ 递增。$\partials^*/\partial g=(1-\ln(gK))/g^2$，在 $gK=e$ 处为零（此时 $s^*=1/g=K/e$），小于该值时为正，大于该值时为负。$R^*\propto1/g$，且当 $\theta<1$ 时，其分子关于 $\kappa$ 的导数为 $1/(1+\kappa)-1/(\theta+\kappa)<0$。 $\square$

**命题 2 的证明。** 记 $\Lambda(t)=\int_0^tg$，故 $w(s)=We^{-\Lambda(s)}$ 且 $w'=-gw$。在 (a) 和 (b) 中，由于 $C(s)\ge s$，$C$ 不可能永远下降。

(a) $C(s)=s+(1+\kappa)w(s)$，故 $C'(s)=1-(1+\kappa)g(s)w(s)$。由于 $(gw)'=(g'-g^2)w<0$，$C'$ 严格递增，最佳启动时刻为满足 $(1+\kappa)g(s)w(s)\le1$ 的首个 $s\ge0$。

(b) $T(s)$ 满足 $\int_s^Te^{\Lambda(t)}dt=W$，故 $T'(s)=e^{-L(s)}$，其中 $L(s)=\Lambda(T(s))-\Lambda(s)>0$。由 $C=(1+\kappa)T-\kappa s$，有 $C'(s)=(1+\kappa)e^{-L(s)}-\kappa$，当 $\kappa=0$ 时该式为正。由于 $(\ln g)'<g$，有 $\ln(g(T)/g(s))<L$，从而 $L'(s)=g(T)e^{-L}-g(s)<0$。因此 $C'$ 严格递增，且它非负当且仅当 $L(s)\le\ln((1+\kappa)/\kappa)$。若团队等待，则在启动时刻有 $L=\ln((1+\kappa)/\kappa)$。令 $x=\Lambda(t)-\Lambda(s)$，剩余工作量为 $w(s)=\int_s^Te^{\Lambda(t)-\Lambda(s)}dt=\int_0^Le^x/g\,dx$，其值介于按最高速度与最低速度计算的 $(e^L-1)/g$ 之间，而 $e^L-1=1/\kappa$。

(c) 当发布率依赖于时间时，式 (8) 的推导给出 $\mathbb{E}[C(\sigma)]=(1+\kappa)W+\mathbb{E}\int_0^\sigma[1-(1+\kappa)g_J(s)w_s]\,ds$。令 $\sigma_0$ 为方括号内首次非负的时刻。在 $\sigma_0$ 之前方括号内为负，因此打算更早启动的团队等待至 $\sigma_0$ 会更优。若 $\lambda$ 从不上升，则 $g_J(s)w_s$ 也从不上升，故方括号内在 $\sigma_0$ 之后保持非负，继续等待并无帮助。 $\square$

**引理 2 的证明。** 由 $\kappa=0$ 时的定理 1 可知，$T$ 在 $[0,s_0]$ 上严格递减，在 $[s_0,\infty)$ 上严格递增；由于 $gW\theta\le gW(\theta+\kappa)$，有 $s_0\les^*$；且 $C$ 在 $[0,s^*]$ 上严格递减，在此之后递增。若 $s>s^*$，则 $T(s)>T(s^*)$ 且 $C(s)>C(s^*)$，故 $s^*$ 获胜的频率至少不更低，而成本严格更少。若 $s<s_0$，由连续性及 $T(t)\ge t$ 可知存在 $s'>s_0$ 使得 $T(s')=T(s)$，且因 $\kappa>0$ 有 $C(s')=(1+\kappa)T(s')-\kappa s'<C(s)$；相同的完工时间带来相同的结果，因此 $s$ 被严格占优（若 $s'>s^*$，则被 $s^*$ 严格占优）。在纳什均衡中，被严格占优的策略绝不会被采用。在 $[s_0,s^*]$ 上，$x(s)$ 是映上 $[0,m]$ 的连续严格递减双射，且 $T(s_i)<T(s_j)\iff x_i>x_j$；将 $C(s_i)=x_i+C(s^*)$ 代入式 (5) 即得全支付拍卖的收益。 $\square$

**定理 3 的证明。** 由引理 2，该竞赛是出价在 $[0,m]$ 内的全支付拍卖。由于 $s^*>0$ 且 $\kappa>0$，对 $\kappa=0$ 与给定 $\kappa$ 分别应用定理 1 可得 $s_0<s^*$，故 $m>0$。以下净收益均相对于 $-C(s^*)$ 计算。(a) 面对在 $[0,P]$ 上均匀分布的对手，出价 $x\le P$ 收益为 $x-x=0$，出价 $x\in(P,m]$ 收益为 $P-x<0$。(b) 令 $a=2m-P$ 且 $\alpha=2(1-m/P)$，对手的累积分布函数在 $[0,a]$ 上为 $x/P$，在 $[a,m)$ 上恒为 $1-\alpha$，并在 $m$ 处带有质量为 $\alpha$ 的概率原子。在 $[0,a]$ 内的出价收益为 $0$；在 $(a,m)$ 内的出价收益为 $a-x<0$；出价 $m$ 的收益为 $P(1-\alpha)+P\alpha/2-m=0$。(c) 面对出价 $m$，出价 $m$ 收益为 $P/2-m>0$，出价 $x<m$ 收益为 $-x\le0$。在 (a) 和 (b) 中，由 $0=P\Pr(\text{win})-\mathbb{E}[x]$ 及 $\Pr(\text{win})=1/2$，可得 $\mathbb{E}[x]=P/2$。任何情形在 $0$ 处均无概率原子，故几乎必然有 $s_i<s^*$。对称均衡中的唯一性遵循具有相同估值的完全信息全支付拍卖 [12] 及带出价上限情形 [17] 的标准论证。 $\square$

**命题 3 的证明。** 令 $w_0=1/(g\theta)$、$w_\kappa=1/(g(\theta+\kappa))$ 及 $s=\ln(W/w)/g$，则 $C=(\ln W-\ln w)/g+(1+\kappa)\ln(1+g(1-\theta)w)/(g(1-\theta))$，因此

$$
gm=\ln\frac{w_\kappa}{w_0}+\frac{1+\kappa}{1-\theta}\Big[\ln\Big(1+\frac{1-\theta}{\theta}\Big)-\ln\Big(1+\frac{1-\theta}{\theta+\kappa}\Big)\Big],
$$

化简即得式 (6)。当 $\theta=1$ 时，$C(s_0)=s_0+(1+\kappa)/g$ 且 $C(s^*)=s^*+1/g$，故 $gm=-\ln(1+\kappa)+\kappa$。由于 $s^*$ 唯一极小化 $C$ 且 $s_0\neqs^*$，故 $M>0$。关于奖励的结论即定理 3(c)。若 $gW\theta\le1$，由 $\kappa=0$ 时的定理 1 可得 $s_0=0$。当 $g$ 降至 $1/(W(\theta+\kappa))$ 时，$s^*$ 降至 $0$，故 $m=C(0)-C(s^*)\to0$。 $\square$

**命题 4 的证明。** 面对 $N-1$ 家累积分布函数为 $G$ 的对手，出价 $x\le P$ 以概率 $G(x)^{N-1}=x/P$ 获胜且收益为 $0$；更高的出价收益为 $P-x<0$。平均出价为 $P/N$；$N$ 个出价的最大值具有累积分布函数 $(x/P)^{N/(N-1)}$，均值为 $PN/(2N-1)$。 $\square$

**定理 4 的证明。** 若一家实验室在 $t\in[s_0,s^*]$ 启动，则任何更晚的启动 $s>t$ 都有 $T(s)>T(t)$，故跟随者无法获胜，其最优反应为 $s^*$；这给出 $L(t)=P-C(t)$ 与 $F=-C(s^*)$。在 $t$ 同时启动将打成平局，收益为 $B(t)=P/2-C(t)$。没有实验室会在 $t<s_0$ 单独启动，因为等待至 $s^*$ 至少保证获得 $F$。若 $x(t)\ge P$，在 $t$ 启动即便获胜也至多获得 $P-C(t)\le F$。若 $x(t)<P$，对手可在某个 $s'\in(t,s_0]$ 启动，率先完工并获得 $P-C(s')>P-C(t)>F$，因此对手必定会这样做，而在 $t$ 启动的实验室仅获得 $-C(t)<F$。在 $[s_0,s^*]$ 上，$L-F=P-x(t)$ 连续且严格递增，且 $B-F=P/2-x(t)$。

(a) 若 $m\ge P$，则在 $t_P$ 之前有 $L<F$，在其之后有 $L>F$，同时 $B(t_P)-F=-P/2<0$。这就是 [32] 的抢占结构：在其均衡中，一家企业在 $L=F$ 的首个时刻采用，另一家在其跟随者最优时刻采用，双方收益在 $F$ 处均等化。(b) 若 $P/2<m<P$，则 $L(s_0)>F>B(s_0)$。在 Fudenberg–Tirole 的构造中，每家实验室在 $s_0$ 处每轮以概率 $p$ 启动，使另一家实验室在启动（价值为 $pB+(1-p)L$）与等待（价值为 $pF+(1-p)V$，其中 $V$ 为下一轮的价值）之间无差异。由此得 $V=F$ 且 $p=(L-F)/(L-B)=(P-m)/(P/2)=2(1-m/P)$。(c) 若 $m\le P/2$，则 $B(s_0)\ge F$，双方均在 $s_0$ 启动，获得 $P/2-C(s_0)$。因此，在 (a) 和 (b) 中收益均等于 $-C(s^*)$，在 (c) 中等于 $P/2-C(s_0)$，与定理 3 一致。在 (a) 中，首家实验室的抢跑投入为 $x(t_P)=P$，即定理 3(a) 中的最大抢跑投入。 $\square$

**定理 5 的证明。** (a) $H_\sigma$ 连续，密度为 $1/(P-\sigma x)$，由于 $\sigma\bar x_\sigma=P(1-e^{-\sigma})<P$ 故密度有限，且 $H_\sigma(\bar x_\sigma)=1$。相对于 $-C(s^*)$，出价 $x\le\bar x_\sigma$ 的收益为 $U(x)=PH_\sigma(x)-x+\sigma\int_x^{\bar x_\sigma}y\,dH_\sigma(y)$，其导数 $U'(x)=H_\sigma'(x)(P-\sigma x)-1=0$，故 $U\equiv U(\bar x_\sigma)=P-\bar x_\sigma$；高于 $\bar x_\sigma$ 的出价收益为 $P-x<P-\bar x_\sigma$。平均出价为 $\int_0^{\bar x_\sigma}x/(P-\sigma x)\,dx=(P-\bar x_\sigma)/\sigma=P(\sigma-1+e^{-\sigma})/\sigma^2$。函数 $(1-e^{-\sigma})/\sigma$ 严格递减，因此每家实验室保留的收益随 $\sigma$ 递增。对于 $h(\sigma)=(\sigma-1+e^{-\sigma})/\sigma^2$，有 $h'=k/\sigma^3$，其中 $k=2-\sigma-(\sigma+2)e^{-\sigma}$，满足 $k(0)=0$ 且 $k'=(1+\sigma)e^{-\sigma}-1<0$，故平均出价随 $\sigma$ 递减。(b) 在启动可观测时，$L(t)=P-x(t)-C(s^*)$ 且 $F(t)=\sigma x(t)-C(s^*)$，故 $L-F=P-(1+\sigma)x(t)$ 在 $x=P/(1+\sigma)$ 处为零；在该时刻，同时启动劣于跟随（若打成平局的实验室互不共享，则差 $P/2$；若抛硬币决胜的落败方回收 $\sigma x$，则差 $P/(2(1+\sigma))$），因此定理 4(a) 的论证适用，每家实验室保留 $F+C(s^*)=\sigma P/(1+\sigma)$。(c) $\sigma/(1+\sigma)>1-(1-e^{-\sigma})/\sigma$ 等价于 $(1+\sigma)(1-e^{-\sigma})>\sigma$，即 $e^\sigma>1+\sigma$。 $\square$

**定理 6 的证明。** 记 $C_1(t)=C(t;W)$、$C_\lambda(t)=C(t;W_\lambda)$，并令 $s_\lambda^*$ 为 $W_\lambda$ 对应的单独行动最优启动时刻。由定理 1，当 $s^*>0$ 时有 $s_\lambda^*<s^*$。若对手在 $t\ges^*$ 率先启动，跟随者的最优反应是在 $\max(t,s_\lambda^*)=t$ 启动，故 $L(t)=-C_1(t)$ 且 $F(t)=-C_\lambda(t)$；又因 $C$ 关于 $W$ 递增，故 $F-L=C_1-C_\lambda>0$。设对手启动时间的累积分布函数为 $H$，它在 $[0,s^*)$ 上为 $H=0$，在此之后具有式 (7) 给出的速率 $h$。计划在 $t\ges^*$ 率先启动的价值为 $V(t)=\int_{s^*}^tF\,dH+(1-H(t))L(t)$，且

$$
V'(t)=(1-H(t))\big[h(t)(F(t)-L(t))+L'(t)\big]=0,
$$

故在 $[s^*,\infty)$ 上恒有 $V\equiv L(s^*)=-C_1(s^*)$。计划在 $t<s^*$ 率先启动的价值为 $L(t)<L(s^*)$，因为 $C_1$ 在该区间上严格递减。因此每个 $t\ges^*$ 都是最优反应，在此后任何尚无人启动的时刻所剩余的博弈中也同样如此，故 $H$ 给出一个子博弈精炼均衡；由于 $C_1'(t)\to1$ 且 $C_1-C_\lambda\to0$，有 $\int h=\infty$ 且 $H\to1$。速率 $h$ 在 $s^*$ 处为 $0$，故该处无概率原子，首次启动几乎必然在 $s^*$ 之后。当领跑者在 $s\ge s_\lambda^*$ 启动时，双方总成本为 $C_1(s)+C_\lambda(s)$，其在 $s^*$ 处的导数为 $C_\lambda'(s^*)>0$，因此使总成本最小化的领跑者启动时刻严格早于 $s^*$。这一结构即完全信息消耗战 [37]。 $\square$

**命题 5 的证明。** 由于 $gW>1$，$s_0$ 与 $s^*$ 均为正。由定理 1，单独行动实验室的运行时长为 $1/(g(1+\kappa))$，而最早完工的启动时刻 $s_0$ 即 $\kappa=0$ 时的定理 1，给出运行时长 $1/g$。在竞赛中，启动时刻位于 $[s_0,s^*]$ 内（引理 2），且当 $\theta=1$ 时运行时长 $We^{-gs}$ 关于 $s$ 递减，故运行时长介于这两个界之间。完全抢跑当且仅当 $P>2m$ 时发生，其中 $m=(\kappa-\ln(1+\kappa))/g$（命题 3）。 $\square$

## 附录 C. 数值验证与实验细节

我们通过计算机将各项理论结果与穷举搜索或模拟结果进行了核对。相关代码见随附的代码归档包。

- *定理 1 与附录 A。* 在对 $(g,W,\theta,s)$ 的 2,000 次随机抽样中，按照假设 2 逐日累加团队产出所得的完工月份，与引理 1 结果的误差在 $10^{-6}$ 个月以内。在对 $(g,W,\theta,\kappa)$ 的 3,000 次随机抽样中，穷举优化结果与式 (2) 的误差在 $2\times10^{-6}$ 个月以内，运行时长 $R^*$ 的误差在 $10^{-11}$ 以内。在满足 $z>1$ 的全部 2,000 次抽样中，$\partials^*/\partial g$ 的符号均与命题 1 一致，且在速度网格上求得的最长睡眠时间与 $W(\theta+\kappa)/e$ 一致。
- *定理 2。* 我们随机抽取发布速率、$J$ 的分布以及 $\kappa$，并在任务规模网格上通过值迭代求解最优停时问题。在针对绑定型工作的 200 次抽样中，团队恰好应在满足 $w\le W_J^*$ 时启动，所得阈值规模与第 (a) 部分公式的误差在 0.2% 的网格步长以内。对于可迁移工作，由式 (9) 计算 $G$ 时，200 次抽样中同样如此，且全部 200 个阈值规模均落在第 (b) 部分给出的上下界之内。在其中 40 个算例中，对规模为 $W_J^*$ 的任务进行 40,000 次模拟运行，所得的平均运行时长以及完工时 $1/A$ 的均值，分别与 $V$ 和 $V'$ 相差在 2.5 个标准误以内。在另外 200 次抽样中，随机抽取 0 到 1 之间的 $\theta$，并令每次发布将工作量除以不超过 20 的倍数，此时 $G$ 随 $w$ 递增，因此定理条件成立，所得阈值规模同样精确到网格步长以内。采用我们观测到的降价分布时，对于不超过 120 个月的任务，$G$ 在 $\theta$ 从 0.05 到 0.95（步长为 0.05）的每一个取值下均单调递增。若单次发布的提升幅度极大，$G$ 未必单调递增：如果每次发布都将工作量除以 100 且 $\theta=1/3$，它会先升至 1.56，随后回落至 1.40。即便如此，该规则在那里依然成立，因为 $1/(1+\kappa)\le1$，且 $G$ 在不超过 1 的水平上从不下降。在单一发布幅度的全部 63 种模式（将工作量除以 10 至 $10^6$，$\theta$ 取 0.02 至 0.9）以及发布幅度最高达 $10^6$ 的 200 种随机混合分布中，这一结论同样全部成立。
- *命题 2。* 对于 (a) 和 (b)，我们分别随机抽取 200 条递增、递减或起伏不定的进步速度轨迹，并通过穷举搜索寻找最优启动时间：结果与规则在 0.01 个月的网格精度内吻合，且可迁移工作的启动规模均落在 (b) 给出的上下界之内。对于 (c)，我们针对随机发布幅度沿时间逆向求解最优停时问题。在发布速率递减的 20 个算例中，第 0、12 和 24 个月处的阈值规模与 $1/((1+\kappa)\,g_J(t))$ 的误差均在 0.5% 的网格步长以内。在发布速率递增的 20 个算例中，实际阈值规模从不超过该值，且至少达到该值的 84%。第 4 节中 6.0 个月的阈值规模即来自采用本文降价分布并假定第三年后速率保持稳定的同一计算；当 $\kappa=1$ 时，该规模由 3.6 个月变为 3.0 个月。若改为降价频率每年加快 50%，则对应的阈值规模分别为 6.4 和 3.2 个月。
- *竞赛：定理 3 与定理 5，命题 3 与命题 4。* 在分别包含 4,001 个网格点（定理 3）和 41 个网格点（定理 5）的网格上，面对任一均衡策略，该策略所采用的所有启动时间均获得相同收益，且没有任何其他启动时间能获得更高收益。对于示例任务以及分别为 1、3 和 6 个月的奖励，我们将每个实验室的 6,000 个出价还原为启动日期和完工日期：在每次抽样中，出价较高者均率先完工。在 2,000 次抽样中，抢跑预算与 $M/g$ 的误差在 $10^{-11}$ 以内。对于 2、3、5 和 10 家实验室的情形，当奖励为 2 时，400,000 场模拟竞赛使每个出价的平均收益与零的偏差均在 0.003 以内，且总抢跑成本、平均抢跑成本及获胜方抢跑成本与命题 4 的误差均在 0.5% 以内。
- *离散发布下的竞赛（图 8）。* 在 60,000 个模拟未来情景中，两家实验室面对相同的模型发布序列。每家实验室在不知晓对方选择的情况下，从 2 至 12 个月之间选择一个启动规模；若完工日期相同，则双方平分奖励。我们计算每个启动规模的平均成本及其早于其他任一规模完工的概率。在相差一个实验室自身无法影响的项的意义下，其收益结构等价于对称零和博弈，因此可通过线性规划求解均衡。任何形如“任务缩减至规模 $h$ 或到达第 $d$ 个月（以先到者为准）即启动”的规则，面对该均衡策略时都无法表现更好。半绑定型工作介于两者之间：当 $\kappa=1$ 时，面对 12 个月的奖励，平均启动时间从单独行动时的第 7.3 个月提前至第 5.6 个月，抢跑成本最多消耗奖励的 5%。当 $\kappa=0.5$ 时，一旦奖励价值达到 1 个月，可迁移工作便会立即启动，而绑定型和半绑定型工作的平均启动时间变动均不足半个月。
- *定理 4 与定理 6。* 在计算所得的首家实验室启动时刻，$L-F$ 与零的偏差不超过 $10^{-14}$；在包含 2,000 个网格点的 $\sigma$ 网格上，存在成果共享时，若启动时间可观测，各实验室均能保留更多收益。在示例的等待博弈中，$s^*$ 之后 30 个月内率先启动的价值波动小于 $10^{-4}$ 个月，而任何更早的启动时机均更差。
- *历史价格回测。* 事后最优启动时间是在截至每条历史序列最后一次观测的 0.02 个月步长网格并入所有降价日期的集合上搜索得出的，因为恰好在降价当日启动可能是最优选择。每条历史序列所用的进步速率均排除了来自同一数据源（对于 Epoch AI，则为同一基准测试）的所有历史序列。平滑规则和发布规则均在观测到首个使任务规模足够小的价格时启动；若始终未出现这样的价格，则在数据源结束时启动。

## 附录 D. 数据细节

**表 5：数据。** 所有来源均为公开数据。价格路径是指固定能力（某一基准测试得分）随时间推移的最低价格。时间覆盖范围给出了运行、价格或提交的日期；某条路径的起点可能更早，因为在已知模型发布日期时，我们按模型发布日期为 Aider 运行记录标注日期（附录 D.1）。

| 数据源 | 度量内容 | 所用记录 | 时间覆盖范围 | 用途 |
| --- | --- | --- | --- | --- |
| METR Time Horizon 1.1 | 模型以 50% 成功率完成的任务时长 | 26 个模型；24,008 次任务运行 | 2019 年 2 月–2026 年 4 月 | 增长率 |
| Epoch AI 推理价格 | 固定基准测试得分的最低价格 | 14 条路径，74 个价格记录 | 2023 年 3 月–2025 年 2 月 | 增长率、回测 |
| Epoch AI 单任务成本（2026） | 模型在若干预算下的得分与单任务成本 | 9 项基准测试；23 条路径 | 2023 年 11 月–2026 年 8 月 | 分时期速度 |
| Aider polyglot 排行榜 | 完整基准测试运行的通过率与成本 | 69 次运行；8 条路径 | 2024 年 12 月–2025 年 10 月 | 增长率、回测 |
| Aider 代码编辑排行榜 | 完整基准测试运行的通过率与成本 | 98 次运行；4 条路径 | 2023 年 11 月–2024 年 12 月 | 增长率、回测 |
| SWE-bench Verified 排行榜 | 500 个真实 GitHub 问题的解决比例；智能体、模型、成本 | 180 条提交记录（其中 47 条为通用智能体）；8 条路径 | 2023 年 10 月–2026 年 2 月 | 增长率、回测、保质期 |
| Terminal-Bench 2.0 结果 | 命令行环境中任务的解决比例 | 55 组智能体与模型配对 | 2026 年 1 月 | 脚手架的锁定度 |
| llm-prices.com 历史记录 | 每 token 公开标价 | 9 份厂商文件 | – | 已核查；带日期的价格变动过少 |

**表 6：各规则在全部 34 条价格历史序列上的表现**（每行 374 个算例）。“等待有效”：事后最优启动时间比立即启动节省超过 1% 成本的算例占比。“最优节省”：其平均节省幅度，以占立即启动成本的百分比表示。对于每种规则：捕获最优节省幅度的百分比（括号内为对整项基准测试重抽样所得的 95% 置信区间），以及表现至少不劣于立即启动的算例占比。捕获比例最高者以粗体显示。

| | | | | 固定日期 | | 平滑规则 | | 发布规则 | |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $\theta$ | $\kappa$ | 等待有效 | 最优节省 | 捕获比例 | 不劣于立即启动 | 捕获比例 | 不劣于立即启动 | 捕获比例 | 不劣于立即启动 |
| $1$ | $0$ | 51% | 26.4 | 27 ($-$4 至 41) | 67% | 55 (0 至 80) | 84% | **71** (56 至 78) | 92% |
| $1$ | $0.5$ | 61% | 34.4 | 40 (13 至 53) | 67% | 69 (30 至 86) | 85% | **79** (69 至 83) | 92% |
| $1$ | $1$ | 67% | 40.2 | 47 (25 至 57) | 65% | 72 (38 至 87) | 84% | **82** (74 至 86) | 92% |
| $0.5$ | $0$ | 41% | 8.8 | 9 ($-$23 至 21) | 69% | **59** (4 至 80) | 87% | 56 (45 至 61) | 95% |
| $0.5$ | $0.5$ | 59% | 20.3 | 31 (11 至 42) | 79% | **69** (37 至 83) | 88% | **69** (65 至 72) | 97% |
| $0.5$ | $1$ | 67% | 28.6 | 41 (22 至 52) | 80% | 76 (50 至 87) | 89% | **77** (73 至 80) | 98% |
| $0$ | $0$ | 0% | 0.0 | 三种规则均立即启动 | | | | | |
| $0$ | $0.5$ | 55% | 10.0 | 12 ($-$13 至 29) | 88% | **61** (51 至 68) | 95% | 52 (49 至 56) | 98% |
| $0$ | $1$ | 67% | 19.4 | 26 (2 至 43) | 83% | **73** (58 至 80) | 94% | 70 (65 至 75) | 97% |

**表 7：不同项目规模下节省的时间**，完全绑定型工作：34 条价格历史序列上的平均节省幅度，以占立即启动成本的百分比表示（负值表示该规则成本更高）。“始终等待”指始终等待下一个更便宜的模型。

| | 仅计完工日期（$\kappa=0$） | | | | | 投入与延迟成本相同（$\kappa=1$） | | | | |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 月数 | 最优 | 发布 | 平滑 | 固定 | 始终等待 | 最优 | 发布 | 平滑 | 固定 | 始终等待 |
| 0.5 | 0 | 0 | 0 | 0 | $-$784 | 0 | 0 | 0 | 0 | $-$365 |
| 1 | 0 | 0 | 0 | 0 | $-$365 | 2 | 0 | 0 | 0 | $-$155 |
| 2 | 2 | 0 | 0 | 0 | $-$155 | 11 | 0 | $-$51 | $-$10 | $-$50 |
| 3 | 7 | 0 | 0 | 0 | $-$85 | 19 | 0 | $-$11 | $-$18 | $-$16 |
| 4 | 11 | 0 | $-$51 | $-$10 | $-$50 | 27 | 2 | 13 | $-$6 | 2 |
| 6 | 19 | 0 | $-$11 | $-$18 | $-$16 | 39 | 30 | 32 | 3 | 19 |
| 8 | 27 | 2 | 13 | $-$6 | 2 | 50 | 45 | 45 | 17 | 28 |
| 12 | 39 | 30 | 32 | 3 | 19 | 62 | 59 | 61 | 38 | 37 |
| 16 | 50 | 45 | 45 | 17 | 28 | 70 | 68 | 69 | 52 | 41 |
| 24 | 62 | 59 | 61 | 38 | 37 | 78 | 77 | 76 | 63 | 46 |
| 36 | 73 | 71 | 71 | 55 | 43 | 84 | 83 | 82 | 69 | 48 |

**原始文件。** 我们于 2026 年 12 月 18 日（UTC）从多个公开代码库下载了原始文件，包括 METR 的 `eval-analysis-public`、Aider 与 SWE-bench 排行榜以及 `llm-prices`。这些文件的地址与 SHA-256 哈希值记录在 `data/raw/INVENTORY.csv` 中。我们于 2026 年 12 月从 Epoch AI 和 METR 的网页复制了价格路径与已公布的时间跨度数据，分别存入 `data/epoch_price_frontiers.csv` 和 `data/metr_th11.csv`。Epoch AI 2026 年研究的成本数据来自其公开代码库，下载于 2026 年 12 月 22 日。Terminal-Bench 2.0 的结果取自文献 [55] 的表 2，已复制到 `data/terminal_bench2_table2.csv` 中。`README.md` 文件按运行顺序列出了所有脚本。

### D.1 价格路径

表 8 列出了全部 34 条价格路径。当某个模型在某项基准测试上首次达到某一水平时，一条路径便由此开始；此后每当有更便宜的模型达到同一水平，该路径就新增一条记录。对于 Epoch AI，该水平即为所列模型的得分。我们剔除了报告成本为零的 Aider 运行记录。我们取以下三者中最早的日期作为 Aider 运行记录的日期：运行日期、排行榜给出的发布日期（仅限代码编辑排行榜）以及模型名称中写明的发布日期（例如 `claude-3-5-sonnet-20241022`）。

为统计降价频率，我们将每条路径一直追踪至其数据源的截止时间，而非仅追踪至最后一次降价：Aider 代码编辑排行榜截至 2024 年 12 月，Epoch AI 截至 2025 年 2 月，Aider polyglot 截至 2025 年 10 月，SWE-bench 截至 2026 年 2 月。若在最后一次降价处截断，就会遗漏其后价格未发生变动的平静月份，从而使降价频率看起来比实际情况高出 28%。

*截至 2026 年 7 月的历史序列*（表 3）。Epoch AI 的 2026 年研究 [27] 给出了其测试的每个模型在若干预算与投入水平下的得分和单任务成本。在九项基准测试（AIME、国际象棋谜题、GPQA Diamond、Mystery Game Puzzles、FrontierMath Tiers 1–3 与 Tier 4、SimpleQA、SWE-bench Verified 以及 MATH level 5）上，我们对每个模型和每个投入水平取预算最高的那次运行记录。当某个模型首次达到从随机猜测水平到满分之间 25%、50% 或 75% 的进度时，一条历史序列即告开始，并以最后一个受测模型的发布日期作为结束：其中六项基准测试截至 2026 年 7 月下旬或 8 月 2 日，SimpleQA 和 SWE-bench 截至 6 月，MATH 截至 2025 年 10 月。这 23 条历史序列与来自 Aider 和 SWE-bench 的 20 条合计为 43 条。我们在该研究的 222 个模型中剔除了 24 个（大多为小型开放模型），因为研究中未给出它们的发布日期。SWE-bench 同时出现在两个数据源中，但运行记录不同；计算置信区间时将其视为同一项基准测试。若每隔 10 个百分点设一个水平，则 $1/g_J$ 在 2024 年为 6.0 个月，2025 年为 9.9 个月，2026 年为 8.8 个月，2024 年以来整体为 8.6 个月。同龄技能的速度变化趋势来自月度降价幅度对时间的泊松回归，其中对时长不超过 6 个月、6 至 12 个月以及超过 12 个月的历史序列分别设置基准水平；若不作此区分，速度每年变化 $-16$%（$-47$ 至 $+20$%）。

**表 8：34 条价格路径。** 记录数：价格记录条数。跨度：从首次价格到末次价格的月数。观测时长：从首次价格到数据源截止的月数。价格单位为美元，Epoch AI 为每百万 token 价格，其余数据源为单次完整基准测试运行的价格。降幅倍数：首次价格与末次价格之比。

| 基准测试 | 水平 | 记录数 | 起始时间 | 跨度 | 观测时长 | 首次价格 | 末次价格 | 降幅倍数 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| *Epoch AI（水平：指定模型的得分）* | | | | | | | | |
| GPQA Diamond | GPT-4 Turbo | 6 | 2023-11 | 13.2 | 15.0 | 15.00 | 0.12 | 125 |
| GPQA Diamond | GPT-4-0314 | 6 | 2023-03 | 21.0 | 22.8 | 37.50 | 0.12 | 312 |
| GPQA Diamond | GPT-4o-2024-05 | 4 | 2024-05 | 7.0 | 8.8 | 7.50 | 0.12 | 62 |
| HumanEval | GPT-4-0314 | 7 | 2023-03 | 16.3 | 22.8 | 37.50 | 0.10 | 375 |
| LMSys Arena | GPT-4 Turbo | 5 | 2023-11 | 10.6 | 15.0 | 15.00 | 0.13 | 115 |
| LMSys Arena | GPT-4-0314 | 6 | 2023-03 | 18.7 | 22.8 | 37.50 | 0.07 | 536 |
| LMSys Arena | GPT-4o-2024-05 | 5 | 2024-05 | 8.8 | 8.8 | 7.50 | 0.18 | 42 |
| MATH 5 | GPT-4 Turbo | 6 | 2023-11 | 13.2 | 15.0 | 15.00 | 0.12 | 125 |
| MATH 5 | GPT-4-0613 | 5 | 2023-06 | 18.0 | 19.8 | 37.50 | 0.12 | 312 |
| MATH 5 | GPT-4o-2024-05 | 4 | 2024-05 | 7.0 | 8.8 | 7.50 | 0.12 | 62 |
| MATH-500 | GPT-4 Turbo | 6 | 2023-11 | 13.2 | 15.0 | 15.00 | 0.12 | 125 |
| MATH-500 | GPT-4o-2024-05 | 4 | 2024-05 | 7.0 | 8.8 | 7.50 | 0.12 | 62 |
| MMLU | GPT-4 Turbo | 5 | 2023-11 | 15.0 | 15.0 | 15.00 | 0.18 | 83 |
| MMLU | GPT-4-0314 | 5 | 2023-03 | 22.8 | 22.8 | 37.50 | 0.18 | 208 |
| *Aider polyglot（水平：任务通过率）* | | | | | | | | |
| Aider polyglot | $\geq$10% | 4 | 2024-08 | 4.6 | 13.9 | 7.03 | 0.34 | 21 |
| Aider polyglot | $\geq$20% | 3 | 2024-08 | 4.6 | 13.9 | 7.03 | 0.34 | 21 |
| Aider polyglot | $\geq$30% | 3 | 2024-09 | 3.4 | 12.7 | 18.58 | 0.34 | 55 |
| Aider polyglot | $\geq$40% | 2 | 2024-10 | 2.1 | 11.4 | 13.29 | 0.34 | 39 |
| Aider polyglot | $\geq$50% | 4 | 2024-10 | 11.4 | 11.4 | 13.29 | 0.88 | 15 |
| Aider polyglot | $\geq$60% | 3 | 2024-10 | 11.4 | 11.4 | 13.29 | 0.88 | 15 |
| Aider polyglot | $\geq$70% | 3 | 2025-04 | 5.6 | 5.6 | 19.64 | 0.88 | 22 |
| Aider polyglot | $\geq$80% | 3 | 2025-06 | 2.6 | 3.9 | 49.88 | 10.37 | 5 |
| *Aider 代码编辑（水平：任务通过率）* | | | | | | | | |
| Aider 代码编辑 | $\geq$40% | 4 | 2023-03 | 18.8 | 21.7 | 0.48 | 0.05 | 9 |
| Aider 代码编辑 | $\geq$50% | 4 | 2023-03 | 18.8 | 21.7 | 0.48 | 0.05 | 9 |
| Aider 代码编辑 | $\geq$60% | 5 | 2023-03 | 16.4 | 21.3 | 16.27 | 0.10 | 166 |
| Aider 代码编辑 | $\geq$70% | 2 | 2024-06 | 1.1 | 6.0 | 3.63 | 0.10 | 37 |
| *采用 mini-SWE-agent 的 SWE-bench Verified（水平：问题解决率）* | | | | | | | | |
| SWE-bench Verified | $\geq$20% | 8 | 2024-11 | 12.4 | 15.2 | 765.57 | 14.04 | 55 |
| SWE-bench Verified | $\geq$30% | 4 | 2025-02 | 9.2 | 12.1 | 177.31 | 14.04 | 13 |
| SWE-bench Verified | $\geq$40% | 4 | 2025-02 | 9.2 | 12.1 | 177.31 | 14.04 | 13 |
| SWE-bench Verified | $\geq$50% | 6 | 2025-02 | 9.2 | 12.1 | 177.31 | 14.04 | 13 |
| SWE-bench Verified | $\geq$60% | 3 | 2025-05 | 6.3 | 9.2 | 185.73 | 14.04 | 13 |
| SWE-bench Verified | $\geq$65% | 5 | 2025-05 | 8.7 | 9.2 | 565.64 | 36.64 | 15 |
| SWE-bench Verified | $\geq$70% | 6 | 2025-09 | 4.5 | 4.9 | 279.17 | 36.64 | 8 |
| SWE-bench Verified | $\geq$75% | 3 | 2025-11 | 2.6 | 3.1 | 376.95 | 36.64 | 10 |

### D.2 METR 任务时长

表 9 列出了图 3b 所用的 METR 已公布数值。“创纪录”标记在发布时其 50% 时间跨度超过此前所有模型的模型。

**表 9：METR Time Horizon 1.1 数据（分钟）。**

| 模型 | 发布日期 | 50% 时间跨度 | 80% 时间跨度 | 创纪录 |
| --- | --- | --- | --- | --- |
| `gpt2` | 2019-02-14 | 0.05 | 0.01 | 是 |
| `davinci_002` | 2020-05-28 | 0.14 | 0.06 | 是 |
| `gpt_3_5_turbo_instruct` | 2022-03-15 | 0.60 | 0.26 | 是 |
| `gpt_4` | 2023-03-14 | 3.99 | 0.89 | 是 |
| `gpt_4_1106` | 2023-11-06 | 4.04 | 0.78 | 是 |
| `claude_3_opus` | 2024-03-04 | 3.95 | 0.64 | |
| `gpt_4_turbo` | 2024-04-09 | 3.73 | 0.93 | |
| `gpt_4o` | 2024-05-13 | 6.99 | 1.27 | 是 |
| `claude_3_5_sonnet_20240620` | 2024-06-20 | 11.40 | 1.67 | 是 |
| `o1_preview` | 2024-09-12 | 20.33 | 4.42 | 是 |
| `claude_3_5_sonnet_20241022` | 2024-10-22 | 20.52 | 2.60 | 是 |
| `o1` | 2024-12-05 | 38.83 | 7.09 | 是 |
| `claude_3_7_sonnet` | 2025-02-24 | 60.39 | 12.09 | 是 |
| `o3` | 2025-04-16 | 119.73 | 29.98 | 是 |
| `claude_4_opus` | 2025-05-22 | 100.37 | 20.43 | |
| `claude_4_1_opus` | 2025-08-05 | 100.47 | 23.46 | |
| `gpt_5` | 2025-08-07 | 203.01 | 38.31 | 是 |
| `gemini_3_pro` | 2025-11-18 | 224.33 | 54.14 | 是 |
| `gpt_5_1_codex_max` | 2025-11-19 | 223.71 | 50.63 | |
| `claude_opus_4_5` | 2025-11-24 | 292.99 | 49.43 | 是 |
| `gpt_5_2` | 2025-12-11 | 352.25 | 66.00 | 是 |
| `claude_opus_4_6` | 2026-02-05 | 718.81 | 69.87 | 是 |
| `gpt_5_3_codex` | 2026-02-05 | 349.53 | 54.74 | |
| `gemini_3_1_pro` | 2026-02-19 | 384.15 | 89.80 | |
| `gpt_5_4` | 2026-03-05 | 341.74 | 53.88 | |
| `claude_mythos_preview_early` | 2026-04-07 | 1044.78 | 185.91 | 是 |

### D.3 SWE-bench 分类

通用智能体指所有使用 mini-SWE-agent [72] 运行的 Verified 榜单条目（共 42 个模型的 47 次运行），按对应模型的发布日期标注时间；同一模型若有多次运行，则取其最佳成绩。其余所有条目均为专用系统。基于自身训练权重构建的系统归为微调系统，包括 SWE-Llama、Lingma SWE-GPT、SWE-Fixer、Nebius、Llama3-SWE-RL、SWE-agent-LM、Co-PatcheR、Skywork-SWE、MCTS-Refine、DeepSWE 与 R2E-Gym、EntroPO、FrogBoss 及 FrogMini（共 21 个条目）；我们将它们与开放权重模型（Qwen、Llama、Kimi、GLM、gpt-oss、MiniMax、DeepSeek、Devstral）在通用智能体上的运行结果进行比较。其余 112 个条目均为脚手架。模型名称在去除大小写差异、空格与标点符号并合并少量别名后进行匹配（`code/shelf_life.py`）。

**保质期。** 主样本始于 2024 年 11 月 12 日，即后来曾用通用智能体运行的首个模型发布之日。更早提交的系统在当时不可能被追平，而等待该首个模型问世的时间也会被计入保质期。置信区间通过对团队进行 4,000 次重抽样得出。对于脚手架，主样本中的保质期中位数为 2.8 个月；若要求追平得分高出 2 个百分点则为 3.8 个月，若低 2 个百分点即算追平则为 2.6 个月，若仅计入 2.0 版本之前的 mini-SWE-agent 则为 3.4 个月，若纳入全部 112 个脚手架则为 3.8 个月。对于微调系统（与开放权重模型相比），主样本以及上述第一项和第三项检验中的中位数均为 1.8 个月，纳入全部 21 个系统时则为 3.9 个月。

**脚手架的锁定度。** 脚手架优势的计算使用了所搭载模型同样拥有通用智能体得分的 35 个脚手架条目。为估计 $\theta$，我们将脚手架未解决问题比例的对数对同一模型在通用智能体下未解决问题比例的对数进行回归，并为每个脚手架单独设置截距水平；回归斜率即为 $1-\theta$。所用数据包括至少搭配两个此类模型提交的 7 个 SWE-bench 脚手架，以及文献 [55] 表 2 中所搭载模型同样用 mini-SWE-agent 运行过的 Terminus 2、OpenHands、Claude Code、Codex CLI 和 Gemini CLI 的 29 次运行记录。SWE-bench 上的斜率为 1.04（对脚手架重抽样得 0.52–1.34），Terminal-Bench 上为 1.03（对模型重抽样得 0.73–1.21），两者合并后为 1.04（0.74–1.25）。

### D.4 人工选取的案例

表 11 给出了表 10 背后的日期、得分与来源，转录于 2026 年 12 月（`data/specialist_vs_general.csv`；`code/cases.py`）。数据来源：Codex [18]；GPT-4 [61]；由文献 [49] 报告的 BloombergGPT [77]；Med-PaLM 2 [70]；Medprompt [60]；OSWorld [78]、OSWorld-Verified [79, 80]；Agent S2 [2]；Claude Sonnet 4.5 [5]；RoboLab-120 与真实机器人试验 [10]；OpenEvidence 与 Gemini 3.1 Pro [75]；AlphaProof [4, 40] 与 Gemini Deep Think [53]；RoboDojo [19, 81]；UniVTAC 上的 $N_0$-TWAM [59] 与 GPT-6 Astra [76]；PhAIL [8]；$\pi_{0.5}$ [64]。每一行将一个专用系统与我们找到的首个公开报告得分高于它的通用系统配对，因此所得的月份间隔是一个上界；对于机器人领域的各行，所示日期之后是通用系统首次接受评测的时间，未必是其首次实现超越的时间。这些案例的选取旨在阐明机制，并非随机样本。

**表 10：各领域被通用模型超越的专用系统。** 先列出专门构建的系统，再列出在同一基准测试上据报告击败它的通用系统。得分以百分比表示（IMO 为占满分 42 分的比例）。月数：从专用系统发布（RoboDojo 为该基准测试发布）到通用系统发布的月数，即被超越所需时间的上界；对于真实机器人各行，通用系统只是较晚才首次接受评测，未必到那时才首次超越。–：无日期。$^\dagger$专用系统基于原版 OSWorld，通用模型基于 OSWorld-Verified。系人工选取而非随机样本；来源见表 11。

| 领域 | 基准测试 | 专用系统 | 得分 | 通用系统 | 得分 | 月数 |
| --- | --- | --- | --- | --- | --- | --- |
| 编程 | HumanEval | Codex-12B | 28.8 | GPT-4 | 67.0 | 20.2 |
| 金融 | ConvFinQA | BloombergGPT | 43.4 | GPT-4 | 76.5 | $-$0.5 |
| 医学 | MedQA | Med-PaLM 2 | 86.5 | GPT-4+Medprompt | 90.2 | 6.4 |
| | MedQA-500 | OpenEvidence | 89.6 | Gemini 3.1 Pro | 97.4 | – |
| 数学 | IMO | AlphaProof + AG2 | 66.7 | Gemini Deep Think | 83.3 | 11.9 |
| 计算机使用 | OSWorld-V | OpenAI CUA | 31.3 | Claude Sonnet 4 | 43.9 | 3.9 |
| | OSWorld$^\dagger$ | Agent S2 | 34.5 | Claude Sonnet 4.5 | 61.4 | 5.9 |
| 机器人 | RoboLab-120 | 最佳 VLA | 49.2 | AMP1 智能体 | 85.6 | – |
| | 真实机器人 | $\pi_{0.5}$ | 27.8 | AMP1 智能体 | 96.3 | 18.5 |
| | RoboDojo-Sim | Hy-Embodied-0.5 | 8.8 | GPT-6 Astra | 22.5 | 2.0 |
| | UniVTAC | $N_0$-TWAM | 84.6 | GPT-6 Astra | 93.8 | 1.3 |
| | PhAIL | $\pi_{0.5}$ | 51.7 | GPT-6.2 Astra | 81.1 | 18.9 |
| | PhAIL | $\pi_{0.5}$ | 51.7 | Claude Fable 5.2 | 60.9 | 18.6 |

**表 11：表 10 中各案例的详细信息。**

| 基准测试 | 专用系统 | 发布日期 | 得分 | 通用系统 | 发布日期 | 得分 | 来源与说明 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HumanEval，pass@1 (%) | Codex-12B（在 GitHub 代码上微调） | 2021-07-07 | 28.8 | GPT-4（通用大语言模型，零样本） | 2023-03-14 | 67.0 | Chen et al. 2021 (arXiv:2107.03374)；OpenAI 2023 (arXiv:2303.08774)，表 2 |
| ConvFinQA 开发集，准确率 (%) | BloombergGPT（50B，在金融文本上预训练） | 2023-03-30 | 43.4 | GPT-4（通用大语言模型，零样本） | 2023-03-14 | 76.5 | Wu et al. 2023（转引自 Li et al. 2023）；Li et al. 2023 (EMNLP Industry)；通用模型发布在先 |
| MedQA 美国四选一题，准确率 (%) | Med-PaLM 2（在 MedQA 上指令微调） | 2023-05-16 | 86.5 | GPT-4 + Medprompt（通用大语言模型，通用提示方法） | 2023-11-28 | 90.2 | Singhal et al. 2023 (arXiv:2305.09617)；Nori et al. 2023 (arXiv:2311.16452)，表 1 |
| MedQA，500 道 USMLE 风格题目，准确率 (%) | OpenEvidence（基于医学文献构建的临床 AI 工具） | 未提供 | 89.6 | Gemini 3.1 Pro（带搜索功能的通用大语言模型） | 未提供 | 97.4 | Vishwanath et al. 2026 (Nature Medicine)；Vishwanath et al. 2026；临床工具于 2025 年 9 月至 2026 年 2 月期间查询，通用模型于 2026 年 2 月评测；HealthBench 得分为 62.6 对 88.0（GPT-5.2） |
| IMO，占 42 分的比例 (%) | AlphaProof + AG2（形式化强化学习定理证明器与几何系统；人工翻译为 Lean；耗时至多 3 天） | 2024-07-25 | 66.7 | Gemini Deep Think（自然语言通用模型，4.5 小时内完成） | 2025-07-21 | 83.3 | Google DeepMind 2024；Hubert et al. 2026 (Nature)；Luong and Lockhart 2025；分别为 IMO 2024 与 IMO 2025 试题；得分分别为 28/42 与 35/42 |
| OSWorld-Verified (%) | OpenAI CUA（经强化学习训练的计算机使用模型） | 2025-01-23 | 31.3 | Claude Sonnet 4（通用大语言模型） | 2025-05-22 | 43.9 | OSWorld-Verified 排行榜 (yutori.com/leaderboards/osworld-verified)；XLANG，《Introducing OSWorld-Verified》(2025-07-28)；两者均来自 OSWorld-Verified 重评测 (2025-07-28)；CUA 取其最佳步数预算（50 步）下的成绩 |
| OSWorld (%) | Agent S2（专用定位专家系统） | 2025-04-01 | 34.5 | Claude Sonnet 4.5（通用大语言模型） | 2025-09-29 | 61.4 | Agashe et al. 2025 (arXiv:2504.00906)，表 1；Anthropic，Sonnet 4.5 发布公告；专用系统：50 步，原版基准；通用系统：Verified 版，100 步 |
| RoboLab-120，仿真，成功率 (%) | 最佳 VLA（经训练的 VLA，BiMind v0.5） | 未提供 | 49.2 | AMP1 + Gemini 4 Argon（编写代码的前沿模型，零样本） | 2026-11-06 | 85.6 | Bagherieh et al. 2026 (arXiv:2611.09892)；Bagherieh et al. 2026；未给出 VLA 发布日期 |
| 12 项真实任务 $\times$ 9 次试验，成功率 (%) | $\pi_{0.5}$（经训练的 VLA） | 2025-04-22 | 27.8 | AMP1（编写代码的前沿模型，零样本） | 2026-11-06 | 96.3 | Bagherieh et al. 2026，表 1；Bagherieh et al. 2026，表 1；系首次评测时间，而非首次超越时间 |
| RoboDojo，42 项仿真双臂任务，平均成功率 (%) | Hy-Embodied-0.5-VLA（经训练的 VLA，该基准测试发布时的最佳策略） | 2026-07-05 | 8.8 | GPT-6 Astra（选取夹爪目标点的冻结通用模型，零样本） | 2026-09-03 | 22.5 | Chen et al. 2026 (arXiv:2607.04434)；Zhang et al. 2026 (arXiv:2609.24170)；截至 2026 年 9 月 10 日的最佳训练策略为 DM0.5，19.34；GPT-6 Astra 在真实机器人上因出现不安全动作而被叫停 |
| UniVTAC，5 项视触觉任务，平均成功率 (%) | $N_0$-TWAM（触觉世界-动作模型，在 128 块 H800 GPU 上预训练，每项任务单独训练策略） | 2026-07-26 | 84.6 | GPT-6 Astra（作为触觉策略的冻结通用模型，将 40 条示范概括为文本） | 2026-09-03 | 93.8 | NeoteAI and Fudan TEAI 2026 (arXiv:2607.23783)（转引自 Wang et al. 2026）；Wang et al. 2026 (arXiv:2610.28457)，表 2；同系列的 N0-VTLA（96.2）仍保持领先 |
| PhAIL，266 条真实 DROID 指令，完成率 (%) | $\pi_{0.5}$（经训练的 VLA，四个 VLA 中表现最佳者） | 2025-04-22 | 51.7 | GPT-6.2 Astra（选取腕部位姿的冻结通用模型，零样本） | 2026-11-17 | 81.1 | Physical Intelligence 2025 (arXiv:2504.16054)；Arkhangelskiy et al. 2026 (arXiv:2612.16633)；系首次评测时间，而非首次超越时间；多步任务：所有系统均不超过 37 |
| PhAIL，266 条真实 DROID 指令，完成率 (%) | $\pi_{0.5}$（经训练的 VLA，四个 VLA 中表现最佳者） | 2025-04-22 | 51.7 | Claude Fable 5.2（选取腕部位姿的冻结通用模型，零样本） | 2026-11-09 | 60.9 | Physical Intelligence 2025 (arXiv:2504.16054)；Arkhangelskiy et al. 2026 (arXiv:2612.16633)；系首次评测时间，而非首次超越时间 |
