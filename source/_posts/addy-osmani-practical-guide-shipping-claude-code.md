---
title: "使用 Claude Code 交付代码的实战指南"
date: "2026-11-25 15:30:08"
updated: "2026-11-25 15:30:08"
permalink: 2026/11/25/addy-osmani-practical-guide-shipping-claude-code/
description: "中文翻译。原作者 Addy Osmani。原文：https://x.com/addyosmani/status/2125492213903978917"
tags:
  - "中文翻译"
  - "AI"
  - "Claude Code"
  - "工程实践"
categories:
  - 翻译
cover: /uploads/addy-osmani-practical-guide-shipping-claude-code/cover.jpg
audio: /uploads/addy-osmani-practical-guide-shipping-claude-code/audio.mp3
audio_mode: podcast
audio_duration: "06:45"
---
中文翻译｜原作者 [Addy Osmani](https://x.com/addyosmani)

原文：<https://x.com/addyosmani/status/2125492213903978917>

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/cover.jpg)

我们刚刚发布了 [Claude Ship](https://claude.com/resources/articles/introducing-claude-ship)，它可以审查你的 Pull Request、处理问题修复，并在团队策略允许的范围内予以批准。你可能已经为这些步骤配置了自定义的 Skill 或工作流，但我们希望提供另一种选择。本指南将结合我在 Claude Code 团队的实践经验，带你逐一了解这些功能。

当你提交一个 Pull Request 后，通常还会有一堆后续工作要做：

- CI 失败
- 代码审查返回了六条评论
- 合并 main 分支时产生冲突

这些都是琐碎的小事，但每一件都会打断你手头专注的工作。

在我们的团队里，这类后续工作通常由 Agent 来完成。例如，它可以接手处理审查者发现的问题，这样当代码作者回来时，PR 已经完成了一轮更新。

就我的经验而言，这是一种更高效、也更愉悦的编程方式。它能最大限度地减少上下文切换，让我保持在心流状态。

我们曾在[这篇文章](https://claude.dev/blog/solving-code-review-at-anthropic/)中介绍过 Claude Code 团队的代码审查流程，并在[这篇文章](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)中探讨过支撑该流程的底层验证机制。

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-01.png)

Claude Ship 面向那些团队在 GitHub 上协作、但自身没有管理员权限的开发者或技术负责人。你现在就可以独自上手，只需运行几条命令，并将摸索出的经验保存到仓库文件中供团队审阅。只有当团队希望让 Agent 在团队的 PR 上自动执行这些操作时，才需要管理员介入。

你依然是整个流程的架构师——要构建什么、如何构建，以及合并的准入门槛是什么，都由你来定义。

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-02.jpg)

### **PR 提交后的流程**

提交 PR 之后，你需要找出问题、解决问题，并最终决定这项变更是否可以合并。

**Claude Ship 由三个协同承担这项工作的 Agent 组成：Code Review、PR Steward（Beta 版）和 Claude Approvals（Beta 版）。**

Code Review 会从多个视角对照代码库对 Pull Request 进行深度审查。它会收集发现的问题，对其进行对抗性验证，分类整理后发布到 PR 中。

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-03.png)

PR Steward 致力于让 PR 的各项检查保持绿灯通过，但在设计上不会批准或合并 Pull Request。它会在 CI 检查失败、出现合并冲突，或收到来自 Code Review、其他审查工具及团队成员的审查反馈时主动介入。每次推送代码后，它都会发表评论，说明修改了哪些内容以及如何撤销这些修改。

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-04.jpg)

在此基础上，**Claude Approvals** 会执行团队以文件形式编写在代码仓库中的审批策略。如果策略允许，Claude 可以自行批准常规变更；对于特定场景，也可以要求更深入的人工审批。它的运作方式就像是一个更智能的 CODEOWNERS 文件。团队可以让 Claude Approvals 在决策过程中综合考量多种信号，包括 Code Review 的审查结果或团队自定义的分类器。

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-05.jpg)

目前 Code Review 已正式全面开放，其余两项功能处于 Beta 测试阶段。/ship 是你在 Claude Code 中自行运行的命令，用于在自己的 Pull Request 上体验 Claude Ship。它已内置于最新版本的 Claude Code 中，即使管理员尚未开启任何云端 Agent，也可以直接使用。

