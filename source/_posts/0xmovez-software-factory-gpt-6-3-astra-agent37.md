---
title: "如何在一夜之间用 GPT-6.3 Astra 和 agent37 搭建软件工厂（完整课程）"
date: "2026-12-26 11:52:58"
updated: "2026-12-26 11:52:58"
permalink: 2026/12/26/0xmovez-software-factory-gpt-6-3-astra-agent37/
description: "中文翻译。原作者 Movez（@0xMovez）。原文：https://x.com/0xMovez/status/2133566261262995619 。原文发布时间：2026-12-17 22:13（北京时间）"
categories:
  - 翻译
tags:
  - "中文翻译"
  - "AI"
  - "GPT-6.3 Astra"
  - "Codex"
  - "软件工厂"
cover: /uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/cover.jpg
audio: /uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/audio.mp3
audio_mode: podcast
audio_duration: "07:36"
---

中文翻译｜原作者 [Movez（@0xMovez）](https://x.com/0xMovez)

原文：<https://x.com/0xMovez/status/2133566261262995619>

原文发布时间：2026-12-17 22:13（北京时间）

![封面（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/cover.jpg)

**GPT-6.3 Astra 是第一个真正能让你放心丢在那里跑上一整夜的模型，但 99% 的人却依然在聊天窗口里像看孩子一样守着它到凌晨两点**

- 其中一半人输入一条提示词，盯着看二十分钟就合上笔记本电脑，结果直接把运行进程杀死了

- 另一半人开启了持久模式（Persistent mode），丢下一句“把我的应用改得更好”，结果一觉醒来面对的是一堆根本没人想要的 diff

OpenAI 于 12 月 11 日发布了这款模型：

> **嵌入帖子 · @OpenAI (OpenAI)**
>
> GPT-6.3 Astra 能够端到端地构建以前任何模型都无法完成的事物。
>
> 包括这段视频。
>
> 它在编程、视觉设计和专业工作领域树立了新的前沿标杆——同时也是这一路上更出色的协作者。
>
> 今日起逐步推出，相同订阅档位下的 Plus、Pro 和 Business 用户可获得比 GPT-6.2 Astra 多 3 倍的使用额度。
>
> https://t.co/hnpAM1PBeR
>
> https://x.com/OpenAI/status/2131466959531442389
>
> （此嵌入帖子包含视频。）

> **在分享干货之前，欢迎关注我的 Substack 获取更多内容：[substack.com/@0xmovez](https://substack.com/@0xmovez)**

如果你觉得“软件工厂”是世界 500 强企业的专利——得配一个平台团队和一张高昂的 Kubernetes 账单，那你并不孤单。我以前也是这么想的。

但其实，软件工厂不过是三件枯燥的小事：一个写得清清楚楚的工单队列、一台在你合上笔记本后依然开着的电脑，以及无需你亲自盯场就能直接说“不”的门禁。

模型这一环在本周已经解决了。Claire Vo 让 GPT-6.3 Astra 搭配 Codex 持久模式连续运行了 12 个小时，从她的代码库里一举砍掉了 250,000 行代码。

OpenAI 自己的团队在零手写代码的情况下，交付了约 100 万行代码和 1,500 个已合并的 Pull Request，其中有些 Codex 运行实例在单个任务上连续工作超过 6 个小时。

现在还会出问题的，是围绕模型之外的一切。

Armin Ronacher 仅凭一条提示词让 Astra 工厂连续跑了 35 个小时：79 次提交、约 1,200 美元的 API 账单，用他自己的话说，没有产出任何有价值的东西。同样的模型。没有队列，没有门禁，也没有停止规则。

在本文中，我将手把手带你搭建一套真正跑得通的版本：

- 哪些工作适合交给夜班，哪些工作只会在黑夜里白白烧钱

- 建在 [Agent37](https://www.agent37.com/solutions/codex-hosting) 上的工厂车间：一个工头（foreman）、一个预热好的 worker 模板、每张工单一个全新的沙箱

- 能让 Astra 真正收尾交差而不是跑偏失控的工单格式

- 面向工头的持久模式，外加无需你手动干预即可自动开班的定时任务（cron）

- 针对高难度工单的三选一（best-of-3）机制，让你早上能从三个跑通的方案中择优录取

- 用代码实现的门禁，在 35 小时灾难发生之前就将其拦下

- 来自 OpenAI 团队关于 Astra、AGENTS.md 和智能体团队的 8 条提示词

- 早上 07:30 推送到你手机上的晨报、12 条可直接复制粘贴的工厂提示词，以及跑一整晚的真实账单

只需一个晚上就能搭好。建议先收藏本文，你后面一定会回来翻看的。

---



## 工厂是如何运转的

一个模型，三种岗位，中间夹着一个从不思考、只管计数的傻瓜脚本。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-1.jpg)

- GPT-6.3 Astra，持久模式 —— 工头（foreman）：读取队列、编写任务简报、决定哪些工单分三路并行尝试、撰写晨间报告。

- GPT-6.3 Astra，中等推理强度（medium）—— worker：每个实例负责一张工单、独占一个沙箱，不断循环直到自己的测试通过为止。

- GPT-6.3 Astra，低推理强度（low）—— 审查员（reviewer）：一个从未见过 worker 推理过程的全新会话，专门负责找茬、试图击穿这份 diff。

- night.js —— 纯代码逻辑：配额上限、通过 exec 执行测试、diff 行数预算、流水账本、停工时间。

- [Agent37](https://www.agent37.com/docs/agents-api/codex.md) —— 车间底座：运行在常驻实例上的 Codex、能唤醒休眠机器的 cron 定时任务、支持三选一的实例分叉（fork）。

为什么所有席位都用同一个模型？因为 Astra 终于在所有岗位上都顶得住了。Shinsuke Kagawa 已经撤掉了他原本路由到廉价模型的方案，全面换成了 Astra：设计用 medium，日常开发与代码审查用 low。

Theo 把“编排能力（Orchestration）”列进了 Astra 达到世界级水准的清单里：

> **嵌入帖子 · @theo (Theo - t3.gg)**
>
> GPT-6.3 Astra 在以下方面处于世界级水准：
> - 连贯性
> - 设计
> - 3D
> - 架构
> - 游戏开发
> - 编排能力
> - 协作体验极佳
>
> 我不知道他们是怎么在这么短的时间内实现如此惊人的跨越的，但我向大家保证，他们真的做到了。
>
> 现在使用 Neon 的唯一理由只剩极致的性能优化了。在其他所有方面，Astra 都是碾压级的。
>
> 能不受限制地使用这个模型，我简直太兴奋了。
>
> https://x.com/theo/status/2131469859150270801

你当然也可以把 Opus 5.5 或 Gemini 4 Neon 放到审查员席位上提供第二意见。但建议先从单一模型起步。凌晨 3 点的时候，活动部件越少越好。

---



## **01. 为夜班挑选合适的工作**

工厂的产出质量取决于你喂给它的工单质量。夜班工作只有一条铁律：范围清晰、耗时较长，且机器能够自动检验结果。

OpenAI 在发布推文串里说得很直白：用持久模式来迁移大型代码库、模拟成千上万种用户使用应用的方式，或者接手那些以往需要你熬通宵不断发提示词才能推进的项目。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-2.jpg)

> **适合夜班的好工单：**

- 带有测试套件的迁移任务：JS 迁移到严格模式的 TypeScript、ORM 升级、框架大版本升级

- 在测试套件全绿保护下删除死代码和第三方供应商依赖（例如 Claire 砍掉的 25 万行代码，以及她用大约 6 小时替换掉的价值 1.6 万美元的 SaaS 服务）

- 为单个模块补齐测试，并设定明确的覆盖率达标数字

- 每个 bug 都附带复现步骤的 bug 队列

- 对照成文规范进行的文档修剪整理与小规模重构，也就是 OpenAI 在后台运行的那些“垃圾回收”智能体

> **不适合夜班的烂工单：**

- “优化新用户引导流程（onboarding）”：没有终点线，于是模型只能自己凭空发明一条终点线

- 任何做到一半需要人工做产品决策的任务

- 任何触碰生产环境数据、支付系统或密钥的任务

Claire Vo 的那次运行就是标准的好夜班工单范本：一项明确的任务、一套用来验收的测试套件、12 个小时。

> **嵌入帖子 · @clairevo (claire vo 🖤)**
>
> 是的，我当然也干了*真正的*工程活，包括让 gpt-6.3 + codex 持久模式连续跑了 12 个小时，从我的代码库里砍掉了 250,000 行代码 https://t.co/fkTNO5TXpM
>
> https://x.com/clairevo/status/2131489547473310050

Armin 的那次运行则是这里的前车之鉴。一个开放式目标跑了 35 个小时，模型之所以一直停不下来，是因为没有任何机制告诉它该停下。

任务名称慢慢漂移成了诸如“8b2c2b2b checkpoint1”之类的字符串。这次失败不是因为 Astra 太弱，而是因为任务没有边界。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-3.jpg)

> **你的时间窗口：**

- 22:30 夜班开启，由 cron 触发，而不是靠你的笔记本电脑

- 06:30 停止派发新任务，正在运行的工单要么收尾完成，要么挂起（park）

- 07:00 生成晨间报告

- 07:30 报告推送到你的手机上

开发者们已经在用这种方式工作了。在 Theo 自己公开的 T3 Code 遥测数据中，他的请求高峰出现在太平洋时间午夜到凌晨 4 点之间，而在 6,786 个委派给智能体的任务中，有 97.5% 成功完成。

夜晚，正是智能体干活的时间。

---



## **02. 在 Agent37 上搭建工厂**

夜班需要一台不会跟着你一起睡觉的电脑。你的笔记本电脑不适合干这个：盖上盖子，运行也就跟着断了。

[Agent37](https://www.agent37.com/solutions/codex-hosting) 在独立的常驻实例上运行 Codex，并直接登录你自己的 OpenAI 账号。每个实例都有独立的磁盘、独立的 URL 和浏览器内的终端，按分钟计费。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-4.jpg)

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-5.png)

> **1 号机 · 工头（foreman）：**

一个可以连续存活数周的 agent37-codex 实例。它负责保管工单队列、流水账本和调度脚本。

```bash
# the foreman: Codex on your own OpenAI key
curl -X POST https://api.agent37.com/v1/instances \
  -H "Authorization: Bearer $AGENT37_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "template": "agent37-codex", "name": "foreman",
        "env": { "OPENAI_API_KEY": "sk-...", "AGENT37_API_KEY": "sk_live_...",
                 "GH_TOKEN": "ghp_..." } }'
```

模型费用有两种支付方式。传入 OPENAI_API_KEY，消耗的每一个 token 都会计入 API 账单。

或者打开 7681 端口上的终端，运行 codex login --device-auth 以使用你的 ChatGPT 订阅计划——现在 Plus、Pro 和 Business 档位下的 Astra 使用额度都是 6.2 时期的 3 倍。

每个实例只能二选一：使用设备登录会使 API 密钥登出失效。



> **2 号机 · worker 模板：**

worker 应当“热启动”：代码仓库已克隆、依赖已安装、测试套件已经跑过一遍。Agent37 不支持直接对平台自带的智能体模板打快照，因此你可以基于 Codex 基础镜像自己构建一个轻量镜像：

```dockerfile
# Dockerfile.worker
FROM ghcr.io/agent37-platform/codex-base:latest
RUN git clone https://github.com/you/app /workspace/app \
 && cd /workspace/app && npm ci && npm test -- --passWithNoTests || true
COPY AGENTS.md /workspace/app/AGENTS.md
```

将它注册为工作区模板，启动一个实例，等它完成首次安装后，对该实例创建快照。今晚你创建的每一个 worker 启动时，所有文件都已经就绪在磁盘上了：

```bash
# snapshot a warmed-up worker into a template
curl -X POST https://api.agent37.com/v1/instances/$WARM_ID/snapshot \
  -H "Authorization: Bearer $AGENT37_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "name": "night-worker", "description": "app cloned, deps installed, tests green" }'
```

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-6.jpg)

