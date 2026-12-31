---
title: "更多审查智能体，更少盲区：GitHub Copilot 代码审查是怎么做的"
date: 2026-12-31 10:10:00
kind: repost
categories:
  - 转载
tags:
  - "AI编程"
  - "Code Review"
  - "GitHub Copilot"
author: "矿工阿三 (@tarsixseveneig1)"
source_name: "X"
original_url: https://x.com/tarsixseveneig1/status/2127648352217252071
original_title: "更多审查智能体，更少盲区：GitHub Copilot 代码审查是怎么做的"
canonical_original: true
cover: /uploads/tarsixseveneig1-github-copilot-code-review/cover.jpg
---

> 原作者：矿工阿三 (@tarsixseveneig1)｜原文：<https://x.com/tarsixseveneig1/status/2127648352217252071>（2026-12-01）

![封面：更多审查智能体，更少盲区：GitHub Copilot 代码审查是怎么做的](/uploads/tarsixseveneig1-github-copilot-code-review/cover.jpg)

✨ 涂阿燃 · 前端与智能体工程师 · 技术作者 · 社区 KOL，粉丝 5 万+，内容月曝光百万+📚 持续出版多部技术作品，深度参与开源社区与智能体工程实践，全面拥抱 AI 与去中心化。🔗 更多请关注个人网络日志；推广合作在博主联盟。
文章首发链接：https://2aran.com/s/IybRzRz
智能体每天都在写出更多代码，而每个 pull request 在合并前仍然需要审查。人已经读不过来不断增长的体量，所以团队开始借 AI 来帮忙。
不过，AI 审查得跨过一道很难的门槛。真缺陷漏了，没人会相信它的沉默；真缺陷被误报埋住，也没人会去读它的评论。
两头都要做好，意味着既要找到能动手修的缺陷，又要把误报压住，同时还得把延迟和成本控制住。我们发现，在价格固定时，用几个更小、彼此独立、模型互补的审查者，往往比用一个更强模型撑起来的单个审查者表现更好。我们用这个想法重建了 Copilot 代码审查的 Lite 和 Balanced 档，并为利害关系最大的那些 pull request 推出了新的 Max 档。为什么这样做有效、多路审查者的发现如何收成一份审查，以及各档怎样据此重建，都可以从后面几节里看清楚。
为什么有效？一个简单的例子
设想一个审查智能体，提示、模型和工具集都固定。假设它在某个 pull request 里标出某一个缺陷的概率是 60%。它可能这一轮抓到，下一轮又漏掉。
如果让这个审查者独立、并行地跑两次，至少有一次找到该缺陷的概率会升到 84%，成本则翻倍。独立跑三次，概率升到 94%，成本变成三倍。
更一般地说，如果每个审查者找到某个缺陷的概率是 p，那么 n 个独立审查者里至少有一个找到它的概率是 1 − (1 − p)^ n。在我们的例子里，p = 0.6。关键在于：只要有一个审查者找到这个缺陷就够了。
多跑几个审查者，时间上也有代价。审查耗时可能会轻度增加，因为得等最慢的那个跑完。
同模型审查和混模型审查
把同一个审查者反复跑，只能走到这一步。第三次之后，收益就开始递减。
每个模型还会带着训练带来的偏向。有些缺陷，对某个模型来说始终很难标出来，再审多少遍同一个 pull request 也一样。模型在审查代码时各有所长，也各有特定的盲区。
为了说明这一点，我们用 ReviewBench 测量了 GPT-6.1 Sol（高推理力度）、Claude Opus 5.5（高推理力度）以及两者组合能找到的关键缺陷百分比。关于 ReviewBench，可以看我们更早的一篇博文。
下图里，虚线是在各个价位点上，反复跑 GPT-6.1 Sol 或 Claude Opus 5.5，能找到的关键缺陷的最高百分比。实线是把两个模型组合起来后的最高百分比。
实线始终不低于虚线，因为组合方案也可以只包含单模型那个选项。真正要紧的是两条线之间的空隙，它标出了混用模型还能再提升多少。在每个 pull request 花费 3 美元时，把这两个模型组合起来，ReviewBench 上抓到的关键缺陷比例提高了 4.9 个百分点，从 61.3% 升到 66.2%。
Copilot 代码审查可以调用不同提供方的模型，因此不会被锁在某一个模型家族的长处和盲区里。这种灵活性能让我们在给定价位点上，选出表现最好、又彼此互补的审查者。
[[IMG1]]
收成一份连贯的审查
两个独立审查者看同一段代码，可能会找到一些相同的缺陷，也可能各自找到对方漏掉的问题。为了降低噪音、避免同一问题被报告好几次，我们会把他们的发现收成一份连贯的审查。也就是对发现去重，并去掉误报。
Copilot 代码审查用了两种策略：投票，和智能体汇总（agentic aggregation）。
投票会先把所有审查者的发现去重，再数每个发现被多少个审查者标出。票数低于设定阈值的发现会被压住，依据是票少意味着把握更低。投票又快又省，因为去重只需单次 LLM 调用。
智能体汇总则让一个智能体把所有审查者的发现调和成一份审查。它可以整理和打磨发现、处理分歧，并再核一遍每条发现是否准确。代价是审查更久、也更贵。
来看一个例子。这个 pull request 改的是 src/catalog/service.py，一个 Python 文件：
from catalog import cache, repository as repo

