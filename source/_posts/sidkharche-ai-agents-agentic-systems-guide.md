---
title: "AI Agent 与智能体系统：构建生产级 AI 的完整指南"
date: "2026-12-24 11:10:03"
updated: "2026-12-24 11:10:03"
permalink: 2026/12/24/sidkharche-ai-agents-agentic-systems-guide/
description: "中文翻译。原作者 Siddharth。原文：https://x.com/SidKharche/status/2135936010966192426"
tags:
  - "中文翻译"
  - "AI"
  - "Agent"
  - "系统设计"
categories:
  - 翻译
audio: /uploads/sidkharche-ai-agents-agentic-systems-guide/audio.mp3
audio_mode: podcast
audio_duration: "07:06"
---
中文翻译｜原作者 [Siddharth](https://x.com/SidKharche)

原文：<https://x.com/SidKharche/status/2135936010966192426>

![封面图](/uploads/sidkharche-ai-agents-agentic-systems-guide/img-01.jpg)

# AI Agent 与智能体系统：构建生产级 AI Agent 的完整指南

深入了解 AI Agent 如何将 LLM 与工具、记忆、规划、循环工程（Loop Engineering）和图编排（Graph Orchestration）相结合——涵盖常见失效模式、Computer Use 安全机制以及 8 层生产级架构设计。

传统的 AI 应用遵循一种简单的模式：**用户输入 → 模型 → 响应**。但当你要求助手“调研 RAG 的最新进展、对比不同方案、撰写一份技术报告并通过邮件发送给我的团队”时，仅靠单次 LLM 调用无法可靠地编排整个工作流。

**AI Agent** 将 LLM 与工具、记忆、规划以及执行机制结合起来，以达成明确定义的目标。而**智能体系统（Agentic System）**则更进一步，在多个专业化工作流与 Agent 之间协同调度这些能力。

## 1. 什么是 AI Agent？

AI Agent 能够感知信息、围绕任务进行推理、做出决策并执行动作以达成目标——同时根据工具返回的观察结果动态调整下一步行动。例如，一个“果阿（Goa）3 日游行程规划 Agent”会实时搜索酒店、对比价格、查询景点、制定行程安排，并呈现最终方案。

| 传统 AI / 单次 LLM 调用 | AI Agent |
| --- | --- |
| 接收提示词（Prompt） | 接收目标（Objective） |
| 生成回复 | 规划并执行动作 |
| 通常只有一次推理周期 | 可执行多轮推理循环 |
| 外部交互能力有限 | 可调用工具与 API |
| 本身不维护任务状态 | 可维护任务状态 |
| 以生成回复为主 | 面向目标的执行 |

> **重要区别：** AI Agent 并不一定需要完全自主运行。许多生产级 Agent 在执行关键的外部操作之前，都会暂停并等待人工审批。

## 2. 五大核心组件

一个实用的心智模型可以将任何 AI Agent 拆分为五个相互协作的核心部分：

1. **LLM（大脑）：** 对指令进行推理、拆解任务、选择工具、输出结构化参数，并评估中间结果（如 GPT、Claude、Gemini、Llama、Qwen）。
2. **目标（Objective）：** 定义期望达成的结果、约束条件、预期输出、可衡量的成功标准以及可用资源。
3. **记忆（Memory）：** 借助 Redis、PostgreSQL、向量数据库、知识图谱或对象存储，在多轮对话与跨会话之间保留状态。注意：上下文窗口（Context Window）并不等于持久化记忆。
4. **动作与工具（Actions & Tools）：** 连接外部实时系统的接口。由 LLM 提出工具调用请求，由应用程序负责实际执行。
5. **重思与反思（Rethink / Reflection）：** 检查结果是否存在遗漏或错误并重新规划——在生产中必须配合外部确定性校验，而不能仅依赖模型的自我评估。

### 记忆类型

- **短期记忆（Short-Term Memory）** · *当前任务*
  存储当前执行过程中所需的中间事实、工具输出和检查清单状态。
  `已完成：找到 5 篇研究论文 · 待处理：对比检索技术。`
- **长期记忆（Long-Term Memory）** · *跨会话*
  长期持久化保存用户偏好、项目事实和持久配置。
  `用户偏好：Python 后端 · 项目：基于 FastAPI 构建的 RAG 应用。`
- **情景记忆（Episodic Memory）** · *过往经验*
  记录特定的历史运行轨迹、采取的动作及最终结果，使 Agent 能够从历史经验中学习。
  `历史任务：混合检索 · 结果：BM25 + 向量检索提升了检索覆盖率。`
- **语义记忆（Semantic Memory）** · *提炼出的事实*
  脱离原始对话记录，独立存储提炼后的领域事实与通用知识。
  `混合检索结合了词法检索（BM25）与语义检索（向量）。`

| 工具 | 用途 |
| --- | --- |
| 网页搜索（Web Search） | 获取最新信息 |
| 数据库（Database） | 查询结构化数据 |
| 计算器（Calculator） | 执行数值计算 |
| Python 执行器（Python Executor） | 执行代码 |
| 浏览器（Browser） | 与网站进行交互 |
| 邮件 API（Email API） | 发送电子邮件 |
| 文件系统（File System） | 读取与修改文件 |
| 外部 API（External APIs） | 连接企业业务系统 |

*结构化工具调用提议与应用层响应*

*将五大核心组件整合在一起*

## 3. AI Agent 端到端工作原理

给定任务“找出 2026 年排名前五的 AI 工程趋势并撰写一份报告”，Agent 会在其执行循环（Agent Loop）中依次完成八个阶段：

1. **感知（Perception）** —— 从用户请求中提取需求。
2. **规划（Planning）** —— 将调研、对比与撰写拆解为具体步骤。
3. **工具选择（Tool Selection）** —— 选择网页搜索、浏览器、Python 或文档生成器。
4. **动作执行（Action Execution）** —— 运行时环境执行通过校验的工具调用。
5. **观察（Observation）** —— 将检索到的信息写入当前工作状态。
6. **反思（Reflection）** —— 检查结果的可靠性、相关性以及缺失的证据。
7. **最终执行（Final Execution）** —— 生成结构化的技术报告。
8. **完成（Completion）** —— 返回输出结果，并通过显式停止条件结束运行。

*完整的 Agent 生命周期*

## 4. AI Agent 的类型

| Agent 类型 | 核心能力 | 典型应用场景 |
| --- | --- | --- |
| 简单反射型（Simple Reflex） | 基于当前输入按规则做出决策 | 监控告警、阈值自动化 |
| 基于模型的反射型（Model-Based Reflex） | 维护内部环境状态 | 仓储机器人、自主导航 |
| 基于目标型（Goal-Based） | 围绕目标评估并选择动作 | AI 规划、旅行助手、任务自动化 |
| 基于效用型（Utility-Based） | 通过效用函数优化多维权衡 | 推荐系统、路线与资源优化 |
| 学习型 Agent（Learning Agent） | 通过反馈不断改进自身行为 | 自适应机器人、强化学习（RL）、个性化服务 |

*简单反射型 Agent 示例（基于规则）*

`U(a) = w₁ · P(a) + w₂ · T(a) + w₃ · C(a)`

现代基于 LLM 的 Agent 很少局限于某一种传统分类——它们通常融合了目标规划、效用排序、内部状态追踪与反馈闭环。

## 5. Computer Use 与浏览器 Agent

当目标应用没有提供 API 时，**Computer Use** 技术允许 Agent 借助屏幕截图、视觉理解、鼠标点击、键盘输入和页面滚动直接操作图形界面（例如通过 Playwright、Selenium、Browser Use、Claude Computer Use 或 Gemini Computer Use 实现）。

*Computer Use 视觉交互循环*

| Computer Use / 浏览器 Agent | 基于 API 的 Agent（API-Based Agents） |
| --- | --- |
| 与图形用户界面（GUI）交互 | 与结构化 API 交互 |
| 可操作没有专用 API 的网站 | 依赖可用的 API 接口 |
| 可能依赖屏幕截图与视觉理解 | 通常接收结构化响应数据 |
| 容易受前端 UI 改版影响 | 当 API 具备版本控制时更加稳定 |
| 执行速度可能较慢 | 通常执行效率更高 |
| 适用于 UI 自动化场景 | 适用于后端系统集成 |

**安全与间接提示词注入（Indirect Prompt Injection）：** 务必将浏览器 Agent 运行在沙箱环境中，强制执行域名白名单，严格限制凭据权限，记录每一步操作日志，对敏感步骤（如购买支付、修改账号、发送消息）要求人工审批，并且将网页上的所有文本严格视为**不可信数据**——绝不能将其当作高优先级指令执行。

## 6. AI Agent 的常见失效模式

花一个下午就能搭出一个 Demo Agent；但要构建高可靠的**生产级 Agent**，必须针对七种高频失效模式建立防线。

### 失效模式 01：死循环（Infinite Loops）
反复执行相同的工具调用，却没有取得任何可衡量的进展。
`搜索 → 结果不足 → 再次搜索 → 结果相同 → 再次搜索。`
- 最大迭代次数限制
- 工具调用次数限制
- 执行超时控制
- 重复动作检测
- 显式终止条件

### 失效模式 02：工具调用幻觉（Hallucinated Tool Calls）
生成不存在的工具名称、遗漏必填字段，或传入错误的参数类型。
```json
{"tool": "search_database", "arguments": {"user_id": null, "query": "customer records"}}
```
- 结构化输出 Schema
- 参数校验
- 类型检查
- 权限检查
- 优雅的工具错误处理机制

### 失效模式 03：工具执行失败（Tool Execution Failures）
外部系统因超时、鉴权失败、网络闪断或 HTTP 429 限流等原因独立发生故障。
- 指数退避重试（Retry with exponential backoff）
- 熔断器（Circuit breakers）
- 超时处理
- 降级回退工具（Fallback tools）
- 错误分类处理

### 失效模式 04：上下文溢出（Context Overflow）
不断累积的工具返回载荷、推理轨迹与检索片段超出了上下文窗口预算。
- 上下文管理
- 摘要与上下文压缩（Summarization & compaction）
- 滑动窗口（Sliding windows）
- 外部持久化记忆

### 失效模式 05：规划错误（Incorrect Planning）
误解任务目标，或跳过了关键前置条件（例如尚未调研就直接开始撰稿）。
- 清晰且可衡量的目标定义
- 结构化任务拆解
- 规划校验
- 必要步骤检查
- 关键流程引入人工审核

### 失效模式 06：提示词注入（Prompt Injection）
不可信的网页或文档文本试图劫持系统指令并窃取敏感数据。
- 严格隔离可信内容与不可信内容
- 在代码层强制校验工具权限
- 校验所有外部输入
- 最小权限访问原则（Least-privilege access）
- 敏感动作设置审批门禁

### 失效模式 07：错误的完成判定（Incorrect Completion Detection）
底层 API 实际返回了鉴权错误，Agent 却依然声称“邮件发送成功”。
- 校验真实的工具响应结果
- 检查外部系统中的最终实际状态
- 使用确定性的完成判定标准
- 区分“尝试执行的动作”与“实际成功的动作”

| 失效模式 | 推荐防护措施 |
| --- | --- |
| 死循环（Infinite loops） | 迭代次数限制 |
| 无效工具调用（Invalid tool calls） | Schema 校验 |
| API 故障（API failures） | 重试与降级回退 |
| 上下文溢出（Context overflow） | 上下文压缩（Compaction） |
| 规划错误（Incorrect planning） | 规划校验 |
| 提示词注入（Prompt injection） | 安全边界隔离 |
| 错误完成判定（False completion） | 结果验证 |

> **生产实践原则：** 绝不能把 Agent 自己声称的“任务已完成”作为任务真正成功的唯一证据。

## 7. AI 编排（AI Orchestration）与 AI Agent 的对比

**AI 编排（AI Orchestration）**由应用程序定义可预测的状态流转、权限控制、重试策略与状态边界；而 **AI Agent 执行**则允许模型在这些边界之内动态选择下一个工具或执行步骤。大多数生产系统都会将两者结合使用。

*确定性编排流水线*

*动态 Agent 执行循环*

| AI 编排（AI Orchestration） | AI Agent |
| --- | --- |
| 协调各个系统组件 | 围绕目标推进执行 |
| 通常遵循预定义的工作流 | 可动态选择下一步动作 |
| 控制流通常由应用程序定义 | 部分控制决策由模型驱动 |
| 侧重于执行流程协调 | 侧重于自主决策与行动 |
| 无需 LLM 也可独立运行 | 通常包含智能决策组件 |

*混合式客户支持工作流（编排 + Agent）*

## 8. 循环工程（Loop Engineering）

**循环工程（Loop Engineering）**围绕五大控制机制来设计 Agent 的执行周期：**最大迭代次数（Maximum Iterations）**、**停止条件（Stopping Conditions）**、**重试管理（Retry Management）**、**状态管理（State Management）**以及**预算管理（Budget Management）**（涵盖耗时、LLM 调用次数、工具调用次数、Token 消耗以及 API 成本）。

*Agent 循环中的显式迭代次数限制*

*支持中断恢复的持久化 Agent 循环执行状态*

*生产级 Agent 执行循环*

## 9. 图工程（Graph Engineering）

当工作流包含分支跳转、失败重试、质量评分步骤、检查点（Checkpoints）以及人工升级处理时，简单的线性链式结构就会捉襟见肘。**图工程（Graph Engineering）**将应用程序建模为**节点（Nodes，代表执行步骤）**、**边（Edges，代表状态转换）**、**共享状态（Shared State）**以及**条件边（Conditional Edges，代表路由规则）**。

*条件边路由函数与共享图状态*

*Agentic RAG 条件图工作流*

*基于 LangGraph 的有状态路由工作流*

| 循环工程（Loop Engineering） | 图工程（Graph Engineering） |
| --- | --- |
| 侧重于单循环的重复执行 | 侧重于工作流整体结构 |
| 管理迭代轮次 | 管理节点与状态转换 |
| 定义循环停止条件 | 定义条件路由规则 |
| 控制重试策略与执行预算 | 控制全局执行路径 |
| 适用于单个 Agent 的执行控制 | 适用于复杂工作流管理 |

## 10. 全局整合：8 层生产级架构

- **第 1 层：用户界面（User Interface）**
  接收用户指令、展示回复、实时呈现执行进度、发起审批请求、渲染工具返回结果。
  `React · Next.js · Streamlit`
- **第 2 层：API 与认证鉴权（API and Authentication）**
  请求参数校验、身份认证、权限控制、会话管理、限流控制。
  `FastAPI · OAuth · JWT · Redis`
- **第 3 层：Agent 编排层（Agent Orchestration）**
  管理执行生命周期、维护工作流状态、控制执行路径、处理重试逻辑、暂停等待人工审批。
  `LangGraph · Temporal · 自定义状态机`
- **第 4 层：推理与规划层（Reasoning and Planning）**
  理解业务目标、拆解子任务、选择合适工具、评估中间执行结果。
  `GPT · Claude · Gemini · Llama · Qwen`
- **第 5 层：记忆与检索层（Memory and Retrieval）**
  管理对话历史、长期记忆与情景记忆、知识检索、上下文压缩。
  `Redis · PostgreSQL · Qdrant · Milvus · Elasticsearch`
- **第 6 层：工具与外部集成层（Tools and Integrations）**
  网页搜索、数据库查询、代码执行、浏览器自动化、外部业务 API 调用。
  `MCP · Composio · Playwright · 自定义 API 工具`
- **第 7 层：后台异步处理层（Background Processing）**
  长耗时任务执行、批处理作业、任务调度、分布式执行。
  `Celery · RabbitMQ · Kafka · Redis Streams`
- **第 8 层：可观测性与评估层（Observability and Evaluation）**
  追踪调用链路（Traces）、监控工具调用、统计延迟与 Token 消耗、验证任务完成状态、检测异常故障。
  `Langfuse · OpenTelemetry · Prometheus · Grafana`

## 11. 构建生产级 AI Agent 的最佳实践

- **实践 01：从清晰的目标出发**
  明确定义 Agent 需要完成的任务，以及如何量化衡量成功。
- **实践 02：仅授予工具最小必要权限**
  Agent 只能访问完成当前任务所必需的精确资源。
- **实践 03：尽可能使用确定性逻辑**
  凡是普通代码能够可靠处理的决策，就不要交给 LLM 去猜。
- **实践 04：严格控制 Agent 循环**
  设置显式的最大迭代上限、执行超时时间和 Token 预算。
- **实践 05：精细化管理上下文**
  避免在每一轮对话中塞入无关的历史记录和体积过大的工具原始输出。
- **实践 06：持久化保存关键状态**
  长耗时运行的 Agent 必须定期保存检查点（Checkpoint），以便在故障后恢复执行。
- **实践 07：校验每一次工具调用**
  在实际执行任何操作前，严格检查 Schema、权限以及参数类型。
- **实践 08：引入人工审批机制**
  敏感的外部动作必须经过用户的显式授权。
- **实践 09：持续监控 Agent 行为**
  持续度量工具调用成功率、任务完成率、响应延迟以及 Token 成本。
- **实践 10：对完整执行轨迹进行评估**
  看似合理的最终回答，并不意味着 Agent 走过了一条安全或合规的执行路径。

## 12. 终极对比：Agent 工程核心概念

| 核心概念 | 解决的问题 |
| --- | --- |
| AI Agent | 面向目标的执行 |
| 五大核心组件（Five Core Parts） | Agent 基础架构设计 |
| Agent 循环（Agent Loop） | 多轮迭代的推理与行动 |
| Agent 类型（Agent Types） | 不同的决策模式选择 |
| Computer Use | 图形用户界面交互 |
| 故障管理（Failure Management） | 系统可靠性与安全性 |
| AI 编排（AI Orchestration） | 多个 AI 组件间的协同调度 |
| 循环工程（Loop Engineering） | 执行过程与边界控制 |
| 图工程（Graph Engineering） | 复杂工作流拓扑管理 |

## 13. 总结与延伸阅读

仅有自主性（Autonomy）并不能让 Agent 达到生产可用标准。可靠的智能体系统需要将推理、规划、记忆和工具，与精心设计的执行循环、严格的权限控制、持久化状态、工作流编排以及持续评估紧密结合起来。

真正的工程挑战不在于让 AI Agent 具备采取行动的能力，而在于确保这些行动**正确、受控、可衡量且稳定可靠**。

### 延伸阅读

1. AI System Design – AI Agents and Agentic Systems（AI 系统设计：AI Agent 与智能体系统） · GitHub
2. LangGraph – Official Documentation（LangGraph 官方文档） · LangChain
3. AI Agent Orchestration（AI Agent 编排） · Snowflake
4. Types of AI Agents（AI Agent 的类型） · IBM
5. Computer Use Documentation（Computer Use 文档） · Google Cloud
6. Browser Use and Security（Browser Use 与安全实践） · Anthropic
7. 3 Years of Graph Engineering with LangGraph（LangGraph 图工程三年实践） · LangChain Blog
8. AI Agent Systems: Architectures, Applications, and Evaluation（AI Agent 系统：架构、应用与评估） · arXiv

持续学习，持续构建，深入掌握生产级智能体 AI 系统背后的工程之道。

## 原文附带配图

![原文配图 2](/uploads/sidkharche-ai-agents-agentic-systems-guide/img-02.jpg)

![原文配图 3](/uploads/sidkharche-ai-agents-agentic-systems-guide/img-03.jpg)

![原文配图 4](/uploads/sidkharche-ai-agents-agentic-systems-guide/img-04.jpg)

![原文配图 5](/uploads/sidkharche-ai-agents-agentic-systems-guide/img-05.jpg)

![原文配图 6](/uploads/sidkharche-ai-agents-agentic-systems-guide/img-06.jpg)