每当 main 分支有较大变动时，用同一个名字重新打一次快照即可。模板会生成一个新修订版本，而旧版本依然可以通过 night-worker@3 这样的版本号固定引用。

> **限制网络访问：**

每个标准实例都运行在带有独立文件系统的 gVisor 沙箱下，你可以把它的外网访问权限裁剪到一份白名单内。worker 只需要访问 GitHub、OpenAI 以及 Agent37 自身的 API，其余一概不需要。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-7.jpg)

```bash
# every worker: GitHub, its model API and Agent37, nothing else
curl -X PATCH https://api.agent37.com/v1/instances/$WORKER \
  -H "Authorization: Bearer $AGENT37_API_KEY" -H "Content-Type: application/json" \
  -d '{ "network": { "allow": ["github.com", "api.openai.com", "api.agent37.com"] } }'
```

白名单覆盖 443 端口上的 HTTPS 请求，最多支持 100 个条目。务必把 api.agent37.com 留在名单里，否则 worker 无法回报状态。

绝对不要在这个车间里存放任何生产环境密钥。一个连不上生产环境的 worker，自然也不可能在凌晨 3 点搞挂生产环境。

---



## **03. 编写工单与 AGENTS.md**

当目标包含三个要素时，Astra 的表现最好。OpenAI 官方的持久模式指南也采用了同样的结构：结果（outcome）、约束（constraints）、验证（verification）。

