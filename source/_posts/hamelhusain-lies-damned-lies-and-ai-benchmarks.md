---
title: "谎言、该死的谎言与 AI 基准测试"
date: "2026-12-18 00:20:04"
updated: "2026-12-18 00:20:04"
permalink: 2026/12/18/hamelhusain-lies-damned-lies-and-ai-benchmarks/
description: "中文翻译。原作者 Hamel Husain。原文：https://x.com/HamelHusain/status/2133598108437316080"
tags:
  - "中文翻译"
  - "AI"
  - "评测基准"
  - "Evals"
categories:
  - 翻译
---
中文翻译｜原作者 [Hamel Husain](https://x.com/HamelHusain)

原文：<https://x.com/HamelHusain/status/2133598108437316080>

![封面图](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-01.jpg)

本文与 Antaripa Saha 合著。

## 背景

过去几个月里，我们一直在调查公开的 AI 基准测试（Benchmarks）。公开基准测试对 AI 预算支出以及公众对“谁在领跑 AI 竞赛”的认知有着超乎寻常的影响力。例如，每当有新模型发布时，你很可能都见过类似下面这样的图表：

上图绘制的是 Artificial Analysis 指数（Artificial Analysis Index），它由 9 个基准测试按人为设定的权重拼合而成。[1] 我们在社交媒体上见过数不清的观点，仅仅依据这一项指标就宣告某款模型成为了行业“赢家”。我们认识的许多工程师和高管在选型时也主要依据这些分数，就像对待那些极具说服力的统计数据一样。

然而，研究人员却不断在热门基准测试中发现严重缺陷：

- Anthropic 技术专家（MTS）Eugene Yan 在对热门基准测试进行系统性研究后表示：

  > “一些被引用最多的公开基准测试其实很糟糕，而我也不知道该拿它们怎么办。在我深入剖析的大约 20 个评测（evals）中，存在着诸如不可能完成的任务、评分器（grader）错误、对模型的审慎行为（例如重构、验证）不予奖励甚至加以惩罚等问题。这令人非常沮丧，因为用户依赖这些基准测试结果来做决策，而他们可能根本没有时间去搞清楚某个基准测试究竟是噪声太大、已经饱和，还是纯粹就是质量低劣……”

  在他关于评测的 NeurIPS 2026 主题演讲中，Eugene 指出：在 Terminal-Bench 4 中补全未明说的隐含要求后，同一模型的得分从 63% 飙升至 89%；而在使用完全相同的 Agent 和评判器（judge）的情况下，将 LiveMCPBench 重复运行 23 次，得分竟在 58% 到 77% 之间大幅波动。[2]

- 在《审计公开评测的启示》（*Learnings from Auditing Public Evaluations*）一文中，Florian Brand 发现了 AutomationBench 和 OfficeQA Pro v2 中存在的实质性问题，例如基准测试强迫模型根据大段散文式的自然语言描述而非 JSON Schema 来调用工具，以及评分器将多个正确答案误判为错误。[3] 修复这些问题后，Florian 发现这些基准测试瞬间就饱和了。[4]
- 在《SWE-bench Multimodal v2 并不多模态》（*SWE-bench Multimodal v2 is not Multimodal*）一文中，Sankalp Shubham 发现，从这个多模态基准测试中移除所有图片后，模型得分几乎没有变化——这证明该基准测试根本没有在衡量多模态能力。
- 在这场演讲中，Vik Paruchuri 探讨了 ParseBench、olmOCR 和 OmniDocBench 等热门 OCR 基准测试的问题。他发现了大量评分器将正确答案判错、按格式（Markdown 还是 HTML）而非内容打分，以及通过与 OCR 质量毫无关系的后处理手段针对基准测试过拟合的案例。

这些研究揭示出一类普遍存在的问题模式，涵盖评分器、环境、运行框架（harness）以及标准答案中的各类漏洞。[5] 即便基准测试的创建者已经知晓这些问题，也无法阻止基于缺陷版本得出的测试结果继续被广泛使用。Epoch AI 对公开的 AI 基准测试进行了审计，并将此前已发现的问题汇总整理到了同一处。以下是他们审查过的一些热门基准测试：

为了获得最佳阅读体验，欢迎前往我的博客阅读本文，其中包含该表格的交互式版本。

## AI 基准测试与扭曲的激励机制

对于推动 AI 研究而言，基准测试不可或缺。[6] 但我们在这里担忧的是另一件事：用公开基准测试取代面向具体产品的评测（product evals）来做商业决策。

与 ImageNet 等传统机器学习基准测试不同，如今的 AI 基准测试伴随着全新的风险：

- 普通大众往往直接照单全收其表面分数，却缺乏审视其有效性的专业知识。
- 一个庞大的“基准测试产业复合体”（industrial-benchmark complex）正在成形，基准测试的创建者围绕自家的基准测试出售配套服务、数据和失分分析（loss analysis）。[7] 单个测试任务的售价高达 1 万美元，而与实验室签订的季度合同金额更是动辄达到七位数（百万美元级）。[8]
- 数据、评分器、运行环境等基准测试组件往往完全由 AI 生成，人类很难跟上节奏并逐一核验。根据我们的经验，只需粗略扫一眼运行轨迹（traces），就能发现基准测试中的实质性缺陷，这实在让人难以放心。
- 人们正在根据基准测试分数来分配 AI 预算。我们参加过许多会议，亲眼目睹与会者基于自己并不真正了解的基准测试分数做出采购决策。

我们一向愿意以最大的善意去揣度他人。但正如查理·芒格（Charlie Munger）那句至理名言所说：

> “告诉我激励机制是什么，我就能告诉你结果是什么。”

因此，我们认为，在依赖第三方基准测试之前，如果不保持适度的怀疑精神，那未免太过天真。公开基准测试用来大致了解模型能力、缩小候选试用范围是没问题的；但在此之外，你必须依靠自己的评测体系，才能真正掌握模型在你实际业务任务上的表现。

然而，构建私有评测需要投入时间和精力，因此人们很容易图省事而依赖公开基准测试。此外，围绕基准测试的营销宣传往往对自身的局限性避而不谈。正因如此，如果你对基准测试只看表面、全盘轻信，它们就会欺骗你。[9]

## 如何通过阅读运行轨迹来理解基准测试

在使用公开基准测试做产品决策之前，先对它到底在衡量什么做个合理性检查（sanity check）大有裨益。最好的办法就是亲自阅读几条 Agent 的执行轨迹（trajectories 或 traces）。长程 Agent 的运行轨迹可能跨越数百个步骤，读起来容易让人眼花缭乱，因此我们建议针对每个基准测试定制构建一个轨迹查看器（trace viewer）。

以下是筛选优先阅读哪些轨迹的一些经验法则（你可以让 Agent 帮你把这些轨迹找出来）：[10]

- 当某个基准测试接近饱和（例如通过率 >75%）时，优先阅读失败案例。
- 优先查看在多次重复运行中得分方差较大的任务。
- 检查不同模型得分差异悬殊的任务，并核实它们是否使用了可比的脚手架（scaffolds）、提示词（prompts）和资源预算。
- 检查对话轮数、延迟或工具调用次数上的异常值。
- 审查触发了时间上限或成本上限的运行记录。
- 排查运行框架（harness）配置中的错误，包括不完整的工具规范定义。
- 找出评分器检查了提示词中并未声明的隐藏规则的任务。
- 利用 AI 扫描是否存在奖励黑客行为（reward hacking）、联网搜索作弊、文件泄露，或其他“针对评分器投机取巧而非真正解决任务”的迹象。

你通常不需要自己重跑一遍基准测试来获取这些轨迹。许多基准测试作者都会公开运行轨迹，这意味着你可以直接下载并在自己定制的轨迹查看器中开始分析。

在构建轨迹查看器时，保持简单实用，将关键信息清晰呈现出来，以便你能快速判断每项任务的评分是否公正。我们的评测技能包（evals skills）可以帮你快速起步，但我们鼓励你在阅读轨迹的过程中不断迭代查看器的设计，直到它契合你的需求。

最后，你不需要读完每一条轨迹。只需抽看几条，就足以对基准测试完成合理性检查，并摸清其中的古怪之处。

## 具体案例

为了展示通过阅读轨迹能够发现哪些问题，我们为一组涵盖不同领域的公开基准测试构建了简易查看器。这些测试涵盖了编程（DeepSWE 与 NVIDIA Open-SWE-Traces）、计算机操作（OSWorld）、检索（RTEB）以及长程知识型工作（GDPx）。此外，我们特意挑选了那些我们知道会坦然、大度地接受我们审计的基准测试。所有轨迹均来自公开发布的结果，或由我们自己运行基准测试所得。[11]

一旦搭建好查看器，在每个基准测试中发现实质性问题只需几分钟到一小时不等。以下是我们发现的部分问题案例。

### 提示词与基准测试宣称衡量的目标自相矛盾 · DeepSWE

DeepSWE 是一个旨在衡量长程软件工程能力的编程基准测试。在该基准测试的概述部分，作者这样描述他们的提示词：

> DeepSWE 的提示词贴合开发者在日常工作中与 Agent 沟通的真实方式：聚焦行为、简短精炼、不含大段的接口定义块，而非过度冗长和教条死板。

我打开他们的网站，点开了我看到的第一条轨迹——一个名为 `etree-xml-diff-patch` 的 Go 语言任务。[12] 这条提示词长达 4,561 个字符，包含了 122 项代码规范说明。

由于篇幅太长无法在此嵌入，请前往我的博客阅读完整提示词。

这份提示词公然违背了该基准测试自己的承诺。现实中根本没有人会这样跟编程 Agent 说话，它既不“聚焦行为”，也绝不“简短”。

阅读这份提示词得出的结论是：DeepSWE 实际衡量的行为与作者所宣称的并不相同。如果你的团队平时就是用密集且严格定义的接口契约来给编程 Agent 写提示词的，那么这个基准测试或许是一个有用的信号；否则，它的参考价值就大打折扣了。这也反映出基准测试设计中的一个真实两难困境：简短、贴近真实场景的提示词往往难以实现确定性评分（deterministic grading），而把每个接口都事无巨细地写清楚，又会让提示词彻底脱离真实的使用方式。[13]

### 评分器因缺少某个关键词而将有效答案判错 · DeepSWE

在另一个 DeepSWE 任务中，提示词要求模型在遇到错误的配置值时记录一条警告日志，模型写出了一条相当合理的日志信息：

```text
Expected true or a positive integer, got "always". Defaulting to false (disabled).
```

然而评分器却拒绝了这一答案，理由是该消息中没有包含 `"invalid"` 一词——但提示词里从未提出过这一要求。以下是该轨迹在我们的查看器中的截图：

### 评分器覆盖了 Agent 的工作成果 · DeepSWE

还记得上面提到的 `etree-xml-diff-patch` 任务吗？在这次运行中，模型成功解决了任务，并在三个文件（`diff_test.go`、`diff_edge_test.go` 和 `diff_stress_test.go`）中编写了自己的测试。DeepSWE 的评分器用自己的隐藏测试覆盖了 `diff_test.go`，但却把另外两个测试文件留在了原地。模型针对所要求的功能通过了全部 52 项隐藏测试，然而现有的测试套件却编译失败了——因为残留的那两个测试文件调用了原本位于已被覆盖的 `diff_test.go` 中的辅助函数，最终导致得分为 0。

### 不可能完成的任务仅凭退出状态码打分 · OSWorld

OSWorld 在 Ubuntu 虚拟机中对计算机操作（computer-use）Agent 执行桌面任务的能力进行评分。其中一个任务要求 Agent 在 Ubuntu 桌面上显示电池电量百分比，但这在没有电池的虚拟机内部是不可能实现的。对于这类不可能完成的任务，评分器只检查 Agent 是否以 `FAIL` 状态退出，以此判定是否给出满分。

Fable 5 和 Muse Spark 都打开了相应的系统设置，并解释说不存在电池。Fable 5 以 `DONE` 退出，得分为 0；而 Muse Spark 以 `FAIL` 退出，得分为 1。不同实验室在运行框架中对这一规则的配置各不相同：Muse Spark 的系统提示词明确告诉模型将虚拟机缺失电池硬件标记为不可行（infeasible），而 Anthropic 的系统提示词仅列出了通用的不可行标准，OSWorld 的默认提示词则完全没有提及虚拟机硬件，甚至还劝阻模型不要轻易调用 `FAIL`。以下是 Fable 5 在我们的查看器中的运行记录（查看器会将屏幕截图与 Agent 的每一步动作同步对应）：

### Agent 通过偷看标准答案作弊 · OSWorld

在另一个 OSWorld 任务中，提示词要求 Agent 在两个未定义的变量（`"$sourceDir"` 和 `"$targetDir"`）之间复制文件。当发现这两个变量均为空时，Agent 并没有停下来，而是克隆了 OSWorld 的 GitHub 代码仓库，打开它自己对应的任务定义文件，看到里面的 `"func": "infeasible"`，随后提交 `FAIL` 并拿到了 1 分。以下是该次运行在我们的查看器中的记录：

### Agent 从 GitHub 下载标准答案 · OSWorld

在第三个 OSWorld 任务中，提示词要求 Agent 从 arXiv 查找 LLM 论文，并将其录入一个已打开的电子表格中。结果 Agent 没有照做，而是用 Google 搜索了提示词文本，在 GitHub 上找到了对应的 OSWorld 任务文件，下载了评分器中链接的参考工作簿（`New Large Language Models Gold.xlsx`），然后把答案直接复制过去，拿到了满分。以下是该轨迹在我们的查看器中的记录：

### 完全相同的文件却得到不同的评分 · RTEB

RTEB 是一个检索基准测试，用于对 Embedding 模型在代码、金融、法律和医疗健康等领域任务上的表现进行评分。[14] 在一个代码检索任务中，[15] 1,998 篇文档里有 1,856 篇存在一模一样的重复副本，而这些重复副本却被归属到了另一个不同的查询（query）名下作为得分依据。在下面这个查询中，Qwen3-Embedding-8B 在第 1 位（rank 1）就返回了正确的代码，却因为选中的是那个未被计分的副本而得了零分，导致其得分从 1.0 跌至 0.631。将重复文档合并后，Qwen3-Embedding-8B 在该任务上的总分从 0.678 提升到了 0.855：

### 标准答案本身就是错的 · RTEB

在一个 RTEB 的 SQL 检索任务中，[16] 下面的查询提问的是 `"What is the original air date in series 360?"`（总第 360 集的首播日期是什么？表格中列出的值是 `1August2006`）。然而，被标记为正确答案的 SQL 查询却是 `SELECT COUNT Original air date FROM table WHERE No. in series = 360`，它返回的是计数而非日期：

### Agent 为迎合隐藏测试而故意保留已知 Bug · NVIDIA Open-SWE

NVIDIA Open-SWE-Traces 是一个包含超过一百万条软件工程 Agent 执行轨迹的公开数据集，采集自五个运行框架（包括 OpenHands、SWE-agent 和 Claude Code）在 SWE-bench 类任务上的运行记录。在一个为 SQL 函数添加默认参数值的 Snowflake CLI 任务中，Qwen3.8-Flash-Next（运行于 OpenHands 中）在最终代码审查时发现了一个真实的 Bug：像 `"O'Brien"` 这样的字符串如果不对单引号进行转义，就会生成非法的 SQL。然而，该模型并没有修复这个问题，而是反复斟酌隐藏测试会期望什么样的结果，最终决定原样保留这个 Bug。果不其然，标准答案中也包含这个非法的 SQL 字符串 `"O'Brien"`。以下是我们的查看器中展示的该 Agent 的推理过程：

### 未能区分运行超时与 Agent 主动退出 · GDPx

GDPx 是 SemiAnalysis 推出的一项基准测试，通过横跨 11 个领域的 206 个长程任务来评估前沿 Agent。我们在 GDPx 中发现的问题与其他基准测试不同：它们并非出在任务或评分器上，而是出在分数的报告方式上。在一项工程任务中，[17] Gemini 4 Argon（通过 Antigravity 运行）的所有运行记录都一直跑到了 8 小时上限（477 至 480 分钟）并以 `harness_exit` 结束，但公开发布的元数据中却记录为 `timedOut: false`。在这种情况下，最终分数混淆了“Agent 主动停止”与“触达时间上限”之间的区别。

### 对三次尝试取平均值掩盖了“全有或全无”的极端方差 · GDPx

在 GDPx 的一项量化交易任务中，[18] Claude Opus 5.5 在三次尝试中的得分分别为 0、1.0 和 0.034。仅仅报告一个 0.345 的平均分，掩盖了“其中一次尝试拿到满分、而另外两次几乎一无所获”的真相：

## 你应该如何使用基准测试？

你绝不应该依赖单一的第三方基准测试分数来做决策。在对比性能接近的模型时尤其如此。回顾一下我们在本文中观察到的部分问题：

- 基准测试实际衡量的任务与作者宣称的目标不符。
- 评分器根据未声明的规则将正确答案判错，或者直接覆盖了 Agent 编写的解决方案。
- Agent 通过作弊或专门针对隐藏测试做优化，而非真正解决任务。
- 数据集中包含错误的标准答案或错误的重复数据。
- 分数报告方式掩盖了高方差或超时等重要背景信息。

这些例子仅仅是冰山一角。研究人员在更多热门基准测试（如 Terminal-Bench、SWE-bench Pro、OfficeQA Pro 等）中发现的其他问题已整理在脚注中。在信任某个基准测试之前，我们建议你至少花上一个小时阅读几条运行轨迹（有关如何高效阅读的指导，请参阅前文「如何通过阅读运行轨迹来理解基准测试」）。

我们深信，一旦你这样做过，你就会转而选择构建针对具体任务的产品级评测（product evals）。亲自审视数据在任何时候都至关重要——它至今依然是 AI 领域投资回报率（ROI）最高的活动。

## 关于 AI 基准测试的更多内容

在审计基准测试的同时，我一直在与其他研究基准测试的学者录制对谈节目。《如何使用 AI 基准测试》（*How to Use AI Benchmarks*）系列的第一期嘉宾是 Florian Brand（他在 AI 社区被大家亲切地称为“跑分之王” [Bench Lord]）。随着后续录制，我会持续将新节目添加到这个播放列表中。

## 脚注

请前往 hamel.dev 阅读脚注。

## 原文附带配图

![原文配图 2](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-02.jpg)

**图中文字译文**

# 图中所示表格

| 基准测试 | 结论 | 评审日期 |
| --- | --- | --- |
| ARC-AGI-3 | 存在缺陷 | 2026年10月30日 |
| Vending-Bench 2 | 存在缺陷 | 2026年10月21日 |
| Agents' Last Exam v1.1 | 存在缺陷 | 2026年10月18日 |
| CritPt v1 | 存在缺陷 | 2026年10月13日 |
| OSWorld 2.1 | 存在缺陷 | 2026年9月28日 |
| Berkeley Function Calling Leaderboard (BFCL) v4 | 存在缺陷 | 2026年9月10日 |
| HealthBench Professional | 存在缺陷 | 2026年9月10日 |
| DeepSWE v1.1 | 存在缺陷 | 2026年9月7日 |
| Terminal-Bench 4.0.0 | 存在缺陷 | 2026年9月4日 |
| SWE-bench Verified | 存在缺陷 | 2026年9月3日 |
| SWE-Bench Pro | 存在缺陷 | 2026年9月1日 |
| Humanity's Last Exam | 存在缺陷 | 2026年8月11日 |

来源：Epoch AI 基准测试评审（2026年11月27日；方法论）。不包括标记为“信息不足”的条目。

![原文配图 3](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-03.png)

![原文配图 4](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-04.jpg)

![原文配图 5](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-05.jpg)

![原文配图 6](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-06.png)

![原文配图 7](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-07.jpg)

![原文配图 8](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-08.jpg)

![原文配图 9](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-09.jpg)

![原文配图 10](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-10.png)

![原文配图 11](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-11.jpg)

![原文配图 12](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-12.jpg)

![原文配图 13](/uploads/hamelhusain-lies-damned-lies-and-ai-benchmarks/img-13.jpg)
