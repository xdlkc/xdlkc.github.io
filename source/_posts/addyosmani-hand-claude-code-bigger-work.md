---
title: "如何把更大的任务交给 Claude Code"
date: "2026-12-26 15:18:29"
categories:
  - 翻译
tags:
  - "中文翻译"
  - "Claude Code"
  - "AI编程"
  - "智能体"
description: "中文翻译。原作者 Addy Osmani。原文：https://x.com/addyosmani/status/2136723307953262903"
author: "Addy Osmani (@addyosmani)"
source_name: "X"
original_url: https://x.com/addyosmani/status/2136723307953262903
original_title: "How to hand Claude Code bigger work"
cover: /uploads/addyosmani-hand-claude-code-bigger-work/cover.jpg
audio: /uploads/addyosmani-hand-claude-code-bigger-work/audio.mp3
audio_mode: podcast
audio_duration: "06:29"
---

中文翻译｜原作者 [Addy Osmani](https://x.com/addyosmani)

原文：<https://x.com/addyosmani/status/2136723307953262903>

![封面：如何把更大的任务交给 Claude Code](/uploads/addyosmani-hand-claude-code-bigger-work/cover.jpg)

我之前写过[我如何使用 Claude Code](https://x.com/addyosmani/status/2132737146096353512)，谈到了验证、Projects，以及尽可能在云端工作的威力。我还写过关于智能体[测试](https://x.com/addyosmani/status/2133821323004760171)的文章。

让我们更进一步，补充更多实用技巧！你的目标应该是赋予 Claude 自行[验证](https://x.com/addyosmani/status/2111604705340326393)工作成果的能力。当你让它能够启动应用、运行测试并检验自己的断言时，它就会从只会修下一个 bug 的工具，蜕变为能力强得多的问题解决者。

![img-01.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-01.jpg)

下面再分享 12 个技巧：第一个聚焦于让 Claude 能够自我验证，其余则围绕如何在保持掌控的同时交出更大的任务。这些技巧优先针对桌面应用和云端编写，终端命令有差异的地方也会一并注明。每条技巧都附有一段方便复制粘贴的示例。建议你今天就至少尝试其中一条，我最推荐先试第一条！

## **1. 教会 Claude 如何运行和测试你的应用，这有助于验证**

测试通过并不意味着你的应用真的能启动。给 Claude 一种方法去测试这一点，但首先它需要学会你的应用是如何启动的。如果你的项目比较复杂（例如需要令牌、需要先启动数据库，或者使用非标准的启动命令），这可能需要几轮迭代。而且，新开一个会话时它可能又得重新摸索一遍。不妨专门给它安排一次性的学习会话，让它把这些内容记录为一个技能。

![img-02.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-02.jpg)

在一个小型演示服务器上，Claude 只花了大约半分钟就写好了一个小技能，描述了启动命令、令牌以及一项基础测试。在迭代过程中，它甚至发现请求未知端口会导致整个服务器崩溃——而此前根本没人特意让它检查过这个问题。

```shell
/run-skill-generator
```

**实用提示：**在把 Claude 生成的技能提交到仓库之前，一定要记得先读一遍。你和你的团队都会用到它，你的各个 Claude（包括云端会话）也会运行它。把启动方式记录下来之后，你就可以使用 [**/verify**](https://code.claude.com/docs/en/skills#run-and-verify-your-app) 来确保你的改动不仅在测试中有效，在实际运行的应用中同样正常。在桌面应用中，Claude 还可以在 Browser 面板里打开你的应用并逐步点击操作，你可以在一旁观看全过程。

文档：[运行并验证你的应用](https://code.claude.com/docs/en/skills#run-and-verify-your-app)、[预览你的应用](https://code.claude.com/docs/en/desktop#preview-your-app)。

![来自演示的 Claude Code 真实会话示意图（已节选）。](/uploads/addyosmani-hand-claude-code-bigger-work/img-03.jpg)


验证本身就是一个很大的话题，也是我建议团队重点投入时间的地方。e2e 测试、功能地图、属性测试、TLA+、Lean 以及多智能体对抗式审查都在这里派上用场。它们都能提供尽早发现错误并在事态失控前加以修复的机会。给你的智能体提供验证自身工作的方式，能显著提升产出质量。

## **2. 把完整、更具野心的问题版本交给 Claude**

如果你只让 Claude“修复这个崩溃”，你得到的就只是修好这一个崩溃。而你真正想要的，是一个不再崩溃的应用。

你完全可以直接提出这个要求。需要注意的一点是，你必须确保 Claude 能看到和你看到的一样的信息。因此，你应该重点为它提供访问崩溃报告的权限，让它知道哪个版本对应哪次提交，以及重现问题的具体步骤。

![img-04.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-04.jpg)

在一个包含 12 份崩溃报告的演示项目中，它成功将其中 11 份追溯到两个根本原因，重现并修复了这两个问题，还为两种情况都编写了测试。它还坦承自己无法弄清最后一份崩溃报告的原因，并列出了若要每周自动完成这项工作所需的访问权限。

*查看 crash-reports/ 中的崩溃报告，找出其中大多数崩溃背后的原因。逐一重现并修复，向我证明问题不再发生。然后告诉我你还缺少哪些访问权限，以便你每周都能在没有我的情况下自动完成这件事。*

不知道从何下手？看看你上次让它做的小任务，把要求往上提一个层级。比如从“修好这个测试”升级到“修好我们所有不稳定的测试，并确保它们持续稳定”；从“修好这个 bug”升级到“遍历反馈队列，逐一修复并验证每个 bug”。

**实用提示：**先选定一个单一领域，仔细阅读前两三个修复。留意它对提示词最后一句话的回答，因为那基本上就是你接下来应该接入的资源清单。（在桌面应用中，点击提示词输入框旁的 +，查找 Connectors。）

![Claude Code 真实对话示意图（已节选）。](/uploads/addyosmani-hand-claude-code-bigger-work/img-05.jpg)




## **3. 描述期望结果，把具体步骤留给 Claude**

我们很容易忍不住为 Claude 指定完整流程：先做这个，把那个存成文件，再启动另一个智能体……最后把结果给我。通常情况下，Claude 会严格照着你指定的流程走，哪怕明明有更高效的路径。对于更大的任务，只需描述期望的结果、限制条件以及衡量达标的标准，其余部分留给它自由发挥即可。

![img-06.png](/uploads/addyosmani-hand-claude-code-bigger-work/img-06.png)

在我们的示例项目中，下面的 CSV 导出原本耗时约 3.2 秒。Claude 对其进行了分析，找出了三个性能瓶颈，将其优化到了约 40 毫秒，同时验证了输出结果完全一致。（注意，提示词中完全没有提及瓶颈是什么。）

*src/export.js 中的 CSV 导出太慢了。请将 20,000 条读数的导出时间优化到 100 ms 以内，保持输出与现在完全一致，且所有测试依然通过。具体怎么实现由你决定。把优化前后的耗时展示给我。*

**实用提示：**具体的数字在这里发挥了关键作用（因为 Claude 可以测量耗时并不断迭代直至达标），所以不妨大胆设定一个你觉得偏乐观的目标。对于耗时较长的运行，可以使用 [**/goal**](https://code.claude.com/docs/en/goal)[，](https://code.claude.com/docs/en/goal)让另一个模型来判断你是否已经达成目标。如果没有现成的数字指标可用，可以考虑其他对照基准（例如一个失败的测试、一张截图或旧版本的表现）。明确写出所有限制条件（比如“不要修改这些文件”）。只有在步骤本身确实至关重要时（例如发版流程），才把具体步骤写出来。

文档：[给 Claude 提供可运行的检查](https://code.claude.com/docs/en/best-practices#give-claude-a-check-to-run)。更多类似提示词可参见[充分发挥 Opus 5.6 的潜力](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/)。

![示意图。图中耗时数据来自真实运行结果。](/uploads/addyosmani-hand-claude-code-bigger-work/img-07.jpg)




## **4. 在执行大任务前让 Claude 先向你提问**

在大型任务中，总有很多决策是你忘了提前说明的，而往往要等 Claude 已经替你拍板之后你才会发现。到那一步它基本上只能靠猜。任务小的时候无所谓，但如果是一场持续数小时的运行，你肯定不想在最后关头才发现它猜错的偏偏是第一步。因此，不如让它在动手前先问你。

*我想让客户能从这个项目中将他们的潮汐历史记录下载为 CSV。在你制定计划或编写任何代码之前，先阅读代码，然后就还不清楚的地方对我进行提问。每次只问一个问题，优先问那些我的回答会改变设计方案的问题，并在每个问题后附上你的最佳猜测。当剩余细节不再影响大局时就停下来，总结我们敲定的方案。*

![img-08.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-08.jpg)

在上一条技巧用到的那个项目中，Claude 通读了代码，提出的第一个问题是：该项目只需负责生成文件，还是也要一并处理客户身份识别以及下载流程。它还附上了自己的最佳猜测，因此回答起来非常快。

**实用提示：**趁你还坐在电脑前时完成这轮提问，然后把总结交给云端会话去执行。如果你自己对这份代码也不熟悉，可以先让它做一轮 Thariq Shihipar 所说的“盲点扫描”：让 Claude 告诉你那些“你不知道自己不知道”的事情。

还有一些问题只有在工作开始后才会浮现。你可以在提示词中加上这一段：

*在推进过程中维护一份 implementation-notes.md。如果不得不偏离我们商定的方案，选择更稳妥的做法，记录下你做了什么以及原因，然后继续推进。*等你回来时，先读这份文件。

![示意图，来自 Claude Code 的一次真实会话，在第一个问题后停止。回答内容为虚构示例。](/uploads/addyosmani-hand-claude-code-bigger-work/img-09.jpg)




## **5. 用第二个 Claude 质疑结论**

当你让同一个 Claude 验证它自己的分析时，本质上是在让它验证自己的假设。更好的做法是，把结论发给一个全新的、隔离的子智能体，让它设法推翻这些结论。在技巧 1 的示例服务器上就发生了这样一幕：第二个子智能体启动了应用，并向它发送了多条恶意或异常请求。最终产出了一份结论清单，其中大多数都附有实际运行的命令，同时还纠正了第一个子智能体的几处断言。最终结论里包含了两种能让服务器直接崩溃的方法。

*让一个子智能体列出 server.js 中所有存在问题的地方。然后再派第二个全新的子智能体通过实际运行代码来设法证伪每一条发现。最后只向我展示经受住检验的结论，并附上你运行的命令。*

![img-10.png](/uploads/addyosmani-hand-claude-code-bigger-work/img-10.png)

**实用提示：**使用两个子智能体的成本比单个更高，因此建议把这一招留给关键代码。它同样适用于写作场景：让第二个子智能体专门查找缺乏依据的论断。在桌面应用中，Background tasks 面板会显示每个子智能体正在执行的操作。

如果某个 bug 与竞态条件有关（例如两个工作进程争抢同一个任务），还可以更进一步：让 Claude 用 TLA+ 进行建模仿真，找出触发问题的事件序列，并在尝试修复前先在真实代码中重现它。更多内容请参阅我的文章[面向编程智能体的测试](https://addyo.substack.com/p/testing-for-coding-agents)。

文档：[最佳实践](https://code.claude.com/docs/en/best-practices)。

![来自演示的 Claude Code 真实对话示意图（已节选）](/uploads/addyosmani-hand-claude-code-bigger-work/img-11.jpg)




## **6. 使用 Stop 钩子触发测试**

添加一个 Stop 钩子，在 Claude 即将结束工作时自动运行测试。只要有任何测试失败，它就会返回去继续修复问题。这能避免你回来时看到一句“已完成”，结果构建却是坏的。

不过要注意，你必须确保 Stop 钩子不会与你的提示词发生冲突，并且始终在测试全部通过的状态下开始工作。

![img-12.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-12.jpg)

举个例子，在一个简单的示例项目中，提示词要求 Claude 只修改一个文件，但真正的修复其实需要同时修改第二个文件。结果 Claude 一边严格遵守提示词限制，Stop 钩子一边反复拦截，陷入死循环，最终触发了 Claude Code 的强制介入。

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "npm test >&2 || { echo 'Tests failed'; exit 2; }" }
        ]
      }
    ]
  }
}
```

**实用提示：**把这段配置加到 .claude/settings.json 并提交到仓库，这样桌面应用和关联该仓库的云端会话都会运行它。（Project 中的会话线程不会运行它，在那里你需要依赖 CI。）连续拦截八次之后，Claude Code 会在下一次强制放行并结束当前轮次，所以图中显示的是 9 次。注意，每当 Claude 调用一次工具，这个计数器就会重置。如果你的测试套件运行很慢，只把其中一部分快速测试放进 Stop 钩子即可。切记测试只能覆盖你已经考虑到的场景，因此请结合第一条技巧一起使用。

文档：[Stop 钩子](https://code.claude.com/docs/en/hooks#stop)。

![Claude Code 真实会话示意图（篇幅有删节）。该示例展示了一种可能出现的不良模式。](/uploads/addyosmani-hand-claude-code-bigger-work/img-13.jpg)




## **7. 如果同一件事你要纠正 Claude 两次，就把它写成规则**

当场在聊天里纠正它当然没问题，但谁知道下周新开一个会话时会发生什么？难道你还要把同样的纠正再敲一遍吗？所以，当你发现自己第二次纠正同一个问题时，该做的就是：把它变成一条规则。

![img-14.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-14.jpg)

在一个简单的示例项目里有一个旧的日期辅助函数。Claude 的回应是这样的：它用一行字写明了新日期辅助函数的名称和路径，还顺带找出了仍在引用旧日期辅助函数的那个文件（并指出它很可能就是误用的源头）。

*你又用了那个旧的日期辅助函数。在 CLAUDE.md 里加一条简短的规则，避免下次再犯，注明新的辅助函数在哪里，并在保存前先把那一行展示给我看。*

有些情况下，光加规则并不能解决问题，因为真正的原因是 Claude 缺少你手头掌握的某些信息。这时你也可以这样问它：

*你当初需要看到什么信息，才能第一次就做对？*

那也许是一份日志、一张工单，或者一份 Claude 无法访问的设计文档。只要把这项资源接入一次，该项目后续的所有任务都能从中受益。

**实用提示：**尽量把 CLAUDE.md 控制在 200 行左右以内（过长的 CLAUDE.md 效果会下降）。如果涉及完整流程，改用技能会更合适。这两者都保存在代码仓库里，因此云端会话同样能读取到。你应该定期清理 CLAUDE.md，至少在切换新模型时清理一次。运行 [**/doctor prompt-audit**](https://code.claude.com/docs/en/memory#audit-your-instruction-files) CLAUDE.md 命令，就能查看哪些行建议删除或重写以及具体原因。在你批准之前，文件不会发生任何改动。

延伸阅读：[向 CLAUDE.md 添加内容](https://code.claude.com/docs/en/memory#when-to-add-to-claude-md)。

![Claude Code 真实会话示意图。这是一个简单的示例项目。](/uploads/addyosmani-hand-claude-code-bigger-work/img-15.jpg)




## **8. 用大白话告诉自动模式什么能做、什么不能做**

如果你在使用自动模式（它会自主决定要执行的操作，可在提示词输入框下方的模式选择器中切换），你应该像叮嘱新入职的团队成员一样，用自然语言清楚地告诉它什么可以做、什么不能做。举个例子，它默认并不知道你的项目里某个文件夹是绝对不能替换的。

![img-16.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-16.jpg)

你可以用 soft_deny 告诉自动模式哪些事不该做，用 allow 放行它经常卡住的常规操作。软规则在你明确要求执行该特定操作时可以被覆盖；硬规则（hard_deny）则不可覆盖。

```json
{
  "autoMode": {
    "soft_deny": [
      "$defaults",
      "Deleting or rewriting anything under data/tide-archive/"
    ],
    "allow": [
      "$defaults",
      "Restarting the harbor-log dev server on port 4000"
    ]
  }
}
```

**实用提示：**在列表中务必保留 "$defaults"，以免覆盖掉默认的内置规则。请将它配置在 ~/.claude/settings.json 中（不要写在项目的 settings.json 里，自动模式会忽略项目级配置）。桌面应用和终端都会从这里读取配置。云端会话运行在另一台机器上，无法读取你的本地家目录配置，因此你需要在仓库根目录的 CLAUDE.md 里用普通句子写下这条规则，自动模式同样会将其纳入考量。

最后，如果有某个文件夹是你绝对不希望被编辑的，最好不要只依赖 soft_deny。自动模式通常会直接批准项目内部的文件编辑，而不会检查这些规则。请同时添加一条权限拒绝规则，例如 Edit(data/tide-archive/**)，并提交到仓库的 .claude/settings.json 中，这样关联该仓库的云端会话也能生效。同时保留 soft_deny 规则，因为它能拦截像 rm 这样的 shell 命令。

在终端里，你也可以通过 /permissions 下的 Auto mode 标签页进行配置，或者使用 [/auto-mode-setup](https://code.claude.com/docs/en/auto-mode-config) 生成一份初版配置。

延伸阅读：[配置自动模式](https://code.claude.com/docs/en/auto-mode-config)。

![改编自官方文档。该示例展示了规则的具体生效方式。](/uploads/addyosmani-hand-claude-code-bigger-work/img-17.jpg)




## **9. 把耗时任务移到云端，然后合上笔记本电脑**

如果你正在执行一项耗时较长的任务，完全没必要让它一直占着你的笔记本电脑。不妨直接[在云端启动它](https://claude.dev/blog/claude-code-in-the-cloud/)（在桌面应用中，启动会话时选择 Cloud 下的环境），这样即使你合上笔记本电脑，任务也会在后台继续运行，你可以随时通过 claude.ai 或手机查看进度。如果你已经在本地执行到一半，可以打开会话标题旁的 ⋯ 菜单，选择 Continue in cloud。

![img-18.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-18.jpg)

你可以同时并发运行多个会话，因为每个会话都在各自独立的仓库副本上操作。如果你希望只跟一个 Claude 对话，而不是亲自管理八个不同的会话，可以使用 [Project](https://code.claude.com/docs/en/claude-projects) 来设定目标结果，让它代为启动、管理并汇报各个会话（Projects 目前处于测试阶段，仍在逐步开放中）。我们团队里很多人现在 90% 以上的工作都是以这种方式完成的。

```plaintext
Fix the flaky test in auth.spec.ts
```

**实用提示：**你只需要连接一次 GitHub。记得先推送代码，以便云端能从 GitHub 拉取当前分支。当你从桌面应用迁移到云端时，Claude 会收到一份对话摘要，弹窗中也会提示是否会一并传输本地文件。

如果某项任务必须在你的本地机器上运行，但你又不需要守在电脑前盯着，可以通过 Remote Control 在手机上监控它。在会话中输入 **/rc** 即可，桌面应用和终端都支持。由于任务仍在你的笔记本电脑上运行，请确保电脑保持开机且会话处于活跃状态。同时请确认你是使用 Claude 账号登录的（而非 API 密钥）；如果你使用的是 Team 或 Enterprise 计划，还需确认管理员已启用 Remote Control。

在终端中，可以使用 **claude --cloud "Fix the flaky test in auth.spec.ts"** 直接在云端启动任务，使用 **/desktop** 将会话移至桌面应用，或使用 claude --teleport 将云端会话迁回终端。迁回之前，请确保本地改动已提交或暂存、当前位于同一个仓库内，且 Claude 已推送了它的分支。

文档：[云端会话](https://code.claude.com/docs/en/claude-code-on-the-web)、[桌面应用](https://code.claude.com/docs/en/desktop)、[Remote Control](https://code.claude.com/docs/en/remote-control)。

![该示例引自官方文档。](/uploads/addyosmani-hand-claude-code-bigger-work/img-19.jpg)


最近我越来越喜欢用语音而不是打字来和 Claude 交流。[Claude Duet](https://claude.com/resources/articles/claude-duet-waitlist-lifted) 以及 Claude Code 内置的语音支持在这方面表现非常出色。我很享受出门散步时顺手排好几个点子，等回到家时 PR 和视频预览就已经准备就绪的感觉。Duet 非常适合主动推进工作，完成后还会主动通知我，非常值得一试。

## **10. 自动化周期性杂务**

有些杂务永远做不完：测试会坏、文档会过时，也总有清理不完的死代码。同一件杂务你是不是已经让 Claude 做过两次了？那就把它设成云端的每周定时任务吧，这样就算合上笔记本电脑它也会按时运行。

![img-20.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-20.jpg)

在桌面应用的侧边栏中，你可以在 Scheduled 下找到这项功能。依次点击 New task、Cloud，选择你的仓库，并将时间设为每周一上午 9 点。至于提示词，可以这样写：

*检查我们最近的 CI 运行记录，挑出那个最不稳定、且目前还没有对应未关闭拉取请求的测试。修复它的根本原因。然后提交一个草稿拉取请求，展示它在修复前失败、而在修复后连续通过 20 次的结果。如果找不到这样的测试，或者无法重现问题，就跳过拉取请求，直接告诉我你检查了哪些内容。*

最适合作为第一项自动化的，是那种枯燥、容易审查且永远不会真正结束的日常杂务。先从在一个仓库里自动化一项任务开始。如果它提了一个质量不佳的拉取请求，你可以手动修好这一次，但同时也要让 Claude 更新它的指令说明，否则下周你还得再修一遍。

**实用提示：**你不必把它们全都合并！在几周时间里，Boris Cherny 的每日例行任务在多个应用中创建了 388 个 PR，其中 180 个最终被合并——而且每一个都有真人审核。你需要拥有 Claude 订阅和 GitHub 仓库，且运行消耗会计入你的使用额度。Claude 在 GitHub 上执行的所有操作都会挂在你的名下。默认情况下会带上你的所有连接器，因此请移除该任务不需要的连接器。注意，该功能目前仍处于研究预览阶段。如果你习惯用终端，对应的命令是 **/schedule**。

文档：[定时任务](https://code.claude.com/docs/en/routines)。

![img-21.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-21.jpg)



## **11. 让 Claude 把拉取请求打磨到随时可合并的状态**

代码改动已经写完了，但真正拖慢节奏的往往是最后一步：创建 PR、等测试跑完、修一个拼写错误、再等一遍测试、回复审查意见……**/ship** 能帮你一路走完这些流程，最后只需由你来点击合并。

![img-22.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-22.jpg)

注意：请先运行 git status，因为 /ship 可能会提交所有未提交的改动，包括你忘掉的临时文件。另外，/ship 只会通过文件名排查密钥文件，不会检查文件内容。（在桌面应用中，git status 在 Terminal 面板中运行，/ship 则在聊天框中输入。）

```shell
git status
/ship
```

**实用提示：**在桌面应用中，它会先弹出一张确认卡片，在你点击 Allow 之前不会提交或推送任何内容。请记住，执行期间需要保持会话打开、电脑处于唤醒状态，并且已检出对应分支。使用 /ship low 可以进行更轻量级的审查，使用 /ship stop 则可停止。务必先关闭仓库的自动合并，以免检查一通过 PR 就被自动合并。虽然 Claude Code 在独立工作时会拦截 Claude 自己的合并命令，但这并非绝对保险；如果这一点对你很重要，请开启分支保护。

那云端呢？云端目前还没有 /ship。你可以直接在云端会话里创建拉取请求，然后在 Changes 卡片标题旁的 ⋯ 菜单中开启 Auto-fix，之后即使你合上笔记本电脑，Claude 也会自动响应失败的检查项和代码审查意见。你的仓库需要先安装 Claude GitHub App。

对于 GitHub，该功能需要 Claude Code 2.1.333 或更高版本（Windows 上为 2.1.339）以及已登录的 GitHub CLI。/ship 不会在公开仓库中自动提交代码，因此在公开仓库里你需要先自己在分支上完成提交（并且请在终端中运行 /ship，因为桌面应用不支持向公开仓库推送）。对于 GitLab、Bitbucket 和 Azure DevOps，需要 2.1.348 或更高版本；如果你使用的是 API 密钥或云厂商接入，则只能使用代码审查和受限的状态监听功能。

文档：[/ship](https://code.claude.com/docs/en/ship-command)、[Auto-fix](https://code.claude.com/docs/en/claude-code-on-the-web#auto-fix-pull-requests)。

![引自官方文档。](/uploads/addyosmani-hand-claude-code-bigger-work/img-23.jpg)




## **12. 在任务完成前就确定你要重点审查什么**

长时间运行的任务所产生的改动量，往往会超出你逐行审查的时间精力。因此，在阅读具体代码之前，不妨先让 Claude 梳理出它的产出、遗漏之处以及做过的决策。

![img-24.jpg](/uploads/addyosmani-hand-claude-code-bigger-work/img-24.jpg)

可以用下面这段提示词：

*在我阅读代码之前，先告诉我：如果出错，哪些改动是最难撤销的？针对每一项改动，展示你运行了什么来验证它。然后列出你没有检查的部分，以及任何我应该知晓的决策。*

以技巧 3 中的导出优化为例，Claude 指出它仅在一组数据上对比了新旧版本的输出；它还注意到原代码中一个奇特的逻辑：如果两个站点同名，同一分钟内的读数会被合并为一行。由于提示词要求保持输出一致，它保留了这一行为。这两点在合并前都非常值得了解，但也要记住这终归只是 Claude 自己的一面之词，最好亲自重跑一遍它的某项检查来核实。

接下来，点击 Changes 卡片中的行数统计（例如 +12 -1），即可在对话旁边打开 diff 视图。将鼠标悬停在某一行上并点击 + 即可留下评论；发送评论后，Claude 会逐一处理。与其逐行通读 Claude 写的每一行代码，不如把精力集中在那些一旦出错就难以回滚或代价高昂的改动上（例如身份认证、计费、数据删除、数据库迁移）。至于其余改动，交给技巧 1、5 和 6 中的自动检查去把关即可。

顺便一提，如果你想在代码仍在实现的过程中询问相关情况，可以用 Cmd+;（Windows 上为 Ctrl+;）打开侧边聊天，或者输入 **/btw**。它能读取当前会话截至目前的上下文，同时它的回答不会混入主对话中。

**实用提示：**在云端会话中，diff 可能会遗漏尚未推送的改动，记得让 Claude 先提交并推送这些改动。在终端中，**/diff** 会在侧边栏中打开改动对比；你需要处于 git 仓库中、开启全屏模式（**/tui** fullscreen），且终端宽度至少为 110 列。

文档：[在桌面应用中审查改动](https://code.claude.com/docs/en/desktop#review-changes-with-diff-view)、[/diff](https://code.claude.com/docs/en/interactive-mode#review-changes-with-/diff)。

![示意图，来自一次真实运行。](/uploads/addyosmani-hand-claude-code-bigger-work/img-25.jpg)




## **结语**

每当你完成一项大任务时，回想一下在哪些环节你仍然不得不亲自替 Claude 出手。也许是你不得不手动粘贴了一段日志，或是替它做了一个原本可以直接写进文档的决定。把那一个薄弱环节补齐，然后向着更大的目标继续前进。

记下一份“目前还行不通的事情”清单，每当新模型发布时就拿出来重新试一遍。不要因为预判 Claude 会失败就默认把任务拆小。尽管把完整需求提给它，和它一起探索能力的边界。

希望这篇文章对你有所帮助！

![img-26.png](/uploads/addyosmani-hand-claude-code-bigger-work/img-26.png)