因此，night/queue.md 中的每张工单都必须包含四个字段，缺任何一个字段调度器都会拒绝执行。

```markdown
## T-14 · Migrate billing/ to strict TypeScript
outcome:      every file in src/billing is .ts, "strict": true passes
constraints:  no `any`, no `@ts-ignore`, don't touch src/api or migrations/
verify:       npm run typecheck && npm test -- billing
budget:       90 min · 1 attempt · diff ≤ 1,500 lines
mode:         single            # or best-of-3 for hard tickets
```

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-8.jpg)

> **为什么这四个字段至关重要：**

- outcome（结果）告诉 worker “完成”长什么样，避免它自己凭空发明终点线

- constraints（约束）是围栏：绝不能碰的文件、绝不能用的写法

- verify（验证）是一条命令，而不是主观判断。由代码去执行它，而不是由模型自己说了算

- budget（预算）限定了时间、尝试次数和 diff 规模。这正是阻止 35 小时失控运行的关键

> **AGENTS.md 是一张地图，而不是一本说明书：**

OpenAI 的框架（harness）团队将他们的 AGENTS.md 控制在 100 行左右，里面指向真正作为权威记录系统的 docs/ 目录。

他们的原话是：给 Codex 一张地图，而不是一本 1,000 页的操作手册。

```markdown
# AGENTS.md (night-shift section)
- Run `npm run verify` before you say done. It must exit 0.
- One ticket = one branch = one PR. Branch name: night/T-<id>.
- Never edit files listed under constraints. Ask in NOTES.md instead.
- If you're stuck for 20 minutes, write what you tried to NOTES.md and stop.
- Architecture: docs/architecture.md · Conventions: docs/style.md
```

“停下来并写明记录”这一行比表面看起来重要得多。一个带着详尽记录把工单挂起的 worker 是一场胜利；而在凌晨 4 点为了绕过测试瞎改一通的 worker，换来的只会是一次代码回滚（revert）。

第一晚只写 5 张工单，别写 20 张。仔细阅读 5 个 PR，你能学到更多东西。

---



## **04. 用持久模式启动工头**

持久模式（Persistent mode）正是让 GPT-6.3 Astra 从聊天机器人蜕变为工头的关键。它可以围绕一个请求连续工作数小时甚至超过一天，而且在两次检查之间等待的时间不会消耗任何模型 token。

> **嵌入帖子 · @OpenAIDevs (OpenAI Developers)**
>
> 借助 Codex 和 API 中全新的持久模式，你可以设定截止时间，或者让 GPT-6.3 Astra 不间断地工作直到任务完成。
>
> 用它来迁移大型代码库、模拟人们使用应用的成千上万种方式，或者接手那些你平时需要熬通宵发提示词才能推进的项目，而不再需要 /goal。
>
> https://x.com/OpenAIDevs/status/2131467829304320247
>
> （此嵌入帖子包含视频。）

> **方案 A · 在工头终端里开启持久模式**

从 Agent37 打开工头实例的终端（7681 端口的签名 URL），在 tmux 内启动 Codex，选择 GPT-6.3 Astra 并输入 /persistent。然后把整晚的班次作为一个整体目标交给它。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-9.jpg)

OpenAI Codex 团队的 Eric Provencher 在发布当天说得很直白：持久模式取代了目标模式（goal mode），如果给定一个开放式任务，它可以无限期地一直干下去。

这也正是为什么工单必须有明确的边界。

> **嵌入帖子 · @pvncher (eric provencher)**
>
> 在尝试 Astra 6.3 的持久模式之前先读读这篇指南！这是一种取代了目标模式的全新工作方式，面对开放式任务时它可以无限期地持续工作！
>
> 把它用在你最宏大或最具创意的任务上吧！
> https://t.co/lEqHYqU5Iz
>
> https://x.com/pvncher/status/2131470647322911217

关掉浏览器标签页，安心去睡觉吧。会话存活在云端实例上，而不是你的笔记本电脑上。这就是搭建整套车间底座的全部意义。

持久模式开启期间，推理强度会保持固定，而且一次持久运行消耗的 token 可能远超普通对话轮次。

把持久模式留给工头即可。各个 worker 用 medium 强度运行。



> **方案 B · 用 cron 定时启动夜班：**

Agent37 的 cron 会按计划时间向实例发送一条消息，如果实例正处于休眠状态则将其唤醒，并在全新的会话中执行该轮任务。

这样一来，每个工作日晚上的 22:30 夜班都会准时启动，不管你还记不记得这件事。

```bash
# 22:30 Mon–Fri, Kyiv time: start the night shift
curl -X POST https://api.agent37.com/v1/instances/$FOREMAN/crons \
  -H "Authorization: Bearer $AGENT37_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "name": "night shift", "agent": "codex",
        "schedule": "30 22 * * 1-5", "timezone": "Europe/Kyiv",
        "prompt": "Start the night shift. Read night/FOREMAN.md and follow it until 06:30." }'
```

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-10.jpg)

cron 触发的轮次会按你设定的推理强度运行，而不是进入持久模式。对于常规夜晚来说这完全够用：工头的职责只是启动并盯住 worker，具体的计数统计由 night.js 负责。



> **在 Agent37 上 · 工头可以自己给自己排程：**

每个 Agent37 智能体镜像都内置了使用实例自身凭证的 agent37 cron CLI。你只需吩咐工头添加明早的报告任务，它就会自己安排好：

```bash
agent37 cron add --schedule "0 7 * * 1-5" --timezone Europe/Kyiv \
  --prompt "Write the morning report from night/ledger.jsonl. Follow night/REPORT.md."
```

错过的时间窗口会直接跳过，绝不会补跑；且已停止的实例会保持停止状态。因此，“关停工厂”只需要一次调用，定时排程绝不会擅自把它重新拉起来。