如今你已经可以将前两个步骤部分自动化。最后一个步骤则取决于你在分支保护规则以及策略文件（如果团队采用的话）中所做的决策设置。以下是使用 Claude Ship 旗下的三个 Agent 对整个流程的具体拆解：

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-06.jpg)

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-07.jpg)

### **在你自己的 PR 上**

**今天就开始使用 /code-review**

读完本文后，如果你只打算尝试一件事，那就是在推送分支之前先审查一下自己的分支。在这个阶段捕获的任何 Bug，日后就更不容易变成审查评论或失败的检查项，从而把你从下一个任务中拽回来。在 Claude Code 提示符下输入以下命令：

```
/code-review
```

它会审查你当前分支上的提交以及尚未提交的更改，排查其中的正确性 Bug。以下几个常用变体值得记一下：

```
/code-review high 1234       # 以 high 力度审查 PR 1234
/code-review --fix           # 将审查结果直接应用到工作树
/code-review --comment 1234  # 将审查结果发布到 PR 评论中
/code-review ultra           # 在云端运行更深度的审查
```

审查力度（effort）的范围从 low 到 max：low 只会返回审查最确信的问题，而更高的级别则会提供更广泛的结果集（包括一些把握没那么大的问题）。该命令会记住你上次使用的力度，因此如果变更的风险等级发生了变化，记得输入新的级别。

几点注意事项：

- 使用 ultra 选项时要格外留意：它在云端运行，需要登录 claude.ai，并且可能会在你的套餐之外单独计费。尝试之前请先阅读 [ultrareview 文档](https://code.claude.com/docs/en/ultrareview)。
- 在后台审查期间由 --fix 所做的修改，可能无法被 /rewind 捕获。如果你希望保留轻松回退的途径，请先提交代码。
- 本地的 /code-review 会读取你的 CLAUDE.md 文件，但不会读取 REVIEW.md。这一点在后文中很关键。

你首先应该做的，是运行几次 /code-review，了解它能抓出哪些问题、又会在哪些地方出错。这些经验稍后就会派上用场。

**在下一个 PR 中运行 /ship**

准备好之后，输入：

```
/ship
```

如果你的分支还没有创建 PR，/ship 将依次执行以下操作：

1. 提交你尚未提交的更改。它的行为等同于运行 git add -A，因此会遵循你的 .gitignore 配置。如有必要，它会自动创建一个新分支，并利用当前会话来编写提交信息。在正式提交前你会收到通知，随时可以按 Esc 键中止。
2. 以你的身份推送分支并创建 PR。
3. 使用 /code-review 执行一次代码审查（除非该提交已经由 Code Review 审查过）。如果代码审查报告了任何问题，它会自动帮你修复那些它判定为有效的问题。
4. 持续监控（watch）该 PR 长达七天。期间它会处理失败的检查项、合并冲突以及审查评论，并在 PR 被合并或关闭时自动退出。

第一步中，/ship 会像运行了 git add -A 一样提交所有未决更改，这有时会让人措手不及，所以在运行 /ship 之前请务必先执行一下 git status。

如果更改涉及文件名看起来像密钥（secret）的文件，或是用于设定规则的文件（例如 CLAUDE.md、REVIEW.md，以及 .claude/ 或 .github/ 目录下的任何内容），该命令都不会予以提交。你需要事先手动提交这些更改。

此外，如果你正在公开仓库中工作，该命令也不会代你提交任何更改。你必须先手动提交所有未决更改才能继续；如果 PR 已经存在，它也不会将你尚未提交的更改包含进去。

**可选：指定力度级别、PR 或 Bot**

```
/ship high            # 以 high 力度运行
/ship 41              # 处理 #41 号 Pull Request
/ship +my-lint-bot    # 同时读取来自 my-lint-bot 的评论
/ship stop            # 结束监控
```

默认情况下，该命令会读取你本人、拥有写入权限的成员以及 Claude GitHub App 发表的评论。你可以通过 +name 的形式指定额外的 Bot。如果该 Bot 发表了评论，它将被视为一项需要对照代码进行核实的断言。

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-08.jpg)

**让 Claude 监控 PR**

Claude 会在你的本机上以你的身份监控 PR，并消耗你的额度。合上笔记本电脑会导致监控中断，因此请保持会话开启并让机器处于唤醒状态。你还需要先登录 GitHub CLI（预先运行 gh auth login），而且它只会监控由你本人创建的 PR。

