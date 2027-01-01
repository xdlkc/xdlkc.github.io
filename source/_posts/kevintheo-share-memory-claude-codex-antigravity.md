---
title: "如何在 Claude Code、Codex 与 Antigravity 之间共享同一套记忆"
date: 2027-01-01 10:35:00
kind: repost
categories:
  - 转载
tags:
  - "中文翻译"
  - "AI"
  - "智能体"
  - "工作流"
author: "Kevin Theo (@kevintheo)"
source_name: "X"
original_url: https://x.com/kevintheo/status/2138626711298212288
original_title: "How to share one memory across Claude Code, Codex, and Antigravity"
canonical_original: true
cover: /uploads/kevintheo-share-memory-claude-codex-antigravity/cover.jpg
---

> 中文翻译（由 agy 译制）｜原作者：Kevin Theo (@kevintheo)｜原文：<https://x.com/kevintheo/status/2138626711298212288>（2026-12-31）

![封面译图：如何在 Claude Code、Codex 与 Antigravity 之间共享同一套记忆](/uploads/kevintheo-share-memory-claude-codex-antigravity/cover.jpg)

在 Claude Code、Codex 和 Antigravity 之间来回切换，同时试图让三套内置记忆保持同步，结果注定是你每周都要花上一半时间，向彼此自相矛盾的智能体反复解释早已定下的决策。

大多数开发者已经搞定了静态项目规则：把构建命令和代码规范写进 `AGENTS.md`，提交到 Git，三款工具就能读取同一份基线。真正容易崩盘的，是你在日常协作中一路解释的那些内容：你偏好的工作方式、你已经纠正过的错误，以及你当初为什么选了某个工具而不是另一个。

在我上一篇关于维护单个 Claude Code 业务工作区的实战指南中，我讲过如何防止单个智能体的文件随时间推移而腐化。但一旦你同时并行使用 Claude Code、Codex 和 Antigravity，只做好单一工具内部的整洁已经不够了。你需要一套统一的共享记忆架构，让每个智能体运行框架（harness）都能读取和更新，同时又互不踩脚。

下文所有内容都源于我每天在两套截然不同的环境中同时运行这三个框架的实战经验：一套是横跨约一百个文件夹的多项目业务工作区，另一套是独立的软件产品代码仓库。文中涉及的所有框架限制、配置开关与 GitHub Issue 均已按 2026 年 12 月的状态核对无误。

## 别再同步三家厂商的记忆了，认准一个文件夹

几乎所有讨论如何同步 Claude Code、Codex 和 Antigravity 的帖子，从一开始就建立在错误的前提之上。大家总想把三家供应商各自独立的记忆机制同步起来，或者给这三个 CLI 硬接上一个自动化的 LLM 记忆服务器。

每家厂商都自带一套本地孤岛。Claude Code 会把项目笔记写进 `~/.claude/projects/<project>/memory/`，Codex 有一条可选的 `~/.codex/memories/MEMORY.md` 管线（默认关闭），而 Antigravity 的规则系统会在全局加载 `AGENTS.md` 以及 `~/.gemini/AGENTS.md` 和 `GEMINI.md`，却把跨会话的对话记忆留在了官方规则文档之外。

试图让三份副本保持一致很快就会失败。两份副本迟早会在“哪条规则才是最新版”上产生分歧，而且每个框架都会按不同的大小上限静默截断启动文件。Claude Code 会丢弃 `MEMORY.md` 中超过 200 行或 25 KB 的所有内容（把你追加在最底部的新笔记悄无声息地裁掉），而 Codex 默认会在 32 KiB 处截断它的 `AGENTS.md` 加载链（由 `project_doc_max_bytes` 控制，详见 openai/codex#13386）。

自动化的 LLM 记忆提取器听起来更省心——直到你真正去审查它们到底存了些什么。2026 年 3 月针对 Mem0 的一次生产环境审计（mem0ai/mem0#4573）检查了 32 天内收集的 10,134 条记录，发现其中 97.8% 都是垃圾。经过去重与筛选后仅剩 224 条，其中 186 条必须重写，真正干净可用的只有 38 条；与此同时，产生幻觉的用户画像还会反哺到后续对话轮次中并不断成倍放大。