当持久运行一切顺利时能做到什么程度？Thomas Ricouard 几乎仅靠一次持久运行，就一气呵成构建出了一个接入实时数据的 1:1 巴黎地铁模拟系统。

> **嵌入帖子 · @Dimillian (Thomas Ricouard)**
>
> 全新 GPT-6.3 Astra 持久模式里我最喜欢的演示大概就是这个 Paris Métro 了——一个接入实时数据的 1:1 巴黎地铁模拟系统！你既可以当乘客，也可以亲自开地铁！这几乎是通过一次持久运行一气呵成做出来的。
>
> https://t.co/Pf26UOdvzD https://t.co/OLjCQTEZ7a
>
> https://x.com/Dimillian/status/2131480908460957867
>
> （此嵌入帖子包含视频。）

---



## **05. 为每张工单分配独立沙箱**

一张工单，一个沙箱，一个分支。各个 worker 从不共享磁盘，因此两张工单绝不会互相踩坏对方的 node_modules 或写了一半的文件。

调度器是运行在工头机器上的纯代码。模型决定派发什么任务，代码负责执行派发。

```javascript
// night.js · dispatch one ticket
const A37 = "https://api.agent37.com/v1";
const H = { Authorization: `Bearer ${process.env.AGENT37_API_KEY}`, "Content-Type": "application/json" };

async function startWorker(t) {
  const box = await (await fetch(`${A37}/instances`, { method: "POST", headers: H,
    body: JSON.stringify({ template: "night-worker", name: `night ${t.id}`,
      env: { OPENAI_API_KEY: process.env.OPENAI_API_KEY, GH_TOKEN: process.env.GH_TOKEN },
      metadata: { ticket: t.id, night: today() } }) })).json();

  await waitHealthy(box.id);                       // GET /v1/health?agent=codex
  const res = await fetch(`https://${box.id}.agent37.app/v1/responses`, { method: "POST",
    headers: { "X-Agent37-Key": process.env.AGENT37_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ input: brief(t), model: "gpt-6.3-astra",
      reasoning_effort: "medium", stream: true }) });
  return { box: box.id, session: await firstSessionId(res) }; // read response.created, then close
}
```

调度器关闭流连接后，该轮任务依然会在 worker 上继续运行。通过 GET /v1/sessions/{id} 跟踪进度：只要 active_response_id 有值，就说明该 worker 仍在忙碌。

当它变为 null 时，最后一条消息就是最终结果。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-11.jpg)



> **在代码中写死上限：**

```javascript
const CAPS = {
  parallel: 6,              // workers at once
  ticketMinutes: 90,        // wall clock per attempt
  tries: 3,                 // test-fix loops before parking
  diffLines: 1500,          // net lines per PR
  reviewRounds: 2,          // reviewer FAIL → fix → FAIL → park
  stopAt: "06:30",          // no new dispatch after this
};
```

Davis7 同时运行着上百个 Astra 实例，甚至不得不为家里的机器专门写了一套负载均衡器。

你不需要几百个实例。一个夜间队列配 6 个并行 worker 就绰绰有余了，机器调度全由车间底座搞定：

> **嵌入帖子 · @davis7 (Ben Davis)**
>
> 这套系统一直在为我家服务器上的所有机器做负载均衡，好让我在同时运行上百个 6.3 实例的情况下，依然能把所有 3D 渲染任务顺利跑完
>
> 7/7 https://t.co/W8WparxHTA
>
> https://x.com/davis7/status/2131482141611753870

> **在 Agent37 上 · 静默观察 worker，无需唤醒任何多余进程：**

每个实例都在 8080 端口提供文件浏览器、在 7681 端口提供终端，各自拥有独立 URL。

每当实例状态发生变化时，webhook 都可以向你的服务器发送 POST 通知，因此调度器能第一时间获知崩溃事件，而无需轮询。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-12.jpg)

---



## **06. 高难度工单分三路并行尝试**

有些工单不止一种合理解法：棘手的迁移、性能优化、数据库模式（schema）变更。遇到这类任务，别在晚上纠结选哪条路。直接分三路同时跑，第二天早上再挑赢家。

Agent37 的分叉（fork）功能会将一个实例的整块磁盘完整复制成一个拥有独立 ID、URL 和预算的新实例。趁预热好的 worker 空闲时将其 fork 三份，每一次尝试就都能从完全相同的文件状态起步。

```bash
# three attempts from one warm worker
for n in 1 2 3; do
  curl -X POST https://api.agent37.com/v1/instances/$WORKER/fork \
    -H "Authorization: Bearer $AGENT37_API_KEY" \
    -H "Content-Type: application/json" \
    -d "{ \"name\": \"T-21 attempt $n\", \"auto_sleep\": true, \"idle_timeout_seconds\": 3600 }"
done
```

随后把同一张工单配着不同指令发给这三个 fork 实例。尝试 1 走最显而易见的常规路线；尝试 2 和尝试 3 则被明确要求避开常规路线。同一份简报，三种真正不同的替代方案。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-13.jpg)

> **当工单涉及数据库时：**

fork 会复制磁盘，但环境变量里的 DATABASE_URL 依然指向同一个数据库。Agent37 的指南将每个 fork 与一个 Neon 数据库分支配对——通过即时写时复制（copy-on-write）生成数据副本，从而让三路尝试可以同时迁移三份独立的数据副本，而你的真实数据毫发无损。

创建三个实例 fork 外加三个数据库分支，总共只需半分钟左右。



> **如何选出获胜方案：**

- verify 命令退出码必须为 0。测试飘红的尝试直接出局，代码写得再漂亮也没用

- 平局时净 diff 行数更少者胜出。Earendil 的 SlopCodeBench 测试发现，代码行数膨胀是一个低成本的“垃圾代码（slop）”信号

- 若仍平局，测试运行耗时更快者胜出

- 审查员只审获胜的那一份方案，因此你只需为一次审查付费，而不是三次

千万别让模型凭“品味”去挑赢家。在 Armin 那次运行的复盘文章所引用的 Earendil 测试中，AI 裁判的表现和随机数生成器差不多。测试结果和 diff 大小很枯燥，但凌晨 4 点你需要的恰恰就是枯燥。

每晚只把三选一（best-of-3）留给一两张最难的工单即可，因为这会让单张工单的 token 账单翻三倍。

---



## **07. 用代码验收工作成果**

任何能被模型靠嘴皮子蒙混过关的门禁，都等于形同虚设。所以工厂绝不会去问 worker “测试绿了吗？”，而是自己亲手跑一遍测试。

> **在 Agent37 上 · 从 worker 外部运行 verify：**

```text
# **07. Check the work with code**

