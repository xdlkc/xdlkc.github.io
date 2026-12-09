---
title: About
date: 2026-03-01 00:00:00
layout: page
---

## <span data-i18n-key="about.who.heading">Who I Am</span>

<span data-i18n-key="about.who.p1">I'm Evan Zhang (@xdlkc), a software engineer based in Beijing focused on AI agent infrastructure, local-first developer runtimes, and native macOS tools.</span>

<span data-i18n-key="about.who.p2">After years of building high-concurrency Java backend services and distributed systems, my focus shifted to the core engineering bottleneck of the AI era: moving coding agents beyond fragile chat prompts into deterministic, inspectable, local-first software systems.</span>

<span data-i18n-key="about.who.p3">This site brings together my four connected threads: open-source systems on GitHub, deep-dive engineering essays, a calibrated AI model leaderboard, and a curated daily tech &amp; markets news board.</span>

## <span data-i18n-key="about.principles.heading">Engineering Principles</span>

- **<span data-i18n-key="about.principles.1.title">Local-First Privacy &amp; Ownership</span>** — <span data-i18n-key="about.principles.1.desc">Inference traces, meeting transcripts, clipboard history, and task specs should live on your own machine by default—fast offline and free from silent cloud lock-in.</span>
- **<span data-i18n-key="about.principles.2.title">Explicit Isolation &amp; Observability</span>** — <span data-i18n-key="about.principles.2.desc">Autonomous agents scale only when side effects, worktrees, credentials, and model gateway requests are strictly isolated and inspectable end to end.</span>
- **<span data-i18n-key="about.principles.3.title">Verifiable Delivery Over Prompt Prose</span>** — <span data-i18n-key="about.principles.3.desc">Prose rules alone drift under high agent throughput; deterministic type checks, contracts, receipts, and empirical evaluations turn AI speed into trustworthy software.</span>

## <span data-i18n-key="about.ecosystem.heading">3-Pillar Ecosystem</span>