其他自动记忆工具也撞上了类似的南墙。Honcho（plastic-labs/honcho#817）在多方会话中把 AI 的回复误归属给人类用户，还在 SDK 版本不匹配后静默返回空结果；而 claude-mem（thedotmack/claude-mem#2837）则直接把 `<claude-mem-context>` 块追加进受 Git 跟踪的 `AGENTS.md` 文件里，用临时性的聊天碎语污染了 Git 工作树。

解法平淡无奇却立竿见影：禁用或重定向相互竞争的自动记忆功能，让所有工具都指向磁盘上同一个纯 Markdown 编写的单一事实源。保持 Codex 的本地记忆处于关闭状态（在 `~/.codex/config.toml` 中设置 `memories = false` 和 `generate_memories = false`），不要依赖 Antigravity 中隐藏的厂商记忆；而在 Claude Code 中，要么彻底禁用自动记忆（通过 `/memory`、`autoMemoryEnabled: false` 或 `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`），要么将 `autoMemoryDirectory`（或软链接）指向你唯一的共享文件夹。

## 四种记忆需要四个不同的归宿

大多数人把硬性规则、个人品味、Bug 绕行方案和架构演进历史全都塞进同一个臃肿的文件里，然后纳闷为什么不出一个月，所有智能体就开始无视其中一半的内容。你反复解释的这四类信息有着截然不同的生命周期，因此需要四个各自独立的归宿。

硬性规则归入一份简短的 `AGENTS.md`。把不可妥协的边界、构建与测试命令，以及指向其他记忆文件的索引指针放进仓库根目录下的单一 `AGENTS.md` 中，这样 Claude Code、Codex 和 Antigravity 启动时都会加载完全一致的基本准则。保持它足够精简，使其远低于 25 KB 和 32 KiB 这两条截断线。

这里要小心一个很容易踩的 Claude Code 陷阱。默认情况下，只有当该文件夹或更高层目录树中不存在 `CLAUDE.md` 时，Claude Code 才会加载项目的 `AGENTS.md`。请在 `~/.claude/settings.json` 中将 `pluginConfigs["agents-md@builtin"].options.instructionFiles` 设为 `claude-md-and-agents-md`，这样即便存在 `CLAUDE.md`，Claude Code 也会在每个项目文件夹中读取 `AGENTS.md`；同时保留一个极简的 `~/.claude/CLAUDE.md` 来导入 `AGENTS.md` 作为用户级兜底，让你的全局规则依然统一存放在 `~/.claude/AGENTS.md` 中。

你喜欢的工作方式应当归入一份 `working-style.md`。把跨项目的个人偏好与品味（比如选项的呈现格式、行文语气、审批习惯、UI 默认倾向）放进一份约 60 行的动态维护文件中，并在根索引顶部附近挂上链接。当你纠正智能体时，仅限当前项目的偏好就变成该项目文件里的一行记录，全局习惯则变成 `working-style.md` 里的一行记录；未经你明确同意，任何工具都不得修改默认常驻加载的硬性规则。

你已经纠正过的错误应当归入一份动态更新的 `agent-traps.md`，而不是一份无限增长的失败日志。这是我在自己的软件产品仓库里吃过亏才换来的教训：一份只增不减的 `failure-ledger.md` 曾膨胀到 98 行历史复盘记录，最终彻底沦为噪音，逼得我把它完全废弃。

现在，反复出现的环境与工具链暗坑（如 shell 引号转义错误、包类型检查命令、git worktree 陷阱、浏览器测试怪癖）都按主题分组，以单行条目的形式保存在 `docs/runbooks/agent-traps.md` 中；每当工具链发生变化，任何智能体都可以就地更新。频繁重复的多步修复流程则会沉淀为 `.agents/skills/` 下的共享技能（skills），并从同一个权威文件夹创建软链接，从而让 Claude Code、Codex 和 Antigravity 执行完全一致的操作规程。

![配图 1（译图）](/uploads/kevintheo-share-memory-claude-codex-antigravity/img-01.jpg)