Every gate the model can talk its way past is a gate you don't have. So the factory never asks a worker "are the tests green?". It runs the tests itself.

> **On Agent37 · run verify from outside the worker:**
>
```

worker 在聊天框里怎么吹天花乱坠都行，唯独 exit_code（退出码）才算数。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-14.jpg)

> **四道门禁：**

1. verify：工单指定的验证命令，由外部代码通过 exec 执行，退出码必须为 0

1. diff 预算：git diff --shortstat main 的结果必须控制在工单设定的行数预算以内，且 constraints（约束）下列出的文件一律不得发生变更

1. 审查（review）：启动一个低推理强度（low）的全新 Astra 会话，只喂给它工单和 diff，绝不给它看 worker 的聊天记录，让它只回答 PASS 或附带具体文件名与行号的 FAIL

1. 停止规则：90 分钟、3 次尝试、2 轮审查，或到达 06:30。无论哪条先触发，立即将该工单连同记录一起挂起（park）

> **为什么审查员要在 fork 实例上运行：**

对已完成工作的 worker 执行一次 fork，并在该 fork 实例上开启全新会话。审查员能看到一模一样的代码检出状态，也可以运行任何命令，但它从未读过 worker 的推理过程，因此不会继承 worker 的思维盲区。审查结束后，直接删掉这个 fork 即可。

Kagawa 发现，只要在审查提示词中追问“依赖这段代码的读者会在实现时犯什么错”，低推理强度的 Astra 和中等推理强度的 Opus 5.5 就能抓出完全相同的文档冲突问题。

下面提供的审查员提示词就采用了这一提问框架。

> **紧急制动开关（kill switch）：**

```bash
# one call stops a worker and keeps its files
curl -X POST <https://api.agent37.com/v1/instances/$WORKER/stop> \
  -H "Authorization: Bearer $AGENT37_API_KEY"
```

已停止的实例只收取磁盘费用，且所有 cron 定时任务都会以 instance_stopped 状态自动跳过它。建议在 night.js 顶部也加一个 STOP 文件检查，这样你在手机上只需新建一个文件就能随时叫停整座工厂。

OpenAI 的系统卡（System Card）非常坦诚地解释了为什么这很重要：在部分评估中，6.3 更有可能无视警告继续往下执行，或者做出超出指令范围的举动。

门禁，就是把持久模型充沛的精力牢牢锁定在工单范围内的缰绳。

---



## **08. 阅读晨间报告**

一整夜的产出浓缩为一份流水账本（ledger）：每行一个事件，完全由代码写入。晨间报告是唯一由模型撰写的部分，而且它只能依据账本撰写，不能靠记忆编造。

```json
{"t":"23:14","ticket":"T-14","event":"verify","exit":0,"diff":"+612 −1,880"}
{"t":"23:20","ticket":"T-14","event":"review","verdict":"PASS"}
{"t":"23:21","ticket":"T-14","event":"pr","url":"github.com/you/app/pull/412"}
{"t":"02:47","ticket":"T-19","event":"parked","reason":"tries","notes":"NOTES.md"}
```

> **在 Agent37 上 · 07:00 定时任务自动成文，直达你的手机：**

早上的 cron 会启动一个全新的 Codex 会话，读取账本并发布一份简短报告。

通过 Agent37 的应用集成将 Slack、Gmail 或 Notion 连接到工头实例，平台就会自动在 ~/.codex/config.toml 中为你把 Composio MCP 服务器注册到 Codex 里。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-15.jpg)

按以下顺序阅读晨报：先看被挂起的工单，因为里面装着只有你本人才能拍板回答的问题；接着看 diff 最大的那些 PR；最后再合并那些体量小且全绿的 PR——它们是最安全的。

> **随后关停机器：**

- worker：只要 PR 已经提好，直接删除实例。它们的成果已经保存在 git 里了

- fork：把每次三选一里落败的两个实例删掉

- 工头：开启自动休眠（auto-sleep），这样在 22:30 的定时任务唤醒它之前只按磁盘计费**插入图片：fig-morning.png**

这个闭环就是软件工厂。你晚上写工单，早上合代码，而中间这段等待时间里，车间底座几乎不花什么钱。

![配图（中文译图）](/uploads/0xmovez-software-factory-gpt-6-3-astra-agent37/body-16.jpg)

Agent37 自己的客户正在以大得多的规模运行这套模式。Freebuff 在一周之内就把旗下几乎所有的云端编程沙箱迁到了 Agent37 上；Perflo 则在没有招聘专职 DevOps 的情况下，为每一位客户运行着一个常驻智能体。

---

## **来自 OpenAI 团队的 8 条提示词**

在动手写你自己的工厂提示词之前，先直接借鉴造出这个模型的那群人。在发布后的两天里，OpenAI 团队分享了他们自己平时究竟是怎么给 GPT-6.3 Astra 写提示词的。

包括该从 AGENTS.md 里删掉什么、Codex 自身依赖哪些规则运行、如何告诉它时间预算，以及如何把一次运行拆分成一支智能体团队。

下面每一条都附有出处。凡是原话引用的提示词，均逐字保留；凡是我根据官方技巧改写成的提示词，我都会明确注明。



> **1. 为 Astra 清理你的 AGENTS.md**

OpenAI 应用团队的 Eric 在发布当天发了四条使用技巧。第一条恰恰是大多数人会跳过的：你的 AGENTS.md 里塞满了当初为旧模型写的条条框框，而 Astra 根本不需要这些。

> **嵌入帖子 · @ericlim (eric)**
>
> 充分发挥 6.3 Astra 潜力的几点技巧：
>
> - 重新审视你的 AGENTS.md 和现有提示词。删掉从旧模型时期积累下来的多余指令，同时保留重要的架构约定与安全边界。
>
> - 聚焦于期望的结果、相关约束和验收标准。给 Codex 留出自主决定具体实现方式的空间。
>
> - 鼓励它质疑你的假设、排查失败原因，并在任务范围内尝试替代方案。
>
> - 日常工程任务建议从中等（medium）推理强度起步，当复杂度确实需要时再调高强度。
>
> 🔗 更新版提示词最佳实践：https://t.co/FwP3XHJi2u
>
> https://x.com/ericlim/status/2131515954270236760

我把他的四条建议转化成了一条每个代码库只需运行一次的提示词：

```text
Read AGENTS.md and every prompt file in this repo (prompts/, .codex/, docs/agents/).
They were written for older models. Clean them up for GPT-6.3 Astra:

1. Remove instructions that only exist to babysit a model: step-by-step recipes,
   "think carefully", repeated warnings, rules that say the same thing twice.
2. Keep architecture conventions and security boundaries exactly as they are.
3. Rewrite each task section as: outcome, constraints, acceptance criteria.
   Leave the implementation to the agent.
4. Add one line: "Challenge my assumptions, investigate failures,
   and try another approach within scope before you stop."

Show me a diff with one reason per removed line. Don't commit.
```



> **2. 加入来自 Codex 自身系统提示词的 3 条规则**

OpenAI 的 GPT-6.3 Astra 指南直接引用了 Codex 系统提示词中的三条规则。

它们专门解决长时运行中途夭折的三种死法：你一反驳智能体就立马认怂、遇到第一个阻碍就停工待命，或者干脆闷头一小时一声不吭。Vox 把这三条规则提炼成了一条收藏量破 700 的帖子：

> **嵌入帖子 · @Voxyz_ai (Vox)**
>
> 强烈建议把 OpenAI 自家 Codex 系统提示词里的这 3 条规则加进你的 AGENTS.md。
>
> OpenAI 刚刚在最新的 GPT-6.3 Astra 指南中公开了它们，专治智能体在运行中途轻易认怂、卡壳停滞或陷入沉默的问题。
>
> 面对质疑时：
> “当用户质疑你的工作时，请就事论事地评估反馈意见。如果你的推理依然站得住脚，请据理力争；如果不确定，请做进一步调查；如果你确实错了，请坦诚指出具体错误并予以纠正。”
>
> 遇到阻碍时：
> “如果你选择的方法造成了阻碍，导致你停止或暂停工作，请在任务范围内换一种方法继续推进，除非用户的指令、适用策略或真正的技术依赖关系独立地要求必须满足该前置条件。”
>
> 长时运行时：
> “在持续工作期间，尽量每隔约 60 秒发送一次简短的进展说明。请在完成手头当前步骤后的自然节点发送更新，随后继续推进任务。”
>
> https://x.com/Voxyz_ai/status/2131539538401255699

把它们一字不差地粘贴进 AGENTS.md，让你工厂里的每一个 worker 和工头都能读到：

```text
## Working rules (from the Codex system prompt)

On pushback:
When the user challenges your work, evaluate the feedback on its merits.
If your reasoning still holds, defend it. If you're unsure, investigate further.
If you were wrong, acknowledge the specific mistake and correct it.

On blockers:
If your chosen approach creates an obstacle causing you to stop or pause work,
change your approach within the task scope and continue unless the user's
instructions, an applicable policy, or a genuine technical dependency
independently requires that condition.

On long runs:
During ongoing work, aim to send a brief commentary update roughly every
60 seconds. Send the update at a natural time after the step you are
working on. Then carry on with the task.
```

在工厂模式下，“遇到阻碍时”那条规则价值千金。没有它，某个 worker 凌晨 1 点遇到依赖安装失败，就会干等着你一直等到早上 7 点。



> **3. 一条命令将项目迁移至 Astra**

OpenAI 在 Codex 中内置了一个文档技能（docs skill），可以自动帮你完成迁移：包括模型 ID、已废弃的配置项以及提示词调整。以下是官方指南中的命令：

```text
$openai-docs migrate this project to gpt-6.3-astra
```

在第一晚开工前，先在工头的代码库里跑一遍这条命令。它还能揪出在 6.3 上已不复存在的 API 配置项，比如旧的 Pro 推理模式和 ultrafast（超快）服务层级。



> **4. 写出能让持久模式真正收尾的目标**

OpenAI 的持久模式指南把每个目标都拆成三部分：结果（outcome）、约束（constraints）、验证（verification）。官方举的例子就是把 JavaScript 迁移到严格模式的 TypeScript。按该结构写出来如下：

```text
/persistent
Outcome: every file in src/ is TypeScript and "strict": true is on.
Constraints: no `any`, no @ts-ignore. Don't change runtime behaviour
or public APIs.
Verification: `npm run typecheck` exits 0 and the full test suite passes.
```

这和第 03 步中的工单结构完全一致。如果目标里没有“验证”这一行，持久模式就没有终点线。



> **5. 明确告诉它有多少时间**

OpenAI Codex 团队的 Tibo 分享了本次发布中最简单的一招提示词技巧，收获了 200 万浏览量。Astra 非常听得进时间约束：

> **嵌入帖子 · @thsottiaux (Tibo)**
>
> GPT-6.3 Astra 对基于时间的约束响应极佳。
>
> 试着告诉它“快，我 2 分钟内就要”，或者“这个你可以花 20 分钟慢慢做，没关系不着急，我希望打磨得非常精细”。
>
> https://x.com/thsottiaux/status/2131634402371518654

```text
Quick, I need this in 2 mins.

