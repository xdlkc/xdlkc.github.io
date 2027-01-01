---
title: "前沿 SFT 配方：让 SFT 再次伟大"
date: 2026-12-27 19:50:00
kind: repost
categories:
  - 转载
tags:
  - "中文翻译"
  - "AI"
  - "SFT"
  - "后训练"
  - "智能体"
  - "Shuyao Xu"
author: "Shuyao Xu"
source_name: "Shuyao Xu"
original_url: https://timxsy.com/blog/frontier-sft/
original_title: "Frontier SFT Recipe: Make SFT Great Again"
canonical_original: true
cover: /uploads/shuyao-xu-frontier-sft-recipe/cover.jpg
audio: /uploads/shuyao-xu-frontier-sft-recipe/audio.mp3
audio_mode: podcast
audio_duration: "07:10"
---

> 中文翻译（由 agy 译制）｜原作者：Shuyao Xu｜来源：Shuyao Xu 个人博客（2026-12-09 发布，2026-12-27 更新）｜原文标题：Frontier SFT Recipe: Make SFT Great Again｜原文：<https://timxsy.com/blog/frontier-sft/>

![封面：SFT 用了哪些数据？](/uploads/shuyao-xu-frontier-sft-recipe/cover.jpg)

*一份实用的 SFT 数据指南：如何构建兼顾可验证性与真实性的任务，如何挑选值得用于训练的采样轨迹（rollout），提示蒸馏（hint distillation）如何运作，以及一套完整的训练配方是什么样的。*


**一分钟看懂本文（原文开头动画的关键帧）**

![一分钟看懂本文 · 第 1 帧](/uploads/shuyao-xu-frontier-sft-recipe/film01-intro.png)

![一分钟看懂本文 · 第 2 帧](/uploads/shuyao-xu-frontier-sft-recipe/film02-user-queries.png)

![一分钟看懂本文 · 第 3 帧](/uploads/shuyao-xu-frontier-sft-recipe/film03-no-queries.png)

![一分钟看懂本文 · 第 4 帧](/uploads/shuyao-xu-frontier-sft-recipe/film04-curated-fill.png)

![一分钟看懂本文 · 第 5 帧](/uploads/shuyao-xu-frontier-sft-recipe/film05-rollout-wrong.png)

![一分钟看懂本文 · 第 6 帧](/uploads/shuyao-xu-frontier-sft-recipe/film06-teacher.png)

![一分钟看懂本文 · 第 7 帧](/uploads/shuyao-xu-frontier-sft-recipe/film07-rejection.png)

![一分钟看懂本文 · 第 8 帧](/uploads/shuyao-xu-frontier-sft-recipe/film08-hint.png)

![一分钟看懂本文 · 第 9 帧](/uploads/shuyao-xu-frontier-sft-recipe/film09-pipeline.png)

![一分钟看懂本文 · 第 10 帧](/uploads/shuyao-xu-frontier-sft-recipe/film10-unfamiliar-tokens.png)

![一分钟看懂本文 · 第 11 帧](/uploads/shuyao-xu-frontier-sft-recipe/film11-gain-tradeoff.png)

![一分钟看懂本文 · 第 12 帧](/uploads/shuyao-xu-frontier-sft-recipe/film12-svg-recipe.png)

![一分钟看懂本文 · 第 13 帧](/uploads/shuyao-xu-frontier-sft-recipe/film13-merge.png)

![一分钟看懂本文 · 第 14 帧](/uploads/shuyao-xu-frontier-sft-recipe/film14-skills-together.png)


**一分钟速览本文**

- **01 任务覆盖。** 任务应当贴近用户的真实需求。专门构建的任务用于补充缺失的内容，并提供可验证的目标。
- **02 轨迹质量。** 我们在推理阶段投入更多算力，以获取优于模型自身生成水平的轨迹。
- **03 策略对比。** 不同策略在收益大小以及轨迹保持同策略（on-policy）的程度上各有差异。
- **04 案例研究。** 一套面向 SVG 的 SFT 配方，从最初的任务收集到让模型在自身的采样轨迹上训练。
- **05 最终的统一模型。** 将各个领域的数据合并到一次 SFT 训练中，让各项技能协同发挥作用。

在优质轨迹上进行下一词元预测（next-token prediction），是后训练中最重要的环节。