在非[自动模式](https://code.claude.com/docs/en/permission-modes)下，[监控进程](https://code.claude.com/docs/en/ship-command#what-claude-does-during-a-watch)会在每次遇到提示时停下来等待你的响应。它无法在 bypass-permissions（跳过权限）模式下运行监控。另外请注意，在 Windows 系统上，/ship 会创建 PR 并执行审查，但不会启动监控。

请确保监控任务拥有独立的检出目录（checkout），你需要让目标分支一直保持在检出状态。如果你打算紧接着投入下一个任务，请务必为其中之一使用单独的 worktree。

如果监控未能启动，Claude 会说明原因，但仍会照常审查 PR。例如，如果你的仓库在 .claude/settings.json 中为 Bash 配置了 PreToolUse 或 PermissionRequest 钩子（hook），就无法运行监控。

此外，当你离开电脑时，监控过程依然会消耗模型对话轮次，这些都会计入你的套餐用量或 API 账单。首次使用时，建议留在电脑旁观察一下，确保用量符合你的预期。

**仅在你信任的仓库上运行监控**

在必要时，监控进程会将基础分支（base branch）合并到你的分支中，随后运行测试等命令。换句话说，在监控运行期间，任何有权限向基础分支合入更改的人，都有能力在你的机器上执行命令。**请务必只在你信任所有基础分支可合入人员的仓库上，于本地运行监控。**

Claude 被明确设定为绝不合并 PR，同时 Claude Code 也会限制它在无人值守轮次中可执行的 gh 和 git 命令，防止直接合并或强制推送。监控进程自身生成的提交也会排除掉所有设定规则的文件：.github/、CODEOWNERS、CLAUDE.md、.claude/、git hooks 等。

不过，这并不能防御所有风险路径。例如，测试脚本同样是以你的凭据权限运行的；而且如果你在某个轮次期间手动输入了消息，就会解除该轮次的命令限制。此外，如果仓库启用了自动合并（auto-merge），监控进程推送的某次修复最终可能会满足合并条件，从而触发 GitHub 自动合并。

另外，Claude 在监控期间执行的提交和推送不受仓库中本地 git hooks 的约束，因此请确保将所有必要的检查都配置到 CI 和分支保护规则中。

如需了解监控功能的完整条款，请在首次使用前于产品中运行 /ship terms。

**对已有 PR 使用 /steward**

许多 PR 并不需要再做一次代码审查，而是需要有人跟进到底直至合并。如果你手头有这样的 PR，可以检出对应分支并运行：

```
/steward 41
```

它只会运行 /ship 中的监控组件：监控由你创建的 PR，处理失败的检查、合并冲突和审查评论等事项，而不会事先执行代码审查。

如果不指定 PR 编号，它会默认监控当前分支对应的 PR。它同样支持 +name 形式的 Bot 参数，且前文提到的各项注意事项在此同样适用。

不过，如果某个 PR 已经被打上了 Steward 标签，它就不会再运行本地监控。而且如果当前环境无法启动监控，/steward 将不会执行任何操作。

如果你想停止监控，可以使用 /steward stop 或 /ship stop。由于一个会话同一时间只能运行一个监控任务，启动新的监控会自动终止前一个。

注意不要把 /steward 和 PR Steward 搞混：后者是由管理员启用后、以 claude[bot] 身份运行的团队级服务；而 /steward 命令则是在你的本地会话中、以你本人的身份运行。

带有未通过检查项（亮红灯）的 PR 是个不错的练手起点，深陷合并冲突循环的 PR 也很适合交给它。反过来，正处于设计方案争论中的 PR 则不适合——因为那是需要你自己去拍板解决的讨论。

**Claude 会将重大决策上报给你**

在监控过程中，Claude 的指令是自行处理小改动，而将更重大的问题上报给你。例如：

- 要求重新设计某部分内容，比如新增 API 或扩大变更范围
- 它未能解决的安全问题

对于同一个问题，它最多也只会推送 3 次修改，随后便会汇报已尝试过的解决方案。

这与我们在[验证机制博文](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)中提出的观点大体一致：如果我们反复运行同一项检查，历经三轮尝试依然失败，那么解题思路本身大概率就是错的。

到了这一步，它就会把问题上报给代码作者。

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-09.jpg)

### **在你的代码仓库中**

当你用这种方式处理过几个 PR 之后，就会开始发现一些规律性的模式。例如：