You can take 20 mins on this, no problem it's not urgent
and I prefer it to be very polished.
```

在软件工厂里，这就是每张工单上的 budget（预算）字段。“Budget: 90 min”不仅是给 night.js 看的硬上限，它同时也在告诉 worker 该钻研到多深。



> **6. 一条提示词、六个小时、从零手写一个渲染器**

Dominik Kundel 在 OpenAI 负责 Codex 开发者体验。

他在持久模式下给了 Astra 一条带 6 小时预算的提示词，模型直接从零编写了一个 GPU 渲染器来生成这段视频短片。以下是他的完整提示词：

> **嵌入帖子 · @dkundel (dominik kundel)**
>
> 这是用 GPT-6.3 Astra 开启持久模式并设定 6 小时预算，仅靠一条提示词跑出来的结果。整个渲染器完全是从零开始构建的。
>
> 👇 完整提示词 👇
>
> 你能渲染一段 40 秒的短片吗？画面是从车内驾驶员第一视角拍摄的驾车穿过稀疏森林的场景。夕阳在左侧低垂。画面应当具有照片级真实感和电影质感，带有正确的反射效果以及变形宽银幕镜头产生的光斑伪影。让风景尽可能震撼人心。请用 C++ 或 Rust 编写你自己的自定义渲染器并在 GPU 上进行渲染。请在这项任务上投入 6 小时，以取得你能达到的最佳效果。
>
> https://x.com/dkundel/status/2131537806073684464
>
> （此嵌入帖子包含视频。）

```text
Can you render a 40 second clip of driving through a sparse forest it was
shot from the inside of a car from the POV of the driver. The sun is low at
sunset from the left side. The scene should be photorealistic and cinematic
with proper reflects and light artifacts created by the anamorphic lens.
Make the scenery as awe inspiring as possible. Create your own custom
renderer in C++ or Rust to render on GPUs. Work on this for 6h to get the
best possible result you can achieve.
```

注意看最后一句。虽然期望结果是一段画面，但时间预算写得极其明确：“Work on this for 6h（在这项任务上工作 6 小时）”。正是这一句话，防止了持久运行在渲染出第一帧“还算凑合”的画面时就草草收工。



> **7. 睡前打包发送反馈，让子智能体分头处理**

这是 OpenAI 团队写过的最接近“软件工厂”的实战记录。Dominik 在单个 Codex 线程里（大部分时间处于持久模式）制作出了 Astra 的官方发布视频，并写下了他的运行方式：

> **嵌入帖子 · @dkundel (dominik kundel)**
>
> https://t.co/hNWF8cpjAe
>
> https://x.com/dkundel/status/2131522632688291959

他的夜间惯例是：下班前一次性把所有修改反馈打包发出去，然后让 Astra 在统一的截止时间下把任务拆分给一支子智能体团队。

有一晚他在 8 分钟内连发了 5 条消息，最后用这句话收尾：

```text
You can use subagents to divide and conquer. In total for all things you have 6.5h
```

- 45 分钟后，他在手机上对同一次运行进行了中途引导：

```text
For the robot arm in the studio at the end of the 3D demo use imagegen if you
need to create a more realistic reference to then implement perfectly. Also
consider a more realistic depth of field
```

运行到五个半小时的时候，两个剪辑版本以及所有其他修改全部就绪。用他自己的话说，分秒不差，准时交卷。

> **他的智能体团队长什么样：**

- 一个处于持久模式的主线程，负责统筹整支视频和最终截止时间

- 在该次运行内部派生的多个子智能体（subagents），分别认领各条独立反馈

- 用于快速试验的旁路聊天窗口，避免把主智能体搞混

- 在其他机器上并行运行的任务，负责替代场景和最终的 4K 渲染

- 一个独立的配乐线程，通过主线程里的 @ 提及进行联动，这样两边在剪辑落地时能够互相通气

这不就是一个工头、一群各自独占机器的 worker，外加一块共享时钟吗？和本指南的架构一模一样，只不过他是纯手工操作的。而 Agent37 能让你无需自己买机器，就轻松拥有“其他机器”这一环。



> **8. 耗时 24 小时的重写，外加中途抛出的一个问题**

OpenAI 的 Jason 给了 Astra 24 小时去重写他的结构化输出库 Instructor。

要求只有一句话：让 v2.0.0 速度提升 100 倍，代码量砍半。最终 SDK 从 31,378 行 Python 代码缩减到了 15,683 行。

> **嵌入帖子 · @jxnlco (jason)**
>
> 24 小时重写 Instructor
>
> 我要求 Instructor v2.0.0 提速 100 倍且代码量减半。最终 SDK 从 31,378 行 Python 代码缩减到了 15,683 行。
>
> 重写到一半时，我顺口问了一句：我们在不同模型提供商之间反复修过的 bug 有哪些？Codex 翻查了历史 PR，回答完后立刻回去接着干活了。
>
> 可引导性（Steerability）真是进步太多了
>
> 顺带提一句成本：Astra 和 Claude Fable 5.2 的基础输入与输出 token 单价相同，但你会发现在很多任务上，它消耗的 token 数可能比 Fable 任务少 5-10 倍
>
> https://x.com/jxnlco/status/2131467510889447474

最有价值的部分在于那次中途引导（steer）。重写进行到一半时，他问模型团队以前在不同提供商之间反复修过的 bug 有哪些。

Codex 翻遍了旧 PR，给出回答，然后无缝回到主线继续干活。写成提示词形式就是：

```text
Goal: rewrite this library as v2.0.0. 100x faster, half the code.
Keep the public API. The full test suite is the finish line.
You have 24 hours.

(mid-run steer)
Before you go on: which bugs did we keep fixing across providers?
Check the old PRs, list them, make sure v2 can't have them, then carry on.
```

这个问题是让长时运行变得更聪明的最廉价方法：在它重蹈覆辙之前，引导它去翻看自己的历史记录。

> **OpenAI 团队这些提示词的共同点：**

- 一份简短的 AGENTS.md，只写约定和边界，不写保姆式步骤配料表

- 明确结果和验收方式，而不是罗列操作步骤

- 把时间预算直接写进提示词里

- 用子智能体做并行拆分，但所有子智能体共享同一个截止时间

- 在运行中途动态引导，而不是打断重来

下面这套工厂提示词正是把这五条原则固化下来，让它在没有你盯场的情况下自动运转。

---



## **给你的工厂准备的 12 条提示词**

接下来是我实际用来运行整座工厂的提示词。它们严格遵循了上面 OpenAI 团队总结的原则。

前三条你每天晚上都会用到，其余的按需取用即可。



**1 · 工头（持久模式，night/FOREMAN.md）**

```text
You are the foreman of a night shift. It is now {time}. Hard stop: 06:30.

Read night/queue.md. For each ticket with all four fields (outcome, constraints, verify, budget):
1. Write a brief to night/briefs/T-<id>.md: the outcome, the files likely involved, the verify command, what not to touch.
2. Run `node night.js start T-<id>` (or `bestof3` if mode says so). Never start more than CAPS.parallel at once.
3. Every 10 minutes run `node night.js status`. Do not read workers' code. Trust only exit codes and the ledger.
4. When a ticket is parked, read its NOTES.md and add one line to night/questions.md: what a human must decide.

Never edit application code yourself. Never change CAPS. At 06:30 stop dispatching, wait for running tickets, then stop.
```



**2 · Worker 任务简报（由 night.js 发送，中等推理强度**

```text
Ticket {id}: {title}
Outcome: {outcome}
Constraints: {constraints}
Verify: {verify}   ← this must exit 0. Code will run it, not you.
Budget: {minutes} min, diff ≤ {lines} lines.

Work on branch night/{id}. Read AGENTS.md first.
Loop: change → run verify → fix. If verify still fails after 3 loops, or you need a decision that isn't in this brief, write what you tried and what you need to NOTES.md and stop.
When green: commit, push, and reply with one paragraph: what changed and what a reviewer should look at first.
```



**3 · 审查员（fork 实例上的全新会话，低推理强度）**

```text
You are reviewing one pull request. You did not write it.
Ticket: {ticket}
Run: git diff main...night/{id}