**<span data-i18n-key="about.ecosystem.flowLabel">How the pieces connect:</span>** [trestle](https://github.com/xdlkc/trestle) → [nexus](https://github.com/xdlkc/nexus) → [freesky](https://github.com/xdlkc/freesky) · [verba](https://github.com/xdlkc/verba) · [gloss](https://github.com/xdlkc/gloss) · [sillage](https://github.com/xdlkc/sillage) → [loom](https://github.com/xdlkc/loom) · [vitro](https://github.com/xdlkc/vitro) · [lstack](https://github.com/xdlkc/lstack) — <span data-i18n-key="about.ecosystem.flowDesc">task specs and delivery receipts flow into a multi-channel control plane, drive native execution and verification tools, and share a unified local model gateway atop a verifiable language and skills substrate.</span>

### <span data-i18n-key="about.p1.heading">01 · Agent Runtime &amp; Language</span>

<span data-i18n-key="index.pillar.01.desc">Local-first foundations for orchestrating coding agents, unifying model inference, and making generated code verifiable.</span>

- **[nexus](https://github.com/xdlkc/nexus)** (`Rust · Agent`) — <span data-i18n-key="index.project.nexus">Always-on AI agent control plane orchestrating isolated coding workers across chat and GitHub.</span>
- **[loom](https://github.com/xdlkc/loom)** (`Rust · Gateway`) — <span data-i18n-key="index.project.loom">Local-only unified model gateway with built-in trace observability powering downstream apps and agents.</span>
- **[vitro](https://github.com/xdlkc/vitro)** (`Rust · Language`) — <span data-i18n-key="index.project.vitro">Agent-first systems programming language built around explicit side effects, contracts, and fast local verification.</span>

<span data-i18n-key="about.p1.supporting">Supporting runtime &amp; harness tools:</span> [harness-swarm](https://github.com/xdlkc/harness-swarm) · [shuttle](https://github.com/xdlkc/shuttle) · [mini-codex](https://github.com/xdlkc/mini-codex) · [rock-marketplace](https://github.com/xdlkc/rock-marketplace)

### <span data-i18n-key="about.p2.heading">02 · Local-First Native Craft</span>

<span data-i18n-key="index.pillar.02.desc">Fast, privacy-respecting macOS and everyday apps that bring AI capabilities smoothly into daily work and family life.</span>

- **[freesky](https://github.com/xdlkc/freesky)** (`Swift · macOS`) — <span data-i18n-key="index.project.freesky">Native macOS background Computer Use engine giving any AI agent safe, focus-free desktop control.</span>
- **[verba](https://github.com/xdlkc/verba)** (`Rust · macOS`) — <span data-i18n-key="index.project.verba">Local-first macOS live bilingual subtitles and structured meeting notes powered by Loom.</span>
- **[sprout](https://github.com/xdlkc/sprout)** (`WeChat · Rust`) — <span data-i18n-key="index.project.sprout">Offline-first baby care journal and multimodal AI companion built for real family life.</span> ([<span data-i18n-key="index.pillar.memo.sprout">Sprout Architecture Note</span>](/sprout-agent-harness/))

<span data-i18n-key="about.p2.supporting">Supporting macOS &amp; browser utilities:</span> [gloss](https://github.com/xdlkc/gloss) · [stillpin](https://github.com/xdlkc/stillpin) · [vestige](https://github.com/xdlkc/vestige) · [scribeleaf](https://github.com/xdlkc/scribeleaf)

### <span data-i18n-key="about.p3.heading">03 · Workflows, Verification &amp; Research</span>

<span data-i18n-key="index.pillar.03.desc">Decoupled task verification, reusable agent skills, and empirical methods for auditing models and harnesses.</span>

- **[trestle](https://github.com/xdlkc/trestle)** (`Rust · Verification`) — <span data-i18n-key="index.project.trestle">Local-first task workbench keeping specs, handoffs, and verification receipts decoupled from codebases.</span>
- **[lstack](https://github.com/xdlkc/lstack)** (`Skills · Workflow`) — <span data-i18n-key="index.project.lstack">Reusable Agent Skills and repository governance hooks shared across modern AI coding tools.</span>
- **[sillage](https://github.com/xdlkc/sillage)** (`Python · Eval`) — <span data-i18n-key="index.project.sillage">Text fingerprinting and blind model-family verification for auditing unified LLM gateways.</span>

<span data-i18n-key="about.p3.supporting">Supporting skills, harnesses &amp; evals:</span> [SkillHub](https://github.com/xdlkc/SkillHub) · [deepseek-harness-explained](https://github.com/xdlkc/deepseek-harness-explained) · [uncle-bob-harness](https://github.com/xdlkc/uncle-bob-harness) · [notebooklm-workflow](https://github.com/xdlkc/notebooklm-workflow) · [evan-llm-wiki](https://github.com/xdlkc/evan-llm-wiki) · [skill-dissector](https://github.com/xdlkc/skill-dissector) · [AgentForge](https://github.com/xdlkc/AgentForge)

## <span data-i18n-key="about.writing.heading">Selected Writing &amp; Living Boards</span>

<span data-i18n-key="about.writing.intro">Six original technical essays pairing first-hand systems practice with source-level architecture teardowns:</span>

1. **[DeepSeek Harness 深度拆解：两套内核，以及 12,293 次提交留下的设计轨迹](/deepseek-harness/)** — <span data-i18n-key="about.writing.e1.desc">Dual-kernel architecture and design evolution across 12,293 commits, with an interactive explorer and audio breakdown.</span>
2. **[Sprout（安芽记）架构手记：离线优先微信育儿小程序与无状态 Rust Agent Harness 的边界设计](/sprout-agent-harness/)** — <span data-i18n-key="about.writing.e2.desc">Engineering tradeoffs behind an offline-first WeChat baby care journal and a stateless Rust multimodal harness.</span>
3. **[从 AGENTS.md 到确定性护栏：Lauren Tan 谈高吞吐 Agent 时代的工程约束体系](/2026/11/18/all-code-is-slop-agent-harness-pyramid/)** — <span data-i18n-key="about.writing.e3.desc">Why natural-language agent rules break at 11,000 PRs/month and how deterministic guardrails restore engineering trust.</span>
4. **[我不想让 AI 替我读书，于是做了一个“AI 书童”](/2026/05/11/ai-book-attendant-notebooklm-workflow/)** — <span data-i18n-key="about.writing.e4.desc">Orchestrating an AI reading companion around NotebookLM without outsourcing human reading and critical thought.</span>
5. **[Karpathy 的 LLM Wiki：从“检索信息”到“编译知识”](/2026/04/11/karpathy-llm-wiki-deep-dive/)** — <span data-i18n-key="about.writing.e5.desc">Moving from stateless vector retrieval to agent-compiled persistent Markdown knowledge bases.</span>
6. **[龙虾壳下藏着什么？有人在改骨头，有人在换心脏：拆开 OpenClaw 工作区](/2026/02/28/openclaw-agent-architecture-tech-memo/)** — <span data-i18n-key="about.writing.e6.desc">Reverse-engineering how major model labs customize SOUL, AGENTS, and TOOLS prompt layers inside OpenClaw.</span>

<span data-i18n-key="about.boards.intro">Living automated boards refreshed daily via GitHub Actions:</span>

- **[Models Leaderboard &amp; Pareto Value Frontier](/models/)** — <span data-i18n-key="about.boards.modelsDesc">Cross-benchmark difficulty-calibrated model rankings, live API pricing, and log-scale Pareto cost-performance frontier.</span>
- **[AIHOT Multi-Industry News Curator](/news/)** — <span data-i18n-key="about.boards.newsDesc">Automated multi-industry tech, open-source, and policy intelligence feed with hot-event clustering and bilingual summaries.</span>

## <span data-i18n-key="about.opensource.heading">Open Source &amp; Contact</span>

<span data-i18n-key="about.opensource.upstream">Beyond personal local-first projects, I also follow and collaborate around upstream open-source agent and inference infrastructure such as</span> [alibaba/ROCK](https://github.com/alibaba/ROCK) <span data-i18n-key="about.opensource.and">and</span> [alibaba/rtp-llm](https://github.com/alibaba/rtp-llm).

- GitHub: [@xdlkc](https://github.com/xdlkc)
- <span data-i18n-key="about.contact.emailLabel">Email</span>: [wimness@163.com](mailto:wimness@163.com)
- <span data-i18n-key="about.contact.rssLabel">RSS Feed</span>: [/rss.xml](/rss.xml)
- <span data-i18n-key="about.contact.archivesLabel">All Articles</span>: [/archives/](/archives/)