- 同一位审查者反复提出的同类评论
- Claude 每次都要自行摸索一遍的环境启动步骤
- 时好时坏的不稳定检查项（flaky check）

你可以开始把这些经验写下来供整个团队共享，具体写入哪个文件，取决于需要读取它的工具：

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-10.jpg)

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-11.jpg)

**把高频审查评论转化为审查规则**

假设有同事先后两次提醒你，要确保新增的查询包含租户（tenant）校验。如果你使用的是本地审查，可以把这条规则写进 CLAUDE.md，因为 /ship 会调用 /code-review 来执行审查。而如果你的仓库启用了 Code Review，专门针对代码审查的规则可以放在根目录的 REVIEW.md 中：

```
# 审查说明

## 这里的 Important 指什么

错误的结果、数据泄露，或任何会阻碍回滚的问题。
代码风格和命名问题最多算作 Nit。

## 必查项
- 数据库查询必须限定在调用方所属的租户范围内。
- 新增的 API 路由必须包含集成测试。

## 保持精简
- 最多报告五个 Nit。
- 跳过自动生成的文件和 lockfile。
- 关于代码行为的断言必须注明具体文件和行号。
```

Code Review 不会从当前被审查的 PR 分支中读取 REVIEW.md 文件。此外，诸如排除路径和限制 Nit 数量等部分指令，只有在默认分支受保护时才会被遵循。

并非每条评论都应该上升为规则。在我们团队内部有一条原则：某个模式必须至少在 2 个 PR 中重复出现，才值得考虑将其提炼为规则；随后由人工审批那个新增该规则的 PR。这是一个值得借鉴的准入标准。同时，你也应该根据需要及时删除规则。

**把重复的环境准备步骤转化为验证 Skill**

如果你发现自己总是在反复告诉 Claude 如何启动应用并导航到特定页面，不妨干脆把它写下来。创建 .claude/skills/verify/SKILL.md 文件。它可以放在仓库根目录，也可以放在相应代码所在的目录中。

```
---
name: verify
description: 运行 Web 应用并端到端测试变更。在提交代码前使用。
---
```

1. 使用 npm run dev:stack 启动服务栈。

2. 等待 3000 端口上的 /healthz 接口返回 200。

3. 使用预置的测试账号登录。

4. 在浏览器中实际走一遍修改后的业务流程并截图。

5. 汇报你执行的步骤以及观察到的结果。缺少这些内容时不得报告成功。

请务必根据你的实际项目自定义上述命令。

让 Claude 试跑几次，并修复其中任何不稳定的行为。人们会无视自己不信任的验证流程。

**把重复的 PR 维护经验转化为 Steward 规则**

这一点很容易被忽略：本地监控会从你的工作目录读取 .claude/skills/steward/SKILL.md 文件，而运行在 Anthropic 云端的 PR Steward 则会从默认分支读取该文件。下面是一个示例：

```
---
name: steward
description: 本仓库维护 PR 的内部守则
user-invocable: false
disable-model-invocation: true
---
```

- 使用 npm install 重新生成 lockfile，不要手动编辑。

- `e2e-nightly` 不太稳定。在排查原因之前先重新运行一次。

- 在推送修复代码前，先运行 npm test 和 npm run lint。

- 涉及 API 设计的评论请留给代码作者本人处理。

在这个示例中，顶部的两项配置可确保该文件不会出现在 / 菜单中，也不会进入 Claude 自主挑选调用的常规 Skill 列表。

Steward 规则文件无法改变监控机制本身的限制。不过，任何有权限向仓库合并代码的人都可以编辑该文件，因此在审查对它的改动时，请像审查 CI 变更一样谨慎。

如果你的团队日后启用了 PR Steward，一旦这些准则合入默认分支，它们就会在 Anthropic 云端生效。

### **扩展到整个团队的 PR**

**标准化 PR 提交后的流程**

在你自己的几个 PR 上运行过 /ship 之后，你就会对 Claude Ship 能在整个团队的 PR 中发挥多大作用做到心中有数。本文接下来的内容专为你在与管理员沟通时准备，涵盖了你需要向管理员申请哪些支持，以及如何安全地逐步推广。