SFT 迎来了回归。Ricursive 报告称，Ripple-65B 在 SFT 结束时就已经是一个强大的编程智能体 [[1]](#ref-ripple "Ripple-65B Preview")。阶跃星辰的张祥雨曾表示，在一些长程智能体任务上，收益来自轨迹本身 [[2]](#ref-zhang-talk "Report on Zhang Xiangyu's Tsinghua conversation")。只要把 SFT 做好，就足以训练出最顶尖的开源模型之一，即便它与闭源前沿模型相比可能仍有差距。

构建 SFT 数据主要有两个考量。第一是**任务覆盖**，因为模型应当在用户实际会带来的各类任务上进行训练。第二是**轨迹质量**，因为只有当轨迹优于模型现有的生成结果时，模型才会获得提升。本文将依次探讨这两点，随后将它们结合起来，呈现一套单一领域的训练配方以及最终的多领域合并方案。

<span id="coverage"></span>
## 1 任务覆盖

<span id="ideal"></span>
### 1.1 理想情况是用户查询的样本

理想情况下，SFT 任务应当是用户查询的独立同分布（i.i.d.）样本。这样一来，模型在训练时所见的任务分布就与实际使用中遇到的一致。用户查询既能告诉我们人们想要什么，也能告诉我们他们会如何提出请求。

但在实践中，用户查询存在两个问题，每个问题都需要用一种不同类型的专门构建任务来解决（图 1）。

1. **数量不够多。** 假设我们想让模型画出更好的 SVG。如果目前很少有用户要求生成 SVG，数据飞轮就还没有转起来，手头已有的查询也只覆盖了少数几种画作。因此，我们使用**逆向生成**来扩充更多看似真实用户发送的查询（[第 1.2 节](#curated)）。
2. **难以验证。** 对于“帮我画一个可爱的图标”这样的需求，很难断定哪个回答最好，因此我们无法可靠地挑选出优质的采样轨迹用于训练。为此，我们加入了**设计任务**——在编写这类任务时，我们就确保了其结果易于验证（[第 1.3 节](#verifiability)）。


*图 1 · 用户提问*

![图 1 · 用户提问](/uploads/shuyao-xu-frontier-sft-recipe/fig01-tasks-user-queries.png)

*图 1 · 反向生成*

![图 1 · 反向生成](/uploads/shuyao-xu-frontier-sft-recipe/fig01-tasks-reverse-generation.png)

*图 1 · 设计任务*

![图 1 · 设计任务](/uploads/shuyao-xu-frontier-sft-recipe/fig01-tasks-designed-tasks.png)


**任务的三种来源**

逆向生成填补了现有用户查询稀少的区域。设计任务易于验证，其中一部分会落在用户日常请求的范围之外。

**分布示意图，真实示例** 用户查询来自 [WildChat](https://huggingface.co/datasets/allenai/WildChat-1M)，画作与逆向生成的查询由 Kimi K3.2 Flash 生成

**图 1。** 图中的每个点代表一个任务，相似的任务彼此靠近。阴影区域代表用户实际会提出的需求范围。选择一种来源，即可查看其任务分布以及其中一个任务的构建过程。

<span id="curated"></span>
### 1.2 逆向生成

逆向生成能为我们提供更多形似真实用户查询的任务。这些新查询以真实查询的风格，覆盖了现有用户尚未问及的内容。我们的做法是从结果出发，反推回查询。

1. **收集高质量的交付物**，即用户会需要、但现有用户查询尚未覆盖的成果，例如其他主题的 SVG。
2. **向 LLM 展示一份交付物和几条真实的用户查询。** 交付物决定了新查询要请求的内容，而真实用户查询展示了用户的提问方式。
3. **让 LLM 写出对应的查询**，即用户为了获取这份交付物会发送的那句输入。

加入真实查询作为参考，能让新生成的查询更贴近用户的真实写法。在我们的实验中，如果只要求 LLM 模仿用户口吻来写，生成查询的长度中位数为 36 个词；而当它同时看到真实用户查询时，中位数降到了 26 个词。此外，在后续评判采样轨迹或编写提示（hint）时，这份交付物依然可以作为有用的参考。

<span id="verifiability"></span>
### 1.3 设计任务

逆向生成的查询仍然是开放式的，因此同样难以验证。设计任务正是为了解决这一问题。一个任务是否容易验证，主要取决于它有多**具体**——也就是它对我们期望的结果规定得有多详细。因此，我们会把设计任务写得更加具体，用**真实性**来换取**可验证性**。

- **任务越具体，就越容易验证**，因为有更多细节可供核对结果。具体的查询往往也能引导出更好的轨迹。例如，当查询描述得更具体时，同一个模型通常能画出更好的作品。
- **任务越具体，真实性就越低**，因为用户很少会精确交代结果应该是什么样。例如，BrowseComp 的作者指出，该基准中易于验证的问题省去了真实查询中的诸多挑战，比如撰写长篇回答以及消解歧义 [[3]](#ref-browsecomp "BrowseComp")。

设计这类任务通常有两种方式（图 2）。

1. **提供标准参考（oracle）。** 任务中直接包含确切的目标结果，要求模型将其复现出来，我们通过比对两者来进行验证。在 ProgramBench 中，标准参考是一个已编译的程序，模型必须编写出行为与之相同的源代码 [[4]](#ref-programbench "ProgramBench")。
2. **提供规格说明（spec）。** 任务列出结果需要满足的各项条件，我们逐一验证每项要求。在 Vibe Code Bench 中，模型根据规格说明构建一个 Web 应用，随后由浏览器智能体对部署好的应用进行测试 [[5]](#ref-vibecode "Vibe Code Bench")。

用户查询和逆向生成的查询通常只给出一个简单的请求（request）。许多结果都可能算好，因此最终我们不得不评判哪一个更胜一筹。例如，在 Code Arena 中，人们会在两个构建结果之间投票选出更好的那一个 [[6]](#ref-codearena "Code Arena")。


![图 2](/uploads/shuyao-xu-frontier-sft-recipe/fig02-specificity.png)


**三种具体程度**

前两种属于设计任务，最后一种是用户的真实问法。

**真实画作** Kimi Code 中的 Kimi K3.2 Flash，高推理强度

**图 2。** 标准参考（oracle）是我们已有的一幅画作。规格说明（spec）列出了这幅画的各项细节，而请求（request）只点明了主题。

设计任务还能让我们针对特定技能进行训练，并控制任务难度。例如，专家可以编写一道高难度谜题，脚本也可以批量生成自带答案的任务。

只要模型从设计任务中学到的能力可以泛化到用户的真实需求上，设计任务就可以在数据中占据很大比重。我的直觉是可以泛化的。例如，假设在我们的混合配方中，30% 的任务是用户查询，70% 是设计任务，那么大多数任务都会比用户平时写得更具体，但模型在简短、模糊的查询上依然应该会有所进步。对于视觉编程（visual coding）而言，这一配比也是一个合理的起点。我们之所以在配比中保留用户查询，是因为这种泛化并非绝对有保障。

<span id="diversify"></span>
### 1.4 让上下文的其余部分多样化

任务只是模型所见内容的一部分。系统提示词（system prompt）、工具定义（tool schema）和运行框架（harness）同样处于上下文中。如果所有的 SVG 轨迹都来自同一个运行框架，那么模型在另一个框架中可能就会画得很差，即便它在其他任务上两个框架都用过。因此，我们需要**在每个领域内部**实现数据的多样化。

1. **查询。** 如果查询缺乏变化，可以用 LLM 以不同角色（persona）的口吻对其进行改写，同时保持核心需求不变。
2. **系统提示词。** 改变模型获得的指导程度。例如，在包含和不包含“检查结果”这一明确指令的条件下分别收集采样轨迹。
3. **工具定义。** 为同一个工具设置不同的名称、参数和描述。
4. **运行框架。** 在不同的运行框架中让模型执行同类型的任务。每个运行框架都会改变模型拥有哪些工具、如何调用这些工具，以及能收到什么样的反馈（图 3）。

Qwen3-Coder-Next 发现，在数据预算固定的情况下，更丰富的工具调用模板能够提升 SWE-bench Verified 的得分 [[7]](#ref-coder-next "Qwen3-Coder-Next technical report")。


*图 3 · Kimi Code*

![图 3 · Kimi Code](/uploads/shuyao-xu-frontier-sft-recipe/fig03-harness-kimi-code.png)

*图 3 · Claude Code*

![图 3 · Claude Code](/uploads/shuyao-xu-frontier-sft-recipe/fig03-harness-claude-code.png)

*图 3 · Codex*

![图 3 · Codex](/uploads/shuyao-xu-frontier-sft-recipe/fig03-harness-codex.png)

*图 3 · OpenHands*

![图 3 · OpenHands](/uploads/shuyao-xu-frontier-sft-recipe/fig03-harness-openhands.png)

*图 3 · OpenCode*

![图 3 · OpenCode](/uploads/shuyao-xu-frontier-sft-recipe/fig03-harness-opencode.png)

*图 3 · Pi*

![图 3 · Pi](/uploads/shuyao-xu-frontier-sft-recipe/fig03-harness-pi.png)

*图 3 · 对话*

![图 3 · 对话](/uploads/shuyao-xu-frontier-sft-recipe/fig03-harness-chat.png)


**不同运行框架中的同一步骤**

模型每次编写的都是同一幅画，但采用了不同的格式。

**简化自各运行框架** 画作由 Kimi K3.2 Flash 在 Kimi Code 中生成

**图 3。** 在配备工具的情况下，模型编写画作代码并将其渲染出来，部分运行框架随后还会把图像展示给模型。而纯对话模式则不会返回任何内容。


<span id="quality"></span>
## 2 轨迹质量

基本原则是用推理时算力换取更好的模型。我们投入比单次 rollout 更多的算力，换来一条更好的轨迹；随后训练模型直接写出这条轨迹。

关键挑战在于让轨迹保持**同策略（on-policy）**。在 SFT 中，我们将提示词和回复拼接在一起。如果在给定该提示词的情况下，模型对这段回复感到陌生，那么数据就是异策略（off-policy）的。当回复是由另一个模型写出的，或是由我们自己的模型在额外引导下写出、但随后去除了这些引导时，就会出现这种情况。本节介绍的四种策略在两个维度上有所不同：一是它们对轨迹的提升幅度，我称之为收益（gain）；二是轨迹能在多大程度上保持同策略（图 4）。


![图 4](/uploads/shuyao-xu-frontier-sft-recipe/fig04-four-ways.png)


**获取更好轨迹的四种方式**

单次 rollout 往往会出点差错。每种策略将额外算力花在不同的地方。

**真实绘图** Kimi K3.2 Flash，以 Claude Opus 5.6 为教师模型

**图 4.** 单次 rollout 与四种策略各自对“生成一幅鹈鹕骑自行车的 SVG”的回答。每幅绘图都会检查车座、脚踏板等六个部位（图 5）。其中流水线策略以未通过这些检查的草稿作为起点。

<span id="teacher"></span>
### 2.1 蒸馏更强的教师模型

如果有更强的模型可用，对其进行蒸馏是追赶能力差距的默认做法。我们让最强的开源模型在我们的任务上进行 rollout，并用生成的轨迹进行训练。例如，Inkling 2 Small 的大部分训练轨迹都采样自更早的模型，其中包括 Kimi K3 [[8]](#ref-inkling2 "Introducing Inkling 2 Small, Thinking Machines")。

这种策略通常收益最大，也最省心。因为我们信任教师模型，只需轻度过滤就够了。我们剔除过长或重复的 rollout，以及因基础设施故障导致轨迹不再合理的 rollout。

由于这些轨迹出自另一个模型，它们起初是异策略的。但在规模足够大时，这就不那么重要了。只要数据足够多，学生模型就会逼近教师模型的分布，教师模型的回复对它来说也会变得熟悉。主要的上限在于教师模型本身，因为单靠这种策略无法让学生模型比教师模型走得远太多。

<span id="rejection"></span>
### 2.2 拒绝采样

如果没有更强的教师模型，我们可以对自己的模型进行多次采样，保留其中最好的 rollout。我们用这些数据训练模型，再用新的检查点重复这一过程。例如，GLM-4.5 就用其经过 RL 训练的模型重新生成智能体轨迹，用于新一轮 SFT [[9]](#ref-glm45 "GLM-4.5 technical report")。这些轨迹是同策略的，因为模型针对我们训练时所用的同一提示词写出了它们。不过每一轮的收益较小，因为这些轨迹的质量上限也就是模型自身最好的 rollout。

这种方法的效果取决于两件事：模型本身做对该任务的频率有多高，以及我们挑出优质 rollout 的能力有多强。

第一点决定了成本（图 5）。在我们的例子中，40 幅绘图里有 8 幅各个部位都画对了。如果成功率只有五十分之一，我们就需要采样几百次 rollout 才能收集到寥寥几个合格样本。


![图 5](/uploads/shuyao-xu-frontier-sft-recipe/fig05-keeping-best.png)


**保留最佳 rollout**

只有当每个部位都正确时，一幅绘图才会被保留下来。这些绘图中大多数失败的原因是鹈鹕挡住了车座。

**真实 rollout** Kimi Code 中的 Kimi K3.2 Flash，高推理强度

**图 5.** “生成一幅鹈鹕骑自行车的 SVG”的 40 次 rollout。只有当两个 VLM 评判器一致认可时，某个部位才算正确。图中数字统计了画对各个部位的绘图数量。选择一幅绘图即可查看其判定结果，以及模型在看到渲染图像时的思考内容。关闭某项检查可查看产出率如何变化。

第二点决定了收益，因为所有收益都来自筛选本身。因此，拒绝采样在易于验证的任务上效果最好（[第 1.3 节](#verifiability)）。

大部分工作都花在过滤上，而且每类任务都需要各自的过滤器。根据数据规模的不同，我们可以使用启发式规则、LLM 调用、智能体评判器或人工介入。检查既可以针对轨迹，也可以针对结果（表 1）。合适的结果检查方式取决于任务有多具体。有了参考真值（oracle），我们可以直接测试结果；有了规格说明（spec），我们可以编写评分标准（rubric）；如果只有请求（request），我们往往只能对结果进行成对比较。

**验证 rollout 的方法**

在针对结果的检查中，越靠下的方法越适用于不够具体的任务，给出的判定确定性也越低。

| 检查方式 | 工作原理 | 适用场景 | 示例 |
| --- | --- | --- | --- |
| 分组：轨迹 | | | |
| 规则或 LLM 评判器 | 剔除过长、自我重复，或未对结果进行测试就直接结束的 rollout。 | 所有任务的第一道初筛。在有强大教师模型时，这一步往往就足够了。它无法判断结果本身是否正确。 | Nemotron 3 Ultra [[10]](#ref-nem3ultra "Nemotron 3 Ultra technical report")；INTELLECT-4 [[11]](#ref-intellect4 "INTELLECT-4 technical report") |
| 分组：结果 | | | |
| 测试与规则 | 运行单元测试、与参考真值（oracle）比对，或检查页面能否正常加载等基础项。 | 有标准答案的任务，如算法竞赛和软件工程。对于其他任务，它们只能筛出明显损坏的结果。 | SWE-Bench Pro [[12]](#ref-swepro "SWE-Bench Pro")；Terminal-Bench [[13]](#ref-terminal "Terminal-Bench")；ProgramBench [[4]](#ref-programbench "ProgramBench") |
| 评分标准（Rubric） | 按照标准对单个结果逐一打分（单点评估，pointwise），或依据标准对两个结果进行比较（成对比较，pairwise）。 | 专家能够写明优质结果所需条件的开放式任务，如报告和应用开发。为每个任务编写评分标准的成本很高。 | HealthBench [[14]](#ref-healthbench "HealthBench")；AA-Briefcase [[15]](#ref-briefcase "AA-Briefcase, Artificial Analysis") |
| 无评分标准的成对比较 | 查看两个结果，挑出更好的那一个。 | 存在多种优秀答案、且质量在一定程度上取决于审美品味的开放任务，如网页、绘图和幻灯片。它只能给出相对排序，因此胜出者仍可能很差。 | Code Arena [[6]](#ref-codearena "Code Arena")；GDPval [[16]](#ref-gdpval "GDPval") |

**表 1.** 四类检查方式。使用评分标准或进行对比评估的评判者既可以是人，也可以是模型。

在实践中，我们会组合使用这些检查，并优先运行成本较低的检查。

1. **按轨迹过滤。** 我们剔除明显损坏的 rollout，同时排查作弊行为，因为有些 rollout 可能在没有真正完成任务的情况下通过测试。例如，INTELLECT-4 会同时针对作弊和重复进行过滤 [[11]](#ref-intellect4 "INTELLECT-4 technical report")。
2. **按结果过滤。** 我们剔除未能通过测试、规则或评分标准的结果，例如图 5 中的六项检查。这样一来，有缺陷的结果就不会在后续的比较中胜出。
3. **对其余结果排序。** 无论是否附带评分标准，通过成对比较从剩下的结果中挑出最优者。

对于视觉任务，评判者必须能看到实际效果，因此我们会先将 SVG 渲染出来或将网站部署上线。

如果我们将拒绝采样反复迭代很多轮，它就会变得接近 RL。

<span id="hints"></span>
### 2.3 提示蒸馏

当模型很少展现出某种行为时，我们可以直接要求它这么做。我们在系统提示词中加入一条提示（hint），或者在特定对话轮次注入一条提醒，并在训练前将该提示移除。这种方法也被称为上下文蒸馏（context distillation）。MiniMax 称之为提示词蒸馏（prompt distillation），并在其应用开发数据中删去了部分引导信息 [[17]](#ref-m2 "MiniMax-M2 series technical report")。

一条好的提示往往来自参考样本。对于逆向生成的任务，提示可以是原始交付物中模型容易遗漏的某个细节；对于编程任务，提示可以指出模型频频踩中的陷阱。

借助提示，我们无需成倍增加采样次数就能获得优质轨迹。然而，一旦去掉提示，即便每一个 token 都是我们自己的模型写出来的，这条轨迹也变成了异策略的。提示越具体，替模型做出的决策就越多，而留下的提示词根本无法解释这些决策的来源（图 6）。张祥雨指出，提示太多会让模型变懒，提示太少模型又做不出任务 [[2]](#ref-zhang-talk "Report on Zhang Xiangyu's Tsinghua conversation")。


*图 6 · 无提示 · 采样*

![图 6 · 无提示 · 采样](/uploads/shuyao-xu-frontier-sft-recipe/fig06-hint-no-hint-rollout.png)

*图 6 · 无提示 · 训练样本*

![图 6 · 无提示 · 训练样本](/uploads/shuyao-xu-frontier-sft-recipe/fig06-hint-no-hint-training.png)

*图 6 · 轻微 · 采样*

![图 6 · 轻微 · 采样](/uploads/shuyao-xu-frontier-sft-recipe/fig06-hint-light-rollout.png)

*图 6 · 轻微 · 训练样本*

![图 6 · 轻微 · 训练样本](/uploads/shuyao-xu-frontier-sft-recipe/fig06-hint-light-training.png)

*图 6 · 具体 · 采样*

![图 6 · 具体 · 采样](/uploads/shuyao-xu-frontier-sft-recipe/fig06-hint-specific-rollout.png)

*图 6 · 具体 · 训练样本*

![图 6 · 具体 · 训练样本](/uploads/shuyao-xu-frontier-sft-recipe/fig06-hint-specific-training.png)

*图 6 · 详细 · 采样*

![图 6 · 详细 · 采样](/uploads/shuyao-xu-frontier-sft-recipe/fig06-hint-heavy-rollout.png)

*图 6 · 详细 · 训练样本*

![图 6 · 详细 · 训练样本](/uploads/shuyao-xu-frontier-sft-recipe/fig06-hint-heavy-training.png)


**移除提示后会发生什么**

直接点明错误的提示能让更多绘图在所有部位上都画对，但此时大多数训练样本都会引用提示词中已不再包含的内容。

**真实 rollout（经节选）** Kimi Code 中的 Kimi K3.2 Flash，高推理强度

**图 6.** 不同提示强度下各展示一次 rollout。切换到训练样本视图，即可查看移除提示后留下的内容。高亮文本指代了提示内容。引文均为模型自身的原话。柱状图统计了每种提示强度下的全部 40 次 rollout。

提示蒸馏得到的数据需要格外小心处理。我曾见过提示蒸馏在提升基准测试分数的同时，也教会了模型去引用用户从未给过的提示。我们应当针对这类泄露进行过滤，并人工抽查一部分样本，找出那些只有在提示存在时才讲得通的推理。过滤器还必须读取模型的思考过程（thinking）。在使用具体提示的实验中，40 次 rollout 里有 35 次在思考过程中引用了提示，而在回复中引用的次数为零。

当提示泄露难以过滤干净时，我们可以改把这些信息直接放进查询（query）里。在我们的实验中，详细的查询在 40 幅绘图中画对了 28 幅，相比之下简短查询只画对 8 幅，而带有具体提示时为 33 幅。没有任何 rollout 会引用额外提示，因为告知模型的所有信息都仍保留在提示词中。代价则是查询不再像真实用户发出的内容了。

<span id="pipelines"></span>
### 2.4 流水线合成数据

我们还可以围绕模型搭建一条流水线。流水线可以不断要求模型验证自己的工作、协同调用多个模型，或者运行专为某类任务设计的执行框架（harness）。这能产出比单次 rollout 更好的交付物。接下来我们有两种选择（图 7）。

1. **将运行过程转化为一条轨迹。** 我们将多次模型调用拼接成看似单次 rollout 的轨迹。原本是由流水线来决定何时检查、修改什么以及何时停止，现在模型却必须独自做出所有这些决策。这种数据偏离同策略太远，我通常会避免这种做法。
2. **仅在交付物上训练。** 我们将交付物加入中期训练（mid-training），即预训练与 SFT 之间的阶段。模型由此学习优秀的作品长什么样，同时也没有执行过程供其模仿。


![图 7](/uploads/shuyao-xu-frontier-sft-recipe/fig07-pipeline.png)


**利用流水线运行结果的两种方式**

同一次运行可以生成两种训练数据。

**真实运行记录（经节选）** Kimi Code 中的 Kimi K3.2 Flash，高推理强度

**图 7.** VLM 评判器负责检查绘图，随后通过一次新的 rollout 修复评判器发现的问题，如此循环直到每个部位都正确。我们在十幅未通过检查的绘图上运行了这条流水线：九幅经过一次修改后通过，这里展示的最后一幅则经过了两次修改。K3.2 Flash 还将这次运行过程改写成了一条完整轨迹。橙色标出了来自评判器的内容。

<span id="compare"></span>
## 3 策略对比

<span id="why"></span>
### 3.1 为什么同策略至关重要

模型自己写出的轨迹更容易被模型学习，张祥雨也指出了这一点 [[2]](#ref-zhang-talk "Report on Zhang Xiangyu's Tsinghua conversation")。让轨迹尽量保持接近同策略有三个原因。

1. **对模型的改动更小。** 我们期望的行为可能只占寥寥几个 token，但 SFT 损失函数通常会覆盖回复中的每一个 token。如果回复的其余部分对模型而言同样陌生，我们就会连带改变许多与目标行为无关的决策，从而损害其他能力。RL’s Razor 的研究发现，遗忘的程度取决于微调后的模型偏离基座模型有多远 [[18]](#ref-razor "RL's Razor")。
2. **行为的泛化性更好。** 我的直觉是，如果某个关键决策在模型可见的上下文中找不到依据，模型就学不会该在何时做出这一决策。它会将该行为死板地绑定到训练样本上，而在面对类似的查询时却表现不出这种行为。
3. **模型能学会从错误中恢复。** 在长程 rollout 中，模型会犯错并进入其他策略不会到达的状态。异策略轨迹中很少包含在这些状态下该如何应对的样本 [[19]](#ref-opd "On-Policy Distillation, Thinking Machines")。

<span id="tradeoff"></span>
### 3.2 收益与同策略程度之间的权衡

在没有更强教师模型的情况下，更大的收益通常意味着轨迹的同策略程度更低（图 8）。采用拒绝采样时，轨迹保持同策略，但模型进步缓慢；引入提示后，模型进步更快，但轨迹变成了异策略；流水线带来的收益与详细提示大致相当，而其轨迹偏离同策略的程度还要更甚。更强的教师模型是个例外，因为在数据量足够大时，学生模型会逼近教师模型的分布。


![图 8](/uploads/shuyao-xu-frontier-sft-recipe/fig08-gain-onpolicy.png)


**各策略的收益与同策略程度**

更强的教师模型能带来最大收益。在没有更强教师模型的情况下，收益越大通常意味着数据的同策略程度越低。

**Shuyao Xu** 图中位置反映我的个人经验

**图 8.** 箭头展示了随着学生模型拟合教师模型，教师模型的轨迹如何逐渐变得熟悉。提示涵盖了一个区间，从轻度提醒一直到详细指令。

因此，具体选择哪种策略，取决于我们是否拥有更强的教师模型，以及当前模型展现目标行为的频率。

- **如果有更强的教师模型，** 优先对其进行蒸馏。
- **如果模型有时已经能展现出目标行为，** 使用拒绝采样，并把精力花在评判器上。
- **如果目标行为很少出现，** 使用提示，尽量让提示保持轻度，并仔细检查数据。
- **如果只有靠流水线才能产出交付物，** 那就只用交付物进行训练。


<span id="case"></span>
## 4 案例研究

<span id="svg"></span>
### 4.1 单一领域：面向 SVG 的 SFT 配方

SVG 是一个很适合用来拆解演示的领域。一幅图形本身就是一个简短的文本文件，模型可以直接编写，渲染出来就能看出效果好坏。Simon Willison 的提示词“生成一幅鹈鹕骑自行车的 SVG”已经成为一个广受欢迎的非正式基准测试 [[20]](#ref-pelican "Pelicans on a bicycle, Simon Willison")。下面是我会采用的配方（图 9）。

1. **收集任务。** 我们先从现有的图标、Logo 和插画类用户请求入手，再基于其他主题的高质量 SVG 反向生成更多类似请求。同时，我们还会加入需要复现的目标图像作为设计任务，因为这类任务的结果很容易验证。
2. **向教师模型看齐。** 我们在普通对话和多种编程运行框架（harness）中对最强的开源模型进行采样（rollout）。随后通过轻量过滤，剔除无法渲染的文件以及始终未能完成的采样轨迹。
3. **借助拒绝采样进一步提升。** 我们切换到自己的模型检查点（checkpoint），并将生成的每幅图形渲染出来。对于图像复现类任务，我们将渲染结果与原图进行比对；对于其他请求，则由 VLM 评判模型成对比较图形的优劣，如果存在原始 SVG，还可以将其作为参考。
4. **针对罕见行为添加提示。** 例如，模型在渲染图形后，可能明明看到身体挡住了车座，却还是直接结束了任务。我们会在它写完文件后注入一条提醒，在训练前将该提醒移除，并过滤掉存在提示泄露的样本。
5. **基于新检查点迭代重复。** 一旦模型能够自主展现出该行为，我们就撤掉提示，重新回到拒绝采样。


*图 9 · 步骤 1*

![图 9 · 步骤 1](/uploads/shuyao-xu-frontier-sft-recipe/fig09-svg-step1.png)

*图 9 · 步骤 2*

![图 9 · 步骤 2](/uploads/shuyao-xu-frontier-sft-recipe/fig09-svg-step2.png)

*图 9 · 步骤 3*

![图 9 · 步骤 3](/uploads/shuyao-xu-frontier-sft-recipe/fig09-svg-step3.png)

*图 9 · 步骤 4*

![图 9 · 步骤 4](/uploads/shuyao-xu-frontier-sft-recipe/fig09-svg-step4.png)

*图 9 · 步骤 5*

![图 9 · 步骤 5](/uploads/shuyao-xu-frontier-sft-recipe/fig09-svg-step5.png)


**面向 SVG 的 SFT 配方**

每一步都采用与模型当前能力相匹配的策略。

**示意图** 配图来自本文的实验运行

**图 9.** 该配方的五个步骤。步骤 3 和步骤 4 会不断循环，直到模型不再需要提示为止。

如果一条负责检查并修复图形的流水线效果优于任何单次采样轨迹，我们就只将它最终生成的 SVG 加入中期训练（mid-training）。

<span id="merge"></span>
### 4.2 将多个领域合并到同一个模型中

SFT 合并的目标是得到一个能够将所有技能融会贯通的模型。我们将来自不同领域的轨迹混合在一起，进行联合训练。

数据预算取决于起始检查点。对于在自然文本上预训练的模型，中期训练至少需要从一万亿 token 的轨迹起步；而对于已经过充分中期训练的强模型，我认为 20B 到 200B token 的 SFT 数据就足够了。例如，Inkling 2 Small 先在约 320B token 的推理与智能体轨迹上进行中期训练，随后仅在其中最优质的 34B token 上进行训练 [[8]](#ref-inkling2 "Introducing Inkling 2 Small, Thinking Machines")。表 2 将它与其他技术报告中的数据放在一起进行了对比。

**近期智能体模型的中期训练与 SFT 数据预算**

Inkling 2 Small 先在大规模轨迹上进行中期训练，随后仅在其中最优质的数据上训练。其他模型对预算的分配方式各有不同。

| 模型 | 发布时间 | 阶段 | Token 数 | 数据构成 |
| --- | --- | --- | --- | --- |
| INTELLECT-4 | 2026 年 12 月 | SFT | 136B | 在一个以软件工程和搜索轨迹为主的 74B token 数据集上训练超过一轮 [[11]](#ref-intellect4 "INTELLECT-4 technical report") |
| Inkling 2 Small | 2026 年 11 月 | 中期训练，随后精选最优轨迹 | 320B → 34B | 主要采样自早期模型的推理与智能体轨迹，随后仅保留最高质量的智能体轨迹 [[8]](#ref-inkling2 "Introducing Inkling 2 Small, Thinking Machines") |
| Ripple-65B | 2026 年 11 月 | 中期训练，随后 SFT | 200B → 197B | 200B 中期训练数据，随后是 183B SFT 数据与 13.5B 长上下文 SFT 数据 [[1]](#ref-ripple "Ripple-65B Preview") |
| Qwen3-Coder-Next | 2026 年 3 月 | 中期训练 | > 600B | 约 600B token 的仓库级代码，外加来自 6 种运行框架的智能体轨迹 [[7]](#ref-coder-next "Qwen3-Coder-Next technical report") |
| Step 3.5 Flash | 2026 年 2 月 | SFT，第一阶段 | 7.2B | 871K 条样本，包含代码智能体、工具调用和搜索智能体轨迹 [[21]](#ref-step35 "Step 3.5 Flash technical report") |
| GLM-4.5 | 2025 年 8 月 | 中期训练 | 1.1T | 500B 仓库级代码、500B 合成推理数据，以及 100B 长上下文与智能体数据 [[9]](#ref-glm45 "GLM-4.5 technical report") |

**表 2.** 近期智能体模型公布的中期训练与 SFT 数据预算，按发布时间由近及远排列。中期训练建立在本身已包含代码与推理数据的预训练语料之上。

SFT 本身通常也分为多个阶段。在两阶段配方中，大部分数据会投入第一阶段；到了第二阶段，我们会为表现仍不满意的领域补充更多数据，同时混入少量其他领域的数据以防止灾难性遗忘（图 10）。恰当的配比来自实验探索，也来自不同团队之间的争论。


*图 10 · 阶段 1 结束后仍薄弱的领域：SVG*

![图 10 · 阶段 1 结束后仍薄弱的领域：SVG](/uploads/shuyao-xu-frontier-sft-recipe/fig10-stages-svg.png)

*图 10 · 阶段 1 结束后仍薄弱的领域：编程*

![图 10 · 阶段 1 结束后仍薄弱的领域：编程](/uploads/shuyao-xu-frontier-sft-recipe/fig10-stages-coding.png)

*图 10 · 阶段 1 结束后仍薄弱的领域：办公*

![图 10 · 阶段 1 结束后仍薄弱的领域：办公](/uploads/shuyao-xu-frontier-sft-recipe/fig10-stages-office.png)

*图 10 · 阶段 1 结束后仍薄弱的领域：搜索*

![图 10 · 阶段 1 结束后仍薄弱的领域：搜索](/uploads/shuyao-xu-frontier-sft-recipe/fig10-stages-search.png)

*图 10 · 阶段 1 结束后仍薄弱的领域：对话*

![图 10 · 阶段 1 结束后仍薄弱的领域：对话](/uploads/shuyao-xu-frontier-sft-recipe/fig10-stages-chat.png)


**两阶段 SFT 数据配比**

第一阶段承载了大部分数据；第二阶段针对薄弱领域补充数据，并保留少量其他各领域的数据。

**示意图** 宽度未按比例绘制

**图 10.** 各阶段的领域数据配比。选择第一阶段结束后仍然薄弱的领域，查看第二阶段的配比如何随之变化。

在合并训练时，常会出现两类问题。

**裂脑现象（Split brain）。** 分别训练出来的技能可能无法同时奏效，因为模型会遵循其训练数据中的模式。假设负责领域 A 的团队主要在运行框架 A 中收集采样轨迹，而负责领域 B 的团队使用运行框架 B。那么当模型在框架 A 中处理领域 B 的任务时，团队 B 训练出的行为就不会被激活（图 11）。一旦遇到同时需要这两种技能的任务，模型就只能发挥出其中一种。MiniMax 也观察到了类似的现象：一个在测试中表现优异的模型，在经历诸如更换运行框架这样的小改动后，表现会大幅下滑 [[22]](#ref-mm-aligning "Aligning to What?, MiniMax")。如[第 1.4 节](#diversify)所述，在每个领域内部提升多样性是主要的解决办法。我猜测异策略（off-policy）数据也会加剧这一问题。


*图 11 · 每个团队各用一种框架*

![图 11 · 每个团队各用一种框架](/uploads/shuyao-xu-frontier-sft-recipe/fig11-brain-one-harness.png)

*图 11 · 混用多种框架*

![图 11 · 混用多种框架](/uploads/shuyao-xu-frontier-sft-recipe/fig11-brain-mixed-harnesses.png)


**每个团队各用一套运行框架导致的裂脑现象**

在一种运行框架中训练出的技能，换到另一种框架中可能就不再显现。

**示意图** 使用按钮切换数据

**图 11.** 两个领域与两种运行框架。当每个团队各自使用一套框架时，四种组合中有两种完全没有数据。

**数据冲突。** 增加领域 A 的数据有时反而会拉低领域 B 的表现。假设某个团队编写的提示经常直接透露 bug 的成因；当我们移除提示后，留下的轨迹就会呈现出模型直接跳去修复问题的模式。这种习惯可能会迁移到其他本应先排查原因的领域中。

<span id="summary"></span>
## 5 总结

SFT 拥有庞大的设计空间，而且其中大部分目前仍依赖经验探索。不过跨领域来看，核心考量始终只有两点：第一，任务应当覆盖用户的真实需求，并在可验证性与真实性之间取得平衡；第二，训练轨迹应当优于模型自身原有的输出。我们通过在推理阶段投入更多算力来获得更优质的轨迹，而每种策略都在收益幅度与数据的同策略（on-policy）程度之间做权衡。

就我个人而言，我最好奇的是以下两个问题。

**泛化能力。** 模型从设计任务中学到的行为，能在多大程度上泛化到用户实际发送的请求上？我的直觉是，在具体明确的任务上进行训练同样有助于处理模糊笼统的请求，我很想知道这一规律在不同领域中究竟能成立到什么程度。

**高效引导。** 我们该如何教会模型在特定步骤采取不同的行动？人们往往很容易看出模型本该怎么做，甚至模型自身在事后回顾时也能有敏锐的洞察，但要把这种行为真正固化到模型权重中却困难得多。提示蒸馏（hint distillation）是最直接的途径，但由于所得轨迹属于异策略数据，它依然颇具挑战。我们近期的论文 [CDUP](https://timxsy.com/cdup/) 研究了这一问题的其中一个侧面：它从智能体自身的轨迹中提炼经验，并对极少有轨迹能够到达的步骤加大训练力度。

## 参考文献

<span id="ref-ripple"></span>1. Ripple-65B Preview. Ricursive Intelligence. 2026 年 11 月。[发布博文](https://www.ricursive.com/ripple)与[模型卡](https://huggingface.co/ricursiveAI/Ripple-65B-Preview)
<span id="ref-zhang-talk"></span>2. 阶跃星辰张祥雨清华开讲：代码是物理世界的一种表征，Loop 或能补上大模型的有效深度。AIBase，关于 2026 年 12 月 2 日张祥雨与吕凯风在清华大学交叉信息研究院对谈的报道。2026 年 12 月，中文。[news.aibase.com/zh/news/438047934428652247](https://news.aibase.com/zh/news/438047934428652247)
<span id="ref-browsecomp"></span>3. BrowseComp: A Simple Yet Challenging Benchmark for Browsing Agents. J. Wei, Z. Sun, S. Papay 等. arXiv:2504.12516，2025 年 4 月。[arxiv.org/abs/2504.12516](https://arxiv.org/abs/2504.12516)
<span id="ref-programbench"></span>4. ProgramBench: Can Language Models Rebuild Programs From Scratch? J. Yang, K. Lieret, J. Ma 等. arXiv:2605.03546，2026 年 5 月。[arxiv.org/abs/2605.03546](https://arxiv.org/abs/2605.03546)
<span id="ref-vibecode"></span>5. Vibe Code Bench: Evaluating AI Models on End-to-End Web Application Development. H. Tran, L. Nashold, R. Krishnan 等. arXiv:2603.04601，2026 年 3 月。[arxiv.org/abs/2603.04601](https://arxiv.org/abs/2603.04601)
<span id="ref-codearena"></span>6. Code Arena: WebDev Leaderboard. Arena. 访问于 2026 年 12 月。[arena.ai/leaderboard/code/webdev](https://arena.ai/leaderboard/code/webdev)
<span id="ref-coder-next"></span>7. Qwen3-Coder-Next Technical Report. Qwen 团队. arXiv:2603.00729，2026 年 3 月。[arxiv.org/abs/2603.00729](https://arxiv.org/abs/2603.00729)
<span id="ref-inkling2"></span>8. Introducing Inkling 2 Small. Thinking Machines Lab. 2026 年 11 月。[thinkingmachines.ai/news/inkling-2-small/](https://thinkingmachines.ai/news/inkling-2-small/)
<span id="ref-glm45"></span>9. GLM-4.5: Agentic, Reasoning, and Coding (ARC) Foundation Models. GLM-4.5 团队. arXiv:2508.06471，2025 年 8 月。[arxiv.org/abs/2508.06471](https://arxiv.org/abs/2508.06471)
<span id="ref-nem3ultra"></span>10. Nemotron 3 Ultra: Open, Efficient Mixture-of-Experts Hybrid Mamba-Transformer Model for Agentic Reasoning. NVIDIA. arXiv:2606.15007，2026 年 6 月。[arxiv.org/abs/2606.15007](https://arxiv.org/abs/2606.15007)
<span id="ref-intellect4"></span>11. INTELLECT-4: Technical Report. Prime Intellect. arXiv:2612.35428，2026 年 12 月。[arxiv.org/abs/2612.35428](https://arxiv.org/abs/2612.35428)
<span id="ref-swepro"></span>12. SWE-Bench Pro: Can AI Agents Solve Long-Horizon Software Engineering Tasks? X. Deng, J. Da, E. Pan 等. arXiv:2509.16941，2025 年 9 月。[arxiv.org/abs/2509.16941](https://arxiv.org/abs/2509.16941)
<span id="ref-terminal"></span>13. Terminal-Bench: Benchmarking Agents on Hard, Realistic Tasks in Command Line Interfaces. M. A. Merrill, A. G. Shaw, N. Carlini 等. arXiv:2601.11868，2026 年 1 月。[arxiv.org/abs/2601.11868](https://arxiv.org/abs/2601.11868)
<span id="ref-healthbench"></span>14. HealthBench: Evaluating Large Language Models Towards Improved Human Health. R. K. Arora, J. Wei, R. S. Hicks 等. arXiv:2505.08775，2025 年 5 月。[arxiv.org/abs/2505.08775](https://arxiv.org/abs/2505.08775)
<span id="ref-briefcase"></span>15. Announcing AA-Briefcase: A Frontier Knowledge Work Evaluation. Artificial Analysis. 2026 年 6 月。[artificialanalysis.ai/articles/aa-briefcase](https://artificialanalysis.ai/articles/aa-briefcase)
<span id="ref-gdpval"></span>16. GDPval: Evaluating AI Model Performance on Real-World Economically Valuable Tasks. T. Patwardhan, R. Dias, E. Proehl 等. arXiv:2510.04374，2025 年 10 月。[arxiv.org/abs/2510.04374](https://arxiv.org/abs/2510.04374)
<span id="ref-m2"></span>17. The MiniMax-M2 Series: Mini Activations Unleashing Max Real-World Intelligence. MiniMax. arXiv:2605.26494，2026 年 5 月。[arxiv.org/abs/2605.26494](https://arxiv.org/abs/2605.26494)
<span id="ref-razor"></span>18. RL's Razor: Why Online Reinforcement Learning Forgets Less. I. Shenfeld, J. Pari, P. Agrawal. arXiv:2509.04259，2025 年 9 月。[arxiv.org/abs/2509.04259](https://arxiv.org/abs/2509.04259)
<span id="ref-opd"></span>19. On-Policy Distillation. K. Lu，Thinking Machines Lab. 2025 年 10 月。[thinkingmachines.ai/blog/on-policy-distillation/](https://thinkingmachines.ai/blog/on-policy-distillation/)
<span id="ref-pelican"></span>20. Pelicans on a bicycle. S. Willison. 2024 年 10 月。[simonwillison.net/2024/Oct/25/pelicans-on-a-bicycle/](https://simonwillison.net/2024/Oct/25/pelicans-on-a-bicycle/)
<span id="ref-step35"></span>21. Step 3.5 Flash: Open Frontier-Level Intelligence with 11B Active Parameters. StepFun 团队. arXiv:2602.10604，2026 年 2 月。[arxiv.org/abs/2602.10604](https://arxiv.org/abs/2602.10604)
<span id="ref-mm-aligning"></span>22. Aligning to What? Rethinking Agent Generalization in MiniMax M2. MiniMax. Hugging Face 博客，2025 年 10 月。[huggingface.co/blog/MiniMax-AI/aligning-to-what](https://huggingface.co/blog/MiniMax-AI/aligning-to-what)

## 引用

请按如下格式引用本文：

```
@misc{xu2026frontiersft,
  title  = {Frontier SFT Recipe: Make SFT Great Again},
  author = {Xu, Shuyao},
  year   = {2026},
  month  = dec,
  url    = {https://timxsy.com/blog/frontier-sft/}
}
```