你为什么选某个工具而非另一个，应当写进附带重审触发条件的 19 行架构决策记录（ADR）。普通的决策日志很快就会变成官僚迷宫，因为前提条件早已改变，旧结论却依然僵死在磁盘上。如果没有当初的推理过程和失效条件，智能体就会把上个季度的临时妥协方案生搬硬套到完全不适用的新场景中。

每一次真正的架构选型或供应商取舍，都对应一份简短的架构决策记录（`docs/adr/NNNN-slug.md`），其中只包含四个字段：背景（Context）、备选方案（Options considered，包括否决每个落选方案的一票否决理由）、决策（Decision），以及后果与重审触发条件（Consequences，外加足以启动重新评估的确切触发条件）。再为该文件夹配上一份“每项决策占一行”的索引文件（`docs/decisions.md`），标明每项决策的作用范围；一旦你调整方向，当天就把被替代的 ADR 标记为 `Superseded by NNNN`。

## 两套实战配置及其适用场景

我在两套完全独立的配置下运行 Claude Code、Codex 和 Antigravity，分别用来解决两种不同规模的工作。不要把企业级的繁重管线照搬到单个代码仓库里，也不要指望靠五个扁平文件就能撑起一百个业务文件夹。

### 方案一：一个仓库、三款工具、零数据库

我的独立软件产品仓库完全运行在 Git 和纯 Markdown 之上——零向量数据库、零记忆类 MCP 服务器、零后台守护进程。在三款工具之间切换的独立开发者中，十有八九今晚就该直接从这套方案起步。

整份共享规则页（`AGENTS.md`）只有 36 行（7.2 KB），统管在该仓库中工作的每一个模型。当前活跃上下文存放在两个极小的文件里：`docs/LIVING-SPEC.md`（用 9 行写明这款产品是什么、不是什么）以及 `docs/CURRENT-STATION.md`（用 2 行写明我眼下正在构建什么）。

工具调用方式写在 `docs/runbooks/tools.md`（26 行）里，纠正过的工具链踩坑记录写在 `docs/runbooks/agent-traps.md` 里，而 `docs/adr/` 下的 23 份 ADR 承载了每一项重大决策背后的完整权衡。代码改动都在隔离的 git worktree 中进行，因此并行的 Claude、Codex 和 Antigravity 会话绝不会在分支上发生冲突；纯文档修改直接提交到 `main` 分支，而限制在 10 行以内的 Pull Request 正文就是唯一的构建日志。

### 方案二：一百个文件夹、一层 CLI 搜索

一旦你的工作区横跨几十个活跃项目、联系人、供应商报价和历史决策，在一百个文件夹里跑 `rg` 就会漏掉一半上下文。我的多项目业务工作区依然以 Markdown 作为唯一主数据源（由一份精简的 92 行、12.1 KB 的 `MEMORY.md` 路由索引指向 200 多个主题文件和各项目的 `AGENTS.md` 文件），并在此之上增加了一层本地 Qdrant 混合搜索层（稠密向量加 BM25）——但它严格只作为 shell CLI 调用，绝不作为 MCP 服务器挂载。

通过两个纯 Python 命令（`search_unified.py` 和 `memory_unified.py`）来执行检索与存储，在各个维度上都完胜 MCP 记忆服务器：启动提示词无需承担任何 MCP 工具 Schema 的上下文开销，Claude Code、Codex 和 Antigravity 都能通过各自的 shell 调用完全相同的命令，而且每次写入都会强制先做去重。

当一条新事实与现有记忆的相似度超过 0.7 时，智能体会使用原子操作 `--supersede <id>` 进行更新（相似度高于 0.93 时自动替代），从而确保两个相互冲突的值绝不会同时处于激活状态。目前，这个本地存储库追踪着 4,319 条活跃记忆和 1,290 条已被干净替代的历史条目，外加每 30 分钟刷新一次的 467,435 个已索引 Markdown 文本块。如果索引清单（manifest）超过 48 小时未更新，每次查询都会打印醒目的索引过期警告横幅；而当后端发生故障时，命令会返回退出码 `3`，而不是假装查询结果为零。

