---
title: "ClaudeDevs 推出 /eval-builder：用历史 PR 评测 /code-review"
date: 2026-12-31 10:04:00
kind: repost
categories:
  - 转载
tags:
  - "AI编程"
  - "Code Review"
  - "Evals"
author: "meng shao (@shao__meng)"
source_name: "X"
original_url: https://x.com/shao__meng/status/2132664056989556895
original_title: "ClaudeDevs 推出 /eval-builder：用历史 PR 评测 /code-review"
canonical_original: true
cover: /uploads/shaomeng-claudedevs-eval-builder-code-review/cover.jpg
---

> 原作者：meng shao (@shao__meng)｜原文：<https://x.com/shao__meng/status/2132664056989556895>（2026-12-15）

![封面：ClaudeDevs 推出 /eval-builder：用历史 PR 评测 /code-review](/uploads/shaomeng-claudedevs-eval-builder-code-review/cover.jpg)

ClaudeDevs 推出 /eval-builder：用历史 pull request 评测 /code-review，看它抓住和漏掉了哪些已知 bug

团队可以在把 /code-review 推广给同事之前，先用自己的代码测一遍。如果审查漏掉了某个 bug，就往 REVIEW.md 里加一条规则，再跑一遍评测，看这条规则有没有帮上忙。开始时在仓库里运行 /eval-builder，Claude 会找出那些引入了 bug、后来又被修好的 PR，据此建立测试集。它也能测试 Claude Approvals 的分类器。目前是公开测试，需要 Claude 订阅，评测会计入用量。
https://t.co/pcKkg3vUr1

# 它怎么工作

文档把第一次运行分成三步：
1. 找出过去的 bug。 Claude 找到引入了 bug、后来又被修好的 PR，存成测试集。
2. 测试审查。 /code-review 按这些 PR 合并当时的样子逐个审查，你可以看到它抓住了哪些 bug。
3. 补上缺口。 针对漏掉的 bug 往 REVIEW.md 加规则，再跑一遍，看规则是否有效。

测试集里既有后来被证实引入了 bug 的 PR，也有没有已知 bug 的正常 PR。第一次建集时，Claude 最多找出 3 个引入了 bug 的 PR，再加上相似的正常 PR。你可以告诉它事故记录在哪里，也可以只让它看 Git 历史。确认每个 PR 确实引入了对应的 bug、描述也准确之后，测试集保存在 .claude/code-review/eval/，提交这个文件夹就能和团队共用。

默认情况下，/code-review 会以 high 强度把每个 PR 审查三遍。建测试集和跑评测都会计入用量。每次运行前，Claude 会显示审查次数和这次运行的费用上限，实际总额可能超过这个上限。

里面先找到 136 处修复和回滚，其中 30 处追溯到了引入问题的 PR，最后留下 10 个明确的 bug，又挑了 10 个相似的正常 PR，一共审查 20 个。结果里，#1482 的重复扣款和 #1490 的过期登录仍然有效被抓住了，#1517 的 CSV 导出丢掉最后一行被漏掉了。正常 PR 里，有的没有多余评论，有的被标成噪音。汇总是 10 个已知问题抓住了 8 个，每个正常 PR 平均 1.3 条评论。

# 怎么读分数

评测结束后会给出两个分数。
Recall 是已知 bug 里被抓住的数量。每个 bug 算一个发现，一个 PR 可以有多个 bug。某个 bug 要在该 PR 超过一半的审查里被标为 important，才算抓住。
Noise 是审查正常 PR 时平均产生多少条评论。你标成真实 bug 的评论不计入。

文档里一个公开仓库的首次运行示例是：4 个已知问题抓住 3 个；正常 PR 每次审查平均 4.1 条评论，其中 0.3 条是重要评论。这些分数针对的是 /code-review 命令。在 GitHub 上给 PR 留评论的 Code Review 服务会自己再审一遍，结果可能不同。

总分把多个 PR 合在一起。要看漏了哪些 bug、为什么漏，可以问 Claude。结果和测试集存在一起，之前的运行也可以回头查。如果改了 REVIEW.md 之后噪音下降，可以让 Claude 列出消失的评论，其中有些可能其实是真实 bug。

# 把测试集做大，再调规则

测试一条 REVIEW.md 规则之前，文档建议把测试集扩大到至少 20 个引入过 bug 的 PR，正常 PR 也配同样多，分数才稳定到可以比较。以后每修好一个 bug，可以再运行 /eval-builder，把引入它的 PR 加进去。

测试集里引入过 bug 的 PR 达到 20 个之后，评测会留下大约三分之一做最终检查。这部分你只能看到总分，用来判断一条规则对当初没有拿来写规则的 bug 是否也有效。

调整规则时，文档建议先关掉自动更新，并保持模型和测试集不变。改 REVIEW.md 之前先把评测跑两遍，看看完全相同的运行之间分数会波动多少。加上规则后再跑，Claude 会说明分数变化是否超过偶然波动，并建议要不要保留这条规则。要让 /code-review 遵循这条规则，需要把 REVIEW.md 合并进默认分支。托管的 Code Review 服务也读同一个文件，所以它的审查也可能跟着变。

# 也可以测 Approvals 分类器

运行 /eval-builder classifier 加上分类器名称，可以在合并前检查自定义分类器的判断。分类器的 outputs 需要使用 criteria 或 ordinal 类型。Claude 帮你挑选过去的 PR，你指定每个 PR 应该得到什么答案，然后看答对了多少。示例是 6 个答案对了 5 个，也就是 83%。答错时，改工作区里的分类器文件，再跑一遍。
