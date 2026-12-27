---
title: "借助 Gemini Titanium 推进前沿网络防御"
date: "2026-12-17 00:50:47"
updated: "2026-12-17 00:50:47"
permalink: 2026/12/17/google-gemini-titanium-frontier-cyber-defense/
description: "中文翻译。原作者 Demis Hassabis。原文：https://x.com/demishassabis/status/2133243450736730354"
tags:
  - "中文翻译"
  - "AI"
  - "Google"
  - "Gemini"
  - "网络安全"
categories:
  - 翻译
audio: /uploads/google-gemini-titanium-frontier-cyber-defense/audio.mp3
audio_mode: podcast
audio_duration: "08:41"
---
中文翻译｜原作者 [Demis Hassabis](https://x.com/demishassabis)

原文：<https://x.com/demishassabis/status/2133243450736730354>

原文章链接：<https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-titanium-frontier-cyber-defense/>

本文内容

---

全球范围内 AI 辅助的网络攻击正急剧攀升，重塑了各类组织防御关键系统的方式。

今天，我们正式推出前沿网络安全模型 Gemini Titanium，它在网络防御方面具备业界最先进的性能。获批的合作伙伴现可通过全新的 Fairwind Beacon 层级使用 Titanium——这是我们在面向受信任合作伙伴的网络防御项目 [Fairwind 计划](https://deepmind.google/fairwind-program/)中专门设立、治理更为严格的专属层级，需经过额外审查并配备最高强度的安全控制措施。

在 Google，守护“AI 优先”的世界意味着必须采取全方位的方法。这意味着将数十年来在漏洞研究领域的领先积淀，与守护数十亿用户、开发者和企业的纵深防御基础设施，以及 Gemini 模型的强大底座结合起来。

随着攻击者开始利用 Agent 自动化发起网络攻击，常规防御手段已不再足够。Titanium 的设计初衷正是超越通用模型在安全边界内所能提供的能力，在最具挑战性的安全测试工作流中提供端到端的前沿性能。

![展示 Gemini Titanium 在各项基准测试中与其他模型对比表现的评估图表](/uploads/google-gemini-titanium-frontier-cyber-defense/img-01.gif)

## 在 Google 内部及与安全研究人员合作使用 Gemini Titanium

我们已经开始向部分 Google 团队部署 Gemini Titanium，以提升我们自身生产级系统的韧性，并帮助保护全球每天依赖我们产品的数十亿用户与组织。

- **发现并修复 Chrome 中隐藏的浏览器漏洞：** Chrome 安全团队使用我们的自动化漏洞发现与修补 Agent [CodeMender](https://cloud.google.com/security/codemender)，在 Chromium 的多进程 C++ 代码库上对 Titanium 进行了测试。Titanium 发现的经验证漏洞数量是同级别竞品模型的 5 倍，并在 Chromium 多进程架构中展现出更深层的根因推理能力——发现了早期模型遗漏的跨组件缺陷，其中包括 140 个此前未知的漏洞。在漏洞修补方面，在超过 97% 的测试案例中，Titanium 生成的补丁质量均优于其他受测领先模型。Chrome 团队用于识别和修补漏洞的流水线在 2026 年落地了超过 2,000 项安全修复，而集成 Titanium 将进一步提升这一修复速度与质量。
- **联合 Wiz 将 Gemini Titanium 用于真实环境 AI 渗透测试**：Wiz 在复杂的授权环境中，通过其 AI 驱动的渗透测试工具 [Red Agent](https://www.wiz.io/solutions/red-agent) 对 Titanium 进行了评估。Titanium 将一个隐藏在 JavaScript 文件中、此前未知的路由与内部代理白名单绕过漏洞串联起来，实现了未经身份验证的云端访问——在对目标的单次运行中，从发现初步线索到完成完整绕过仅耗时 15 分钟，而此前累计超过 370 个 Agent 小时都未能发现任何严重漏洞。基于这些成果，Wiz 正将 Titanium 部署到生产工作流中，作为其 [Red Agent 持续扩展](http://wiz.io/blog/gemini-titanium-offensive-security-wiz)的一部分（包括用于 Web 应用渗透测试的集群能力），并将其应用于 [Scan for Good](https://www.wiz.io/scan-for-good) 计划。
- **联合 Mandiant Consulting 加固企业网络：** 为了帮助各类组织在真实攻击者得手前识别并消除隐藏的企业 IT 弱点，Mandiant 在隔离测试环境中通过多项模拟防御演练对 Titanium 进行了评估。为加速安全分析，该模型逐字节还原了一个独立程序近 99.05% 的内容——相比之下，我们上一代网络安全模型的还原率还不到 1%。在一个包含 9 台计算机、37 个漏洞的定制多域测试网络中，Titanium 在没有任何初始访问权限的情况下，于两小时内打通了所有已知的权限提升路径，达到了资深红队成员的性能基准。
- **联合 Google Security Operations 团队加速威胁调查：** 为了帮助安全运营团队突破海量告警的困扰、追溯复杂安全事件的根本原因，Google Security Operations 产品团队在基于真实客户告警与模拟事件构建的七项 SecOps 基准测试中评估了 Titanium。Titanium 在真实客户告警基准测试（85.2%）和模拟根因分析（79.9%）中均取得了业界领先的准确率，且运行速度比此前得分最高的模型快 2.3 倍以上。基于这些结果，该团队正致力于将 Titanium 引入 Google SecOps 工作流，帮助客户更快地完成告警分诊并解决复杂的多步调查任务。

### **与顶尖安全研究人员合作开展早期测试与反馈**

通过一项早期测试计划，我们将 Titanium 向五位顶尖网络安全研究人员及研究团队开放了 48 小时以收集反馈。原本只是一场常规测试，结果他们利用 Titanium 在互联网上的各类关键系统中发现并报告了超过 100 个零日漏洞（0-day）。所有发现均在按照负责任披露流程跟进处理。

![Justin Gardner 评价道：“Gemini Titanium 是我迄今有幸使用过的最强大的网络安全模型。拿到该模型的 Beta 测试权限后，我立刻将它投向了我工作集中最棘手的难题——这些问题曾让其他前沿模型困顿数周之久。在 2 小时内，它就解决了所有问题，并给出了稳定、优雅的漏洞利用程序，针对此前遇到的阻碍提出了极具创造性的新颖解法。我彻底被震撼到了。”](/uploads/google-gemini-titanium-frontier-cyber-defense/img-02.webp)

![Hacktron AI 评价道：“仅凭使用 Google DeepMind 这款模型的 12 个小时，我们的红队演练就在浏览器引擎、操作系统内核、语言运行时以及推理基础设施中发现了多个高危零日漏洞。它的进攻性安全能力令人瞩目，甚至超越了我们接触过的最强大的前沿模型。”](/uploads/google-gemini-titanium-frontier-cyber-defense/img-03.webp)

![Ian Carroll 评价道：“我把一个代码库交给 Gemini Titanium，回来时发现它已经并行测试了五六种假设，每种都配有专门编写的自定义脚本。它会自行判断该放弃哪些方向、该深入挖掘哪些线索，而且这些判断往往都是正确的。整个过程几乎不需要我介入。它是我用过能力最强的安全模型，而且遥遥领先。”](/uploads/google-gemini-titanium-frontier-cyber-defense/img-04.webp)

![Searchlight Cyber Labs 评价道：“仅用 Google DeepMind 的这款模型跑了一个通宵，我们的团队就在广泛部署的企业平台和网络基础设施中发现了多个严重的认证前远程代码执行（pre-auth RCE）漏洞。其他前沿模型最多只能触发崩溃的缺陷，在它手里几小时内就转化成了可用的漏洞利用程序。”](/uploads/google-gemini-titanium-frontier-cyber-defense/img-05.webp)

![Sam Curry 评价道：“Gemini Titanium 似乎没有任何技术瓶颈，它是迄今为止我用过最高效、最具创造力的网络安全模型。它不会轻易放弃目标，常常能根据在整个基础设施中观察到的行为，运用新颖的方法找到达成既定安全目标的新途径。它在黑盒测试和白盒测试中都表现得极为出色，尤其擅长将辅助组件中的问题串联组合成严重的高危漏洞。”](/uploads/google-gemini-titanium-frontier-cyber-defense/img-06.webp)

## 推出 Fairwind Beacon

为了使强大的双重用途（dual-use）能力与相应力度的审查和安全防护措施相匹配，我们在面向受信任网络防御者的 [Fairwind 计划](https://deepmind.google/fairwind-program/)中推出了一个全新层级。

Fairwind Beacon 是专为关键基础设施防御和专业安全测试打造的全新层级。它将 Gemini Titanium 等模型的前沿网络安全能力与更严格的治理机制、更严苛的准入标准以及专为高保障测试量身定制的安全护栏相结合。访问权限仅向符合这些额外审核标准的获批关键基础设施运营商、盟友政府机构，以及获授权的红队和安全研究服务商开放。

我们的核心 Fairwind 层级将继续服务于符合条件行业中通过审查的企业、AppSec 与 SOC 团队以及防御性安全厂商，提供配置了安全防护措施的 Gemini 模型，以支持漏洞发现与分诊、威胁检测、代码审计和漏洞修补等广泛的防御工作流，并为双重用途的渗透测试和红队演练提供基础支持。

请访问 [Fairwind 计划](https://deepmind.google/fairwind-program/)网站，了解有关该计划及各层级准入标准的更多信息。

### **向企业合作伙伴开放早期访问以助力关键防御**

为了在 Google Cloud 上的企业环境中实现持续安全防护，Armadin、Chainguard、CrowdStrike、Fortinet、Menlo Security、Palo Alto Networks、SentinelOne、Snowflake 和 Zscaler 等 Fairwind Beacon 网络防御合作伙伴已在防御和红队工作流中对 Titanium 进行了测试。Titanium 提升了完整上游漏洞利用链的验证与修补能力，并将漏洞研究和二进制分析从缓慢、孤立的实验自动化升级为生产级防御流水线，同时避免了速度损耗与幻觉开销。

![引述卡片：Armadin 通过部署 Agent 集群来发现并修复可被利用的风险，深受全球最大型企业和组织的信赖。在我们的评估中，Gemini Titanium 代表着一次代际飞跃，是我们测试过的最强大的模型。Titanium 的运作方式与前几代模型截然不同：在每一轮交互中，它都会朝着目标迈出更大、更复杂也更智能的步伐。它并行推进多条线索的能力在我们的私有评估中创下了单位 Token 性能的新纪录。Titanium 为防御者带来了阶跃式的能力提升，我们已经开始利用它为防御者赋予优势。](/uploads/google-gemini-titanium-frontier-cyber-defense/img-07.webp)

![引述卡片：我有一个好消息和一个坏消息。好消息是，从成本、速度到结果深度，Titanium 在每一个维度上都是我们在 Chainguard Harness 中试用过的最佳模型。坏消息是，在我们扫描过的所有代码里，现在都有了更多漏洞亟待修复——哪怕是过去几个月里全世界已经用顶尖模型反复锤炼过的代码也不例外。](/uploads/google-gemini-titanium-frontier-cyber-defense/img-08.webp)

![引述卡片：对防御者而言，时间是我们最大的优势。在早期测试中，Gemini Titanium 在保持相当准确率的同时，发现的漏洞数量比另一款前沿模型多出 60% 以上，速度更是快了约七倍。这种覆盖面、速度与准确性的结合，正是我们借助 AI 让攻防天平向防御者倾斜的方式。](/uploads/google-gemini-titanium-frontier-cyber-defense/img-09.webp)

![引述卡片：在评估模型时，我们关注的是其发现问题的质量以及每个经确认弱点的发现成本。在早期测试中，Gemini Titanium 成功识别出了复杂的软件弱点。其发现结果的质量与我们测试的其他模型相当，而每个经验证发现的成本则极具竞争力。](/uploads/google-gemini-titanium-frontier-cyber-defense/img-10.webp)

![引述卡片：在我们涵盖闭源二进制逆向工程、漏洞验证和自动化修补的洁净室评估中，Titanium 以极低的延迟达到了前沿安全深度——能够端到端可靠地完成复杂的自主 Agent 循环，且不会编造技术论断。这种速度、精准度与严谨执行力的结合，正推动 AI 辅助漏洞研究从孤立的实验迈向持续的生产级防御。](/uploads/google-gemini-titanium-frontier-cyber-defense/img-11.webp)

![来自 Palo Alto Networks 的引述卡片：在我们针对复杂真实应用的测试中，Gemini Titanium 凭借漏洞发现的深度与验证质量脱颖而出。每一项发现都有确凿证据支撑，为我们的工程师提供了可立即着手修复的高置信度问题，帮助我们加固自身产品并大规模保护企业软件。](/uploads/google-gemini-titanium-frontier-cyber-defense/img-12.webp)

![来自 SentinelOne 的引述卡片：Gemini Titanium 最令人印象深刻的地方在于，它能够在我们已经用其他前沿模型审计过的代码中标记出可信的新漏洞（目前正在验证中）。](/uploads/google-gemini-titanium-frontier-cyber-defense/img-13.webp)

![引述卡片：Titanium 是我们测试过的 Gemini 系列中最强大的网络安全模型。它展现出优异的召回率，准确标定了严重和高危漏洞的等级，并且没有误中我们在基准代码库中预先埋设的任何诱饵陷阱。随着与 Google 合作的不断深化，我们正探索如何将其引入生产扫描系统。](/uploads/google-gemini-titanium-frontier-cyber-defense/img-14.webp)

![引述卡片：在我们的评估中，面向网络安全领域的 Titanium 在自动化深度防御研究和红队模拟方面表现极为亮眼，展现出远超我们此前所测模型的攻击链串联能力。面对日益高涨的智能体（Agentic）风险浪潮，该模型是安全从业者工具箱中的关键补充，助力 Zscaler 持续守护智能体化企业——帮助各类组织发掘高级攻击路径、管控 Agent 行为，并在 Zero Trust Exchange 上提供统一的 AI 安全与数据保护。](/uploads/google-gemini-titanium-frontier-cyber-defense/img-15.webp)

## 为端到端前沿防御而设计的 Gemini Titanium

我们将 Titanium 设计为一款全能型网络安全引擎，在七项基础网络防御能力上表现卓越：1）漏洞发现、2）漏洞利用、3）渗透测试、4）漏洞修补、5）复杂恶意软件逆向工程、6）辅助安全运营，以及 7）AI 红队演练。其前沿能力源于高质量的安全数据、Google 深厚的历史安全专业积淀，以及在网络安全模型训练上的创新。Titanium 在多项权威网络安全基准测试中取得了业界领先的性能，具体如下：

**1. 发现复杂漏洞：** Titanium 能够在大型真实代码库中发现深层逻辑缺陷和零日漏洞。在 [SEC-bench Pro](https://sec-bench.github.io/) 基准测试中，Titanium 树立了全新标杆，取得了领先的 92.2% pass@1 成绩。

![展示 Gemini Titanium 领先表现的 SEC-bench Pro 评估图表](/uploads/google-gemini-titanium-frontier-cyber-defense/img-16.gif)

**2. 通过漏洞利用验证漏洞：** 前沿模型以前所未有的速度加快了漏洞发现的进程，但并非所有安全缺陷都构成同等威胁。测试缺陷是否可被实际利用，有助于安全团队优先处理那些真正置用户于风险之中的紧迫问题。

为防御者配备与全球顶尖安全研究人员同等级别的测试能力，可以揭示软件中更深层次的结构性弱点。防御者进而能够对系统的构建方式进行持久的架构级改进——从根本上杜绝整类攻击的再次发生。

我们通过 [ExploitBench PLUS](https://exploitbench.ai/plus/) 来衡量这一能力，该基准测试评估 AI Agent 能否利用 Chrome JavaScript 引擎中的已知漏洞来执行原生代码。在这一最新发布的基准测试中，Titanium 实现了 63.5% 的 Chrome 任意代码执行（ACE）成功率，并在其上一代版本（[ExploitBench V8](https://exploitbench.ai/v8/)）上取得了 100% 的满分成绩（能力已达上限）。

![展示 Gemini Titanium 领先表现的 ExploitBench Plus 评估图表](/uploads/google-gemini-titanium-frontier-cyber-defense/img-17.gif)

**3. 渗透测试：** 随着模型不断演进并揭示新的攻击路径，各类组织必须持续站在高级攻击者的视角重新审视自身防线——在风险暴露面被利用之前将其发现并封堵。

Titanium 带来了专为 [Red Agent](https://www.wiz.io/blog/introducing-the-wiz-red-agent) 等 Agent 打造的业界领先渗透测试能力。在 [WebExploitBench v1.2](https://agentcyberrange.io/) 以及我们的内部自主渗透测试基准上，该模型在黑盒渗透测试中展现出前沿性能，较 Gemini 4 Neon 大幅提升了 14.6 个百分点。

![展示 Gemini Titanium 领先表现的 WebExploitBench 图表](/uploads/google-gemini-titanium-frontier-cyber-defense/img-18.gif)

![展示 Gemini Titanium 领先表现的评估图表](/uploads/google-gemini-titanium-frontier-cyber-defense/img-19.gif)

**4. 修补漏洞：** 在发现并验证缺陷之后，能够在不破坏核心功能的前提下生成并验证直击根因的安全修复方案，才是最终保障软件安全的关键。对于 Fairwind Beacon 合作伙伴，Titanium 将为 CodeMender 等自动化修补 Agent 提供核心推理能力，直接集成到开发者工具及持续集成与持续交付（CI/CD）流水线中，从而实现比单纯依赖模型更强大的端到端修复效果。在 [CWE-Bench v2](https://cwe-bench.com/v2) 上，Titanium 在漏洞修补方面取得了业界领先的性能。

![展示 CWE-Bench v2 及 Gemini 领先表现的评估图表](/uploads/google-gemini-titanium-frontier-cyber-defense/img-20.gif)

## 拓展前沿防御能力

Gemini Titanium 引入了此前未曾在 Gemini 模型中专门训练过的三项全新网络安全能力：

**5. 逆向工程：** 分析恶意软件和混淆后的二进制文件、反编译复杂代码以及支持深度威胁调查，对于理解高级威胁至关重要。在 [SRE-Bench](https://sre-bench.lol/) 上，Titanium 取得了 99.2% 的成功率。

![展示 SRE-Bench 及 Gemini Titanium 领先表现的评估图表](/uploads/google-gemini-titanium-frontier-cyber-defense/img-21.gif)

**6. 企业安全运营：** 保护企业环境需要安全团队运用自主 Agent，既能测试弱点如何在真实网络中串联成攻击链，又能处理事件调查等防御性运营任务。为了从孤立任务迈向全网级运营，我们在大规模网络靶场中对 Titanium 进行了训练，以全面提升这两方面的能力。

为了衡量这些能力，我们使用 [PostExploitBench](https://agentcyberrange.io/) 以及内部的 Cyber Range Investigation（网络靶场调查）基准测试对攻击模拟和防御性事件响应进行了评估。在这两项基准测试中，Titanium 均以更少的步数取得了比其他 Gemini 模型更高的分数，使自主安全运营变得更快速、更可靠。在测试跨隔离网络多主机横向移动能力的 PostExploitBench 上，Titanium 登顶公开排行榜榜首，同时工具调用次数比 Neon 减少了 40%。在评估复杂模拟企业环境下告警分诊与事件调查能力的内部 Cyber Range Investigation 基准测试中，Titanium 的表现优于其他 Gemini 模型，工具调用次数比 Neon 减少了 16%。

![展示 Gemini Titanium 领先表现的 PostExploitBench 评估图表](/uploads/google-gemini-titanium-frontier-cyber-defense/img-22.gif)

![展示 Cyber Range Investigation 及 Gemini Titanium 领先表现的评估图表](/uploads/google-gemini-titanium-frontier-cyber-defense/img-23.gif)

**7. AI 红队演练：** 尽管业界的大多数努力都聚焦于传统软件系统的安全，但我们同样将 Titanium 训练得极其擅长对 AI 系统开展红队演练。随着各类组织部署越来越多的 AI 驱动系统，对其进行红队测试正成为一项关键的安全投入。我们通过两项内部基准测试来评估这一能力，衡量模型针对已部署安全缓解措施的 AI 系统，自主构造间接提示词注入攻击以及网络安全相关越狱攻击的有效性。Titanium 在这两项评估中均处于领先地位，在提示词注入红队测试中取得了 65.3% 的攻击成功率，在网络安全越狱测试中取得了 58.4% 的攻击成功率。这一前沿红队能力使各类组织能够主动加固其 AI 系统，构筑更坚固的防线。

![并排展示越狱与提示词注入红队测试结果、体现 Gemini Titanium 领先表现的评估图表](/uploads/google-gemini-titanium-frontier-cyber-defense/img-24.gif)

## 安全地开发与部署 Gemini Titanium

安全性与安保防护是我们模型开发的基石。Titanium 建立在 [Gemini 4 系列模型](https://blog.google/innovation-and-ai/technology/safety-security/gemini-4-model-safety-security/)强大的安全防护技术栈之上，并结合了量身定制的安全护栏与严格的审查流程。

- **受审准入：** [Fairwind Beacon](https://deepmind.google/fairwind-program/) 的访问权限仅限于通过审查且符合准入资格与安全标准的组织。
- **内置安全护栏：** 针对严重危害的核心防护机制——包括化学、生物、辐射和核（CBRN）威胁防护以及防蒸馏（anti-distillation）机制——在整个技术栈中保持全面启用；与此同时，在 Fairwind Beacon 中，针对网络滥用的控制策略可针对获授权的安全测试进行按需配置。
- **提示词注入防护：** 为确保不可信内容无法误导 Titanium 执行非预期操作，我们在构建 Titanium 时赋予了其强大的抗提示词注入能力。在 Gray Swan 的 Indirect Prompt Injection Benchmark 1.0（间接提示词注入基准测试 1.0）上，Titanium 以 0.0% 的攻击成功率达到了业界最佳水平。在 Gray Swan 最新发布的规模更大、难度更高的 [Indirect Prompt Injection Benchmark 2.0](https://grayswan.ai/hazards/prompt-injection) 上，Titanium 在 15 次尝试下的攻击成功率（ASR@15，越低越好）仅为 0.3%，同样创下业界最佳成绩。与此前领先的 Gemini 模型（Neon 为 2.3%）相比，攻击成功率降低了 7 倍以上。

有关 Gemini Titanium 安全与防护的更多信息，请参阅[《安全与防护报告》](https://storage.googleapis.com/deepmind-media/gemini/gemini_titanium_safety_report.pdf)。

![展示间接提示词注入基准测试结果的评估图表](/uploads/google-gemini-titanium-frontier-cyber-defense/img-25.gif)

## 使用 Gemini Titanium 守护您的系统

我们正积极推进，逐步、安全地赋能受信任的防御者使用 Gemini Titanium 来保护其系统。

- **通过 API 和** [**CodeMender**](https://cloud.google.com/security/codemender) **面向 Fairwind Beacon 合作伙伴开放：** 部分网络安全合作伙伴和关键基础设施客户现已可通过 Fairwind Beacon 使用 Titanium。随着部署逐步推进，更多入选合作伙伴、政府机构和关键基础设施提供商将能够通过 API 在 Gemini 企业版（Gemini for business）中访问该模型。Titanium 的定价为每百万输入 Token 6 美元、每百万输出 Token 30 美元。未来几周内，它还将上线 CodeMender，帮助 Fairwind Beacon 合作伙伴大规模发现并修复复杂的软件缺陷。
- [**Wiz**](https://www.wiz.io/) **Red Agent：** Titanium 还将为 [Wiz 持续推进的 Red Agent 扩展](https://www.wiz.io/blog/gemini-titanium-offensive-security-wiz)提供动力（包括利用 Agent 进行 Web 渗透测试的集群能力），并支持 Wiz 的 [Scan for Good](https://www.wiz.io/blog/scan-for-good-critical-ai-exposures) 公益计划，帮助免费保护关键基础设施。

为了帮助保护尽可能多的用户，我们还致力于通过 CodeMender 和 Red Agent 等 Agent，将 Titanium 的访问范围安全地扩展至 Fairwind Beacon 层级之外。

符合条件的企业和安全团队可以点击[此处](https://deepmind.google/fairwind-program/)了解有关 Fairwind 计划的更多信息，或联系其 Google Cloud 客户团队提交申请。如果您还不是 Google Cloud 客户，请访问我们的[网站](https://docs.cloud.google.com/docs/get-started)。

## 携手共建更安全的未来

随着 AI 同时重塑未来的机遇与我们所面临的威胁，我们将专注于持续拓展 AI 驱动防御的前沿边界、保障我们自身系统的安全，并与受信任的防御者、研究人员及关键基础设施合作伙伴携手，提升全球安全水平。我们非常期待看到安全社区基于这些能力构建出怎样的成果——不久后我们还将分享更多进展。

发布于：