为了把三个框架产生的所有编辑都安全备份下来，同时不让辅助工具在提交钩子（commit hooks）上绊倒，一个每 30 分钟运行一次的纯 Python 自动保存脚本会跨工作区仓库和记忆仓库自动提交并推送变更——无论文件出自哪个模型之手。它会逐个文件执行密钥扫描并检查 2 MB 的新文件体积上限，因此即便某个文件被拦截，也只是该文件保持未提交状态，而不会卡住整次备份。

## 我尚未解决的四个真实局限

请保持务实的预期。即便这两套方案每天都在实际运转，仍然存在四个尚未解决的真实局限。

第一，跨三款工具的“零成本全自动记忆捕获”依然不存在。由于后台 LLM 对话记录提取器会产生过多噪音，持久可靠的记忆仍然依赖于在每次纠偏、定夺或任务交接之后养成显式写入的习惯。

第二，用户级全局配置目录依然按厂商割裂。即便在 `~/.claude/settings.json` 中把 Claude Code 配置为加载 `AGENTS.md`（外加在 `~/.claude/CLAUDE.md` 中放一个导入 `AGENTS.md` 的极简兜底文件），你的全局规则依然分散在主目录下的三个独立位置：`~/.claude/AGENTS.md`、`~/.codex/AGENTS.md` 和 `~/.gemini/AGENTS.md`（外加 `GEMINI.md`）。如果没有一个小巧的同步脚本从单一主文件向外分发，各个主目录里的全局指令迟早会出现漂移。

第三，Claude Code 会静默创建子目录记忆孤岛。即便你已经把工作区根目录对应的 `projects/<root>/memory` 文件夹软链接到了共享目录，只要在嵌套子文件夹内启动 Claude，它就会另行生成一个私有的记忆文件夹，而 Codex 和 Antigravity 根本不会去加载它。彻底关闭 Claude 自动记忆（`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`），或者定期巡检 `~/.claude/projects/*/memory`，是唯一干净的防范手段。

![配图 2（译图）](/uploads/kevintheo-share-memory-claude-codex-antigravity/img-02.jpg)

第四，如果不设上限，Git 里的纯 Markdown 文件照样会越长越臃肿。即便在我那套精简的软件产品仓库里，动态维护的决策表最终还是突破了 1,200 行，踩坑记录文件也超过了 400 行。纯文本能消除厂商锁定和提取幻觉，却消除不了渐进式的膨胀与漂移；你依然需要设定硬性的体积上限并定期修剪。

## 无需盯紧每次对话，记忆更新如何流转

经常有人问，记忆能不能在三款工具之间自动更新。对每一轮原始聊天做全自动提取注定会失败，但只要设置三个微小的流程触发点，就能以近乎为零的手动维护成本拿到 90% 的收益。

触发点 1：在纠正智能体的当轮对话立即更新。千万不要等到长会话结束再整理，因为上下文压缩（compaction）会在任何人来得及保存之前就抹掉对话中途的纠偏信息。在 `AGENTS.md` 里写下一条规则：当我纠正你的工作方式时，必须在同一轮回复中向 `working-style.md`（若属全局偏好）或对应项目文件（若属局部偏好）追加一行记录，且未经询问绝不得直接修改 `AGENTS.md` 本身。

触发点 2：先写 19 行 ADR，再写代码。一旦你拍板了某项技术取舍（比如“选 Postgres 而非 SQLite”、“选 Playwright 而非 Puppeteer”），立刻让你手头正在使用的工具往 `docs/adr/` 里写入一份简短的 ADR，并在 `docs/decisions.md` 中追加一行索引指针。明天当你换用另一个框架打开项目时，它只需五秒钟就能读到确切的决策依据与重审条件。

触发点 3：每次切换工具或触及上下文上限时，传递一份 Markdown 交接简报。千万不要把 Claude Code 里十几屏的终端输出直接复制粘贴进 Codex 或 Antigravity。让即将退出的会话写一份 20 行的交接文件（包含当前目标、已做出的决策及原因、改动过的文件、明确定义的下一步），然后让下一个工具直接读取该路径接手。在 macOS 上，我的开源技能 `context-handoff` 会在 Claude 会话接近 85% 上下文占用时自动完成这一交接闭环。

