---
title: "迈向 AI 原生 SDLC 之路：从哪里开始，如何起步"
date: "2026-12-18 02:11:23"
updated: "2026-12-18 02:11:23"
permalink: 2026/12/18/addy-osmani-path-to-ai-native-sdlc/
description: "中文翻译。原作者 Addy Osmani。原文：https://x.com/addyosmani/status/2133626124265816114"
tags:
  - "中文翻译"
  - "AI"
  - "软件工程"
  - "Addy Osmani"
categories:
  - 翻译
audio: /uploads/addy-osmani-path-to-ai-native-sdlc/audio.mp3
audio_mode: podcast
audio_duration: "07:27"
---
中文翻译｜原作者 [Addy Osmani](https://x.com/addyosmani)

原文：<https://x.com/addyosmani/status/2133626124265816114>

原文章链接：<https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start>

Claude.com 上最受欢迎的文章《[AI 原生 SDLC 实战手册](https://claude.com/resources/articles/the-ai-native-sdlc-playbook)》描绘了一份全面而实用的蓝图，展示了当企业软件开发生命周期（SDLC）的各个阶段（规划、设计、构建、测试、部署、维护）全面由 AI 赋能时会呈现怎样的形态。其核心目标是确保某一阶段的提速不会受制于另一阶段的瓶颈。

![展示工作流经 SDLC 六个阶段的动态示意图。代码在“构建”阶段只需几分钟就能写完，随后却在“部署”阶段等待数天，受阻于审查队列、变更委员会和发布窗口。](/uploads/addy-osmani-path-to-ai-native-sdlc/img-01.gif)

***仅加速一个阶段是不够的。** AI 辅助编程推动了更多工作向前流转，但却在代码审查和发布证据环节造成了积压。*

该手册基于[我们在节奏飞快的 Anthropic 内部的实践经验](https://claude.dev/blog/solving-code-review-at-anthropic/)，以及我们与正在推进深度转型的大型受监管企业合作的经验编写而成。治理与可审计性是其中每一个步骤不可或缺的组成部分。

自该手册发布以来，有两件事促使我们进一步扩充其指导内容：

1. 我们与更多在成熟度、技术债、预算和组织架构上各不相同的团队开展了合作。
2. 我们推出了 [Claude Ship](https://claude.com/product/claude-ship)，并对 [Claude Security](https://claude.com/product/claude-security) 进行了重大更新，为团队简化从“构建”到“维护”的流程提供了更多可采用的选择。

原文以及免费的 [Claude Academy 课程](https://academy.claude.com/courses/ai-native-sdlc-playbook)仍然是了解最终理想形态的最佳途径——而本文将深入探讨技术和业务负责人在这一话题上最常问我们的问题：“我们该如何起步？”

我们将介绍这一演进的前提条件，以及用于确定切入点的三个步骤，帮助你展现出切实的进展（并在此基础上持续推进）。

![从初次使用 Claude Code 到实现 AI 原生 SDLC 的三步走示意图。开始之前：让它成为团队习惯。第 1 步：就目标达成一致。第 2 步：找到瓶颈。第 3 步：解决选定的瓶颈。在首个变更上线后，每清除一个瓶颈，就接着寻找下一个。](/uploads/addy-osmani-path-to-ai-native-sdlc/img-02.png)

你不必一次性改变所有事情。找出工作等待时间最长的那个阶段，先在一个团队中将其解决，然后再推进到下一个阶段。让我们先从前提条件说起。

## 开始之前：前提条件

当至少有一个团队满足以下条件时，你就准备好进入第 1 步了：

**1. 团队每周都在实际工作中使用 Claude Code**。**换言之，构建阶段最先启动**。如果你是首次推广 Claude Code，请务必让环境配置尽可能简单。[Stripe 向 1,370 名工程师部署了 Claude Code](https://claude.com/customers/stripe)，采用了零配置方案，在每位开发者的机器上都能开箱即用。

**2. Agent 能够读取并检查你的代码库和工单系统**。先从一个便于 Claude 获取完整上下文并采取行动的代码仓库入手。例如，一个已经过修正并合入仓库地图、且配有简短共享 `CLAUDE.md` 的仓库。确保你能够追踪该仓库中的所有会话，以便生成评测集（evals）来支撑后续迭代。无论是内部工具还是第三方插件，Claude 都应当能够连接到研发团队日常使用的工具。

你还需要评估不同功能与现有技术栈的适配方式。例如，[Code Review](https://claude.com/resources/articles/code-review-is-now-generally-available) 是 [Claude Ship](https://claude.com/product/claude-ship) 的一部分，这需要 GitHub 代码仓库以及 Claude Team 或 Enterprise 计划。Claude Ship 不支持零数据保留（Zero Data Retention）、HIPAA 配置或客户自主管理的加密密钥。请弄清楚你的团队是直接使用 Claude 还是通过云服务商使用，并明确哪些数据必须留在内网中。部分功能[取决于具体的服务提供商](https://code.claude.com/docs/en/feature-availability)，因此在选型工具之前要先明确这一点。

![Claude Ship 动态示意图。Code Review 在 PR 中发现问题，PR Steward（Beta 版）推送修复代码，Claude Approvals（Beta 版）根据团队策略完成审批，直至 PR 准备好合并。](/uploads/addy-osmani-path-to-ai-native-sdlc/img-03.gif)

**3. Claude Code 会话会将[遥测数据导出](https://code.claude.com/docs/en/monitoring-usage)到你已在监控的系统中**。你可以查看每个团队的使用量、成本和工具调用失败情况。这些数据有助于你识别瓶颈、构建商业论证，并快速捕捉技术问题。

**4. 在赋予 Agent 更多自主权之前，先限制它们可访问的范围**。Claude Code 的沙箱机制会限制 Shell 命令可写入的路径以及可访问的站点。在我们的内部使用中，沙箱[将权限确认提示减少了 84%](https://www.anthropic.com/engineering/how-we-contain-claude)。Anthropic 的工程师在远程虚拟机（VM）上编写代码，在那里 Agent [只能访问经批准的目标地址列表](https://claude.com/resources/articles/how-anthropic-secures-its-ai-native-software-development-lifecycle)。《[企业级编码 Agent 安全指南](https://claude.com/resources/articles/enterprise-guide-to-securing-coding-agents)》提供了详细的最佳实践指导。

**5. 在技术层面做好成功的准备**。测试和构建可以通过一条命令运行，从而让 Claude 能够自行检查工作成果。如果你经常手动重复某项代码检查，请将其封装为一个[验证技能（verification skill）](https://claude.com/resources/articles/building-verification-loops-in-claude-code-with-skills)。此外，Claude 能够通过团队设计的工具（例如 [MCP 服务器](https://code.claude.com/docs/en/mcp)）查询至少一个内部系统，这能让 Claude 掌握有关你的技术栈、公司和业务领域的内部知识。

**6. 有一位直接负责人**（DRI）或专门的团队负责落地推广，并且有一位高层领导同意担任整个项目的倡导者与推动者。

## 第 1 步：就整体目标达成一致

工程、安全、产品和发布团队必须对齐相同的目标与期望结果，否则各团队可能会各自为战、南辕北辙。虽然你也可以设定特定阶段的子目标，但整体目标有助于聚焦精力和范围。

### 设定可衡量的目标

为“速度”选定一个量化指标，再为“质量”选定一个量化指标。前者用于识别瓶颈，后者用于确保速度的提升不是以牺牲最终交付物的可靠性为代价。

Claude Code 团队设定的目标是：[大多数 PR 在最多只有一人参与的情况下完成合并](https://claude.dev/blog/solving-code-review-at-anthropic/)（包含作者本人在内），同时不增加回滚（revert）或线上故障（incident）的数量。

从 6 月到 9 月，合并到 Claude Code 代码库中的 PR 数量翻了一倍多，而需要回滚的比例却下降了 40% 以上。

[Intercom](https://www.intercom.com/blog/ai-is-approving-our-pull-requests-heres-how-we-made-it-safe) 采用了略有不同的速度与质量指标：研发全员人均合并 PR 数，以及由破坏性代码变更引起的停机时间。

### 设定风险等级

每个组织衡量和容忍风险的方式各不相同。这是至关重要的一步，因为就像质量目标一样，它为你能够消除哪些瓶颈设定了必要的约束条件。

请一位资深工程师和内控负责人将近期的变更按如下三类整理成清单，并注明划分依据：探索类、常规类和关键类。理想情况下，这些决策既应基于对行业法规和影响范围的审视，也应结合过往故障、问题、回滚以及前向修复（fix-forward）的历史数据。

虽然听起来显而易见，但还是要指出：如果团队不努力推动更多变更减少人工审批环节，瓶颈就依然会存在。这应当成为明确提出的目标。然而，一个常见的误解是认为这意味着要让企业承担更多风险。

如果每一项变更都接受同等强度的审查，瓶颈就不会消失。真正的目标是让审查者集中精力处理风险最高的变更，并在数据支撑的前提下，减轻对低风险变更的审查负担。

实现这一目标首先要靠更强有力的安全保障。在减少人工审批之前，先部署护栏机制来监控变更，并利用 AI（例如通过自动代码审查）减轻审查者的负担。

正如《[我们的 PR 每 45 天翻一番：代码审查是如何跟上节奏的](https://claude.dev/blog/our-prs-doubled-every-45-days/)》一文所述，Claude Code 团队使用了一个分类器，根据他们对产品和风险的描述来识别高风险变更（你目前可以使用处于 Beta 版的 [Claude Approvals](https://code.claude.com/docs/en/approvals-classifiers) 来实现这一功能）。他们还在架构设计上做出了相应选择，例如着手精简 Claude Code CLI 的启动路径，以便将风险隔离在更小的组件内。

![团队代码的三级风险分层示意图（按风险从低到高排列）。探索类（如原型和一次性脚本）：人工审查输出结果。常规类（如体量小、测试充分的变更）：人工审查测试结果与发现的问题。关键类（如支付与身份认证）：从技术规范到正式发布，人工审查每一个步骤。](/uploads/addy-osmani-path-to-ai-native-sdlc/img-04.png)

### 构建小型评测集

评测（Eval）是为团队定义何为正确结果的测试用例。你可以在自己的代码仓库中发掘这些素材。我们曾利用过往引发过故障的 PR 及其回滚和前向修复记录，[构建了我们审查工具的评测集](https://claude.dev/blog/solving-code-review-at-anthropic/#how-we-make-the-reviewer-better)，并由熟悉相关代码的工程师逐一确认了每个 Bug。[`/eval-builder`](https://code.claude.com/docs/en/eval-builder)（Beta 版）可以帮助你基于团队自身的 PR 构建评测集。建议从以下素材入手：

- 线上故障、回滚与前向修复记录
- 代码审查遗漏的 Bug
- 真正发现了实际问题的审查意见

如果你保存了会话记录，可以让 Claude 读取这些记录，并询问工程师们实际上是如何使用你想要评估的技能或工作流的。它可以提取出人们交给它的任务、纠正它的地方，以及所涉及的模型、配置和成本。这些人工纠正的内容正是极佳的测试用例。

先用一小批样本作为你的首个评测集，结合你自己的代码和审查人员来测试 Claude 的表现。这一步应保持精简高效。

### 指定各方负责人

大多数企业或组织需要配备以下角色：

- **一位高管发起人**，统筹工程、安全与合规保障。此人是把控优先级的直接负责人（DRI），并负责敲定所有团队统一采用的方法。
- **一位产品负责人**，负责技术规范（spec）与意图定义（intent）。意图文档用于阐明要构建什么。
- **一位技术负责人**，负责编写审查策略。
- **一位安全负责人**，从一开始就参与其中。Claude Code 的[安全工具](https://code.claude.com/docs/en/claude-security)会在你现有的扫描器之外协同运行。如果你无法使用我们的托管产品，相关实践依然适用。你可以自行运行 /security-review 以及开源的安全审查 GitHub Action。
- **一位平台工程师以及一位发布或变更经理**，负责搭建并运行审批门禁。

## 第 2 步：找到你的瓶颈

在这一步结束时，你应当已经确定了一个具体的瓶颈，并为其落实了负责人和基线数据。

### 梳理现状并找出最长的等待环节

梳理团队交付的工作从想法诞生到上线生产环境的完整路径，并收集过去一到三个月内各个阶段的耗时数据。

| **阶段** | **耗时衡量区间** | **数据来源** |
| --- | --- | --- |
| **规划** | 需求单创建 → 需求获批 | 任务追踪系统 |
| **设计** | 需求获批 → 技术规范获批 | 任务追踪系统或设计文档 |
| **构建与测试** | 准备开始构建 → PR 准备好进入审查 | 任务追踪系统与 PR 历史记录 |
| **部署：CI** | CI 触发 → 得出最终结果（含排队等待与重跑时间） | CI 历史记录 |
| **部署：审查** | PR 准备好进入审查 → 完成所需全部审批 | PR 历史记录 |
| **部署：发布** | PR 合并 → 正式上线生产环境 | PR 历史记录与部署日志 |
| **维护** | 发现问题 → 修复代码上线生产环境 | 故障追踪系统与部署日志 |

找出等待时间最长的阶段，并确保该阶段有一位有意愿推动、且每周预留了专门时间的负责人。

![探讨应优先修复哪个阶段的图表。在一项变更历时的 20 天里，有 15 天花在了等待上：规划等待 2 天、设计等待 2 天、构建无等待、测试等待 1 天、部署审查等待 7 天（等待时间最长）、部署发布等待 3 天。第二列按“爬行、行走、奔跑”三个成熟度等级展示了 Agent 在各阶段的参与程度，其中“部署审查”正向上提升一个等级。](/uploads/addy-osmani-path-to-ai-native-sdlc/img-05.png)

接着，确定你当前所处的成熟度阶段以及期望达到的理想终态。通常可分为：

- **爬行（Crawl）**：由人输入提示词驱动
- **行走（Walk）**：由人进行审批把关
- **奔跑（Run）**：由人设定边界和/或策略

### 诊断问题并规划 AI 原生解决方案

![AI 原生 SDLC 中的人机分工示意图。Claude 负责起草意图文档、编写技术规范、制定计划并编写代码、运行测试并修复失败用例、审查每个 PR 以及诊断线上故障。人类负责采纳意图、签批技术规范、批准计划、核查结果、批准 PR 与发布，并决定修复哪些问题。生产环境的问题会反哺回规划阶段。](/uploads/addy-osmani-path-to-ai-native-sdlc/img-06.png)

每个阶段及解决方案的具体实施细节可参阅《[AI 原生 SDLC 实战手册](https://claude.com/resources/articles/the-ai-native-sdlc-playbook)》，以下是宏观层面的概览：

| **阶段** | **常见问题** | **建议演进路径** |
| --- | --- | --- |
| **规划** | 包括来自客户和业务一线的各类想法，在产品负责人做出决策之前就丢失了上下文或陷入停滞。 | **爬行（Crawl）**：产品负责人与 Claude 协作起草 PRD。 **行走（Walk）**：由人工指示 Claude 使用受治理的技能起草 [`intent.md`](https://claude.com/resources/articles/the-ai-native-sdlc-playbook#sd-s1)，随后由产品负责人决定采纳或关闭。 **奔跑（Run）**：产品团队统一定义意图文档的标准格式，并将该定义作为插件分发。当产品负责人输入业务背景与需求时，Claude 会自动起草 intent.md，并将其合入 Git 仓库的功能分支，供 Claude Code 作为唯一事实源进行参考。 |
| **设计** | 从规划到设计阶段的衔接中损耗了大量时间与细节。安全、合规、品牌或 UX 评估耗时漫长，且后续流程中依然会暴露问题。团队在还没有任何可试用的原型之前，就花太多时间争论某个功能该怎么运作。 | **爬行（Crawl）**：工程师与 Claude 协作编写设计文档；安全、合规及隐私影响评估仍是独立进行的。 **行走（Walk）**：Claude 以已获采纳的 `intent.md` 为触发条件，编写一份涵盖需求与设计的 [`spec.md`](https://claude.com/resources/articles/the-ai-native-sdlc-playbook#sd-s2)；在编写规范时，Claude 会自动应用由安全、合规与隐私团队维护的策略。 **奔跑（Run）**：在 Claude Code 团队中，[我们现在更多通过](https://claude.com/resources/articles/running-an-ai-native-engineering-org) PR 和原型来进行规划，而减少了设计文档的比重。许多内部用户会试用原型，我们根据反馈迅速行动。如果 Claude 将某次发布评定为低风险，团队可以自行批准本项目的安全审查。 |
| **构建** | 工程师必须逐步引导并批准每一步操作，因此同时只能处理少量任务。代码质量与一致性参差不齐。 | **爬行（Crawl）**：在编写任何代码之前，工程师先与 Claude 敲定实现方案，包括要修改哪些文件以及运行哪些测试；在 Claude 工作过程中，工程师逐一审查每次编辑和每条命令。 **行走（Walk）**：Claude 基于 `spec.md` 在自动模式下进行构建，期间调用共享技能、钩子（hooks）以及维护良好的 `CLAUDE.md`。 **奔跑（Run）**：工程师[同时运行多个会话](https://claude.com/resources/articles/projects-redesigned)，每个会话都在[你所设定边界内](https://claude.com/resources/articles/enterprise-guide-to-securing-coding-agents)的独立环境中运行，并配有明确的“完成定义”（Definition of Done）。 |
| **测试** | 缺陷发现得太晚，导致人们不得不反复多次检查 Claude 的工作成果。 | **爬行（Crawl）**：工程师在创建 PR 前会运行部分检查，但缺乏一致性或系统性。 **行走（Walk）**：`CLAUDE.md` 指示 Claude 在宣告工作完成前先运行[构建、测试与代码规范检查（lint）](https://claude.com/resources/articles/the-ai-native-sdlc-playbook#sd-s4)。Claude 会自行修复问题并展示结果；仅在 Claude 卡住或需要决策时，工程师才介入。 **奔跑（Run）**：在创建 PR 之前，Claude 还会利用[验证闭环](https://claude.com/resources/articles/building-verification-loops-in-claude-code-with-skills)，搭配 `/code-review` 等技能查找 Bug，并用 `/verify` 验证变更在应用中的实际运行效果。[评测集](https://claude.com/resources/articles/the-ai-native-sdlc-playbook#sd-s4)则利用真实任务来检验对 Claude 配置的调整是改善还是降低了其工作质量。 |
| **部署** | 由于运行了超出必要范围的测试或任务在排队等待可用机器，CI 耗时漫长。PR 数量超出了人工审查的承载能力。 | **爬行（Crawl）**：CI 在每个 PR 上都运行相同的测试集。工程师结合人工与 Claude 审查同事的 PR，作者修改后再请求新一轮审查。 **行走（Walk）**：Claude [协助诊断 CI 失败原因](https://claude.com/resources/articles/the-ai-native-sdlc-playbook#sd-s5)，并依据团队的 `REVIEW.md` [审查每一个 PR](https://claude.com/resources/articles/the-ai-native-sdlc-playbook#sd-s5)。工程师运行诸如 [`/ship`](https://code.claude.com/docs/en/ship-command) 之类的斜杠命令来创建 PR，并让 Claude 处理审查意见和未通过的检查项。代码所有者（Code Owner）负责批准每个 PR。钩子会拦截 Claude 的 Bash 部署命令，直至发布经理批准为止。 **奔跑（Run）**：团队使用[测试影响分析](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)来挑选每个 PR 需要运行的测试。[PR Steward](https://claude.dev/blog/the-work-after-you-open-a-pr/)（Beta 版）负责处理审查反馈与失败的 CI 检查。[Claude Approvals](https://code.claude.com/docs/en/approvals)（Beta 版）依据团队设定的规则和风险等级，决定每项变更需要由谁审批，以及何时可由 Claude 直接批准。 |
| **维护** | 紧急故障需要等待人工响应。两次安全扫描的间隔期内会出现新的漏洞。 | **爬行（Crawl）**：收到告警和故障时由人工逐一响应；安全扫描在发布或审计前运行。 **行走（Walk）**：当某项指标超出正常范围时，脚本会以只读权限[启动 Claude](https://claude.com/resources/articles/the-ai-native-sdlc-playbook#sd-s6)。Claude 进行排查并编写一份 `intent.md`，随后由服务负责人或值班工程师决定是立即修复、排期处理还是忽略该问题。[Claude Security](https://claude.com/product/claude-security)（Beta 版）会定期扫描代码、核实扫描结果，并提供补丁建议供人工审查。 **奔跑（Run）**：针对严重问题，Claude 可以直接创建 PR 供审查，或启动预先批准的运维手册（runbook）。[Claude Tag](https://claude.com/resources/articles/ai-ci-cd-on-call) 会在 Slack 中第一时间响应故障，由人工对其进行引导并授权其执行操作。团队每修复一次故障、每发现一类漏洞，都会补充相应的评测用例。 |

## 第 3 步：解决你选定的瓶颈

结合你自己的代码库和管控措施，将选定的解决方案应用到一项真实的变更中。在这一步结束时，该变更已上线生产环境，你可以将实际结果与基线数据进行对比。

### 为新流程做好准备

一种可行的形式是举办一场工作坊（workshop），让团队聚在一起共同构建一个功能。请尽早着手准备以下事项，因为其中一些准备工作的耗时可能比工作坊本身还要长：

在现有代码仓库上选取一个核心功能，并让其产品负责人到场参与。包含八个功能的产品需求文档（PRD）规模太大；而单人即可完成的小改动对于一个四到六人的敏捷小组（pod）来说又太小。

经过脱敏处理的真实系统输入示例，以及至少 10 个附带预期结果的验收用例。

已存入代码仓库的各项策略与标准，且每一项都指定了明确的负责人。

为所有参与者开通代码仓库与 CI 访问权限，并准备好部署到生产环境的通道。

完成相关工具与系统的安全审批、单点登录（SSO）配置及连接器权限审批。

所有成员集中到线下现场办公。当大家远程参会时，往往变成一个人共享屏幕，并行协作也随之停滞。

在工作坊开始前两天共同核对这份清单。如果缺少必要的文档或测试用例，请及时更换用例——你们在工作坊期间是没有时间现写这些材料的。

### 执行这次变更

针对你选定的阶段，按照第 2 步中的演进路径逐步推进。先通过手动输入提示词跑通每一步，再将运行稳定的步骤自动化。在强制执行某项策略之前，先将其编写成一项技能（skill）。对于不允许有任何例外的铁律，则使用钩子（hook）来强制执行。

![在实现自动化之前测试 Agent 的三种方式示意图。手动模式：手动通过提示词驱动每一步，直到它能捕捉到过往出现过的 Bug。影子模式：Claude 只进行审查而不实际执行操作，直到它不再遗漏人工审查员发现的任何严重问题。自动化模式：在你审批之前由 Claude 先行审查，一旦回滚率上升则暂停。](/uploads/addy-osmani-path-to-ai-native-sdlc/img-07.png)

**先以影子模式（shadow mode）运行新的 Agent**：

1. 使用你的评测集对其进行评分。
2. 让它评估真实的线上变更，但不执行任何实际动作。
3. 将它的输出结果与团队的人工决策进行对比。

在 Anthropic，新的 AI 审查员都会[先从影子模式起步](https://claude.com/resources/articles/how-anthropic-secures-its-ai-native-software-development-lifecycle)，由人工审核批准其审查意见，直到团队建立起对该审查员的信任。[Claude Approvals](https://code.claude.com/docs/en/claude-ship)（Beta 版）也提供了出于同样目的的“仅观察（observe-only）”模式。在首个变更上线之后，影子模式仍可持续运行。每当你修改了规则、技能或底层模型时，都请重新运行一次评测集。

### 对比结果并横向推广

将实际结果与基线数据进行对比，并记录其中的差距。如果你在保持回滚率平稳的前提下达成了速度目标，就可以推广到更多团队。

![上线运行 30 天后检验试点效果的四象限矩阵图。15 天内完成交付且回滚率未上升：推广至更多团队。15 天内完成交付但回滚率上升：针对遗漏的 Bug 补充测试。耗时更长且回滚率未上升：重新排查瓶颈所在。耗时更长且回滚率上升：退回影子模式。](/uploads/addy-osmani-path-to-ai-native-sdlc/img-08.png)

**分享首批试点团队沉淀出的标准**。当试点团队就一套框架达成共识后，管理层应当予以支持，并协助新团队采纳该框架。如果缺乏统一标准，各个团队就会各自采用不同的方法。

对所有团队统一使用相同的意图文档格式、审查策略和审批门禁。在这些边界之内，各团队可以自主选择具体的工作方式，也可以提议对标准进行改进。

将沉淀下来的经验记录在全公司都能复用的地方。为此，请把散落在个人笔记本电脑上的私有配置迁移转化为共享技能、插件和托管配置（managed settings）。

为共享插件指定明确的负责人。我们建议由来自不同团队的两到三名工程师共同担任，负责审核插件内容并保持持续更新。至少要[赋予专人对配置和插件的管理权限](https://claude.com/resources/articles/how-claude-code-works-in-large-codebases-best-practices-and-where-to-start)。通过[托管配置](https://code.claude.com/docs/en/plugins/org)，可以为所有成员统一安装这些插件。

## 辛勤付出后的回报？一个新的瓶颈。

当你解决了一个瓶颈之后，新的瓶颈往往又会浮现。我们的副首席信息安全官（Deputy CISO）[撰文指出](https://claude.com/resources/articles/how-anthropic-secures-its-ai-native-software-development-lifecycle)，根据他的经验，对于推行这一转型的工程团队而言，测试与 CI 是最令人头疼的瓶颈。

但这并不意味着你的努力付诸东流。每攻克一个瓶颈，你就离完成向 AI 原生 SDLC 的演进更近一步。

## 致谢

*感谢 Andrei Korchagin、Bernard Park、Morgan Westlee Lunt、Tom Deaney 和 Akshay Surve 对本指南的审阅与贡献。*

---

## 附录：常见问题解答

### 我们已经在其他工具中追踪工作了，必须把所有内容都迁移到 Git 中的 Markdown 文件吗？

不需要。你可以将现有的工具与 Markdown 结合使用。对于每一类交付件（例如技术规范或工单），选定其中一个作为唯一事实源，并将两处关联起来。可以从在每条记录中添加指向对应 Git 提交（commit）的链接开始。

### 未来我们会完全不再阅读代码吗？

对于某些代码而言，很有可能。如今已经很少有工程师会去阅读汇编代码了，部分源代码未来也可能会走向同样的方向。这并没有放之四海而皆准的答案——每个组织和团队都应根据自身需求做出决定。

### 我们该如何让代码库更易于被 Agent 读取和检查？

Agent 需要两样东西：一是关于代码的上下文，二是能够验证其工作是否正确的确定性检查机制（例如测试和代码规范检查规则）。请根据你的代码库类型选择合适的方法。

对于团队频繁修改的现代化应用，可以让 Claude 读取代码仓库并起草一份仓库地图，再由仓库负责人进行修正并合入仓库，供后续步骤使用。这份地图应包含：

- 代码的主要模块划分
- 各个模块的构建与测试方法
- 团队的开发规范与约定
- 新入职工程师常遇到的问题

对于遗留应用和大型单体仓库（monorepo），仅靠一份仓库地图可能还不够。请将最新的技术和非技术文档保存在 Claude 可以访问的地方（例如知识库 Wiki 中），其中可包括：

- API 文档
- 业务规则与逻辑
- 关键业务流程的运作方式

此外，还要测量一下你的测试命令运行一次需要多长时间。如果耗时超过两分钟左右，请为你计划修改的代码区域筛选出一个运行更快的测试子集。

### 我们的代码库已有几十年历史，该从哪里入手？

这是我们见过的最棘手的情况。不要从你最脆弱的系统入手，建议先从一个小任务开始，例如补充测试覆盖率、值班告警分诊（on-call triage）或某一次局部迁移。我们的《[AI 驱动的代码现代化改造准备指南](https://claude.com/resources/articles/how-to-prepare-for-ai-driven-code-modernization-projects)》涵盖了更大规模改造项目的实施方法。

### 我们有一个超大型单体仓库（monorepo），Claude Code 能在上面正常工作吗？

可以，但规模更大的仓库需要更精细的配置：

- 先从单个包（package）或子系统入手。从该目录启动 Claude，这样它会同时加载当前目录的 `CLAUDE.md` 和根目录下的共享配置文件。
- 为每个区域配置各自独立的测试和代码规范检查（lint）命令。
- 禁止读取自动生成的代码和第三方依赖（vendored）代码。
- 添加代码智能感知（code intelligence）插件，以便 Claude 无需全量扫描文件即可查找符号定义。
- 如果某项变更跨越多个包，请先制定规划，并将其保持在同一个会话中完成。
- 为共享配置指定唯一的负责人。

《[大型代码库指南](https://code.claude.com/docs/en/large-codebases)》提供了具体的配置说明；[我们关于大型代码库的博客文章](https://claude.com/resources/articles/how-claude-code-works-in-large-codebases-best-practices-and-where-to-start)则详细介绍了推广落地与权责归属。

### 我们的工作分散在许多仓库和工具中，Claude 如何找到它需要的信息？

在调整审查流程之前，请先将 Claude 连接到一项变更所涉及的各个系统：

1. 选取一项真实的变更，列出所有存有其相关信息的地方，例如各个代码仓库、任务追踪系统和设计文档。
2. 让 Claude 在你现有的访问权限规则下查询每一处数据源。
3. 用资深工程师能够回答的问题来测试 Claude。如果它的回答有误，请修复相应工具或清理过时的旧文档。

### 如果一项变更横跨多个服务和多个团队，该怎么办？

为总技术规范（spec）指定唯一负责人。每个团队各自编写一份子规范（sub-spec），链接到总规范并明确本团队的职责范围。在构建开始之前，横向比对各份子规范，排查是否存在遗漏或职责重叠。《[实战手册](https://claude.com/resources/articles/the-ai-native-sdlc-playbook)》建议，只有在意图频繁横跨众多代码仓库时，才需要设立专门的意图仓库（intent repo）。
