---
title: "工单系统对 Agent 不可思议的有效性"
date: "2026-12-06 01:03:01"
updated: "2026-12-06 01:03:01"
permalink: 2026/12/06/hwchase17-ticketing-systems-for-agents/
description: "中文翻译。原作者 Harrison Chase。原文：https://x.com/hwchase17/status/2129260263098679585"
tags:
  - "中文翻译"
  - "AI"
  - "Agent"
  - "工程实践"
categories:
  - 翻译
cover: /uploads/hwchase17-ticketing-systems-for-agents/cover.jpg
audio: /uploads/hwchase17-ticketing-systems-for-agents/audio.mp3
audio_mode: podcast
audio_duration: "07:19"
---
中文翻译｜原作者 [Harrison Chase](https://x.com/hwchase17)

原文：<https://x.com/hwchase17/status/2129260263098679585>

![](/uploads/hwchase17-ticketing-systems-for-agents/cover.jpg)

工单系统听起来或许有些枯燥和老旧，但它们实际上是实现人类与 Agent、以及 Agent 与 Agent 之间沟通的绝佳方式。它们解决了当今最棘手的一些 [Agent 工程](https://blog.langchain.com/agent-engineering-a-new-discipline/)难题——评测/规范（Evals/Specs）、长程状态（Long-horizon State）以及异步人在回路（Async Human-in-the-loop）。

无论是人类公司内部的运转，还是与 Agent 协作，沟通都是最难的部分。工单系统最初就是为了辅助企业内部的人际沟通而诞生的，因此，将它作为 Agent 沟通机制的灵感来源可谓顺理成章。

在思考如何使用工单系统时，你可以从“谁来创建工单”和“谁来处理工单”这两个维度来拆解。

![](/uploads/hwchase17-ticketing-systems-for-agents/body-01.jpg)

## 人类创建工单，人类处理工单

也就是如今标准的工单系统——比如 [Linear](https://linear.app/)、[Jira](https://www.atlassian.com/software/jira)、IT 服务台以及客户支持系统。

![广受欢迎的人类工单系统 Linear 的截图](/uploads/hwchase17-ticketing-systems-for-agents/body-02.jpg)

这类系统之所以流行起来，是因为它们是组织、沟通和追踪工作的绝佳方式。它们能让人清楚地了解哪些工作需要做，以及哪些工作已经完成：

- 你可以用它来组织长期运行的项目。
- 你可以用它向他人明确传达具体需要完成哪些工作。
- 你可以查看已完结工单的结果，了解已经完成了哪些工作（以及是由谁完成的）。

## 人类创建工单，Agent 处理工单

我在这一节中的许多思考，都启发自与 [Databricks](https://www.databricks.com/) 的 [Ali Ghodsi](https://x.com/alighodsi) 进行的一次交流，当时我们探讨了如何推动企业落地 AI。

企业的运转依赖于大量的内部流程。这些流程往往是企业专属定制的，同时也非常适合通过 Agent 进行变革重塑。尽管如此，究竟该如何利用 Agent 在其中最有效地创造价值，路径并非显而易见。

关键就在于建立一套工单系统。“如果你想把某件事自动化，就为它创建一个工单，等完成后再把工单关闭。”

这种模式最适合哪种类型的 Agent？“人类创建工单、Agent 处理工单”的体系，最适合存在大量相似且彼此独立、同时又易于由人类列举和验证的任务场景。

客户支持就是目前这一模式运作良好的典型例子。部分原因在于客户支持领域本就已经有了现成的工单系统，因此很容易直接将 Agent 接入其中。但你并不一定非得有现成的工单系统才能让这套模式在 Agent 上运转起来——你完全可以直接新建一个！

![Decagon 是领先的 Agent 客户支持公司之一](/uploads/hwchase17-ticketing-systems-for-agents/body-03.jpg)

这套模式之所以奏效，很大程度上与人类工单系统奏效的原因相同——它能让你轻松明确哪些工作已经完成。这样一来，衡量成果并将其与 ROI（投资回报率）挂钩就变得很容易；同时，它也为持续爬坡优化你的 Agent 提供了一个明确的指标。

这有助于企业解决最棘手的 Agent 工程难题之一——[评测](https://blog.langchain.com/how-we-build-evals-for-deep-agents/)/规范。

## Agent 创建工单，人类处理工单

我在这一节中的许多思考，都来自与我们内部 GTM 工程团队的交流。

我们在内部构建了一个 [GTM Agent](https://blog.langchain.com/how-we-built-langchains-gtm-agent/)。它能帮助销售人员开展主动拓客（Outbound）、响应客户咨询（Inbound）、紧跟客户账户动态等等。

它是一个主动型、持久运行的 Agent，但并非完全自主。对于发送电子邮件或发送 LinkedIn 消息这类敏感或重要的操作，我们仍然希望保留“人在回路”的环节。

由于这个 Agent 全天候在线并在后台持续运行，它需要一种方式来向人类传达自己所需要的协助或审批。我们为此使用了工单系统！每位销售代表都有一个看板，可以在上面看到 Agent 因等待他们处理而阻塞的所有任务。

![我们 GTM Agent 任务看板的截图](/uploads/hwchase17-ticketing-systems-for-agents/body-04.png)

这种模式最适合哪种类型的 Agent？“Agent 创建工单、人类处理工单”的体系，最适合那种主动型、全天候在线、正在承担大量工作，但在某些特定操作上需要人类协助或审批的 Agent。

这套模式之所以奏效，同样源于人类工单系统奏效的部分原因——它们有助于清晰传达具体需要完成哪些工作。

这解决了最棘手的 Agent 工程难题之一——[异步人在回路](https://blog.langchain.com/introducing-ambient-agents/)。

## Agent 创建工单，Agent 处理工单

我在这一节中的许多思考，都受到我与 [Factory](https://factory.ai/) 的 [Eno Reyes](https://x.com/EnoReyes) 进行的一场炉边谈话的启发。

Factory 最近推出了一项新功能——[Workstreams](https://docs.factory.com/workstreams/overview)。在 Workstreams 中，Agent 负责推进长期运行的自主目标，通常还会通过派生[子 Agent](https://blog.langchain.com/running-subagents-in-the-background/) 来协同完成。它们需要一种方式来组织和追踪自己及子 Agent 正在执行的所有工作——如果仅仅在上下文（Context）中处理这些信息，效果并不会好。

![Factory 的 Workstreams 功能截图](/uploads/hwchase17-ticketing-systems-for-agents/body-05.jpg)

为了解决这个问题，Factory 为 Agent 配备了它们专属的工单系统。随着任务的推进，Agent 会为自己——或者为它的子 Agent——创建工单。这些工单主要是给整个 Agent 系统（而不是给人类）使用的，目的是拆解任务并追踪不同部分的工作。

这种模式最适合哪种类型的 Agent？“Agent 创建工单、Agent 处理工单”的体系，最适合自主运行的长程 Agent（它们通常能够派生自己的子 Agent）。

这套模式之所以奏效，同样与人类工单系统奏效的部分原因一致——它们能帮助 Agent 及其子 Agent 在面对庞杂的工作量时保持专注且井井有条。

这解决了两个最棘手的 Agent 工程难题——长程状态与 Agent 间通信。

## 对比

|   | 人类 -> Agent | Agent -> 人类 | Agent -> Agent |
| --- | --- | --- | --- |
| 沟通内容 | 任务范围与“完成”状态 | 阻塞项与审批请求 | 任务拆解 |
| 最适用于 | 相似且可验证的任务 | 需要审批的主动型 Agent | 长程、自主的目标 |
| 解决难题 | 评测/规范 | 异步人在回路（Async HITL） | 长程状态 |
| 典型案例 | 客户支持 | LangChain GTM Agent | Factory Workstreams |

![](/uploads/hwchase17-ticketing-systems-for-agents/body-06.jpg)

## 总结

作为一种面向 Agent 的沟通形式，工单系统具有不可思议的有效性，并且可以通过多种不同的方式加以运用。这些方式也并非一成不变，而是灵活流动的。例如，我们的 GTM Agent 团队希望逐步走向这样一种状态：在人类替 Agent 完成最初的几项任务之后，Agent 能够从中学习并开始自己完成工单，从而演进到“Agent 到 Agent”的协作模式。

Agent 工程中最难的部分其实就是沟通，而工单系统正是解决这一难题的绝佳方式！