在[正式起步](https://code.claude.com/docs/en/claude-ship#who-can-use-claude-ship)时，你需要向管理员申请单独一个试点仓库、召集几位志愿者，并约定一段有限的测试周期，先在你们自己的 Pull Request 上测试 Claude Ship。

1. **提前商定预算限制。**
2. **保护仓库的默认分支。** 仓库管理员可以设置此项要求，确保任何更新都必须通过 PR 进行、且最新一次推送必须获得批准，同时确保 Claude GitHub App 不在豁免名单中。
3. **为该仓库启用 Code Review。** 你所在 Claude 组织中拥有管理员角色的所有者（Owner）可以开启 Code Review。
4. **以手动模式启用 PR Steward。** 同样由该 Owner 开启 PR Steward，使其在拥有写入权限的用户评论 @claude steward 时介入，或在代码作者主动选择开启自动介入时触发。发表评论 @claude stop 即可停止 Steward。
5. **创建一份观察模式（observe mode）的审批策略。** 这个文件与其他普通文件无异，你可以在自己的 PR 中创建它；但由于合并该文件即会为仓库启用 Approvals 功能，请务必事先与 Owner 沟通确认。

PR Steward 在设计上不会批准或合并 Pull Request，因此请务必利用分支保护规则，配置好合并前所需的审批要求。

PR Steward 会读取审查者的评论并据此执行部分操作。与所有解析文本的 Agent 一样，它也可能会被人们写下的话语所欺骗。请确保仅在协作者均受信任的仓库中使用它；对于针对不受信任用户评论所做出的修改，请仔细核查 PR Steward 的变更内容。

**配置你的第一份审批策略**

对于审批策略，Claude Approvals 会读取默认分支上的 .claude/approvals.yml 文件。第一份基础策略可以像下面这样简单：

```
# .claude/approvals.yml

version: 1
mode: observe

rules:
- purpose: "一次变更需要两个人批准。"
paths: ["**"]
verdict: { claude: comments, seats: 2 }
advisory: [claude/code_review]

- purpose: "修改审查规则需要两个人批准。"
paths: ["**/.claude/**", "**/REVIEW.md", "**/CLAUDE.md", "**/CODEOWNERS", ".github/**"]
nested: inherit

verdict: { claude: comments, seats: 2 }
```

seats 表示必须批准的人数，PR 作者本人可以占据其中一个席位。

这里有一个小细节需要注意：当监控进程将基础分支合并进来之后，最新的提交会变成一个合并提交（merge commit），此时没有人会自动坐在这个提交的作者席位上。因此，PR 作者需要发表评论 @claude approve。

当规则的裁决结果（verdict）设为 claude: comments 时，Claude 不会予以批准。如果同时匹配多条规则，将以最严格的那条为准。在观察模式下，检查项只会输出裁决结果，而不会实际执行批准。

请务必保留 advisory 那一行。一旦策略文件合入默认分支，Code Review 就只会在匹配了点名包含它的规则的 PR 上自动启动；因此如果没有这一行，你的自动代码审查就会停止。咨询性（advisory）审查不会影响最终裁决，并且会按照你现有的设置运行。需要注意的是，即使在关闭了 Code Review 的情况下，策略文件中只要点名引用了 Code Review，依然可能触发计费审查。

如果你想看看在 Claude 审查通过的情况下哪些路径可以降低审批门槛，可以把 advisory 那一行替换为 override，并相应更新该规则的 purpose 说明（例如改为：“当 Claude 的审查通过时，一人批准即可，且由 Claude 予以批准。”）。

```
 override:
      - { if: "claude/code_review = pass", verdict: { claude: approves, seats: 1 } }

```

由于 override 中同样引用了 Code Review，这些 Pull Request 依然会自动触发代码审查。当审查通过时，override 会接管原规则的决定，将其替换为“1 个席位 + Claude 的批准”。代码作者本人就能填补这 1 个席位，因此检查项现在会报告“Claude 本会批准此变更”。不过要注意，Pull Request 中的文本内容可能会左右 Claude 的审查判断；一旦发生这种情况，这条 override 规则就会降低该 Pull Request 所需的审批门槛。

如果某些代码路径必须始终由人工审批，请将它们放进一条不带 override 的规则中（见下一节第 1 步）。在合并此配置前，请务必告知预算负责人，因为**像这样配置的策略即使处于观察模式下，也会在每次推送时触发计费的 Code Review**，无论你原有的 Code Review 设置如何。

你还可以构建自己的分类器（classifier），用来判断诸如“这个 PR 是否与数据迁移有关？”之类的问题。[自定义分类器](https://code.claude.com/docs/en/approvals-classifiers#add-a-custom-classifier)存放在默认分支的 .claude/classifiers/<name>/def.yml 中，并且每次运行都会计费，即使在观察模式下也是如此。建议起步阶段先专注于文件路径和 Code Review 结果即可。

**持续监控并过渡到强制执行**

我们团队内部的代码提交门禁也采用了与观察模式相同的流程。它会在观察模式下记录原本会做出的裁决，方便我们在将其设为强制要求之前先分析误报情况。你可以在 Claude Approvals 检查项及其关联评论中看到这些裁决结果。

请记住，只有当你真正去跟进观察时，观察模式才能发挥价值。在启用一两周之后，回过头去复盘那些已合并的 PR，对比一下它的裁决结果与团队审查者的实际行为有何异同。

添加 override 规则后，前两行的情况便开始适用。

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-12.jpg)

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-13.jpg)

