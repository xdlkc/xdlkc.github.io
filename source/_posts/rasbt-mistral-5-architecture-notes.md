---
title: "Mistral 5 架构笔记"
date: "2026-12-18 21:32:38"
updated: "2026-12-18 21:32:38"
permalink: 2026/12/18/rasbt-mistral-5-architecture-notes/
description: "中文翻译。原作者 Sebastian Raschka。原文：https://x.com/rasbt/status/2133918364170965102"
tags:
  - "中文翻译"
  - "AI"
  - "Mistral"
  - "模型架构"
categories:
  - 翻译
audio: /uploads/rasbt-mistral-5-architecture-notes/audio.mp3
audio_mode: podcast
audio_duration: "07:26"
---
中文翻译｜原作者 [Sebastian Raschka](https://x.com/rasbt)

原文：<https://x.com/rasbt/status/2133918364170965102>

![封面图](/uploads/rasbt-mistral-5-architecture-notes/img-01.jpg)

又是热闹非凡的一周！就在 DeepSeek-V4.1-Flash-1214 发布仅仅 3 天后，Mistral 推出了全新 Mistral 5 系列的两款模型：Mistral 5 Flash（422B-A24B）以及规模更小的 Mistral 5 Nano（95B-A7B）。

我已经将这两款模型添加到了我的 LLM 架构图鉴（LLM Architecture Gallery）中。让我们先来看看参数规模较大的那一款。

图 1. Mistral 5 Flash Preview。在总计 422B 的参数中，处理每个 token 时约有 24B 参数处于激活状态。在这两张架构图中，我都省略了视觉编码器（Vision Encoder）和多 token 预测头（Multi-Token Prediction Head）。

顺便提一句，为什么我只画了 52 个解码器块（Decoder Block），而模型卡（Model Card）上却列出了 92 个子层？如果你观察图 1 的中间一列就会发现，其中 36 个块包含混合专家（MoE）层，4 个块包含稠密前馈（Dense Feed-Forward）层，还有 12 个块完全跳过了前馈层。把前馈层单独算作子层的话，加起来就是 52 + 36 + 4 = 92。

图 2. 将同样的算法应用到 Mistral 5 Nano Preview 上，可以得到 40 + 28 + 4 = 72 个子层。在这里，总计 95B 的参数中，每个 token 约激活 7B 参数。

总体而言，这两款模型的架构在很大程度上让我想起了 Nemotron 3.5 Super VL——考虑到 Mistral 与 NVIDIA 的 Nemotron 团队联合预训练了这些模型，这也就顺理成章了。不过，其中还是有一些很有意思的微调与改进。

> Mistral 5——绰号“NemoChonks”——是作为 Nemotron 联盟（Nemotron Coalition）的一部分，与 NVIDIA 合作在 DSX AI Factory 平台上打造的。具体而言，该模型由 Mistral 和 Nemotron 预训练团队联合完成预训练，并由 Mistral 完成后训练（Post-training）。
>
> —— Mistral，《Mistral 5. Nano and Flash》

首先，与 Nemotron 3.5 类似，Mistral 5 采用了混合架构。以 Nano 为例，在其 40 个解码器块中，只有 8 个使用了 Softmax 注意力（Softmax Attention），其余 32 个均使用线性注意力（Linear Attention，下文会详细介绍）。

在 Softmax 注意力层方面，Nemotron 使用的是分组查询注意力（GQA），而 Mistral 使用的是多查询注意力（MQA）。你可以把 MQA 看作 GQA 的一种极端形式，即所有查询头（Query Head）共享同一个键头（Key Head）和同一个值头（Value Head）。

此外，他们还借鉴了 DeepSeek 稀疏注意力（DeepSeek Sparse Attention，DSA）中的“稀疏”机制。也就是说，对于每一个新 token，索引器（Indexer）最多会筛选出 2,048 个 token 位置，并且这些位置同样由所有查询头共享。

图 3. 为了控制配图尺寸，我用 3 个位置代替了实际的 2,048 个位置。在处理第 6 个 token 时，Nano 中的全部 16 个查询头都会关注第 1、4 和 6 号 token。当然，每个查询头可以为这 3 个 token 分配不同的注意力权重。

因此，如果我们填满 1M token 的上下文窗口，每个查询头实际上只关注其中约 0.2% 的 token。（不过我们仍然需要在 KV Cache 中保留其余的键和值，因为生成下一个 token 时可能会用到它们。）

其次，你可能还记得 Qwen3-Next 中的 Gated DeltaNet。在 Nano 的其余 32 个块中，Mistral 使用了一种名为 Gated DeltaProduct 的 Gated DeltaNet 变体。（Nemotron 3.5 在这里使用的则是 Mamba-2。）

在 Gated DeltaNet 中，我们针对每个 token 应用一次 Delta 规则（Delta Rule），以更新一个固定大小的记忆矩阵。而在 Mistral 5 中，我们会连续更新同一个矩阵 3 次，每次使用不同的键、值和更新强度（Update Strength），随后再从该矩阵中读取一次。如果将这 3 次更新写成单个方程，就会得到 3 个状态转移矩阵的乘积（这也正是 DeltaProduct 这一名称的由来）。

图 4. 如果仔细观察，还会发现另一个细微差别：Qwen3-Next 在输出门控（Output Gate）之前应用 RMSNorm，而 Mistral 5 则是在其之后应用。

第三，他们对 Nemotron 中的 Latent MoE 进行了改造，加入了一条捷径连接（Shortcut Connection），并因此将其命名为 Shortcut Latent MoE。与 Nemotron 一样，路由专家（Routed Experts）在较低维度的空间中运行（在 Mistral 5 Flash 中是 1,536 维，而非 5,632 维）。

这里最有趣的地方在于，路由器（Router）和路由专家在注意力模块之前就已经获取了输入（见图 5 中的橙色箭头）。因此，我们可以让 11 个激活专家中的 10 个与注意力模块并行运行，只有共享专家（Shared Expert）需要等待注意力模块的输出。

图 5. Nemotron 3 Super 和 Mistral 5 的每个 MoE 层都拥有 512 个路由专家。Nemotron 为每个 token 从中选择 22 个专家，而 Mistral 选择 10 个。共享专家则会处理每一个 token。

## 两款 Flash 模型对比如何？

Mistral 5 系列刚刚发布，因此我目前还无法评价它们的实际落地表现。不过，我们已经拿到了来自 Artificial Analysis（AA）的独立基准测试结果。

我将这两款模型补充到了我上一篇笔记的图表中。如图 6 所示，Mistral 5 Flash 与 DeepSeek V4.1 Flash 1214 在智能指数（Intelligence Index）上几乎打成平手（40.38 对 40.64）。参数规模小得多的 Mistral 5 Nano 得分为 35.64。

图 6. 截至 2026 年 12 月 17 日的 AA 智能指数（Intelligence Index）v5.0.2。阶梯折线连接了各模型家族迄今为止的最高分。在图 6 和图 7 中，我对两款 Mistral 5 模型均使用了最大推理力度（Max Reasoning Effort）设置。

不过这里有一个需要注意的前提，至少对 DeepSeek 而言是如此。正如我在上一篇笔记的更新中提到的，AA 在 Terminal-Bench-Science 上运行 mini-swe-agent 时没有开启上下文压缩（Context Compaction）。DeepSeek 在大约 41% 的尝试中耗尽了上下文长度，而 AA 将这些情况全部计为失败。如果开启了上下文压缩，DeepSeek 能解决其中多少任务？我们不得而知。

那么，如果将这两款 Flash 模型放在各自的编程框架（Coding Harness）中使用，表现又会如何呢？在 AA 的编程 Agent 指数（Coding Agent Index）上，两者的差距拉大到了将近 6 分：运行在 DeepSeek Harness 中的 DeepSeek V4.1 Flash 1214 得分为 48.99，而运行在 Mistral Vibe 中的 Mistral 5 Flash 得分为 43.07。

图 7. 截至 2026 年 12 月 17 日的 AA 编程 Agent 指数（Coding Agent Index）v2.1。Nano 在 Mistral Vibe 中的得分为 31.27。由于与图 6 相比，AA 还调整了基准测试集，因此我们不能将拉大的分差完全归因于编程框架本身。

## 在我的 DGX Spark 上运行 Mistral 5 Nano

在硬件需求方面，Mistral 5 Nano 可以在我的 DGX Spark 上轻松运行。使用 llama.cpp 搭配这个纯文本 GGUF 版本（4-bit MXFP4 专家权重 + BF16 骨干网络），我测得的生成速度约为 22 tokens/sec。

作为对比，我翻出了两周前做 Qwen4 实验时的数据。当时我运行了同样为 4-bit 量化版本的 Qwen4-35B-A3B（Q4_K_M），分别测试了将其 20B 参数的 n-gram 表卸载（Offload）到 Spark 的 SSD 上与不卸载两种情况。开启 `--lazy-mode` 时，llama.cpp 会按需加载表中的行；关闭 `--lazy-mode` 时，它会将整张表常驻内存（RAM）。

表 1. 第一行展示了 Nano（Max）和 Qwen4（Xhigh）在 AA 智能指数上的得分。我把 Qwen4 的分数列了两次，因为这两列对应的是同一个模型。我在自己的 DGX Spark 上测量了内存占用与生成速度：两款模型使用了不同编译版本的 llama.cpp，均设置 8,192 token 的上下文窗口、FP16 KV Cache，且未启用投机解码（Speculative Decoding）。每次提示词（Prompt）生成 256 个 token。Nano 的速度数据取自每个提示词长度下的一次热运行（Warm Run），而 Qwen4 每种配置下的速度数据则取自 6 次运行的中位数。

因此，即便将 n-gram 表卸载到了 SSD 上，Qwen4 生成 token 的速度依然大约是 Nano 的 2.5 倍，且峰值内存占用少了 34.4 GiB。

那么，如果我们把上下文长度设置为 100 万（1M）token，Nano 会占用多少内存呢？实测结果显示，将上下文窗口设为 1,048,576 token 时内存占用为 77.5 GiB，而在 8,192 token 时则为 56.2 GiB。

顺便说一句，我并没有真的往里面喂 100 万个 token，我测试的最长提示词是 30,720 个 token。我在 32k 上下文窗口下运行了完全相同的提示词，峰值内存占用便降到了 56.8 GiB。在节省下来的 20.7 GiB 内存中，大约一半来自更小的 KV Cache，另一半则来自 llama.cpp 中更小的计算缓冲区（Compute Buffers）。

## 原文附带配图

![原文配图 2](/uploads/rasbt-mistral-5-architecture-notes/img-02.png)

![原文配图 3](/uploads/rasbt-mistral-5-architecture-notes/img-03.jpg)

![原文配图 4](/uploads/rasbt-mistral-5-architecture-notes/img-04.jpg)

![原文配图 5](/uploads/rasbt-mistral-5-architecture-notes/img-05.jpg)

![原文配图 6](/uploads/rasbt-mistral-5-architecture-notes/img-06.jpg)

![原文配图 7](/uploads/rasbt-mistral-5-architecture-notes/img-07.png)

![原文配图 8](/uploads/rasbt-mistral-5-architecture-notes/img-08.png)
