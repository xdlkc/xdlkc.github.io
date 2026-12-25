---
title: "我如何用 Claude Code 构建应用"
date: "2026-12-15 15:18:54"
updated: "2026-12-15 15:18:54"
permalink: 2026/12/15/addy-osmani-how-i-use-claude-code/
description: "中文翻译。原作者 Addy Osmani。原文：https://x.com/addyosmani/status/2132737146096353512"
tags:
  - "中文翻译"
  - "AI"
  - "Agent"
  - "Addy Osmani"
categories:
  - 翻译
cover: /uploads/addy-osmani-how-i-use-claude-code/cover-2132674634822946816.png
audio: /uploads/addy-osmani-how-i-use-claude-code/audio.mp3
audio_mode: podcast
audio_duration: "06:46"
---

中文翻译｜原作者 [Addy Osmani](https://x.com/addyosmani)

原文：<https://x.com/addyosmani/status/2132737146096353512>

![](/uploads/addy-osmani-how-i-use-claude-code/cover-2132674634822946816.png)

**TL;DR：不妨更有野心一点。挑一个你觉得对 Claude 来说过于庞大的任务，直接让它一次性全部做完。然后给 Claude 提供自我验证的手段，比如让它把应用跑起来亲自试一试。当 Claude 卡住时，问问它缺了什么并把这块短板补上，这样下次无需你介入，它就能独立走得更远。**

我刚刚用 Claude Code 做了一款名叫 [Shred The Halls](https://claude.ai/artifact/ACwVjAUcdEe4EzqNKdE4YD) 的圣诞单板滑雪游戏。我想借这个机会，带大家看看我平时用 Claude 构建应用的一种工作方式。希望其中的一些建议能对你有所帮助。

![原帖视频预览图](/uploads/addy-osmani-how-i-use-claude-code/body-01-2132677263560994816.jpg)

在游戏里，你将扮演 Claude Code 的吉祥物 Clawd，从阳光明媚的雪山之巅滑下，飞跃疾驰的火车，在冰洞中磨杆穿行，最后稳稳落入极光下的村庄——而这一切全都运行在一个浏览器标签页里。

![](/uploads/addy-osmani-how-i-use-claude-code/body-02-2132666161095708672.jpg)

对我来说，这款游戏最酷的地方在于：Claude 给自己赋予了“亲自玩这款游戏”的能力。这也是我[验证（verification）](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)闭环的一部分。

为了写这篇文章，它从山上滑了 36 趟，总共只花了大约 10 秒钟，然后发现四个角色中有两个只要一直按住方向键“上”就能赢下比赛。换作平时，这种问题往往得靠我自己玩出来，然后再发第二条消息去让它修。

如果一个会话每隔五分钟就需要你发一次提示词，那你顶多同时跑两三个会话；但如果一天只需要介入两三次，你就能同时跑几十个。所以每当我不得不亲自下场介入时，我都会问自己：“Claude 当时缺了什么？”并在下一次尽力把它补齐。

下面是我总结的 10 条实战经验，涵盖终端与桌面端应用、本地与云端环境。我会以这个业余项目为例展开，因为它的所有细节都可以公开分享。我们团队里每个人的工作流都略有不同，大家按需取用即可。

### **1. 野心大一点，直接要求一次性做出完整成品**

大多数人向 Claude 提出的要求，其实只发挥了它真实能力的一小部分。

我之前写过关于在使用 Agent 时要[更有野心](https://x.com/addyosmani/status/2128026328871952420)的文章。过去模型能力还比较弱的时候，我们摸索出了把工作拆成细碎小块的方法，而这个习惯一直延续到了现在。Shred The Halls 有四名滑雪手、三种模式和长达三公里的雪道。但与其为了这些内容来回拉锯 50 轮，我会直接用下面这样一段话开场：

```
Build a 3D Christmas snowboarding game where I can ride as Clawd.
Start on a sunny summit and finish in a village under the northern
lights. Carving should feel fast and big jumps should feel huge. It
has to work on my phone. Play it yourself, then cut me a trailer.

Keep in mind that I need this to have an incredibly high bar for
detail and quality. I want the sound effects and the music to be
amazing.
```

注意到了吗？这里完全没有提任何框架或物理引擎。

这段提示词只是在描述游玩时的“体验与手感”，而一种体验背后其实是无数个微小决策的集合。比如当你冲出最大的跳台时，游戏会放慢到大约一半的速度，镜头拉远，背景音乐也会变得低沉闷响。当你向 Claude 讲明你最看重什么时，它就能自主做出这类细节决策。在已有 10 年历史的老代码库里，你同样可以用这一招：

```
Checkout feels slow on cheap Android phones. Find out why and get it
under two seconds without changing the payments API. Send me a
recording of before and after.

```

我很喜欢在提示词里要求它附带一段录屏，因为这会倒逼 Claude 必须真正去运行和使用这个应用才能录下来。

举个例子，Shred The Halls 的预告片直接使用了游戏本身的物理引擎和渲染器。所以如果不真的在游戏里飞跃那列火车，它就根本录不到飞跃火车的画面。

我还会建议你试着提出超出你想象上限的要求。在做 Shred The Halls 时，我告诉 Claude：等做完初版之后，我要它再把游戏品质提升 5 到 10 倍。不妨在你觉得“已经不错，但还能更惊艳”的东西上试试这招：

```
this page is fast, but I think there's a 10x speedup we've missed. Go
find it. Don't change the core functionality of the app and show me
the before/after timings

```

还写不出开头那段完整的描述？那就让 Claude 来采访你，并让它把你的回答整理成文。那些你暂时答不上来的问题，恰恰是在正式动手开发前最值得先想清楚的关键点。

*注：真正优秀的游戏离不开精心的设计意图——无论是角色、世界观还是关卡设计，尤其是当你想做出一款值得反复游玩的作品时。本文介绍的思路与这种深度设计并不冲突，只是取决于你愿意在前期投入多少时间来打磨最终效果。*

### **2. 只跟一个 Claude 对话，让它去调度其他 Claude**

当你要构建更复杂的项目时，可以把它放进 Claude [Project](https://code.claude.com/docs/en/claude-projects) 里。Project 本质上是一场与“协调者（coordinator）”进行的长期对话。协调者会把任务派发给各个子线程（thread），每个线程都是一个完整的 Claude Code 会话，默认运行在独立的云端机器上。协调者会阅读各个线程的汇报，同时随时待命响应你的消息。

这让你的工作方式可以稍微“随性混乱”一点。打个比方，你可以先玩上几局游戏，记下发现的问题（比如雪崩时画面卡顿、极光太暗），再敲定调整方案（比如要不要加上和自己的残影竞速），然后把这些统统塞进同一条提示词里发出去。等过一会儿你又发现烟花特效会掉帧时，协调者自己会判断该把这项更新派发给谁。

![](/uploads/addy-osmani-how-i-use-claude-code/body-03-2132667583149289472.jpg)

你可以在 Project 的指令中定义 Claude 什么时候才需要打断你向你请示：

```
If it's easy to undo, just make the call and let me know what it was.
If you want to change the save format, or merge, ask me first and say what you'd pick. Anything touching the same files, like board physics, stays in the same thread. Commit and push as you go, and leave me a build I can try.
```

[Projects](https://x.com/ClaudeDevs/status/2108621476538781878) 目前支持桌面端、网页端和移动端。而在终端里，你也可以让单个会话扮演类似的角色：“你是编排者（orchestrator）。把每项任务交给独立 git worktree 里的后台子 Agent 去执行，并检查它们返回的结果。”

### **3. 构建应用时，要让 Claude 也能直接使用它**

如果这篇文章你只打算记住一条建议，请记住这一条。Shred The Halls 内置了固定种子的随机数（seeded randomness）、可单步推进的时钟（steppable clock），以及一套从对手角色那里复用过来的自动驾驶模式（autopilot）。这意味着 Claude 可以把任意滑雪手放置到雪山的任何位置，并在任意一帧暂停。

![](/uploads/addy-osmani-how-i-use-claude-code/body-04-2132731645308624896.jpg)

它甚至可以在完全不渲染画面的情况下运行游戏，从而在 10 秒内跑完 36 趟——相当于滑上大约一个小时的单板。借助这种方式，它用三种不同的滑法测试了所有角色与游戏模式的全部组合：

![](/uploads/addy-osmani-how-i-use-claude-code/body-05-2132667711369191424.jpg)

回到你的应用上，你需要的可能是预置了种子数据的数据库、测试账号，以及能够一键直达各种冷门边缘状态的跳转链接。在开发下一个新功能之前，先让 Claude 把这些基础设施搭好，后续的所有会话都会因此受益。在桌面端，Claude 可以在内置的 Browser 面板中直接验证它的修改；在终端里，不妨试试 `/verify`。

为了把启动应用的验证流程固化下来，你可以创建一个[名为 verify 的 Skill](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)，放在 `.claude/skills/` 目录下。以这款游戏为例，里面写的就是如何启动游戏、选好角色并直接跳到“Santa’s Leap（圣诞老人飞跃）”路段。Claude 知道在提交代码改动前先调用这个 `verify` Skill。

一旦 Claude 具备了量化衡量某件事的能力，你就可以直接给它设定一个目标（goal）：

```
/goal no rider can win the race by only holding the up arrow, and the
autopilot still wins with all four. No edits to board handling or the test. Print the standings each round. Or stop after 25 turns.
```

[设定目标](https://code.claude.com/docs/en/goal)后，每轮对话结束时都会有第二个模型出来检查结果；如果目标尚未达成，它就会把 Claude 打回去继续干活。不过负责检查的模型只能看到对话内容，所以一定要让 Claude 把验证证据打印出来。此外，你还必须明确规定哪些东西不能动——否则最省事的钻空子办法，就是干脆把比赛改成谁也赢不了。

还有，千万别让 Claude 动测试代码。如果一次代码改动连评判它自身的检查逻辑都能一并修改，那这项检查就彻底失效了。

![](/uploads/addy-osmani-how-i-use-claude-code/body-06-2132667816189075456.jpg)

### **4. 在 Artifact 中做决策**

光看文字方案，我根本判断不出镜头应该放在 Clawd 身后 3.4 米还是 7 米处。但只要踏上雪板试玩五秒钟，答案立见分晓。

因此，每当遇到关乎审美与手感品味的问题时，不妨让 Claude 生成一个 [Artifact](https://code.claude.com/docs/en/artifacts)——也就是由 Claude 从终端或桌面端直接发布到私密链接的一个可交互实时页面。

```
Make an artifact with three cameras for Aurora Woods. Add sliders
for anything you had to guess, and a button that copies my choices
as a prompt.
```

有些 Artifact 可以长期保留，让你在开发过程中由 Claude 自动同步更新；而另一些则可以是用完即弃的临时页面，专门用来辅助快速拍板。

![](/uploads/addy-osmani-how-i-use-claude-code/body-07-2132668060863737856.jpg)

我的同事 Felix Rieseberg 在[重新设计他的个人网站](https://felixrieseberg.com/made-by-mechanical-means/)时，先后尝试了大约 25 个原型，还会针对自己看中的方案让 Claude 再衍生出 5 个变体。整个项目前后用了大约 60 个线程，而且绝大部分工作都是他在手机上完成的。

当然，你还是得亲自上手去玩。Claude 可以测出“只按住一个键就能跑赢雪崩”，但究竟这样是不是太简单了，还是对于圣诞节清晨坐在屏幕前的五岁孩子来说刚刚好——这个决定得由你来做。

如果是从零开发一款全新应用，可以先让 Claude 做一个能点击串起核心界面交互（UX）的页面，反复调整到你满意为止，然后再让 Claude 基于它去构建真正的应用。

### **5. 让子 Agent 互相辩论**

我不需要搞出一套复杂的 Agent 组织架构图。Claude 自己很擅长拆分任务，而且很多时候单个 Agent 就足以搞定工作。本文提到的整套试玩测试，全程都是在没有任何子 Agent 的单个会话里跑完的。当你确实想动用多个 Agent 时，可以先想清楚该给每个 Agent 提供多少信息：

- **如果是支线任务，给它完整上下文。** 在终端里，`/subtask` 会启动一个了解当前全部对话内容的子 Agent，并在完成后返回结果。或者，如果你想尝试一下坡度更陡的 U 型池（halfpipe）方案，可以用 `/fork` 把当前对话克隆到一个全新的会话里。

- **如果是审查任务，几乎什么背景都别给。** 一个全新的子 Agent 完全不知道你的代码“按理说为什么应该能跑通”，所以直接把应用丢给它，让它想办法把应用搞崩。一个从未见过我开发对话记录的 Claude 就发现：按 V 键切换到广角视角（Wide）后，暂停菜单里显示的仍然是“追尾视角（Chase camera）”。针对代码变更（diff），`/code-review` 命令就能帮你完成这件事。不过千万别让它没完没了地跑下去——我们团队内部曾有一个 PR，一夜之间经历了[五十多轮](https://claude.dev/blog/solving-code-review-at-anthropic/)审查与修复，直到作者手动喊停。如果三轮过后它还在不断挑出问题，不妨先退一步，重新审视整体方案。

- **如果是大规模排查，只给它分配其中一个切片。** 告诉 Claude“使用工作流（Use a workflow）”，它就会[编写一段脚本](https://code.claude.com/docs/en/workflows)来批量调度多个 Agent，确保山脚下的村庄也能得到和山顶同样细致的检查。（如果你是 Pro 用户，可以在 `/config` 中开启 Dynamic workflows。）

```
Use a workflow to stress test all nine zones of the mountain: land
upside down, hit rails sideways, pause in midair. Delegate each finding
to a new agent that attempts to disprove it. Output only findings that
can be reproduced.
```

最后那两句话一定要保留，否则你整个下午都得耗在核实一堆“听起来煞有介事”的疑似 Bug 报告上。

![](/uploads/addy-osmani-how-i-use-claude-code/body-08-2132668179545780224.png)

### **6. 用 TLA+ 检验你的状态机**

有些 Bug 只有在某种此前从未有人尝试过的特定事件发生顺序下才会出现。

借助 TLA+，你可以定义系统的各种状态，然后由模型检测器（model checker）穷举所有可能的事件顺序。我们大多数人平时根本没时间去学 TLA+，但现在你可以直接让 Claude 替你写。

Claude Code 的创造者 Boris Cherny 就曾用定理证明语言 Lean 对 Claude Agent SDK 做过类似的事，仅靠几条简短的提示词就[产出了 16 个修复 Bug 的 PR](https://x.com/bcherny/status/2102543349102338309)。

为了写这篇文章，Claude 也用 TLA+ 检查了 Shred The Halls。它发现在“冲线完赛”与“保存成绩”之间存在一个空隙，于是写了一个 18 行的模型，并在其中定义了一条规则：任何已完赛的滑行成绩都必须被计入。结果模型检测器只用了四步就打破了这条规则。

![](/uploads/addy-osmani-how-i-use-claude-code/body-09-2132668261850611712.png)

原来，玩家冲过终点后会有三秒钟的庆祝画面，之后分数才真正保存。如果你在这三秒内按下暂停并点击“重新开始（Restart）”，刚才的分数就会被直接删掉。Claude 在浏览器里实际复现了这个问题：它以 496,682 分夺冠，结果最终个人最佳纪录却依然是零分。

![](/uploads/addy-osmani-how-i-use-claude-code/body-10-2132668416880414720.jpg)

修复这个 Bug 只需要一行代码。但在之前的 36 趟测试里，这个问题一次也没暴露出来——因为自动驾驶程序永远不会因为性子急而提前点重开。如果你正在编写自动保存、重试机制或状态同步之类的逻辑，可以试试这样提问：

```
Model the sync logic in TLA+. State the invariants in English.
Reproduce each counterexample in the actual implementation, and only then fix it.
```

遇到事件顺序问题就用 TLA+；需要证明对所有输入都恒成立的性质时则用 Lean（例如“连击倍率永远不会超过 10”或“退款金额永远不会超过实付金额”）。不过无论用哪一种，你测试的终归只是代码的抽象模型，模型本身也可能有错。所以一定要亲自读一遍规则定义，并要求 Claude 在真实代码里复现出反例。

如果你实在不想折腾 TLA+，[基于属性的测试（property tests）](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)也是确保 Agent 交付质量不掺水的利器。写下一条你认为绝对不可能失败的断言（比如“完赛成绩必定被计入”），然后用 fast-check 或 Hypothesis 这类库自动生成成千上万组输入——包括中途暂停、重新开始等各种操作组合——去尝试证伪它。

### **7. 合上笔记本电脑**

Shred The Halls 的预告片包含 17 个镜头、共 1,400 帧画面，全都是一帧一帧绘制出来的。根本没必要有人守在屏幕前盯着它画完。本文涉及的所有试玩测试也都是在云端运行的。

[云端会话（cloud sessions）](https://claude.dev/blog/claude-code-in-the-cloud/)最妙的地方在于：就算你合上笔记本电脑，它们也会继续运行，而且你可以随时随地回复它们。我很喜欢这种出门在外也能掏出手机继续推进游戏开发的感觉。当你还在根据已有成果边看边调整时，可以随时接着互动推进；而一旦你已经想清楚“怎样才算大功告成”，就可以彻底放手交给它去收尾。

![](/uploads/addy-osmani-how-i-use-claude-code/body-11-2132668501081149440.jpg)

如果你让电脑保持唤醒状态，本地开发同样可以做到人离开、活不停。

![](/uploads/addy-osmani-how-i-use-claude-code/body-12-2132668830036221952.jpg)

![](/uploads/addy-osmani-how-i-use-claude-code/body-13-2132668925955719168.jpg)

把本地机器连接好之后，你甚至可以在同一个项目里同时使用云端和本地两种环境。比如某项任务需要走你的本地 VPN，或者需要借助模拟器来验证触控输入，你就可以指定让对应的线程运行在你自己的机器上。

在放心离开之前，务必开启主分支保护并配置好自动模式（auto mode）。需要注意的是，云端 Project 线程不会应用你代码仓库里的本地 hooks 或权限规则，因此请把必要的检查放进 CI 流程中，并尽量减少共享出去的密钥（secrets）数量。关于这套配置的起点参考，可以查阅 Claude Code 的[最佳实践文档](https://code.claude.com/docs/en/best-practices)。

对于本地会话，你还可以更进一步，为任何无法挽回的操作（比如丢弃未提交的改动）添加[拒绝规则（deny rules）](https://code.claude.com/docs/en/permissions)。在自动模式介入判断之前，Claude Code 就会优先检查并拦截这些操作。

### **8. 把本地会话当成收件箱来管理**

有些时候，放在本地运行依然是最好的选择。在我那个没有 GPU 的云端会话里，Shred The Halls 每渲染一帧要花 1 到 3 秒。这拿来截张图固然够用，但根本没法告诉我雪崩场景跑起来到底流不流畅。

在终端里，你可以运行 `claude agents` 来查看[所有后台会话的列表](https://code.claude.com/docs/en/agent-view)。你也可以直接输入一项新任务来启动新会话，它会自动进入全新的 worktree 中再开始修改代码。

![](/uploads/addy-osmani-how-i-use-claude-code/body-14-2132669009246232576.png)

在[桌面端应用](https://code.claude.com/docs/en/desktop)中，Claude 可以读取你其他的本地桌面会话并与之发消息互动。因此你可以直接问其中一个会话：“我现在有哪些会话需要我处理？另外，残影滑雪手（ghost rider）和对手配速这两处改动是不是快要起冲突了？”随后，你可以按住 Option 键点击某个会话（在 Windows 和 Linux 上是 Alt 键），在分屏视图中直接打开它。

![](/uploads/addy-osmani-how-i-use-claude-code/body-15-2132669264868126720.jpg)

下面这几个小技巧能让本地体验更上一层楼：

- 把开发环境的 `.env` 文件写进 `.worktreeinclude`，这样每次创建[新的 worktree](https://code.claude.com/docs/en/worktrees) 时都会自动带上它。

- 让 Claude 为每个 worktree 分配独立的端口和数据库，免得某个会话兴高采烈地去验证雪崩效果时，连上的却是另一个会话里的环境。

- 如果你希望新建的 worktree 基于你本地尚未推送的提交（commits），而不是远程仓库的默认分支，可以把 `worktree.baseRef` 设为 `"head"`。

- 如果你正在一个自己信任的代码仓库里工作，可以在前台终端会话收尾时直接运行 `/ship`。Claude 会自动[创建 PR](https://code.claude.com/docs/en/ship-command)、进行代码审查，并一路死磕搞定 CI 报错和审查评论，直到把 PR 打磨到随时可由你点击合并的状态。

当然，凡是涉及高风险改动，或是后续其他代码会纷纷效仿的基础代码模式，我仍然坚持要[由人类亲自阅读](https://claude.dev/blog/solving-code-review-at-anthropic/)，或是通过 Claude 提供的验证证据来做把关。

![](/uploads/addy-osmani-how-i-use-claude-code/body-16-2132669755614273536.jpg)

### **9. 放心让它自动压缩上下文**

当对话变得很长时，Claude 会自动用一份摘要替换掉历史对话，然后继续干活。在目前支持 1M Token 上下文的模型上，这一机制默认会在 [400k Token 左右触发](https://code.claude.com/docs/en/model-config#compaction-near-400k-on-a-1m-model)，我建议保持原样，不用去改它。

摘要的问题在于难免会丢失一部分细节——不过绝大多数情况下这并无大碍。所以不妨问问自己：如果换一个全新的会话，光靠磁盘上现有的内容，它能接着往下干吗？我无意间正好测试过这一点：负责对 Shred The Halls 进行试玩测试的那个会话，手里只有全部游戏文件，没有任何我们之前的对话记录，结果它只用了几分钟就把游戏跑起来并开始滑雪了。

它真正无法还原出来的，是某些决策背后的原因。这款游戏使用 `clawdmus` 作为存档键名，但没人写文档记录过原因。如果你为了跟正式游戏名保持一致而顺手把它“清理”改名了，所有玩家已解锁的滑雪板都会瞬间丢失。项目根目录下的 `CLAUDE.md` 在每次上下文压缩（compaction）后都会被重新加载，所以我会在里面记上一笔：

```
On long tasks, keep a NOTES.md with the goal, what we decided and why, what didn't work, and what's next. Go read it after you compact.
Don't rename the clawdmus save key. Existing saves depend on it.
```

当你把工作迁移到云端，或者度过周末在周一回到电脑前时，这些笔记同样能帮上大忙。如果你想从源头上避免把上下文弄得一团糟，遇到顺带一问的旁支问题可以用 `/btw`；一旦走偏绕了弯路，直接用 `/rewind` 撤销回退，别跟它来回争辩。你也可以在手动压缩时告诉 Claude 你接下来的计划：`/compact keep the carving and camera decisions, the trailer is next.`（保留刻滑与镜头相关的决策，接下来做预告片）。

有时候弯路走得太远，已经没法简单撤销了。遇到这种情况，我会干脆把这一版构建直接丢掉：让 Claude 先把这次学到的经验教训写下来，然后带着一段写得更好的开场提示词，重开一个新会话。

### **10. 让 Claude 帮你打造专属工具与配置**

每当你心想“要是 Claude Code 还能多做点某某功能就好了”的时候，直接把这个需求描述出来，然后[让它给你写一个 Mod](https://claude.dev/blog/getting-started-with-claude-code-mods/)。Mod 在终端和桌面端都能运行。

举个例子，我让 Claude 做了两个 Mod：一个是 Blast Radius（爆炸半径），它会在执行高危命令前先暂停，并展示这条命令将会改动哪些内容；另一个是 Token Weather（Token 天气预报），用来预测我当前上下文窗口的容量走势。（没错，我知道前面刚说过放手让它自动压缩就好——但我上山开滑前就是喜欢先看一眼天气预报。）

![](/uploads/addy-osmani-how-i-use-claude-code/body-17-2132669903320850432.png)

只要一件事你重复做了不止一次，就把它自动化掉。同一个问题你纠正过两次？那就写成一条 lint 规则。某个 Bug 漏网逃过了你的眼睛？那就问问当初本该由哪项检查拦住它，然后让 Claude 在修复 Bug 的同时把这项检查一并补上。发现自己总在一遍遍发送相同的提示词？那就用定时任务（scheduled task），甚至连第一条提示词都不用你手动发。下面就是我为 Shred The Halls 设置的“雪道巡逻队”：

```
/schedule every night, ride Shred The Halls with every rider in every
mode. If anyone gets stuck or a high score doesn't save, open a PR
with a repro and a fix. Otherwise stop.

```

Claude 不可能每次修复都完美无缺。如果你一觉醒来看到一个自己并不想合并的 PR，就把 Claude 当时缺失的信息补充到上面那段提示词里，这样到了第二天晚上它就知道该怎么做了。而每当有新模型发布时，记得运行一次 `/doctor prompt-audit`，找出你的配置里那些已经可以删掉的旧指令。

### **今晚就试试看**

不妨更有野心一点！挑一个你一直拖着没动手的大任务。

用一段话把你的想法讲清楚，要求它交出一段演示视频，然后安心去睡一觉。等第二天早上醒来，看看你打算发出的第二条消息是什么，再问问 Claude：当初如果提前给它补上什么，它本来就能独自一步到位走到那里。

![](/uploads/addy-osmani-how-i-use-claude-code/body-18-2132736805816676352.png)
