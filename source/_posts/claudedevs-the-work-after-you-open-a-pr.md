---
title: "发起 PR 之后的工作：使用 Claude Code 交付代码的实战指南"
date: 2026-11-25 07:07:17
kind: repost
categories:
  - 转载
tags:
  - "中文翻译"
  - "Claude Code"
  - "AI编程"
author: "Addy Osmani"
source_name: "Claude.dev"
original_url: https://claude.dev/blog/the-work-after-you-open-a-pr/
original_title: "The work after you open a PR: A practical guide to shipping with Claude Code"
canonical_original: true
cover: /uploads/claudedevs-the-work-after-you-open-a-pr/cover.png
---

> 中文翻译（由 agy 译制）｜[ClaudeDevs (@ClaudeDevs) 来源帖](https://x.com/ClaudeDevs/status/2125365668463993091)

![译图：使用 Claude Code 交付代码的实用指南](/uploads/claudedevs-the-work-after-you-open-a-pr/cover.png)

发起拉取请求（Pull Request，简称 PR）后，使用 /ship 将后续跟进工作交给 Claude Code。本文将介绍如何调校偏好设置，让你始终保持心流状态。

作者：Addy Osmani

发布日期：2026 年 11 月 24 日

当你发起一个 PR 时，通常还会面临一连串后续工作：

- CI 检查失败
- 代码审查返回了六条评论
- 合并 main 分支时产生冲突

这些都是不起眼的小任务，但每一件都会打断你手头专注的工作。

在 Claude Code 团队内部，这类后续跟进工作通常由智能体（Agent）来完成。例如，它可以接手处理审查者发现的问题，等代码作者回来查看时，PR 已经完成了一轮更新。

以我的经验来看，这是一种更高效也更愉悦的编程方式。它能最大限度减少上下文切换，让我保持在心流状态中。

我们此前介绍过 Claude Code 团队使用的代码审查流程，以及支撑该流程的底层验证机制。本文将介绍如何借助近期随 Claude Ship 发布的一系列新功能，在你自己的代码仓库中搭建起这套工作流。

本文面向团队在 GitHub 上协作、但本人没有管理员权限的开发者或技术负责人（Tech Lead）。你现在就可以独自上手，只需运行几条命令，再把摸索出的经验保存到仓库文件中交由团队评审。只有当团队希望让智能体在团队成员的 PR 上自动执行这套流程时，才需要管理员介入。

你依然是整个流程的架构师——构建什么、如何构建，以及合并代码的准入门槛是什么，仍然由你来定义。

## PR 后续工作流程

发起 PR 之后，你需要发现问题、解决问题，并最终决定该变更是否可以合并。

Claude Ship 由三个专门负责这项工作的智能体组成：Code Review、PR Steward（Beta 版）和 Claude Approvals（Beta 版）。其中 Code Review 已全面开放（GA），其余两个目前处于 Beta 测试阶段。`/ship` 是你在 Claude Code 中手动运行的命令，用于在自己的 PR 上试用 Claude Ship。它内置于最新版本的 Claude Code 中，即便管理员尚未开启任何智能体也能正常使用。目前你已经可以将前两个步骤部分自动化；最后一个步骤则取决于你在分支保护规则以及策略文件（如果团队采用了的话）中所设定的决策机制。以下是结合 Claude Ship 旗下三个智能体的具体分工拆解：

| 你希望 Claude 做的事 | 运行方式 | 运行位置 |
| --- | --- | --- |
| 在其他人查看之前提前找出 Bug | `/code-review` | 你的会话 |
| 发起 PR、执行审查并持续处理后续反馈 | `/ship` | 你的会话 |
| 持续照看你已发起的 PR | `/steward` | 你的会话 |
| 在团队所有 PR 上自动执行上述流程 | Claude Ship | 默认运行在 Anthropic 云端，由你的团队配置 |

## 在你自己的 PR 上

### 今天就从 `/code-review` 开始上手

如果读完本文你只打算实践一件事，那就是在推送分支之前先对它进行一次审查。在这个阶段拦截下来的 Bug，就不太会在之后变成审查评论或失败的检查项，把你从下一个任务中拽回来。在 Claude Code 提示符下输入以下命令：

```
/code-review
```

它会审查你当前分支上的提交记录以及尚未提交的更改，排查正确性方面的 Bug。以下几个常用变体值得留意：

```
/code-review high 1234       # review PR 1234 at high effort
/code-review --fix           # apply the findings to your working tree
/code-review --comment 1234  # post the findings on the PR
/code-review ultra           # run a deeper review in the cloud
```

审查力度（effort）从 low 到 max 不等。在 low 档位下，你只会看到审查把握最大的问题；调高档位后，你会看到更多发现，其中也包含一些把握相对没那么大的问题。Claude 会记住你上次使用的档位，因此如果变更的风险等级发生了变化，记得重新设置。

几点注意事项：

- 使用 ultra 档位时需格外留意：它在云端运行，需要登录 claude.ai，且可能会在你的订阅套餐之外单独计费。尝试前请先阅读 ultrareview 文档。
- 在后台审查期间由 `--fix` 执行的修改可能无法被 `/rewind` 捕获。如果你希望保留轻松回退的余地，请先提交代码。
- 本地的 `/code-review` 会读取你的 `CLAUDE.md` 文件，但不会读取 `REVIEW.md`。这一点在后文中很关键。

你第一步应该做的是多运行几次 `/code-review`，摸清它擅长捕捉哪些问题、又在哪些地方容易误判。这些经验稍后就会派上用场。

### 在下一个 PR 中运行 `/ship`

准备好之后，输入：

```
/ship
```

如果你当前分支还没有对应的 PR，`/ship` 将依次执行以下操作：

1. 提交未决更改。它的行为等同于运行 `git add -A`，因此会遵循你的 `.gitignore` 配置。如有必要，它会自动创建新分支，并利用你当前的会话编写提交信息（commit message）。在正式提交前你会收到通知，按 Esc 键即可中止。
2. 以你的身份推送代码并创建 PR。
3. 使用 `/code-review` 执行代码审查（除非该提交已由 Code Review 审查过）。如果代码审查报告了任何问题，它会代你修复其中被判定为确实有效的问题。
4. 持续值守（watch）该 PR 最长七天。它会处理失败的检查项、合并冲突以及审查评论，并在 PR 合并或关闭后退出。

在第一步中，`/ship` 会像运行了 `git add -A` 一样提交所有未决更改，这有时会让开发者措手不及，因此在运行 `/ship` 之前请务必先执行 `git status` 检查状态。

该命令不会提交涉及文件名疑似密钥（secrets）的更改，也不会提交用于设定规则的文件，例如 `CLAUDE.md`、`REVIEW.md`，或是 `.claude/` 与 `.github/` 目录下的任何文件。这类更改需要你事先手动提交。

此外，如果你在公开仓库（public repository）中工作，该命令不会代你提交任何更改。你必须先手动提交所有未决更改才能继续；如果 PR 已经存在，它也不会将你尚未提交的更改包含进去。

可选用法：指定审查力度、目标 PR 或机器人账号（bot）

```
/ship high            # run at high effort
/ship 41              # work on pull request #41
/ship +my-lint-bot    # also read comments from my-lint-bot
/ship stop            # end the watch
```

默认情况下，该命令会读取你本人、拥有写入权限的协作者以及 Claude GitHub App 发表的评论。你可以通过 `+name` 的形式指定额外的机器人；一旦该机器人发表评论，Claude 就会将其视作一条待核验的断言（assertion），与代码进行比对检查。

#### 让 Claude 值守 PR

Claude 会在你的本地机器上、以你的身份值守 PR，并消耗你的配额。合上笔记本电脑会导致值守中断，因此请保持会话开启且机器处于唤醒状态。你还需要提前登录 GitHub CLI（先运行 `gh auth login`），并且它只会值守由你本人发起的 PR。

在自动模式（auto mode）以外的任何模式下，值守进程在每次弹出提示时都会停下来等待你的回应。它无法在绕过权限模式（bypass-permissions mode）下执行值守。请注意，在 Windows 系统上，`/ship` 会创建 PR 并完成审查，但不会启动值守。

请确保值守任务拥有独立的代码检出目录（checkout）。你需要让该分支保持在检出状态；如果你准备直接投入下一个开发任务，请务必为其中一个任务使用单独的工作树（worktree）。

如果值守启动失败，Claude 会说明具体原因，但仍会对 PR 进行审查。例如，如果你在仓库的 `.claude/settings.json` 中针对 Bash 配置了 `PreToolUse` 或 `PermissionRequest` 钩子（hook），就无法运行值守。

此外，在你离开期间，值守仍会持续消耗模型对话轮次（turns），并计入你的套餐用量或 API 账单。首次使用时，建议守在机器旁观察一下，确保用量符合你的预期。

#### 仅在你信任的仓库中运行值守

必要时，值守进程会将基线分支（base branch）合并到你的分支中，随后运行测试等命令。换言之，任何有权限向基线分支合入代码的人，都能在值守期间间接在你的机器上执行命令。因此，请仅在信任所有基线分支可合入者的仓库中，于本地运行值守。

系统已明确指示 Claude 绝不能合并 PR，同时 Claude Code 也会限制无人值守轮次中允许执行的 gh 和 git 命令，防止直接合并或强制推送（force-push）。值守进程自行生成的提交也会排除所有用于设定规则的文件：`.github/`、`CODEOWNERS`、`CLAUDE.md`、`.claude/` 以及 git 钩子等。

不过，这并不能防御所有风险路径。例如，测试脚本同样以你的凭据权限运行；而且如果你在某个轮次进行中输入了一条消息，该轮次的上述命令限制就会被解除。此外，如果仓库启用了自动合并（auto-merge），值守进程提交的一次修复可能会恰好满足合并条件，从而触发 GitHub 自动合入。

另外，Claude 在值守期间执行的提交与推送不受本地仓库中 git 钩子的约束，因此请务必将所有必须执行的检查配置到 CI 和分支保护规则中。

在首次使用前，请在产品中运行 `/ship terms` 查看完整的值守服务条款。

### 使用 `/steward` 照看现有 PR

许多 PR 并不需要再做一轮代码审查，只是需要有人一路跟进直到顺利合并。如果你手头有这样的 PR，检出对应分支并运行：

```
/steward 41
```

它会只运行 `/ship` 中的值守组件：持续值守你发起的 PR，完成修复失败检查、解决合并冲突、回应审查评论等工作，而不会先做一轮代码审查。

如果不指定 PR 编号，它默认会值守当前分支关联的 PR。它同样支持 `+name` 形式的机器人参数，且前文提到的各项注意事项同样适用。

不过，如果某个 PR 已经打上了 Steward 标签，它就不会再启动本地值守。而且如果当前环境无法运行值守，`/steward` 将不会执行任何操作。

如果你想停止值守，可以使用 `/steward stop` 或 `/ship stop`。由于一个会话同一时间只能运行一个值守任务，启动新的值守会自动终止前一个。

注意不要将 `/steward` 与 PR Steward 混淆：后者是由管理员开启后、以 `claude[bot]` 身份运行的团队级服务；而 `/steward` 命令是在你的会话中、以你本人的身份运行的。

检查项飘红（失败）的 PR 是个很好的切入点；深陷合并冲突循环的 PR 也很适合交给它。相反，正处于方案设计争论中的 PR 则不适合——因为那是需要由你亲自拍板定夺的讨论。

### Claude 会将重大决策上报给你

在值守机制中，系统指示 Claude 自行处理小型修改，并将影响较大的问题上报（escalate）给你。例如：

- 要求重新设计某部分内容，比如新增 API 或扩大变更范围
- 它无法自行解决的安全问题

此外，针对同一个问题它最多只会推送 3 次修改，随后便会汇报已尝试过的解决方案。

这与我们在验证机制那篇博客文章中提出的观点大体一致：如果反复运行同一项检查，经过三轮尝试依然失败，那么大概率是解决思路本身出了问题。

此时，它就会将问题上报给代码作者。

## 在你的代码仓库中

当你用这种方式处理过几个 PR 之后，就会开始发现一些重复出现的规律。例如：

- 同一位审查者反复提出相同的评论
- Claude 每次都得重新摸索一遍的环境启动步骤
- 时好时坏的不稳定检查项（flaky check）

你可以根据需要读取这些信息的工具，将它们记录到以下几类文件中，供整个团队共享：

| 反复出现的内容 | 写入位置 | 读取方 |
| --- | --- | --- |
| 代码应当遵循的规范约定 | `CLAUDE.md` | Claude Code、本地 `/code-review`、Code Review 和 PR Steward |
| 关于如何审查 PR 的规则 | `REVIEW.md` | Code Review 和 PR Steward（本地 `/code-review` 不读取） |
| 如何启动应用并验证功能 | `.claude/skills/verify/SKILL.md` | 验证变更时的 Claude Code |
| 当前仓库的 PR 应当如何照看维护 | `.claude/skills/steward/SKILL.md` | `/ship`、`/steward` 和 PR Steward |

### 将高频评论转化为审查规则

假设有同事先后两次提醒你确保新增查询包含租户校验（tenant check）。如果你使用本地审查，可以把这条规则写进 `CLAUDE.md`，因为 `/ship` 调用的是 `/code-review` 来执行审查。如果你的仓库已启用 Code Review，则可以在根目录的 `REVIEW.md` 中编写仅用于代码审查的专属规则：

```
# Review instructions

## What Important means here
Wrong results, leaked data or anything that blocks a rollback.
Style and naming are Nit at most.

## Always check
- Database queries are scoped to the caller's tenant.
- New API routes have an integration test.

## Keep it quiet
- Report at most five Nits.
- Skip generated files and lockfiles.
- Behavior claims need a file and line.
```

Code Review 不会读取被审查 PR 中的 `REVIEW.md` 文件。此外，诸如排除路径、限制细节问题（Nit）数量等部分指令，只有在默认分支受保护的情况下才会被采纳。

并非每条评论都应该上升为规则。在我们团队内部有一条原则：某种模式必须至少在 2 个 PR 中重复出现，才会考虑将其沉淀为规则，随后再由人工审批新增该规则的 PR。这是一个值得借鉴的准入门槛。同时，你也应该根据需要及时删除不再适用的规则。

### 将重复的环境准备转化为 verify 技能

如果你发现自己总是在一遍遍告诉 Claude 如何启动应用并跳转到特定页面，不妨直接把它写下来。创建 `.claude/skills/verify/SKILL.md` 文件，放在仓库根目录或对应代码所在目录均可。

```
---
name: verify
description: Run the web app and exercise a change end to end. Use before committing.
---

1. Start the stack with npm run dev:stack.
2. Wait for /healthz on port 3000 to return 200.
3. Sign in with the seeded test account.
4. Exercise the changed flow in the browser and take a screenshot.
5. Report the steps you ran and what you saw. Don't report success without them.
```

请务必根据你的实际项目自定义其中的命令。

让 Claude 多运行几次，并修复其中任何不稳定的行为。人们会无视自己不信任的验证流程。

### 将重复的 PR 维护工作转化为 steward 规则

这一点很容易被忽略。本地值守会从你的工作目录读取 `.claude/skills/steward/SKILL.md` 文件。

而运行在 Anthropic 云端的 PR Steward，则会从默认分支读取该文件。

```
---
name: steward
description: House rules for looking after PRs in this repository
user-invocable: false
disable-model-invocation: true
---

- Regenerate the lockfile with npm install; don't edit it by hand.
- `e2e-nightly` is flaky. Re-run it once before looking for a cause.
- Run npm test and npm run lint before pushing a fix.
- Leave comments about API design to the author.
```

在上面的示例中，那两项配置会让该技能既不出现在 / 菜单中，也不会被 Claude 自行主动选用。

steward 文件无法更改值守本身的安全限制。不过，任何有权限向仓库合并代码的人都可以修改该文件，因此在审查对它的改动时，应当像审查 CI 配置变更一样谨慎。

如果你的团队日后开启了 PR Steward，只要这些准则已合入默认分支，就会直接在 Anthropic 云端生效。

## 在团队的所有 PR 中推广

### 标准化 PR 后续工作流程

在你自己的几个 PR 上运行过 `/ship` 之后，你就会对 Claude Ship 能在整个团队的 PR 中发挥什么作用心中有数。本文余下部分旨在帮助你与管理员展开沟通：需要申请哪些配置，以及如何安全地逐步落地。

起步阶段，你需要向管理员申请单个试点仓库、召集几位志愿者，并划定一段有限的测试周期，先在各自发起的 PR 上试用 Claude Ship。

1. 提前商定预算上限。
2. 保护仓库的默认分支。仓库管理员可以配置这一要求，确保任何更新都必须通过 PR 进行、且最新一次推送（latest push）必须获得审批通过，同时确保 Claude GitHub App 不在绕过规则的豁免名单（bypass list）中。
3. 为该仓库启用 Code Review。Claude 组织中具备管理员权限的 Owner 角色可以开启 Code Review。
4. 以手动模式（Manual mode）启用 PR Steward。同一位 Owner 可以配置 PR Steward，使其在拥有写入权限的用户评论 `@claude steward` 时介入，或在代码作者主动选择开启（opt in）时自动介入。评论 `@claude stop` 即可停止 Steward。
5. 创建观察模式（observe mode）下的审批策略。该策略文件与普通文件无异，你可以在自己的 PR 中创建它；但由于合并该文件即意味着为整个仓库启用 Approvals 功能，合并前请先与 Owner 确认。

PR Steward 在设计上不会审批或合并 PR，因此请务必通过分支保护规则来强制要求合并前获得所需的审批。

PR Steward 会读取审查者的评论并据此执行部分操作。与所有解析文本的智能体一样，它也可能会被人们的言论误导。请确保仅在协作者均受信任的仓库中使用它，并仔细核查 PR Steward 根据非受信任用户的评论所做出的代码修改。

### 配置你的第一份审批策略

对于审批策略，Claude Approvals 会读取默认分支上的 `.claude/approvals.yml` 文件。一份简单的初始策略可以这样写：

```
# .claude/approvals.yml
version: 1
mode: observe
rules:
  - purpose: "A change takes two people."
    paths: ["**"]
    verdict: { claude: comments, seats: 2 }
    advisory: [claude/code_review]
  - purpose: "A change to the review rules takes two people."
    paths: ["**/.claude/**", "**/REVIEW.md", "**/CLAUDE.md", "**/CODEOWNERS", ".github/**"]
    nested: inherit
    verdict: { claude: comments, seats: 2 }
```

`seats` 表示必须参与审批的人数席位，PR 作者本人可以占用其中一个席位。

这里有一个细节需要注意：当值守进程将基线分支合并进来后，最新的一次提交会变成合并提交（merge commit），此时没有人自动占据该提交的作者席位，因此 PR 作者需要手动评论 `@claude approve`。

当某条规则的裁决结果（verdict）设为 `claude: comments` 时，Claude 只发表评论而不会批准通过。如果同时匹配多条规则，将以最严格的那条为准。在观察模式下，检查项只会告诉你它原本会做出怎样的决定，Claude 不会实际批准任何内容。

切勿删掉 `advisory` 那一行。一旦策略文件合入默认分支，Code Review 就只会在匹配了显式点名它的规则的 PR 上自动触发；没有这一行，你的自动代码审查就会直接停止。咨询性质（advisory）的审查不会改变最终裁决结果，并会沿用你现有的配置运行。需要注意的是，在策略中点名调用 Code Review 可能会触发计费审查——即便仓库本身的 Code Review 处于关闭状态。

如果你想看看在 Claude 审查通过的情况下哪些路径可以降低审批门槛，可以把 `advisory` 行替换为 `override`（覆盖规则），并相应更新该规则的 `purpose` 描述，例如改为“当 Claude 审查通过时，一人审批即可且由 Claude 予以批准”。

```
    override:
      - { if: "claude/code_review = pass", verdict: { claude: approves, seats: 1 } }
```

这条 `override` 同样点名了 Code Review，因此相关 PR 依然会获得自动审查。当审查通过时，`override` 会将该规则的裁决替换为“1 个席位 + Claude 批准”。由于作者本人就能填补这 1 个席位，此时检查项便会报告 Claude 原本会批准该 PR。但要注意，PR 中的文本内容可能会左右 Claude 的审查判断；一旦受到影响，这条覆盖规则就会降低该 PR 实际所需的审批门槛。

如果某些路径必须始终由人工审批，请将它们放进不带 `override` 的规则中（见下一节第 1 步）。在合并此配置前，请务必告知预算负责人：以这种方式使用 Claude 审查的策略会开始对 Code Review 计费，即便处于观察模式也是如此。无论你原有的 Code Review 设置如何，每次推送代码时它都可能产生计费。

你还可以针对诸如“这个 PR 是否与迁移相关？”之类的问题构建自定义分类器（classifier）。自定义分类器保存在默认分支的 `.claude/classifiers/<name>/def.yml` 中，每次运行均会独立计费（包括在观察模式下）。建议初期先聚焦于利用文件路径和 Code Review 结果来制定规则。

### 持续观察并过渡到强制执行

我们团队内部的提交门禁（commit gate）也采用了与观察模式相同的流程：先在观察模式下记录系统原本会做出的裁决，以便我们在将其设为强制要求之前先行分析误判（false positives）。你可以在 Claude Approvals 检查项及其关联评论中看到这些裁决结果。

请记住，观察模式只有在实际去监控复盘时才能发挥价值。启用一两周后，请回看已合并的 PR，对比策略裁决与团队审查者的实际行为。

下表中的前两行适用于你已添加 `override` 覆盖规则的情形。

| 策略判定结果 | 你的审查者表现 | 应对措施 |
| --- | --- | --- |
| 将予批准 | 直接批准，无额外补充意见 | 保留该规则 |
| 将予批准 | 要求修改代码 | 新增一条要求人工参与的路径规则；或者如果审查本应发现该问题，则完善 `REVIEW.md` |
| 需要两人参与 | 每次都只是扫一眼就批准 | 积累足够多样本后，考虑收窄该规则的覆盖范围 |
| 需要两人参与 | 提出了有实质价值的问题 | 保留该规则 |

抽查几个示例 PR：换作是你，你会如何裁决？当时是哪条规则做出的决定？你会调整哪些地方？请重点关注表格中的第二行情况，在放宽任何规则之前，务必先解决这些问题。

在切换到强制执行之前，有一点必须清楚：Claude 给出的批准在 GitHub 上会被计为真实有效的批准（approval）。如果仓库规则集（ruleset）只要求一个批准，那么单靠 Claude 的批准就足以满足条件。因此，请务必将审批策略与分支保护规则结合起来一并核对。

如果你启用了自动合并（auto-merge），又配置了仅靠作者本人即可满足条件的策略（例如上文中的 `override`），就可能出现无需任何他人操作便自动合并的 PR。请针对每个代码路径明确决定是否允许这种情况，并将其明确记录下来。

随后，按以下顺序正式锁定强制策略：

1. 对于始终需要他人复核的路径，使用不带 `if` 或 `override` 的规则。任何分类器结果都无法覆盖这类规则，且 `nested: inherit` 会将其向下继承到拥有独立策略文件的子目录中。

YAML 代码

```
  - purpose: "Auth, billing and CI take a person who isn't an author."
    paths: ["src/auth/**", "src/billing/**", ".github/**"]
    nested: inherit
    verdict:
      claude: comments
      seats: [{ count: 1, from: [humans, "!pr/authors"] }]
```
2. 移除 `mode: observe` 并合并。现在，只要规则判定批准，Claude 就可以正式给出批准。
3. 大约五分钟后，在当前开启的 PR 下评论 `@claude approvals rerun`，清理掉过期的旧结果。重新运行可能会再次产生分类器计费。
4. 请仓库管理员将 Claude Approvals 检查项设为必选（required），并将其来源指定为 Claude 应用。在此之前，无论该检查项结果如何，你的 PR 依然可以被合并。

Claude Ship 及相关本地命令均使用 AI，它们仍可能遗漏 Bug、安全问题及其他隐患，因此请保留你现有的全部测试、扫描工具和人工审查机制。

## 本周就可以动手尝试的事

我想明确一点：在 Claude Code 团队内部，调用智能体的那个人需要对最终变更负责，就如同这些代码是他亲手敲出来的一样。

你的团队依然应当对 PR 的变更范围、设计方案、验证依据以及合并准入规则负责。秉持这些原则，你可以从以下几步开始行动：

1. 今天：在你当前的分支上运行 `/code-review`，记下它误判了什么、又遗漏了什么。
2. 下一个 PR：在一个你信任所有具备合并权限成员的仓库中，尝试运行 `/ship`，并守在旁边观察运行情况。另外在另一个终端和独立的 git 检出目录（checkout）中，找一个现有 PR 试试 `/steward`。
3. 本周五之前：将你重复最多的一条规范写成规则，放进 `CLAUDE.md`、`REVIEW.md` 或某个技能文件中，提交一个小 PR。由于 `/ship` 不会自动提交规则文件，请亲自完成这次提交。随后将这个 PR 以及观察模式策略示例分享给你的团队。

如果你付诸实践了，我非常想知道哪一个规则文件带来的影响最大，以及你最终选择把哪些任务继续留在自己手中亲自完成。
