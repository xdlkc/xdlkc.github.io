---
title: "比看 100 小时 YouTube 学得更多的 100 个 GitHub 仓库"
date: "2026-12-07 22:12:18"
updated: "2026-12-07 22:12:18"
permalink: 2026/12/07/rvaniaaaa-100-github-repos-better-than-youtube/
description: "中文翻译。原作者 rvaniaaaa。原文：https://x.com/rvaniaaaa/status/2129942076632535428"
tags:
  - "中文翻译"
  - "开源"
  - "GitHub"
  - "学习"
categories:
  - 翻译
audio: /uploads/rvaniaaaa-100-github-repos-better-than-youtube/audio.mp3
audio_mode: podcast
audio_duration: "06:17"
---
中文翻译｜原作者 [rvaniaaaa](https://x.com/rvaniaaaa)

原文：<https://x.com/rvaniaaaa/status/2129942076632535428>

![封面图](/uploads/rvaniaaaa-100-github-repos-better-than-youtube/img-01.jpg)

大多数人靠看 YouTube 视频讲座来学习如何构建 AI Agent。他们在屏幕前坐上好几个小时，以为自己在进步。其实并没有，他们只是在浪费时间。

要亲手构建自己的 Agent，你不需要再看下一场 YouTube 讲座，也不需要再买下一门课程。你需要的是下面这些代码仓库。它们能教会你的东西，胜过你“稍后观看”列表里的所有视频之和。

开发框架、开箱即用的 Agent、完整课程，以及能让 Agent 脱离人工值守连续运行数小时的工具——所有这些都在 GitHub 上，而且全部免费。

问题在于，没人告诉你该从哪里入手。现在，路线就在这里。

一共 100 个仓库。打开一个，复制下来，就能直接跑通。如果你是新手，十分钟内就能跑起一个真正可用的东西；如果你已经在这个领域深耕多年，依然能从中发现未曾见过的新思路。没有冗长视频，也不用瞎猜。

我翻遍了 GitHub，挑出了真正重要的这 100 个项目，并按顺序排好了队：排在前面的是成千上万人已经在用的热门项目；排在后面的是几乎没人知道、但质量同样出色的小众宝藏。

不想一口气读完 100 个？直接跳到文末。那里有一段提示词，把它连同本文一起粘贴给你的 Agent，告诉它你想做什么，5 分钟内它就会准确告诉你该安装哪几个仓库，以及按什么顺序安装。

建议先收藏这篇文章，你以后一定会回来翻看。

## 第一部分：核心路线——按主题分类，先热门经典，后小众宝藏

### 从这里开始

今天先装一个工具，拿到一个立竿见影的结果。下面这些仓库不需要任何前置背景：你会跑起 Claude Code、给它设定好用的规则、教会它一项技能（Skill），并体验你的第一门 Agent 课程。如果你只打算实践一个板块，就选这一组。

1. **anthropics/claude-code**
Claude Code 本体：直接用日常自然语言让它修 Bug、写脚本或解释整个代码库。
158.4k Star，最后提交于 2026-12-06
https://github.com/anthropics/claude-code

2. **multica-ai/andrej-karpathy-skills**
仅靠一个 `CLAUDE.md` 文件就能让 Claude Code 停止过度设计。一分钟就能复制进你的项目里。
239.0k Star，最后提交于 2026-04-20
https://github.com/multica-ai/andrej-karpathy-skills

3. **anthropics/skills**
官方 Skill 示例库：教会 Claude 执行可重复的标准化任务，比如制作演示文稿或填写表单。
205.2k Star，最后提交于 2026-12-04
https://github.com/anthropics/skills

4. **obra/superpowers**
面向 Claude Code 的完整工程工作流：规划、写测试、开发构建、代码审查。非常适合作为入门的第一套方法论。
334.1k Star，最后提交于 2026-11-28
https://github.com/obra/superpowers

5. **microsoft/ai-agents-for-beginners**
18 节免费课程：零基础亲手构建出你的第一个可用 Agent。
82.2k Star，最后提交于 2026-12-05
https://github.com/microsoft/ai-agents-for-beginners

6. **microsoft/generative-ai-for-beginners**
21 节关于聊天机器人、图像应用与搜索应用的入门课，最平缓友好的新手坡道。
125.0k Star，最后提交于 2026-12-07
https://github.com/microsoft/generative-ai-for-beginners

7. **shareAI-lab/learn-claude-code**
亲手从头复刻一个迷你版 Claude Code，彻底看清 Agent 循环（Agent Loop）到底是什么。
81.4k Star，最后提交于 2026-11-15
https://github.com/shareAI-lab/learn-claude-code

8. **upstash/context7**
将最新的第三方库文档实时喂给 Claude，让它不再调用过时的旧版 API。
66.0k Star，最后提交于 2026-12-06
https://github.com/upstash/context7

9. **microsoft/markitdown**
把 PDF、Word、Excel 和幻灯片转换成 Agent 可以轻松读取的干净文本。
200.1k Star，最后提交于 2026-12-03
https://github.com/microsoft/markitdown

10. **ollama/ollama**
在你自己的笔记本电脑上免费运行开源模型，并将它们接入其他工具。
189.4k Star，最后提交于 2026-12-05
https://github.com/ollama/ollama

### 日常高频使用 Claude Code

当人们每天重度使用 Claude Code 后，通常会在它之上叠加这些装备：技能包、安全检查、规范优先（Spec-first）工作流、节省 Token 成本的技巧，以及用来透视究竟有哪些内容被发送给模型的观测工具。建议每次只引入一个新思路。

#### 热门项目

11. **affaan-m/ECC**
面向 Claude Code 等工具的大型 Skill、Hook 与记忆规则合集。建议按需挑取部分组件而非全盘照搬，且务必仅通过其 README 中的官方渠道安装。
317.8k Star，最后提交于 2026-12-07
https://github.com/affaan-m/ECC

12. **garrytan/gstack**
集成代码审查、QA 测试与高危破坏性命令拦截守卫，让合并 Agent 编写的代码更安全。
142.7k Star，最后提交于 2026-12-07
https://github.com/garrytan/gstack

13. **JuliusBrussee/caveman**
让 Claude 用极少 Token 作答的一项 Skill，一种简单直接的降本妙招。
125.3k Star，最后提交于 2026-12-07
https://github.com/JuliusBrussee/caveman

14. **wshobson/agents**
针对常见开发角色预置好的子 Agent、命令与 Skill。装上一个，去读一读它的提示词是怎么写的。
43.3k Star，最后提交于 2026-12-07
https://github.com/wshobson/agents

15. **sickn33/agentic-awesome-skills**
收录 3,000+ 个 Skill 的大型技能库。需要完成某项特定任务时，直接去里面搜索即可。
51.0k Star，最后提交于 2026-12-06
https://github.com/sickn33/agentic-awesome-skills

16. **github/spec-kit**
先写规范文档（Spec），再让 Agent 照着规范去构建——标准的规范驱动开发（Spec-Driven Development）。
154.2k Star，最后提交于 2026-12-04
https://github.com/github/spec-kit

17. **farion1231/cc-switch**
用于为 Claude Code、Codex 等工具一键切换模型服务商与配置的桌面端应用。
159.6k Star，最后提交于 2026-12-07
https://github.com/farion1231/cc-switch

#### 小众宝藏

18. **FlorianBruniaux/claude-code-ultimate-guide**
涵盖 Hook、Skill、MCP 与工作流的一站式深度长文指南，值得常驻浏览器标签页随时查阅。
7.6k Star，最后提交于 2026-12-02
https://github.com/FlorianBruniaux/claude-code-ultimate-guide

19. **liaohch3/claude-tap**
抓包查看 Claude Code 的原始 API 通信流量，直观搞懂究竟有哪些内容被塞进了上下文。
3.4k Star，最后提交于 2026-12-06
https://github.com/liaohch3/claude-tap

20. **mikeyobrien/ralph-orchestrator**
带编排器的 Ralph 循环实现：支持检查点机制的长时自主运行。
3.2k Star，最后提交于 2026-11-13
https://github.com/mikeyobrien/ralph-orchestrator

21. **gotalab/cc-sdd**
将评审通过的规范文档（Spec）直接转化为长时间的自主代码实现任务。
3.8k Star，最后提交于 2026-10-22
https://github.com/gotalab/cc-sdd

### 记忆系统与第二大脑

会话一结束，Agent 就会忘掉一切。下面这些仓库专门解决这个痛点：有的会自动替你沉淀记忆，有的能把 Obsidian 知识库变成由 Agent 持续维护的第二大脑，还有的能为多个 Agent 提供共享笔记本。这是搭建“第二大脑”体系的核心模块。

#### 热门项目

22. **thedotmack/claude-mem**
自动保存 Claude 做过的事情，并在下一次会话时无缝回喂给它。
122.1k Star，最后提交于 2026-12-06
https://github.com/thedotmack/claude-mem

23. **mem0ai/mem0**
适用于任何 Agent 的通用记忆层：存储关于用户的事实信息，并在后续对话中精准召回。
70.1k Star，最后提交于 2026-12-04
https://github.com/mem0ai/mem0

24. **letta-ai/letta**
拥有自编辑记忆能力的 Agent 框架（原名 MemGPT）。目前活跃开发已迁移至 `letta-ai/letta-code`。
25.7k Star，最后提交于 2026-10-18
https://github.com/letta-ai/letta

#### 小众宝藏

25. **AgriciDaniel/claude-obsidian**
把各类原始资料丢进 Obsidian 库，Claude 会自动将它们整理归档为带双向链接的笔记。
17.0k Star，最后提交于 2026-12-06
https://github.com/AgriciDaniel/claude-obsidian

26. **eugeniughelbur/obsidian-second-brain**
以纯文本 Obsidian 笔记形式存储的 Claude Code 持久化记忆方案。
5.6k Star，最后提交于 2026-12-06
https://github.com/eugeniughelbur/obsidian-second-brain

27. **breferrari/obsidian-mind**
能够自我组织的知识库，为编程 Agent 提供跨项目的长期记忆。
5.6k Star，最后提交于 2026-10-17
https://github.com/breferrari/obsidian-mind

28. **Ar9av/obsidian-wiki**
让 Agent 在 Obsidian 内部自主搭建并持续维护一套 Wiki 的框架。
3.9k Star，最后提交于 2026-12-06
https://github.com/Ar9av/obsidian-wiki

29. **SamurAIGPT/llm-wiki-agent**
每当你添加新资料时就会自动完成自我更新的个人知识库。
3.8k Star，最后提交于 2026-11-30
https://github.com/SamurAIGPT/llm-wiki-agent

30. **Astro-Han/karpathy-llm-wiki**
将 Karpathy 提出的 LLM-Wiki 模式封装成了即插即用的 Agent Skill。
2.9k Star，最后提交于 2026-07-23
https://github.com/Astro-Han/karpathy-llm-wiki

31. **NirDiamant/Agent_Memory_Techniques**
30 个可直接运行的 Notebook：涵盖从简单缓冲区到图记忆的每一种 Agent 记忆模式，全部附带代码。
1.2k Star，最后提交于 2026-11-01
https://github.com/NirDiamant/Agent_Memory_Techniques

32. **Gentleman-Programming/engram**
单二进制文件形态、基于 SQLite 的轻量记忆组件，适配任意编程 Agent。
8.4k Star，最后提交于 2026-11-24
https://github.com/Gentleman-Programming/engram

33. **tickernelz/opencode-mem**
面向 OpenCode Agent 的本地向量记忆插件。
1.9k Star，最后提交于 2026-12-05
https://github.com/tickernelz/opencode-mem

34. **0xK3vin/MegaMemory**
由你的编程 Agent 通过 MCP 自主构建和查询的项目级知识图谱。
937 Star，最后提交于 2026-05-03
https://github.com/0xK3vin/MegaMemory

35. **GreatScottyMac/context-portal**
按项目隔离的记忆库，以图结构存储并通过 MCP 提供服务。
767 Star，最后提交于 2026-01-27
https://github.com/GreatScottyMac/context-portal

36. **mnemon-dev/mnemon**
由模型自主决定哪些信息值得保留的图结构记忆系统。
763 Star，最后提交于 2026-11-23
https://github.com/mnemon-dev/mnemon

37. **agentic-box/memora**
支持多个 Agent 共用并自带去重清理机制的共享记忆层。
752 Star，最后提交于 2026-11-18
https://github.com/agentic-box/memora

38. **GD4AI/obsidian-llm-wiki**
做成 Obsidian 插件形态的 Karpathy LLM Wiki：把零散笔记和 PDF 自动转化为结构化 Wiki 页面。
837 Star，最后提交于 2026-12-07
https://github.com/GD4AI/obsidian-llm-wiki

### 图谱与代码理解

图谱就是一张地图：标明了文件、函数、笔记以及它们之间的关联。有了这张地图，Agent 就不再需要盲目地全局搜索（grep），而是能直接回答“某段逻辑在哪里”以及“如果我改动这里会破坏什么”。下面这些仓库专门为代码库和文档构建这张地图。

#### 热门项目

39. **Graphify-Labs/graphify**
通过一个 `/graphify` Skill，将代码库及其文档转化为可查询的知识图谱。
157.9k Star，最后提交于 2026-12-06
https://github.com/Graphify-Labs/graphify

40. **colbymchenry/codegraph**
随代码变更实时同步的预索引代码图谱，让 Claude 告别盲目 grep。
79.7k Star，最后提交于 2026-12-05
https://github.com/colbymchenry/codegraph

41. **Egonex-AI/Understand-Anything**
用一张交互式地图帮你快速看懂陌生的代码库。
95.7k Star，最后提交于 2026-11-25
https://github.com/Egonex-AI/Understand-Anything

42. **DeusData/codebase-memory-mcp**
基于 MCP 的本地代码智能服务：随时查询代码定义位置与函数调用链路。
49.7k Star，最后提交于 2026-12-07
https://github.com/DeusData/codebase-memory-mcp

43. **tirth8205/code-review-graph**
持久化的代码仓库结构图，让 Agent 做代码审查时既省成本又更精准犀利。
33.1k Star，最后提交于 2026-11-16
https://github.com/tirth8205/code-review-graph

44. **getzep/graphiti**
面向 Agent 的实时知识图谱：记录带时间戳的事实，并随状态变化动态更新。
33.4k Star，最后提交于 2026-12-07
https://github.com/getzep/graphiti

45. **microsoft/graphrag**
从文档中构建知识图谱，回答普通 RAG 会漏掉的复杂问题。这是一个目前已进入维护模式的研究项目：适合学习其设计思想，但不要直接基于它做业务开发。
36.9k Star，最后提交于 2026-12-07
https://github.com/microsoft/graphrag

46. **HKUDS/LightRAG**
更轻量级的 GraphRAG 实现，非常适合拿你自己的本地文件快速上手试跑。
41.1k Star，最后提交于 2026-12-06
https://github.com/HKUDS/LightRAG

#### 小众宝藏

47. **zilliztech/claude-context**
面向 Claude Code 的全仓库级语义代码搜索工具。
12.8k Star，最后提交于 2026-11-24
https://github.com/zilliztech/claude-context

### 上下文与 Harness 工程

上下文与 Harness 工程（驾驭/运行框架工程），核心在于精准控制模型能看到什么，以及围绕模型运转的外围控制循环。理解什么是 Harness、压缩发送给模型的信息体积，并把你自己的浏览器等真实工具赋予 Agent——这正是高阶玩家与普通用户拉开差距的分水岭。

#### 热门项目

48. **walkinglabs/learn-harness-engineering**
从零开始学 Harness 工程：该主题下体系最清晰的结构化课程。
27.0k Star，最后提交于 2026-11-24
https://github.com/walkinglabs/learn-harness-engineering

49. **headroomlabs-ai/headroom**
在工具输出和日志送达模型之前先行压缩，既降低调用成本，又腾出更多上下文空间。
81.7k Star，最后提交于 2026-12-07
https://github.com/headroomlabs-ai/headroom

#### 小众宝藏

50. **ai-boost/awesome-harness-engineering**
精心整理的 Agent Harness 工具、设计模式、评测与记忆方案清单。
5.3k Star，最后提交于 2026-12-06
https://github.com/ai-boost/awesome-harness-engineering

51. **Meirtz/Awesome-Context-Engineering**
从提示词工程一路演进到完整上下文系统的全景综述与资料集。
3.3k Star，最后提交于 2026-05-28
https://github.com/Meirtz/Awesome-Context-Engineering

52. **adongwanai/AgentGuide**
涵盖 Harness、上下文工程、MCP 与 RAG 的实战指南（主要为中文内容）。
12.6k Star，最后提交于 2026-11-27
https://github.com/adongwanai/AgentGuide

53. **browser-use/browser-harness**
把你真实已登录的 Chrome 浏览器交给 Claude Code 或 Codex 操控。如今已成为 Browser Use 的内置引擎，旧版命令依然可用。
19.4k Star，最后提交于 2026-12-07
https://github.com/browser-use/browser-harness

### Agent 与开发框架

你用来构建应用的底层运行时与开发框架：包括终端编程 Agent（Claude Code 的竞争对手们）、适合打造全天候常驻助手的 Hermes 与 OpenClaw、适合定制开发 Agent 的 LangGraph 与 CrewAI 等代码框架，以及像 n8n 和 Dify 这样面向自动化场景的无代码构建平台。

#### 热门项目

54. **NousResearch/hermes-agent**
陪你共同成长的 Agent：能自主习得新技能，并在跨会话之间持续保留记忆。
268.8k Star，最后提交于 2026-12-07
https://github.com/NousResearch/hermes-agent

55. **openclaw/openclaw**
打通你各类日常应用与聊天渠道的个人智能助手。
395.7k Star，最后提交于 2026-12-07
https://github.com/openclaw/openclaw

56. **anomalyco/opencode**
兼容任意大模型的开源终端编程 Agent。
231.4k Star，最后提交于 2026-12-07
https://github.com/anomalyco/opencode

57. **openai/codex**
OpenAI 官方推出的终端编程 Agent，值得拿来与 Claude Code 对比体验。
137.5k Star，最后提交于 2026-12-07
https://github.com/openai/codex

58. **google-gemini/gemini-cli**
Gemini 的终端 Agent。目前主要面向 Gemini Code Assist 企业版：免费访问权限已于 2026-06-18 迁移至 Antigravity CLI，因此安装前请先仔细阅读 README。
109.7k Star，最后提交于 2026-12-07
https://github.com/google-gemini/gemini-cli

59. **cline/cline**
运行在 VS Code 中的编程 Agent，执行每一步操作前都会先征求你的确认。
72.1k Star，最后提交于 2026-12-07
https://github.com/cline/cline

60. **langchain-ai/langgraph**
将 Agent 建模为显式的图结构：原生支持循环、条件分支与人工审批节点。
45.9k Star，最后提交于 2026-12-07
https://github.com/langchain-ai/langgraph

61. **crewAIInc/crewAI**
基于角色扮演的多 Agent 协作团队：研究员、撰稿人、审核员各司其职。
61.6k Star，最后提交于 2026-12-04
https://github.com/crewAIInc/crewAI

62. **mastra-ai/mastra**
面向 Agent 与工作流开发的 TypeScript 框架。
30.1k Star，最后提交于 2026-12-07
https://github.com/mastra-ai/mastra

63. **openai/openai-agents-python**
内置任务交接（Handoffs）与安全护栏（Guardrails）的轻量级 Python Agent SDK。
31.1k Star，最后提交于 2026-12-07
https://github.com/openai/openai-agents-python

64. **Significant-Gravitas/AutoGPT**
自主 Agent 浪潮的鼻祖，如今已演进为完整的 Agent 工作流平台。
188.3k Star，最后提交于 2026-12-07
https://github.com/Significant-Gravitas/AutoGPT

65. **langgenius/dify**
内置 RAG 能力的可视化 Agent 应用搭建平台，无需编写代码即可上手。
162.5k Star，最后提交于 2026-12-07
https://github.com/langgenius/dify

66. **n8n-io/n8n**
支持嵌入 AI 节点的工作流自动化引擎：覆盖邮件、表格、聊天工具等 400+ 种集成连接器。
213.3k Star，最后提交于 2026-12-07
https://github.com/n8n-io/n8n

67. **firecrawl/firecrawl**
把任意网站抓取并清洗成可供 Agent 直接消费的结构化数据。
217.7k Star，最后提交于 2026-12-06
https://github.com/firecrawl/firecrawl

68. **bytedance/deer-flow**
内置子 Agent 与沙箱环境的深度研究与编程超级 Agent。
86.2k Star，最后提交于 2026-12-07
https://github.com/bytedance/deer-flow

69. **paperclipai/paperclip**
像经营一家公司那样运转一群拥有明确岗位角色、预算上限与目标的 Agent。
120.0k Star，最后提交于 2026-12-07
https://github.com/paperclipai/paperclip

70. **ruvnet/ruflo**
支持大量 Agent 在同一个项目上协同作业的蜂群（Swarm）编排框架。
83.0k Star，最后提交于 2026-12-07
https://github.com/ruvnet/ruflo

71. **nanocoai/nanoclaw**
轻量级可自托管的全天候个人助手，源码比 OpenClaw 更容易通读理解。
31.2k Star，最后提交于 2026-12-05
https://github.com/nanocoai/nanoclaw

#### 小众宝藏

72. **0xNyk/awesome-hermes-agent**
面向 Hermes 的 Skill、插件与记忆后端资源索引目录。
6.1k Star，最后提交于 2026-12-04
https://github.com/0xNyk/awesome-hermes-agent

73. **google/adk-python**
Google 官方推出的基于 Gemini 构建 Agent 的 Python 开发套件。
22.6k Star，最后提交于 2026-12-07
https://github.com/google/adk-python

74. **pydantic/pydantic-ai**
强类型校验的 Agent 框架：让你拿到真正可靠、可信任的结构化输出。
21.6k Star，最后提交于 2026-12-07
https://github.com/pydantic/pydantic-ai

### 生产部署、评测与安全

当你的 Agent 必须每一次都稳定奏效且绝不能搞砸线上环境时，你就需要链路追踪、自动化测试、安全工具管控与成本控制。一旦 Demo 跑通、准备真正放心交付生产，就该用上它们了。

#### 热门项目

75. **langfuse/langfuse**
追踪每一次 Agent 运行链路，清晰洞察调用成本、延迟与失败原因。
38.3k Star，最后提交于 2026-12-07
https://github.com/langfuse/langfuse

76. **promptfoo/promptfoo**
像测试代码一样测试提示词和 Agent，支持通过/失败断言评测与红队安全测试。现已并入 OpenAI，但依然以 MIT 协议保持开源。
28.1k Star，最后提交于 2026-12-07
https://github.com/promptfoo/promptfoo

77. **infiniflow/ragflow**
生产级 RAG 引擎，拥有经得起复杂实战考验的深度文档解析能力。
95.3k Star，最后提交于 2026-12-07
https://github.com/infiniflow/ragflow

78. **run-llama/llama_index**
基于自有私有文档构建 RAG 应用的经典数据框架。
53.2k Star，最后提交于 2026-12-06
https://github.com/run-llama/llama_index

#### 小众宝藏

79. **archestra-ai/archestra**
配备安全护栏与 MCP 注册中心的企业级网关。
4.5k Star，最后提交于 2026-12-07
https://github.com/archestra-ai/archestra

80. **anthropics/defending-code-reference-harness**
Anthropic 官方开源的代码安全参考 Harness，用于自动扫描、定级分诊并修补安全漏洞。
8.0k Star，最后提交于 2026-08-06
https://github.com/anthropics/defending-code-reference-harness

### 深入进阶学习

专为那些不仅想“会用”，更想彻底搞懂底层原理的人准备的课程与交互式 Notebook。建议打开代码，按顺序一步步跟着敲完。

#### 热门项目

81. **rohitg00/ai-engineering-from-scratch**
从零基础一路走到交付完整 AI 系统的长线系统化学习路径。
81.8k Star，最后提交于 2026-12-06
https://github.com/rohitg00/ai-engineering-from-scratch

82. **datawhalechina/hello-agents**
手把手带你从零开始一步步构建 Agent（中文教程，内容非常扎实）。
89.1k Star，最后提交于 2026-12-07
https://github.com/datawhalechina/hello-agents

83. **patchy631/ai-engineering-hub**
涵盖 LLM、RAG 与 Agent 应用开发的实战教程库，全部附带可运行代码。
42.3k Star，最后提交于 2026-11-01
https://github.com/patchy631/ai-engineering-hub

84. **NirDiamant/GenAI_Agents**
以 Notebook 形式呈现的 50+ 种 Agent 核心构建技术。
25.2k Star，最后提交于 2026-11-24
https://github.com/NirDiamant/GenAI_Agents

85. **NirDiamant/RAG_Techniques**
一网打尽几乎所有 RAG 进阶技巧，全部配有可运行的示例代码。
30.7k Star，最后提交于 2026-11-02
https://github.com/NirDiamant/RAG_Techniques

86. **dair-ai/Prompt-Engineering-Guide**
提示词工程领域的经典权威参考手册。
80.6k Star，最后提交于 2026-03-11
https://github.com/dair-ai/Prompt-Engineering-Guide

#### 小众宝藏

87. **NirDiamant/agents-towards-production**
代码优先的实战教程，专注讲解如何把 Agent 真正推向生产环境。
22.0k Star，最后提交于 2026-11-15
https://github.com/NirDiamant/agents-towards-production

## 第二部分：Agent 工程——缺失的那一层

上面所有内容都在帮你更好地“使用” Agent。而这一部分聚焦的是如何“工程化设计”它们：能连续运转数小时的控制循环、供 Agent 照图施工的规范文档、能验证它是否真干活的基准测试（Benchmark），以及支撑这一切的前沿研究。

### Agent 工程

从“使用 Agent”迈向“工程化构建 Agent”的关键跨越：涵盖角色分工、评测体系、生产工程习惯及其背后的学术研究。这里有成长路线图、一门完整课程，以及奠定整个领域基石的核心论文。

88. **Piebald-AI/claude-code-system-prompts**
逐版本追踪记录的 Claude Code 真实系统提示词。去读一读官方究竟是如何引导和驾驭它的。
13.3k Star，最后提交于 2026-12-04
https://github.com/Piebald-AI/claude-code-system-prompts

89. **parcadei/Continuous-Claude-v3**
构建在 Claude Code 之上的持久化多 Agent 运行环境：利用 Hook 在不同会话间保持状态，让长周期复杂项目不再断线丢上下文。
4.0k Star，最后提交于 2026-11-16
https://github.com/parcadei/Continuous-Claude-v3

90. **Q00/ouroboros**
动工前先通过提问访谈帮你把目标钉死，随后自主运行并持续迭代优化它自身的执行循环。
6.4k Star，最后提交于 2026-12-06
https://github.com/Q00/ouroboros

91. **suyoumo/ClawProBench**
一套实测基准测试 Harness：客观衡量你的 Agent 到底有没有真正把活干完。
829 Star，最后提交于 2026-08-25
https://github.com/suyoumo/ClawProBench

92. **walkinglabs/awesome-harness-engineering**
第二份高质量的 Harness 工具与设计模式精选清单，可以和前面第 50 号仓库对照阅读。
4.9k Star，最后提交于 2026-11-09
https://github.com/walkinglabs/awesome-harness-engineering

93. **VoltAgent/voltagent**
围绕 Agent 工程理念打造的 TypeScript 平台：一站式构建、观测并交付 Agent。
11.1k Star，最后提交于 2026-11-06
https://github.com/VoltAgent/voltagent

94. **dipakkr/awesome-ai-engineering**
面向 AI 工程师岗位的学习路线图与工具全景图。选定一条路径，照着走下去即可。
22.7k Star，最后提交于 2026-10-21
https://github.com/dipakkr/awesome-ai-engineering

95. **amitshekhariitbhu/ai-engineering-course**
从头到尾完整系统的免费 AI 工程实战课程。
816 Star，最后提交于 2026-12-06
https://github.com/amitshekhariitbhu/ai-engineering-course

96. **VoltAgent/awesome-ai-agent-papers**
按主题分门别类整理好的 2026 年 Agent 前沿研究论文集，看看整个领域真正在探索和沉淀什么。
1.9k Star，最后提交于 2026-11-29
https://github.com/VoltAgent/awesome-ai-agent-papers

## 第三部分：Jev 工程——最新的一层

Jev 工程是一种按三种角色分工来构建 Agent 的新范式：LLM 负责生成写作，Jev 负责拍板决策，普通代码负责执行动作。Jev 是 TypeSafe AI 推出的专用决策模型，擅长做选择、打分以及回答“是或否”，速度极快且成本极低；这样一来，大模型只需专注于内容生成，确定性的规则逻辑则交由普通代码精准执行。这个方向非常新，因此相关仓库体量还不大，但前沿开发者正是在这里大幅削减 Agent 账单并增设安全闸门的。

97. **browser-use/jev-ultrafast**
Browser Use 与 TypeSafe 最初的联合实验项目：由 Jev 决定每一次点击，小型 LLM 仅在需要输入文字时才介入。如今这一思路已作为极速模式（ultrafast mode）内置到了 Browser Use 中。
14.8k Star（截至 2026-09-22）
https://github.com/browser-use/jev-ultrafast

98. **typesafe-ai/skills**
TypeSafe 官方 Skill：教会 Claude Code 和 Codex 编写正确的 Jev 集成代码。建议最先安装它。
2.5k Star（截至 2026-09-30）
https://github.com/typesafe-ai/skills

99. **kerpopule/hermes-jev-skills**
基于 Jev 驱动的 Hermes Agent 模型路由、记忆管理、上下文压缩与 Skill 选择套件。
1.4k Star，最后提交于 2026-11-29
https://github.com/kerpopule/hermes-jev-skills

100. **OmniJev/Flide**
面向 Jev 风格决策模型的快速推理引擎，专为希望自己部署和运行决策层的开发者打造。
595 Star，最后提交于 2026-12-04
https://github.com/OmniJev/Flide

## 把这份清单交给你的 Agent

这份清单的价值远超绝大多数付费课程。一门课程只能给你一个人走过的路径；而这份清单给你的，是成千上万人已经在实战中检验过的工具，并且按你真正需要的先后顺序排好了队。

这份清单就是地图，你的 Agent 可以替你照图索骥。

下面是现成的提示词，把整篇文章粘贴在它后面发给你的 Agent 即可：

“这里有一份包含 100 个 GitHub 仓库的清单。我想构建 [你想做的东西]。请按我应该安装的先后顺序，帮我挑出最需要的 3 到 5 个仓库，并告诉我每个仓库上手运行的第一条命令。”

整整 690 万颗 Star 凝聚的前人结晶，只需一条消息就能为你量身筛选完毕。

把它转发给那个至今还卡在第一步的朋友吧。

@rvaniaaaa
