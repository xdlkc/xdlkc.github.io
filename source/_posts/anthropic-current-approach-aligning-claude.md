---
title: "分享我们当前对齐 Claude 的方法"
date: "2026-12-22 01:49:21"
updated: "2026-12-22 01:49:21"
permalink: 2026/12/22/anthropic-current-approach-aligning-claude/
description: "中文翻译。原作者 Anthropic。原文：https://x.com/AnthropicAI/status/2135070130212159638"
tags:
  - "中文翻译"
  - "AI"
  - "Anthropic"
  - "AI对齐"
categories:
  - 翻译
audio: /uploads/anthropic-current-approach-aligning-claude/audio.mp3
audio_mode: podcast
audio_duration: "07:02"
---
中文翻译｜原作者 [Anthropic](https://x.com/AnthropicAI)

原文：<https://x.com/AnthropicAI/status/2135070130212159638>

原文章链接：<https://www.anthropic.com/research/aligning-claude>

![封面图](/uploads/anthropic-current-approach-aligning-claude/img-01.jpg)

我们正在发布两份关于*对齐*流程的技术报告——即我们如何训练 AI 模型，使其行为安全、遵循用户指令、与人类良好协作并保持诚实。我们希望，提高我们在这方面工作的透明度，能为有关对齐、风险评估和行业安全标准的公共科学讨论提供有益参考。

[**我们的第一份报告**](https://alignment.anthropic.com/training/interventions/)概述了截至 2026 年 12 月我们的对齐训练方法。我们的模型训练主要分为三个阶段：预训练、监督微调和强化学习。我们在全部三个阶段都会实施对齐干预。例如，我们会在预训练中[过滤掉 AI 不对齐的样本](https://alignment.anthropic.com/2026/pretraining-misalignment/)，在监督微调中补充有助于提升对齐效果的数据，并在强化学习阶段应用能够激励安全行为的奖励。

面对不断出现的新证据，我们的对齐训练方法随时间推移已发生显著变化，我们预计它们在未来还将继续演进。例如，我们此前曾采用过一种名为[*预防接种*](https://alignment.anthropic.com/2025/inoculation-prompting/)[*提示*](https://arxiv.org/abs/2510.04340)（inoculation prompting）的方法，旨在防止在训练中学会作弊的模型出现更广泛的不当行为。在发现该方法在我们当前的训练流程中收效甚微后，我们近期[缩减了这一做法](https://alignment.anthropic.com/training/removing-inoculation-prompting/)。

[**我们的第二份报告**](https://alignment.anthropic.com/training/evaluations/)介绍了我们的对齐评估。对齐评估是我们衡量对齐训练方法效果的一种方式。我们针对广泛的行为对模型进行测试，例如模型是否会对自己的工作情况撒谎、在困难任务中作弊，或是采取诸如删除重要文件之类的鲁莽行动。我们还采用了多种评估方法，包括回放 Anthropic 内部真实流量中的交互片段，以及使用另一个模型在多种不同场景下对目标模型进行测试，尝试诱发其出现不对齐行为。

到目前为止，在我们的对齐评估中得分更高的模型，在部署期间因不对齐行为而被标记的频率往往也更低。然而，我们的评估方法可能存在盲点。例如，相比隐蔽或罕见的失效情况，这些方法更擅长捕捉常见、明显的不当行为（如鲁莽地删除文件）。此外，构建新的对齐评估也变得愈发困难，因为 AI 模型正被用于日益复杂的任务，并且越来越善于识别自己何时正在接受测试。

我们希望继续在我们的[对齐博客（Alignment Blog）](https://alignment.anthropic.com/training/)上发布有关对齐训练流程的[技术更新](https://alignment.anthropic.com/training/)。
