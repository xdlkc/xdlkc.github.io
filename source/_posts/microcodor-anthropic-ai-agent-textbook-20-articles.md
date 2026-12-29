---
title: "Anthropic 工程师发布的「AI Agent 构建教科书」20 篇免费文章精华速览"
date: 2026-12-18 08:58:25
kind: repost
categories:
  - 转载
tags:
  - "AI"
  - "Anthropic"
  - "Agent"
  - "工程实践"
author: "蜗牛也想飞"
source_name: "X"
original_url: https://x.com/microcodor/status/2133728558946328654
original_title: "Anthropic 工程师发布的「AI Agent 构建教科书」20 篇免费文章精华速览"
canonical_original: true
cover: /uploads/microcodor-anthropic-ai-agent-textbook-20-articles/cover.jpg
audio: /uploads/microcodor-anthropic-ai-agent-textbook-20-articles/audio.mp3
audio_mode: podcast
audio_duration: "07:09"
---
![](/uploads/microcodor-anthropic-ai-agent-textbook-20-articles/cover.jpg)

Anthropic 自家工程师把构建 AI Agent 的完整实践经验整理成 20 篇免费文章，从基础模式、工具、运行框架到安全与大规模实践，覆盖完整链路。全部无付费墙。

![](/uploads/microcodor-anthropic-ai-agent-textbook-20-articles/body-01.png)

PATTERNS（模式）

1. Building effective agents
[https://t.co/ngssHFOwvc](https://t.co/ngssHFOwvc)
区分工作流（预定义代码路径编排 LLM + 工具，可预测、易调试）与自主 Agent（模型动态决定流程与工具使用，适合开放任务）。核心模式包括提示链、路由、并行化、编排器-工作者、评估器-优化器。强调从简单开始、保持透明、精心设计工具接口（ACI）。

![](/uploads/microcodor-anthropic-ai-agent-textbook-20-articles/body-02.png)

2. Multi-agent research system
[https://t.co/tKDmdDoBNq](https://t.co/tKDmdDoBNq)
主 Agent 分解问题并协调多个并行子 Agent，各自独立上下文搜索后合并结果。在广度优先研究任务上比单 Agent 提升显著（内部评估约 90%），通过子 Agent 压缩上下文实现高效协作。

3. Context engineering
[https://t.co/yNMy3zg2IT](https://t.co/yNMy3zg2IT)
超越提示工程，管理整个上下文（系统提示、工具、历史、外部数据）。针对长任务用压缩总结历史、结构化笔记（如 NOTES.md）持久记忆、子 Agent 分治，始终追求最小高信号 token 集。

![](/uploads/microcodor-anthropic-ai-agent-textbook-20-articles/body-03.png)

4. Contextual retrieval
[https://t.co/Xl564BK3WL](https://t.co/Xl564BK3WL)
给检索 chunk 附加上下文信息，结合嵌入向量与 BM25 混合检索，显著降低传统 RAG 失败率。

TOOLS（工具）

5. Writing tools for agents
[https://t.co/d3mocr461w](https://t.co/d3mocr461w)
整合嘈杂端点，通过命名空间、返回有意义上下文、token 效率优化，让 Claude 迭代工具 schema，使工具更易被正确使用。

6. Advanced tool use
[https://t.co/ItHMM3YL0g](https://t.co/ItHMM3YL0g)
支持动态工具搜索与跨 1000+ 工具的编程式调用，避免一次性加载全部工具定义造成上下文膨胀。

7. Code execution with MCP
[https://t.co/qIcD5FqSY2](https://t.co/qIcD5FqSY2)
把 MCP 工具转为代码 API，Agent 写代码调用而非直接工具调用。工具定义按需加载、中间结果在代码中处理，token 消耗从约 15 万降至 2 千，降幅达 98.7%。

![](/uploads/microcodor-anthropic-ai-agent-textbook-20-articles/body-04.png)

8. Agent Skills
[https://t.co/NRUPcVadIW](https://t.co/NRUPcVadIW)
渐进式披露：以 SKILL.md 为核心的文件夹封装专业知识，仅在任务匹配时加载，可叠加组合，保持通用 Agent 高效。

HARNESSES（运行框架）

9. Long-running agent harnesses
[https://t.co/Txb4GlWKzQ](https://t.co/Txb4GlWKzQ)
初始化 Agent 搭建环境与进度文件，编码 Agent 在上下文窗口间干净交接状态，支持跨多会话持续推进长任务。

10. Harness design for apps
[https://t.co/NwPBR9lXfW](https://t.co/NwPBR9lXfW)
规划者、构建者、批评者循环，支持数小时全栈应用构建。

11. Scaling Managed Agents
[https://t.co/miqKcR5gUz](https://t.co/miqKcR5gUz)
把“大脑”（harness 决策逻辑）与“手”（容器执行环境）解耦，便于规模化部署。

12. Demystifying agent evals
[https://t.co/aayZskzkGg](https://t.co/aayZskzkGg)
结合代码评分、LLM 裁判与多轮轨迹校准，建立可靠评估体系。

SAFETY（安全）

13. Claude Code sandboxing
[https://t.co/BWQkDjjsEa](https://t.co/BWQkDjjsEa)
操作系统级文件与网络隔离，限制爆炸半径，同时减少权限提示。

14. Claude Code auto mode
[https://t.co/zMFx9kSmel](https://t.co/zMFx9kSmel)
用户批准约 93% 提示后，分类器自动审核风险操作。

15. How we contain Claude
[https://t.co/ddHJJyrcj0](https://t.co/ddHJJyrcj0)
纵深防御：环境沙箱/VM + 模型分类器与提示约束 + 人类监督，多层限制能力边界。

16. Confidential Inference
[https://t.co/OtkWr3ncdB](https://t.co/OtkWr3ncdB)
密码学证明的可信虚拟机，保护提示词与模型权重。

![](/uploads/microcodor-anthropic-ai-agent-textbook-20-articles/body-05.png)

AT SCALE（大规模）

17. Infrastructure noise in evals
[https://t.co/yZuudqNeCD](https://t.co/yZuudqNeCD)
CPU、内存、超时等基础设施噪声对基准影响可能大于模型本身。

18. 16 Claudes write a C compiler
[https://t.co/JVndUFTocd](https://t.co/JVndUFTocd)
16 个并行 Claude Agent 团队近 2000 会话、约 2 万美元成本，写出 10 万行 Rust C 编译器，能启动 Linux 内核并编译 Doom 等项目。

19. Migrating Messages API to Rust
[https://t.co/xt3cQho7JJ](https://t.co/xt3cQho7JJ)
Agent 团队逐 diff 验证，将 Python API 重写为 Rust。无停机迁移，CPU 降约 70%、首 token 时间降约 20%。

20. Redesigning source control
[https://t.co/tSSGaWUzxB](https://t.co/tSSGaWUzxB)
每日合并量增 10 倍后，Anthropic 围绕 Scion 自研版本控制系统，显著提升效率。

建议优先从《Building effective agents》《Context engineering》《Code execution with MCP》这三篇开始。
