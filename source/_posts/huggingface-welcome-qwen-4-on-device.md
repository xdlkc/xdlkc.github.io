---
title: "欢迎 Qwen 4：端侧前沿智能"
date: "2026-12-04 10:47:30"
updated: "2026-12-04 10:47:30"
permalink: 2026/12/04/huggingface-welcome-qwen-4-on-device/
description: "中文翻译。原作者 Hugging Face。原文：https://x.com/huggingface/status/2128682577812914188"
tags:
  - "中文翻译"
  - "AI"
  - "Qwen 4"
  - "Hugging Face"
categories:
  - 翻译
audio: /uploads/huggingface-welcome-qwen-4-on-device/audio.mp3
audio_mode: podcast
audio_duration: "06:50"
---
中文翻译｜原作者 [Hugging Face](https://x.com/huggingface)

原文：<https://x.com/huggingface/status/2128682577812914188>

原文章链接：<https://huggingface.co/blog/qwen4>

[返回文章列表](/blog)

# 欢迎 Qwen 4：端侧前沿智能

发布于
2026 年 12 月 4 日

[在 GitHub 上更新](https://github.com/huggingface/blog/blob/main/qwen4.md)

[点赞

428](/login?next=%2Fblog%2Fqwen4)

[merve

merve](/merve)

[Adina Yakefu

AdinaY](/AdinaY)

[Pedro Cuenca

pcuenq](/pcuenq)

[Albert Villanova del Moral

albertvillanova](/albertvillanova)

[Jun Kim

Jundot](/Jundot)

[Anton Vlasjuk

AntonV](/AntonV)

[Xuan-Son Nguyen

ngxson](/ngxson)

[ben burtenshaw

burtenshaw](/burtenshaw)

[Aritra Roy Gosthipaty

ariG23498](/ariG23498)

[Alvaro Bartolome

alvarobartt](/alvarobartt)

 

由阿里巴巴 Qwen 团队打造的 [**Qwen4-35B-A3B**](https://huggingface.co/Qwen/Qwen4-35B-A3B/) 现已在 Hugging Face 发布！

继 Qwen3.8-Flash-Next 的架构预览之后，**Qwen4-35B-A3B** 将 Qwen 完整的下一代混合架构设计正式带入生产环境。它是一款原生多模态混合专家（MoE）模型，拥有**约 35B 主干参数、每个 token 约 3.8B 激活参数**，以及**约 20.5B 逐层 N-gram 嵌入（Per-Layer N-gram Embedding，PLE）参数**（总计约 56B）。它支持原生**文本、图像和视频**输入，具备 **1M token 上下文窗口**，并以 **Apache-2.0** 许可证开源。

我们与 Qwen 团队通力合作，在发布首日（Day-0）即实现了对 transformers、llama.cpp、Llama App、vLLM、SGLang、MLX、Inference Providers 和 Inference Endpoints 的全面支持。本文将带你了解该模型架构的核心特性、运行方式，以及如何针对你自己的任务对其进行微调。

**太长不看版（TL;DR）**

- **架构：** 包含 256 个路由专家的多模态 MoE，约 35B 参数（约 3.8B 激活参数），外加约 20.5B 逐层 N-gram 嵌入参数。
- **模态与上下文：** 原生文本、图像和视频输入 → 文本输出，具备 1M token 原生上下文窗口。
- **权重版本：** BF16、FP8、OMLX、GGUF 量化版本
- **推理：** 针对 GGUF 和 OMLX 提供多 Token 预测（Multi-Token Prediction，MTP）草稿器（drafter），支持可调节的 reasoning\_effort（推理强度）级别（"xhigh"、"high"、"low"、"off"）。
- **首日生态支持：** transformers、llama.cpp / Llama App、vLLM、SGLang、TRL、Inference Providers 和 Inference Endpoints。

## Qwen4 有哪些新特性？

[![展示文本与视觉输入、稀疏注意力、门控残差连接以及专家路由的 Qwen4-35B-A3B 架构图](/uploads/huggingface-welcome-qwen-4-on-device/img-01.png)](https://huggingface.co/buckets/huggingface-projects/qwen-release-assets/resolve/qwen4-arch.png)

Qwen4-35B-A3B 是一款具备 1M token 上下文窗口的多模态混合专家模型。其文本解码器将相同的四层结构模式重复了十次。前三层采用 Gated DeltaNet，在读取每个 token 时动态更新固定大小的记忆状态。第四层采用 Qwen 稀疏注意力（Qwen Sparse Attention，QSA），允许当前 token 回溯查看上下文中任意位置的单个 token。为了决定回溯的位置，一个轻量级索引器（indexer）会将 token 每四个分为一组，并对它们的键（key）取平均值。对于每个查询（query），它最多挑选 512 个组。随后，注意力层会读取这些组内的各个独立 token，外加最后一个未满组中的所有 token。这样一来，它最多可获得 2,048 个被选中的 token，以及末尾最多三个额外 token。

Qwen4-35B-A3B 还改变了信息在层与层之间的传递方式。每个 token 初始时都会将其 2,048 维的嵌入复制为四份，形成四条残差流（residual stream）。在进入每个注意力块或 MoE 块之前，可学习的门控会将这四条残差流混合为单一输入。被选中的八个专家与共享专家共同处理该输入，并生成一个组合输出。接着，每条残差流都会将该输出按比例缩放后累加到各自的状态中。缩放比例由可学习的门控为每条残差流分别设定。  
模型中体量最大的模块之一位于第二个解码器层。该层拥有一个包含 20.5B 参数的逐层嵌入表（PLE）。每个 token 仅读取 PLE 表中的 16 行：其中 8 次查表对最近两个 token 进行编码，另外 8 次查表对最近三个 token（即当前 token 及其紧邻的前两个 token）进行编码。该层将这 16 个嵌入拼接为一个整体，通过门控调节其对每条残差流的贡献，并使用短卷积融合局部邻近特征模式。

该模型采用视觉 Transformer（ViT）对图像和视频进行编码。ViT 将图像读取为 16 × 16 的图像块（patch），并将空间上每 2 × 2 一组的图像块合并为一个视觉 token，随后传递给文本解码器。对于视频，处理器以每秒 2 帧的频率进行采样，并将连续采样的帧两两配对。随后，视觉 Transformer 让同一帧对内的每个图像块都能与其他所有图像块进行注意力交互。

## 基准测试结果

Qwen 团队已在模型卡（Model Card）中公布了模型基准测试结果，我们在下方挑选了社区在不同任务上最关注的几项评测。Qwen4-35B-A3B 在各类基准测试中展现出了远超其参数规模与量级的实力。例如，它的表现可与体量大得多的 Qwen 3.8 Flash Next 相媲美，甚至在部分任务上更胜一筹。

[![对比 Qwen4-35B-A3B、Qwen3.8-Flash-Next、Qwen3.8-27B 与 Inkling2 Mini 的八项前沿榜单基准测试](/uploads/huggingface-welcome-qwen-4-on-device/img-02.png)](https://huggingface.co/buckets/huggingface-projects/qwen-release-assets/resolve/qwen-frontier-list-benchmarks.png)

## 推理支持

Qwen4-35B-A3B 在发布首日即支持 transformers、llama.cpp、vLLM、SGLang、Inference Providers 和 Inference Endpoints。

### Transformers

运行该模型最快捷的方式是使用 `any-to-any` pipeline：

```
from transformers import pipeline

pipe = pipeline("image-text-to-text", model="Qwen/Qwen4-35B-A3B", processor="huggingface/Qwen4-35B-A3B-processor", device_map="auto")

messages = [{"role": "user", "content": "Who are you?"}]
outputs = pipe(messages, max_new_tokens=2048, return_full_text=False)
print(outputs[0]["generated_text"])
```

如果希望进行更底层的操作，你可以使用自动类 `AutoModelForMultimodalLM` 和 `AutoProcessor` 来加载模型与处理器。你可以直接控制推理强度（reasoning effort），它接受四个值（`"xhigh"`、`"high"`、`"low"` 或 `"off”`），若未提供具体值则默认为 high。

```
from transformers import AutoModelForMultimodalLM, AutoProcessor

model_id = "Qwen/Qwen4-35B-A3B"

processor = AutoProcessor.from_pretrained("huggingface/Qwen4-35B-A3B-processor")
model = AutoModelForMultimodalLM.from_pretrained(
    model_id,
    device_map="auto"
)

messages = [{"role": "user", "content": "Who are you?"}]
inputs = processor.apply_chat_template(
    messages,
    add_generation_prompt=True,
    tokenize=True,
    return_dict=True,
    return_tensors="pt",
    reasoning_effort="off", # "xhigh", "high", "low", or "off
).to(model.device)

outputs = model.generate(**inputs, max_new_tokens=512)
print(processor.batch_decode(outputs, skip_special_tokens=True))
```

#### **不同模态的推理**

在接下来的几节中，我们将展示如何在不同模态下运行推理。所有章节的通用前置配置都是加载模型与处理器。

```
from transformers import AutoModelForMultimodalLM, AutoProcessor

model_id = "Qwen/Qwen4-35B-A3B"

processor = AutoProcessor.from_pretrained("huggingface/Qwen4-35B-A3B-processor")
model = AutoModelForMultimodalLM.from_pretrained(
    model_id,
    device_map="auto"
)
```

**纯文本推理**

```
messages = [
    {"role": "system", "content": "You should only answer with a number."},
    {"role": "user", "content": "What is 17 * 23?"},
]

inputs = processor.apply_chat_template(
    messages,
    add_generation_prompt=True,
    tokenize=True,
    return_dict=True,
    return_tensors="pt",
    reasoning_effort="off", # "xhigh", "high", "low", or "off
).to(model.device)

outputs = model.generate(**inputs, max_new_tokens=512)
print(processor.batch_decode(outputs, skip_special_tokens=True))
```

**图像与文本**

要使用图像和文本进行推理，只需将图像添加到消息列表中，并将其传递给 `apply_chat_template` 即可。

```
messages = [
    {
    "role": "user",
    "content": [
        {"type": "image", "image": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/llama.cpp/pills.jpg"},
        {"type": "text", "text": "Do the components of these drugs interact with each other?"},
    ],
    }
]

inputs = processor.apply_chat_template(
    messages,
    add_generation_prompt=True,
    tokenize=True,
    return_dict=True,
    return_tensors="pt",
    reasoning_effort="off", 
).to(model.device)

outputs = model.generate(**inputs, max_new_tokens=512)
print(processor.batch_decode(outputs, skip_special_tokens=True))
```

**视频推理**

同样地，你也可以将视频添加到消息列表中并传递给 `apply_chat_template`。请注意，你需要预先安装 `torchcodec` 和 `ffmpeg`。

```
messages = [
    {
        "role": "user",
        "content": [
            {"type": "video", "video": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/llama.cpp/pf.mp4"},
            {"type": "text", "text": "What is this video about?"},
        ],
    }
]

inputs = processor.apply_chat_template(
    messages,
    add_generation_prompt=True,
    tokenize=True,
    return_dict=True,
    return_tensors="pt",
    reasoning_effort="off",
).to(model.device)

outputs = model.generate(**inputs, max_new_tokens=512)
print(processor.batch_decode(outputs, skip_special_tokens=True))
```

**工具调用**

我们还可以为模型提供工具，供其在处理请求时调用。具体做法如下。

```
def get_current_temperature(location: str, unit: str):
    """
    Get the current temperature at a location.

    Args:
        location: The location to get the temperature for, in the format "City, Country"
        unit: The unit to return the temperature in. (choices: ["celsius", "fahrenheit"])
    """
    return 22.0  # A real function would call a weather API here

messages = [{"role": "user", "content": "Hey, what's the temperature in Paris right now?"}]
inputs = processor.apply_chat_template(
    messages,
    tools=[get_current_temperature],
    add_generation_prompt=True,
    tokenize=True,
    return_dict=True,
    return_tensors="pt",
    reasoning_effort="off", 
).to(model.device)

outputs = model.generate(**inputs, max_new_tokens=512)
print(processor.batch_decode(outputs, skip_special_tokens=True))
```

### llama.cpp

Qwen4-35B-A3B 在发布首日即支持 llama.cpp 和 Llama App。我们在 Hub 上提供了 3 个量化版本，具体包括 `Q4_K_M`（4-bit）、`Q6_K`（6-bit）和 `Q8_0`（8-bit）。你可以[在此 GGUF 仓库中](https://huggingface.co/ggml-org/Qwen4-35B-A3B-GGUF)找到它们。

```
# llama serve  
llama serve -hf ggml-org/Qwen4-35B-A3B-GGUF:Q6_K
```

```
# llama cli  
llama cli -hf ggml-org/Qwen4-35B-A3B-GGUF:Q6_K
```

模型开箱即支持 MTP 投机解码（speculative decoding）。你只需通过 `--spec-type` 和 `--spec-draft-n-max` 选项即可启用。我们在使用 3 个草稿 token 时取得了非常好的效果：在 Apple Silicon M5 上运行 Q4 量化版时，生成速度提升了 22%。

```
llama serve -hf ggml-org/Qwen4-35B-A3B-GGUF:Q4_K_M --spec-type draft-mtp --spec-draft-n-max 3
```

### MLX

Qwen4-35B-A3B 可通过 oMLX 和 mlx-lm 在 Apple Silicon 设备上运行。

oMLX 为 QSA 和门控残差使用了定制的 Metal 内核。它还支持图像输入、MTP 以及将 PLE 卸载到 SSD，并提供了针对 oMLX 和 mlx-lm 优化的 [oQ 量化版本](https://huggingface.co/mlx-community/Qwen4-35B-A3B-oQ4e)。

mlx-lm 对该语言模型的支持正在合入官方仓库。传入 `--chat-template-config '{"reasoning_effort": "low"}'` 即可更改推理强度。

```
mlx_lm.generate --model mlx-community/Qwen4-35B-A3B-4bit-text \ 
  --prompt "Explain sparse attention like I am 5" \
  --max-tokens 4096
```

### SGLang 与 vLLM

Qwen4-35B-A3B 可使用专用的 `qwen4` 镜像在 vLLM 和 SGLang 上运行。以下配置方案在单张 NVIDIA H200 141GB 上部署 BF16 权重，启用了 MTP 投机解码（2 个草稿 token），并同时开启了工具调用与推理功能。如需更多配置方案，请查阅 [vLLM 文档](https://recipes.vllm.ai/Qwen/Qwen4-35B-A3B)和 [SGLang 文档](https://docs.sglang.io/cookbook/autoregressive/Qwen/Qwen4-35B-A3B)。

#### vLLM

```
docker run --gpus all --shm-size 16g -p 8000:8000 \
    -v ~/.cache/huggingface:/root/.cache/huggingface \
    -e HF_TOKEN \
    vllm/vllm-openai:qwen4 \
    --model Qwen/Qwen4-35B-A3B \
    --trust-remote-code \
    --max-model-len auto \
    --kv-cache-dtype nvfp4 \
    --attention-config.indexer_kv_dtype fp8 \
    --enable-auto-tool-choice \
    --tool-call-parser qwen4 \
    --reasoning-parser qwen4 \
    --speculative-config '{"method": "mtp", "num_speculative_tokens": 2, "index_share_for_mtp_iteration": true}'
```

在我们的基准测试中，采用该配置时，单个请求每秒约生成 330 个 token（首 token 延迟约 90 ms），在 64 个并发请求下服务端可持续保持每秒约 2,660 个输出 token 的吞吐量。

#### SGLang

```
docker run --gpus all --shm-size 16g -p 30000:30000 \
    -v ~/.cache/huggingface:/root/.cache/huggingface \
    -e HF_TOKEN \
    lmsysorg/sglang:qwen4 \
    python3 -m sglang.launch_server \
    --model-path Qwen/Qwen4-35B-A3B \
    --host 0.0.0.0 \
    --port 30000 \
    --trust-remote-code \
    --qsa-indexer-dtype fp8_e4m3 \
    --linear-attn-prefill-backend flashinfer \
    --linear-attn-decode-backend flashinfer \
    --linear-attn-verify-backend triton \
    --mamba-ssm-dtype bfloat16 \
    --tool-call-parser qwen4 \
    --reasoning-parser qwen4 \
    --speculative-algorithm NEXTN \
    --speculative-num-steps 2 \
    --speculative-eagle-topk 1 \
    --speculative-num-draft-tokens 3
```

在我们的基准测试中，采用该配置时，单个请求每秒约生成 260 个 token（首 token 延迟约 80 ms），在 64 个并发请求下服务端可持续保持每秒约 2,180 个输出 token 的吞吐量。

这两种服务端均提供兼容 OpenAI 的 API，因此你可以发送包含文本、图像或视频输入的 Chat Completions 请求，并通过 `chat_template_kwargs` 调整推理强度（`xhigh`、`high`、`low` 或 `off`）（SGLang 请使用 30000 端口）：

```
curl http://localhost:8000/v1/chat/completions \
    -H "Content-Type: application/json" \
    -d '{
        "model": "Qwen/Qwen4-35B-A3B",
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "What do you see in this image?"},
                    {"type": "image_url", "image_url": {"url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/rabbit.png"}}
                ]
            }
        ],
        "max_tokens": 1024,
        "chat_template_kwargs": {"reasoning_effort": "low"}
    }'
```

## **使用 TRL 对 Qwen 4 进行网络防御强化学习**

使用 [Qwen4 harness-adapter 方案](https://huggingface.co/spaces/trl-lib/trl-recipes-qwen4#/harness-adapters/Qwen4-35B-A3B)，即可训练一个能够对安全告警进行分诊（triage）并为每项决策引用背后证据的模型。

### 训练流程

我们将使用 TRL 中的 [`AsyncGRPOTrainer`](https://huggingface.co/docs/trl/en/async_grpo_trainer) 训练 Qwen4-35B-A3B，使其能够标注漏洞并从代码库中引用证据。

[![告警分诊训练循环：带 LoRA 的 Qwen4 采样回复，验证器检查标签与证据，GRPO 更新适配器](/uploads/huggingface-welcome-qwen-4-on-device/img-03.png)](https://huggingface.co/buckets/huggingface-projects/qwen-release-assets/resolve/qwen4-alert-triage-training-pipeline.png)

首先，我们**向 Qwen4 发送一个案例**。向模型提供脱敏后的告警及其证据记录。例如，在一个包含多次登录失败且设备数据不完整的案例中，分析师期望的回复可能是上报该事件并引用诸如“A17”之类的事件记录。

接下来，我们**对回复进行采样和打分**。vLLM 针对同一条告警采样多个回复。当某个回复的分诊标签和引用内容均符合分析师的标准时，获得奖励 1，否则获得奖励 0。

然后，**我们更新适配器。** TRL 的异步 GRPO 训练器利用每组回复内的相对奖励来更新 LoRA 适配器。

最后，我们**在留出集事件上进行评估。** 为基座模型和已保存的适配器提供相同的案例与解码设置，对比分诊标签准确率、引用准确率以及漏升级上报的情况。

### 在 Hugging Face Jobs 上运行训练流程

使用双 GPU 任务（Job）以及包含训练器、vLLM 和分诊验证器的 CUDA 镜像。存储桶（bucket）中附带了一个脚本，会在一张 GPU 上运行 vLLM，在另一张 GPU 上运行训练。

先通过 hf auth login 登录，然后将 `<your-org>` 替换为你拥有写入权限的 triage-runs 存储桶所在的命名空间。Jobs 会将模型和分诊数据集挂载为输入，并将存储桶挂载用于保存奖励记录与检查点。

```
hf jobs run --name qwen4-alert-triage \
  --flavor h200x2 --timeout 3h \
  --secrets HF_TOKEN \
  --volume hf://Qwen/qwen4-35b-a3b:/model \
  --volume hf://datasets/burtenshaw/alert-triage:/triage \
  --volume 'hf://buckets/<your-org>/triage-runs:/outputs' \
  ghcr.io/openenv/qwen4-triage:latest \
  /opt/qwen4/train-triage /model /triage /outputs
```

使用 hf jobs logs `JOB_ID` 跟踪训练进度，并从存储桶中提取保存的检查点。

### 训练奖励与网络安全评估

图中的每个数据点展示了对应日志步数下训练采样轨迹（rollout）的平均奖励。验证器会对成功的结果给予奖励，并对使用较少工具调用的情况给予小幅额外奖励。你可以使用留出集上的 CyberDefense Bench 评测结果来辅助选择要保留的检查点。

[![Qwen4-35B-A3B Pi v3 随优化器更新步数变化的平均采样奖励，截至第 122 步呈略微上升趋势](/uploads/huggingface-welcome-qwen-4-on-device/img-04.png)](https://huggingface.co/buckets/huggingface-projects/qwen-release-assets/resolve/qwen4-pi-v3-rollout-reward.png)

在相同的 12 项留出集 CyberDefense Bench 任务上，基座模型通过了 **4/12**，第 50 步更新（update-50）的适配器通过了 **6/12**，而第 100 步更新（update-100）的适配器通过了 **3/12**。尽管整体训练奖励呈上升趋势，但较早的检查点在该样本上表现最佳。

如果你训练了自己的适配器，欢迎在 Hub 上分享！

## 效果演示

我们将 Qwen4-35B-A3B 接入 Pi 编程 Agent（Pi coding agent），并搭配了一些技能（skills），来看看它在零样本（zero-shot）下能做到什么。

所有 HTML 文件和视频均可在[此处](https://huggingface.co/buckets/huggingface-projects/qwen-release-assets)找到。

**动画视频**

我们让 Qwen 为我们开发的[一款投机解码基准测试工具](https://github.com/merveenoyan/specbench/blob/main/README.md)制作一段介绍视频。它调用了来自 Google 的前端设计技能和来自 Vercel 的网页动画技能，构建出了下方的介绍视频。

[](https://huggingface.co/buckets/huggingface-projects/qwen-release-assets/resolve/specbench-vid.mp4)

**演示文稿**

我们仅用这样一句提示词让 Qwen4-35B-A3B 制作一份演示文稿：“制作一份科普演示文稿，介绍 llama app 与 llama.cpp 之间的关系，[这里是文档](https://llama.app/docs/introduction)，演示文稿请采用与该网站相似的品牌视觉风格”

Qwen 调用了 frontend-slides 技能，并向我们追问了关于信息密度和受众的问题；我们要求它面向开发者制作一份高信息密度的演示文稿，随后它便构建出了下方的幻灯片。

[](https://huggingface.co/buckets/huggingface-projects/qwen-release-assets/resolve/llama-cpp-app.mp4)

**实时场景生成**

在不挂载任何技能的情况下，我们让 Qwen4-35B-A3B 生成一段飞越群山与云海的电影感飞行场景。你可以在运行轨迹（traces）中找到对应的提示词。

[](https://huggingface.co/buckets/huggingface-projects/qwen-release-assets/resolve/flight.mp4)

## 云端部署

### AWS SageMaker AI

Qwen4-35B-A3B 可以使用面向 SageMaker 的 Hugging Face vLLM 容器（`public.ecr.aws/huggingface/huggingface/hubcap:vllm-qwen4`）部署在 Amazon SageMaker AI 上，该容器会从 `SM_VLLM_*` 环境变量中读取 vLLM 参数。由于 SageMaker AI 仅支持从私有 Amazon ECR 仓库拉取镜像，请先为 Amazon ECR Public 创建一条拉取穿透缓存（pull through cache）规则（每个区域只需执行一次），并将镜像缓存到你的账户中：

```
aws ecr create-pull-through-cache-rule \
    --ecr-repository-prefix ecr-public \
    --upstream-registry-url public.ecr.aws \
    --region us-east-1

aws ecr batch-get-image \
    --repository-name ecr-public/huggingface/huggingface/hubcap \
    --image-ids imageTag=vllm-qwen4 \
    --region us-east-1
```

缓存镜像需要几分钟时间，并且需要具备创建 Amazon ECR 仓库和拉取穿透缓存规则的权限。

以下方案在 `ml.p5.4xlarge` 实例（1 x NVIDIA H100 80GB）上部署 FP8 权重，由于 LMCache 暂不支持 Qwen4-35B-A3B 的混合注意力层，此处将其禁用：

```
import json
import os

import boto3

region = "us-east-1"
name = "qwen4-35b-a3b"

sagemaker = boto3.client("sagemaker", region_name=region)
account_id = boto3.client("sts").get_caller_identity()["Account"]

sagemaker.create_model(
    ModelName=name,
    ExecutionRoleArn=os.getenv("SAGEMAKER_ROLE_ARN"),
    PrimaryContainer={
        "Image": f"{account_id}.dkr.ecr.{region}.amazonaws.com/ecr-public/huggingface/huggingface/hubcap:vllm-qwen4",
        "Environment": {
            "HF_ENABLE_LMCACHE": "0",
            "SM_VLLM_MODEL": "Qwen/Qwen4-35B-A3B-FP8",
            "SM_VLLM_TRUST_REMOTE_CODE": "true",
            "SM_VLLM_MAX_MODEL_LEN": "auto",
            "SM_VLLM_KV_CACHE_DTYPE": "nvfp4",
            "SM_VLLM_ENABLE_AUTO_TOOL_CHOICE": "true",
            "SM_VLLM_TOOL_CALL_PARSER": "qwen4",
            "SM_VLLM_REASONING_PARSER": "qwen4",
            "SM_VLLM_SPECULATIVE_CONFIG": json.dumps({"method": "mtp", "num_speculative_tokens": 2, "index_share_for_mtp_iteration": True}),
        },
    },
)

sagemaker.create_endpoint_config(
    EndpointConfigName=name,
    ProductionVariants=[
        {
            "VariantName": "AllTraffic",
            "ModelName": name,
            "InstanceType": "ml.p5.4xlarge",
            "InitialInstanceCount": 1,
            "ContainerStartupHealthCheckTimeoutInSeconds": 1800,
        }
    ],
)

sagemaker.create_endpoint(EndpointName=name, EndpointConfigName=name)
sagemaker.get_waiter("endpoint_in_service").wait(EndpointName=name)
```

### Google Cloud

你可以使用[面向 Google Cloud 的 Hugging Face vLLM 容器](https://github.com/huggingface/gcloud-containers)，在 [Gemini Enterprise Agent Platform](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/open-models/vllm/use-vllm)（原 Vertex AI）上部署 Qwen4-35B-A3B。以下方案在 `a3-highgpu-2g` 实例（2 x NVIDIA H100 80GB）上运行上述 vLLM 配置。

```
pip install google-cloud-aiplatform openai --upgrade
```

```
import os

from google.cloud import aiplatform

aiplatform.init(project=os.getenv("PROJECT_ID"), location="us-central1")

model = aiplatform.Model.upload(
    display_name="qwen4-35b-a3b",
    serving_container_image_uri="us-docker.pkg.dev/huggingface-public/containers/vllm:qwen4",
    serving_container_args=[
        "--model=Qwen/Qwen4-35B-A3B",
        "--trust-remote-code",
        "--max-model-len=auto",
        "--kv-cache-dtype=nvfp4",
        "--attention-config.indexer_kv_dtype=fp8",
        "--enable-auto-tool-choice",
        "--tool-call-parser=qwen4",
        "--reasoning-parser=qwen4",
        '--speculative-config={"method": "mtp", "num_speculative_tokens": 2, "index_share_for_mtp_iteration": true}',
        "--tensor-parallel-size=2",
    ],
    serving_container_invoke_route_prefix="/*",
    serving_container_shared_memory_size_mb=192 * 1024,  # weights are downloaded to /dev/shm
    serving_container_deployment_timeout=3600,
)

endpoint = aiplatform.Endpoint.create(display_name="qwen4-35b-a3b", dedicated_endpoint_enabled=True)

model.deploy(
    endpoint=endpoint,
    machine_type="a3-highgpu-2g",
    accelerator_type="NVIDIA_H100_80GB",
    accelerator_count=2,
    deploy_request_timeout=3600,
)
```

部署完成后，向该专用端点发送兼容 OpenAI 的请求：

```
import google.auth
from google.auth.transport.requests import Request
from openai import OpenAI

credentials, _ = google.auth.default(scopes=["https://www.googleapis.com/auth/cloud-platform"])
credentials.refresh(Request())

client = OpenAI(
    base_url=f"https://{endpoint.dedicated_endpoint_dns}/v1/{endpoint.resource_name}/invoke/v1",
    api_key=credentials.token,
)

response = client.chat.completions.create(
    model="Qwen/Qwen4-35B-A3B",
    messages=[{"role": "user", "content": "Explain sparse attention like I am 5"}],
    extra_body={"chat_template_kwargs": {"reasoning_effort": "low"}},
)
print(response.choices[0].message.content)
```

使用完毕后，通过 `endpoint.delete(force=True)` 和 `model.delete()` 删除资源，以停止为该实例付费。

### Microsoft Foundry

[Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B) 和 [Qwen4-35B-A3B-FP8](https://huggingface.co/Qwen/Qwen4-35B-A3B-FP8) 均已上架 [Microsoft Foundry](https://ai.azure.com/nextgen) 上的 Hugging Face 合集，因此你可以在自己的 Azure 订阅中将它们部署在托管计算资源上，底层由 vLLM 驱动并提供兼容 OpenAI 的 API。

在拥有现有 Microsoft Foundry 资源的前提下，你可以在 [Microsoft Foundry](https://ai.azure.com/nextgen) 上（进入 Discover > Models，按 Hugging Face 筛选）、使用 Azure SDK for Python，或者使用 [`hf azure`](https://github.com/huggingface/hf-azure) CLI 扩展进行部署。以下方案在 1 x NVIDIA H200 141GB 上以完整的 1M 上下文部署 Qwen4-35B-A3B，同时开启 MTP、工具调用与推理功能；在我们的基准测试中，单个请求每秒约生成 315 个 token（首 token 延迟约 95 ms），在 64 个并发请求下可持续保持每秒约 2,590 个输出 token 的吞吐量。

Azure SDK for Python

```
pip install azure-identity azure-mgmt-cognitiveservices==15.0.0b6 openai
```

```
import os

from azure.identity import DefaultAzureCredential
from azure.mgmt.cognitiveservices import CognitiveServicesManagementClient

foundry = CognitiveServicesManagementClient(
    credential=DefaultAzureCredential(),
    subscription_id=os.getenv("AZURE_SUBSCRIPTION_ID"),
)

foundry.managed_compute_deployments.begin_create_or_update(
    resource_group_name=os.getenv("AZURE_RESOURCE_GROUP"),
    account_name=os.getenv("FOUNDRY_ACCOUNT_NAME"),  # your Microsoft Foundry resource name
    deployment_name="qwen--qwen4-35b-a3b",
    resource={
        "sku": {"name": "GlobalManagedCompute", "capacity": 1},
        "properties": {
            "model": "azureml://registries/azure-huggingface/models/qwen--qwen4-35b-a3b/versions/1",
            "deploymentTemplate": "azureml://registries/azure-huggingface/deploymenttemplates/qwen--qwen4-35b-a3b--1m-nvidia-h200/labels/latest",
            "acceleratorType": "H200_141GB",
            "versionUpgradeOption": "OnceNewDefaultVersionAvailable",
        },
    },
).result()

# the API key of your Microsoft Foundry resource, to send requests
os.environ["FOUNDRY_API_KEY"] = foundry.accounts.list_keys(
    resource_group_name=os.getenv("AZURE_RESOURCE_GROUP"),
    account_name=os.getenv("FOUNDRY_ACCOUNT_NAME"),
).key1
```

`hf azure` CLI 扩展

```
pip install huggingface_hub openai --upgrade
hf extensions install huggingface/hf-azure

export AZURE_SUBSCRIPTION_ID=... FOUNDRY_ACCOUNT_NAME=...  # your Microsoft Foundry resource name
hf azure deploy Qwen/Qwen4-35B-A3B --template 1m-nvidia-h200 --name qwen--qwen4-35b-a3b

# the API key of your Microsoft Foundry resource, to send requests
export FOUNDRY_API_KEY=$(hf azure accounts keys -o json | jq -r .key1)
```

部署完成后，使用 OpenAI Python SDK 发送请求，将部署名称作为模型名传入：

```
import os

from openai import OpenAI

client = OpenAI(
    base_url=f"https://{os.getenv('FOUNDRY_ACCOUNT_NAME')}.services.ai.azure.com/openai/v1",
    api_key=os.getenv("FOUNDRY_API_KEY"),
)

response = client.chat.completions.create(
    model="qwen--qwen4-35b-a3b",
    messages=[{"role": "user", "content": "Explain sparse attention like I am 5"}],
    reasoning_effort="low",
)
print(response.choices[0].message.content)
```

使用完毕后，删除部署以停止为该实例付费：

Azure SDK for Python

```
foundry.managed_compute_deployments.begin_delete(
    resource_group_name=os.getenv("AZURE_RESOURCE_GROUP"),
    account_name=os.getenv("FOUNDRY_ACCOUNT_NAME"),
    deployment_name="qwen--qwen4-35b-a3b",
).result()
```

`hf azure` CLI 扩展

```
hf azure deployments delete qwen--qwen4-35b-a3b
```

更多详情请参阅 [Hugging Face on Microsoft Azure 文档](https://huggingface.co/docs/microsoft-azure)。

### Inference Endpoints

Qwen4-35B-A3B 和 Qwen4-35B-A3B-FP8 均已上架 [Inference Endpoints Catalog](https://endpoints.huggingface.co/catalog)，你可以使用 `hf` CLI，通过经过测试的 vLLM 配置方案将任一模型部署在 1 x NVIDIA H200 141GB 上：

```
pip install huggingface_hub openai --upgrade
hf endpoints catalog deploy --repo Qwen/Qwen4-35B-A3B --name qwen4-35b-a3b
```

若要改为部署 FP8 权重，请使用 `--repo Qwen/Qwen4-35B-A3B-FP8`。运行 `hf endpoints catalog ls` 可列出其他配置方案（例如 2 x NVIDIA H200 141GB），并使用 `--recipe` 部署其中之一。端点运行后，即可向其发送兼容 OpenAI 的请求：

```
from huggingface_hub import get_inference_endpoint, get_token
from openai import OpenAI

endpoint = get_inference_endpoint("qwen4-35b-a3b").wait()
client = OpenAI(base_url=f"{endpoint.url}/v1", api_key=get_token())

response = client.chat.completions.create(
    model="Qwen/Qwen4-35B-A3B",
    messages=[{"role": "user", "content": "Explain sparse attention like I am 5"}],
    extra_body={"chat_template_kwargs": {"reasoning_effort": "low"}},
)
print(response.choices[0].message.content)
```

使用完毕后，通过 `hf endpoints delete qwen4-35b-a3b` 删除该端点。

### Dell Enterprise Hub

Qwen4-35B-A3B 已上架 [Dell Enterprise Hub](https://dell.huggingface.co/authenticated/models/Qwen/Qwen4-35B-A3B)，并提供针对 Dell AI 服务器优化的部署方案。请注意，与上述选项不同，这是一种本地化（on-premises）部署方案而非托管云服务，因此你需要拥有或能够访问一台 Dell AI 服务器。要进行部署，请先安装 `dell-ai` CLI：

```
pip install dell-ai && dell-ai login
```

然后使用它在（例如）配备 NVIDIA H200 的 Dell PowerEdge XE9680 上部署 Qwen4-35B-A3B：

```
dell-ai models deploy --model-id Qwen/Qwen4-35B-A3B \
    --engine docker \
    --platform-id xe9680-nvidia-h200 \
    --gpus 1
```

## **结语**

我们非常高兴能与 Qwen 团队合作推出 Qwen4-35B-A3B——这是一款面向本地部署环境的高质量中等规模模型。我们非常期待看到大家用它构建出精彩的作品，快去试试看，并在评论区告诉我们你的想法吧！