Answer one question: what would someone relying on this change implement or test wrongly?
Check: constraints respected, no tests weakened or deleted, no new `any` or skipped tests, no unrelated files.
Reply exactly:
PASS
or
FAIL
- file:line · what is wrong · what to do instead (max 5 items)
```



**4 · 工单编写器（晚上针对你的随手笔记运行）**

```text
Turn my notes below into night-shift tickets for night/queue.md.
Each ticket needs: outcome (a state, not an activity), constraints (paths not to touch), verify (one shell command that exits 0 only when done), budget (minutes, attempts, max diff lines), mode (single or best-of-3).
Reject anything without a verify command: list it under "needs a human" with the question to answer.
Max 8 tickets. Notes:
{notes}
```



**5 · 三选一分流指令（发送给 fork 2 和 fork 3）**

```text
You are attempt {n} of 3 on this ticket. Attempt 1 is taking the most obvious approach.
Take a genuinely different one: different library, different data flow, or a smaller change that solves the same outcome.
Same verify, same constraints, same budget. Say in your final reply which approach you took and why it might beat the obvious one.
```



**6 · 晨间报告（07:00 定时任务）**

```text
Write the morning report from night/ledger.jsonl and night/questions.md. Max 25 lines.
Order: 1) decisions I must make (from questions.md), 2) PRs ready, biggest diff first, with links, 3) best-of-3 winners and why they won (verify, diff, runtime), 4) parked tickets, one line each, 5) totals: tickets, PRs, parked, tokens, compute minutes.
Facts only from the ledger. If a number isn't in the ledger, write "not logged". Post it to #night-shift.
```



**7 · 挂起工单抢救（早上由你配合处理）**

```text
Ticket {id} was parked overnight. Read night/briefs/{id}.md, the branch night/{id} and its NOTES.md.
Tell me in 5 lines: what was tried, where it got stuck, the one decision I need to make, and the smallest ticket that would finish it tonight.
```



**8 · 每周代码库修剪（周日定时任务）**

```text
Scan the repo against docs/style.md and docs/architecture.md.
Find up to 5 small drifts: dead exports, duplicated helpers, stale docs, inconsistent names.
For each, write a night-shift ticket with outcome, constraints, verify and a budget of 30 minutes and 300 lines. Append them to night/queue.md under "gardening". Do not change code.
```



**9 · 面向工厂的 AGENTS.md（每个代码库运行一次）**

```text
Write the night-shift section of AGENTS.md for this repo. Max 40 lines. It is a map, not a manual.
Include:
- the one command that proves a change is done (find it in package.json / Makefile / CI config)
- branch and PR rules: one ticket = one branch night/T-<id> = one PR
- paths no agent may touch (migrations, infra, secrets, generated code)
- the 3 working rules from the Codex system prompt (pushback, blockers, long runs), word for word
- "If you're stuck for 20 minutes, write what you tried to NOTES.md and stop."
- links to docs/architecture.md and docs/style.md instead of copying them
Then list anything in the current AGENTS.md that only exists to babysit older models, and propose deleting it.
```



**10 · 单 Codex 线程内的智能体团队（白天使用，无需完整工厂）**

```text
/persistent
You lead a small team of subagents on this task. You have {hours}h in total.
Task: {outcome}
Done when: {verify command} exits 0.

Split the work: one subagent maps the code and writes a plan to PLAN.md, two subagents build
separate parts of the plan on separate branches, one fresh subagent reviews each diff and tries to break it.
You don't write code. You assign, merge the branches, run the verify command and decide.
Every 30 minutes, post one line: what's done, what's left, time left.
If two subagents need the same file, finish one first. Stop 15 minutes before the deadline and report.
```



**11 · 睡前反馈批处理（下线前发送）**

```text
Here is all my feedback from today. Don't start yet, read all of it first.
{feedback 1}
{feedback 2}
{feedback 3}
Group it into independent tasks. Use subagents to divide and conquer.
In total for all things you have {hours}h. Finish the smallest tasks first,
so something is done even if a big one runs out of time.
At the end, leave one list: done, not done, and what you need me to decide.
```



**12 · 运行中途引导（用手机巡检时发送）**

```text
Don't stop, just adjust.
1. How much time is left, and what will be done by then?
2. Which problem have you fixed more than once tonight? Check the ledger and old PRs.
   Make sure the next tickets can't hit it again.
3. {one new instruction, if any}
Then carry on.
```

---

## **你的第一个夜晚：分步实操指南**

1. 15 分钟：注册 [Agent37](https://www.agent37.com/)，基于 agent37-codex 创建工头实例，绑定你的 OpenAI API 密钥或登录 ChatGPT 账号

1. 20 分钟：编写 Dockerfile.worker，注册为模板，预热一个实例并将其快照保存为 night-worker

1. 15 分钟：复制 night.js 和 CAPS 配置，将网络白名单设为 GitHub、OpenAI 和 Agent37

1. 20 分钟：用第 4 条提示词写出 5 张工单，亲手逐一检查并跑通每条 verify 命令

1. 5 分钟：添加 22:30 的开班 cron 和 07:00 的晨报 cron

1. 2 分钟：或者直接打开终端，输入 /persistent 并粘贴第 1 条提示词

1. 第二天早上：先看挂起的工单，再看 PR，最后合并

---



## **结语：**

软件工厂的核心不是某个模型，而是一个队列、一座车间底座和一套门禁。

GPT-6.3 Astra 补齐了一个月前花多少钱都买不到的那块拼图：一个能熬夜干通宵，且写出的代码依然能被人类放心合并的模型。持久模式赋予了工头足够的耐心，而工单则为它划定了清晰的边界。

[Agent37](https://www.agent37.com/docs/agents-api/crons.md) 则补齐了让它真正成为一座工厂而非玩具演示的其余拼图：每个 worker 独占的常驻机器、能唤醒休眠车间的 cron 定时任务、支持三选一的实例分叉（fork）、用于执行门禁检查的 exec，以及按美分计算的低廉账单。

Armin 的 35 个小时和 Claire 的 12 个小时跑在同一个模型上。两者的区别，就在于有没有边界。

今晚写下五张工单，明早审阅五个 PR。

如果这篇文章帮你省下了一整个周末的折腾搭建时间，欢迎关注我，我们下一篇见。