## 应当避开的四个共享记忆陷阱

网上流传的大多数“通用 AI 记忆”方案都会引入额外的活动部件，它们出起故障来比单纯的“失忆”还要糟糕。请把以下四样东西彻底踢出你的工作流：

第一，剔除常驻后台、往黑盒向量库里灌数据的 LLM 对话提取器。Mem0 高达 97.8% 的垃圾率以及 Honcho 的说话人归属错误绝非偶发的边缘情况；在原始工具输出上跑提取提示词，会把临时的调试状态固化成永久性的错误事实。如果你确实还想在文件之外保留可搜索的聊天历史，请务必关闭自动注入，仅在显式召回时按需拉取。

第二，在本地单人开发环境中剔除 MCP 记忆服务器。接入记忆类 MCP 会把额外的工具 Schema 塞进每一轮提示词，模型经常静默跳过记忆工具调用且不在日志里留下一丝报错，而缺乏 `--supersede` 替代机制的简陋存储库更会在好几个月里反复把早已被推翻的旧决策翻出来。纯文本文件加上 `rg`（或一个小巧的 shell CLI）在 Claude Code、Codex 和 Antigravity 中表现完全一致，而且零 Token 膨胀。

第三，绝不要让记忆插件自动编辑受 Git 跟踪的 `AGENTS.md` 文件，也不要永久保留只增不减的失败日志。像 claude-mem 这样往 `AGENTS.md` 里注入 `<claude-mem-context>` 块的插件，会污染你的 Git 工作树，把原本稳定的规则与单次会话的噪音混作一团；而只增不减的错误记录表则会不断堆积过时的临时绕行方案，直到像我攒到 98 行那样不得不彻底废弃。

第四，不要用 Notion 或共享云端 Wiki 充当编码智能体的实时记忆。API 调用会让每次查询都面临额外延迟与限流失败风险，把具备读写权限的云端令牌交给三个编码 CLI 会显著扩大凭证泄露的爆炸半径，而且一旦你在并行的 git worktree 上开展工作，云端页面立刻就会与本地分支脱节。

## 今晚就为三款工具配好共享记忆

你不需要再多订一份月度付费服务，也不需要搭一套 Docker 服务栈，就能让 Claude Code、Codex 和 Antigravity 共享同一个大脑。

如果你想在共享 Markdown 文件夹之外配齐自动化护栏，我个人工作流中的三个 MIT 开源协议仓库已在 GitHub 公开（仅依赖 Python 标准库，零遥测）：`agent-memory-maintenance`（`npx skills add kevintheo-ai/agent-memory-maintenance`）可跨三款工具对 `AGENTS.md`、`MEMORY.md` 字节上限、过度膨胀的文件、损坏的 YAML 头以及软链接技能执行只读审计；`context-handoff` 可在上下文占用达到 85% 时自动生成干净的 Markdown 交接文档；`agent-ops-kit` 则增加了每晚跨模型的规则文件矛盾检查。

如果你今晚就想在不安装任何工具的前提下，为现有代码仓库接入“方案一”的共享记忆结构，可以把下面这段独立的初始化提示词粘贴进 Claude Code、Codex 或 Antigravity：

如果你更愿意花 60 秒手动放入起步配置，可以把下面这段内容添加到仓库的 `AGENTS.md` 中：

接着，把下面这份 19 行的 ADR 模板保存为 `docs/adr/TEMPLATE.md`，避免决策日志僵化成死板的官僚文件：

你不需要三个 AI 框架背着你各自抄写笔记；你真正需要的，是磁盘上一份纯文本的单一事实源——让每个模型都能读取、干净地更新，并清楚何时该用新决策替代旧记录。上述三个配套仓库均已基于 MIT 协议开源：[github.com/kevintheo-ai/agent-memory-maintenance](https://github.com/kevintheo-ai/agent-memory-maintenance)、[github.com/kevintheo-ai/context-handoff](https://github.com/kevintheo-ai/context-handoff) 和 [github.com/kevintheo-ai/agent-ops-kit](https://github.com/kevintheo-ai/agent-ops-kit)。