CACHE_TTL_SECONDS = 60

def get_product(product_id):
    cached = cache.get(product_id)
    if cached is not None:
        return cached

    product = repo.find(product_id)
    if product is not None:
        cache.put(
            product_id,
            product,
            ttl_ms=CACHE_TTL_SECONDS,
        )

    return product

def rename_product(product_id, name):
    repo.rename(product_id, name)
三个独立审查者看过这些改动，给出这些发现：
缓存过期时间用错了单位：审查者 A：X；审查者 B：X；审查者 C：X
给产品改名后，缓存里仍是旧数据：审查者 A：X；审查者 B：；审查者 C：X
找不到产品时端点会崩溃：审查者 A：；审查者 B：；审查者 C：X
前两条是真正的问题。缓存期望的过期时间单位是毫秒，而给产品改名只更新了数据库，缓存里的快照还是旧的。再仔细看一眼这个 pull request 没有改动的 src/api/products.py，第三条发现就是另一回事了：
from catalog.service import get_product

def product_endpoint(product_id):
    product = get_product(product_id)

    if product is None:
        return 404, {"error": "Not found"}

    return 200, {"name": product["name"]}
已有的防护会在产品不存在时返回 404，所以第三条是误报。现在看一下，如果我们调整投票阈值——也就是一条问题要被多少个审查者标出，我们才会展示它——会发生什么：
1：真缺陷数：2；误报数：1；精确率：67%；召回率：100%
2：真缺陷数：2；误报数：0；精确率：100%；召回率：100%
3：真缺陷数：1；误报数：0；精确率：100%；召回率：50%
阈值设为 1 票时，我们标出两个真缺陷和一条误报。把阈值提到 2，误报没了，只留下真缺陷，精确率上升。提到 3，会丢掉其中一个真缺陷，召回率下降。
投票给了我们一种便宜、快速、也简单的整理办法。难处在于阈值怎么选，不同 pull request 之间可能不一样。智能体汇总则可以让一个更强的模型逐条检查发现、去掉误报，并把低严重度的细枝末节滤掉。在这个例子里，如果汇总者去查了 src/api/products.py，就可以丢掉那条误报、留下两个真缺陷，代价是审查更长、也更贵。
投票奖励一致、控制噪音，在成本和延迟都很紧的时候很有用。智能体汇总更贵，在我们的实验里，产出的发现质量也更高。
新的审查档位
我们用独立、互补的审查者和汇总机制，重建了原有的 Lite 和 Balanced，并推出了新的 Max。从高处看，各档用这些智能体来审查你的 pull request：
Lite：4× GPT-5.6 Luna 审查者，用投票合并。
Balanced：3× GPT-6.1 Sol 审查者，由 GPT-6 Astra 做智能体汇总。
Max：4× GPT-6.1 Sol、2× Claude Opus 5.5 和 2× GPT-6 Astra 审查者，由 GPT-6.1 Sol 做智能体汇总。
三个档位的初始配置，我们都用 ReviewBench 来开发和迭代。这是一个面向代码审查智能体的基准，建立在有代表性的 GitHub pull request 以及与生产对齐的指标上。随后我们又在内部和外部流量上跑了多轮在线实验。
我们怎么衡量
在线实验：设计和打磨 Lite、Balanced 的在线实验，总共涉及 140 万个 pull request，其中也包括外部的，时间是 9 月 16 日到 10 月 7 日。设计和测试 Max 时，用了 10 月 2 日到 7 日 GitHub 和 Microsoft 内部的 3 万次审查。
严重度：每条发现会由另一个智能体按量表标成 critical、moderate 或 low。critical 评论指合并前就该修好的具体问题；moderate 会影响行为，但不太可能造成严重伤害；low 则是可以放心往后放的小改进。
精确率（Precision）：发现里真正是问题的比例。
召回率（Recall）：真正的问题里，被 Copilot 代码审查找到的比例。我们在审查时估计这项指标：看其他智能体或人指出的评论和问题，再跟 Copilot 代码审查标出的对照。
被采纳 / 被忽略 / 误报（Addressed / Ignored / False positive）：跟严重度一样，我们也另有一个智能体检查一条评论是被采纳了还是被忽略了。被采纳，指 pull request 合并时这个问题已经被修好；被忽略，指用户没有采取行动。误报，指用户明确表示这条评论不正确或无效。
最终档位配置在线上的表现如下：
[[IMG2]]
说明：F1 分数是精确率和召回率的调和平均，ReviewBench 在离线环境里用它来给审查智能体排序。
覆盖面和质量差在哪里？
[[IMG3]]
[[IMG4]]
先按严重度拆开，比较各档每次审查的平均发现数：
Max 的覆盖最广，尤其是关键问题，这也正是我们想要的。Lite 和 Balanced 每次审查的发现总数相近，Lite 找出的关键问题和低严重度问题更多。Balanced 找到的问题比 Lite 少，但更值得修的更多。
下图给出各档中，开发者对关键问题和中等问题的发现，有多少被采纳、被忽略，或被判定为误报：
合在一起，这就成了三个各有分工的档位。从 Lite 到 Balanced 再到 Max，开发者会对更多发现采取行动。因此 Lite 更适合迭代时的频繁审查，临近收尾再切到 Balanced 和 Max。
各档要花多少钱？
[[IMG5]]
每一档都对准一个特定的价格和质量区间，目标成本大致一档比上一档高 6×。Lite 是为迭代时的频繁审查设计的。Max 是为合并前的一次彻底检查设计的。
Balanced 夹在中间，处在快速迭代和终审之间。
Max 对你的要求也更多。它每次审查大约留下两条发现，Lite 和 Balanced 大约是 1.1 到 1.2 条，所以要读的东西更多。用在漏掉一个缺陷通常会比这次审查更贵的地方，才划算。
各档要花多久？
[[IMG6]]
审查时间同样要紧。有时你在开发中需要快速反馈。有时正确和彻底比速度更重要。
Lite 和 Balanced 通常大约 4 分钟就能结束。Max 的中位数大约是 12 分钟，第 90 百分位可能到 20 分钟，所以更适合做最后一遍。
只是一个起点
这些是各档目前所处位置的一张快照。随着新模型出现、我们的方法改进，我们会在各自的价格区间里，把每一档更新到我们能做到的最好表现。
下一步：让审查力度跟改动匹配
每一档用的工具和审查提示都相同。档位决定 Copilot 代码审查会看得有多用力。仓库的上下文决定它知道该找什么，包括团队约定、你们允许的例外，以及审查者反复抓住的那些错误。
一个 pull request 的不同部分，也可能需要不同程度的关注。有的地方可能需要前沿模型，另一些地方用更小的模型就够了���我们正在做动态代码审查：从一份审查人设名单里，把审查者派到 pull request 的特定部分，并按它的需要来裁剪审查。
目标仍然是一份有用的审查：多一些抓住重要问题的机会，又不必把整理发现的活儿交回给你。
下一次做利害关系很大的 pull request 时，可以试试 Max。
致谢
感谢 GitHub 和 Microsoft 里科学、工程和产品团队的各位，是你们让这些新档位成为现实。
来源
原创：https://2aran.com/s/IybRzRz
转译原文：Alejandro Carderera de Diego、Timothée Defoin，More agents, fewer blind spots: Inside GitHub Copilot code review，https://github.blog/ai-and-ml/github-copilot/more-agents-fewer-blind-spots-inside-github-copilot-code-review/ ，2026-11-30，GitHub Blog。
✨ 涂阿燃 · 前端与智能体工程师 · 技术作者 · 社区 KOL，粉丝 5 万+，内容月曝光百万+
📚 持续出版多部技术作品，深度参与开源社区与智能体工程实践，全面拥抱 AI 与去中心化。
🔗 更多请关注个人网络日志；推广合作在博主联盟。