抽查几个具体的 PR 案例：如果换作是你，你会如何决定？当时是哪条规则做出了这个裁决？你会如何调整？请重点关注第二行的情况，在放宽任何规则之前，先把这些问题解决掉。

在正式开启强制执行之前，有一点必须明确：Claude 给出的批准在 GitHub 上会被计为真实的审批通过。如果分支规则集只要求一个批准，那么单靠 Claude 的批准就已经足够了。因此，请务必将你的审批策略文件与分支保护规则结合起来一并核对。

如果你启用了自动合并（auto-merge），同时又配置了仅靠代码作者本人即可满足条件的策略（例如上文提到的 override），就可能会出现无需任何人介入、PR 就自动合并的情况。请针对每条路径明确决定是否允许这种行为，并将其清晰地记录下来。

随后，请按以下顺序正式收紧并启用策略：

1. 对于始终需要他人复核把关的代码路径，使用不带 if 或 override 的规则。没有任何分类器结果能够覆盖它，而且 nested: inherit 会将该规则延续到拥有自身独立策略的子目录中。

```
- purpose: "认证、计费和 CI 相关变更需要一位非作者的人员批准。"
    paths: ["src/auth/**", "src/billing/**", ".github/**"]
    nested: inherit
    verdict:
      claude: comments
      seats: [{ count: 1, from: [humans, "!pr/authors"] }]

```

2. 移除 mode: observe 并合并。现在，只要规则中指定由 Claude 批准的地方，Claude 都可以正式执行批准操作了。
3. 大约五分钟后，在仍处于开启状态的 PR 上评论 @claude approvals rerun，以清理掉陈旧的检查结果。重新运行可能会再次产生分类器的计费。
4. 请仓库管理员将 Claude Approvals 检查项设为必过项（required），并将其来源指定为 Claude 应用。在此之前，无论该检查项结果如何，你的 PR 依然可以被合并。

Claude Ship 及相关本地命令均使用 AI 技术，它们仍有可能遗漏 Bug、安全问题及其他隐患，因此请保留你现有的所有测试、扫描工具和人工审查员。

### **本周就可以尝试的事**

我想明确一点：对于 Claude Code 团队而言，调用 Agent 的那个人必须对代码变更负责——就如同代码是他亲手敲出来的一样。

你的团队依然应当对 PR 的范围、设计方案、验证证据以及合并准入规则负责。秉持这些原则，你可以从以下几个步骤开始行动：

1. **今天：** 在你当前的分支上运行 /code-review。记下它在哪些地方判错了，又漏掉了哪些问题。
2. **下一个 PR：** 在一个你信任所有具备合并权限成员的仓库中，尝试运行 /ship，并留在电脑旁观察。另外，在另一个终端和独立的 Git 检出目录中，找一个现有的 PR 试试 /steward。
3. **本周五之前：** 挑出你重复提及次数最多的那条规则，写入 CLAUDE.md、REVIEW.md 或某个 Skill 中，并为此创建一个小型 PR。请亲自手动提交代码，因为 /ship 不会提交规则文件。随后将这个 PR 以及观察模式策略示例分享给你的团队。

如果你实践了上述步骤，我非常想知道哪个规则文件带来的影响最大，以及你最终选择把哪些任务继续留给自己亲自完成。

![](/uploads/addy-osmani-practical-guide-shipping-claude-code/body-14.png)
