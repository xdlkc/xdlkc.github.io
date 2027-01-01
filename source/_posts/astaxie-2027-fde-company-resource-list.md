---
title: "2027 年想做 FDE？国内外公司的 FDE 资料，我整理成了一份清单"
date: 2026-12-27 10:15:00
kind: repost
categories:
  - 转载
tags:
  - "AI"
  - "FDE"
  - "前沿部署工程师"
  - "职业发展"
author: "astaxie (@astaxie)"
source_name: "X"
original_url: https://x.com/astaxie/status/2135903678309843327
original_title: "2027 年想做 FDE？国内外公司的 FDE 资料，我整理成了一份清单"
canonical_original: true
cover: /uploads/astaxie-2027-fde-company-resource-list/cover.jpg
audio: /uploads/astaxie-2027-fde-company-resource-list/audio.mp3
audio_mode: podcast
audio_duration: "09:27"
---

> 原作者：astaxie (@astaxie)｜原文：<https://x.com/astaxie/status/2135903678309843327>（2026-12-24）

![封面：2027 年想做 FDE？国内外公司的 FDE 资料，我整理成了一份清单](/uploads/astaxie-2027-fde-company-resource-list/cover.jpg)

最近一直在研究 FDE，收集了大量资料，有国外公司的，也有国内公司的。这次把它们按公司整理成了一份清单，分享给大家。
每家写三件事：FDE 在那里做什么，招什么样的人，资料在哪。想收藏的可以直接拉到对应的公司。
国外公司
 
Palantir：FDE 这个岗位的源头
做什么：Palantir 内部把 Forward Deployed Software Engineer 叫 Delta。官方 JD 写的是和客户并肩工作，快速理解他们最难的问题，用业务关键数据和 AI 设计、搭建解决方案，从技术团队一直对接到高管。
招什么人：纽约的这份 JD 要求 1 年以上毕业后工作经验，编程语言 Python、Java、C++、TypeScript/JavaScript 等，按需出差到客户现场，最多约 25% 的时间。
薪酬：同一份 JD 写的年薪范围是 $135,000 – $200,000，另可能有 RSU 和签字费。
资料：Palantir Forward Deployed Software Engineer JD（纽约）、一位 Delta 写的入职一年体会
那位 Delta 在博客里把自己的工作和传统软件工程师做了对比：传统工程师像接力赛里的一棒，Delta 要从最初和客户讨论、界定业务问题开始，一直跟到上线，再让客户的 IT 团队能在平台上自己搭。
Anthropic：交付 MCP servers、sub-agents 和 agent skills
做什么：Anthropic 的 FDE 属于 Applied AI 团队，直接嵌进最重要的客户那里。JD 里列的交付物很具体：在客户系统里用 Claude 搭生产应用，给客户交付 MCP servers、sub-agents 和 agent skills，再把可重复的部署模式总结出来，反馈给产品和工程团队。出差到客户现场大约 25%。
招什么人：4 年以上技术且面向客户的经验，比如做过 FDE，或者做过有咨询经验的软件工程师，前技术创业者也欢迎。要求有 LLM 生产经验，包括 prompt、Agent 开发、评估框架和规模化部署，Python 要熟。
薪酬：美国这份 JD 写的年薪是 $280,000 – $320,000。
资料：Anthropic Forward Deployed Engineer JD
Anthropic 还有两份值得看的公开资料：
How Anthropic's engineers turn ideas into AI agents：他们 FDE 团队把一个 Agent 从想法带到生产的流程，分 5 个阶段 13 步，从挑场景、调研设计、搭建和 eval、影子模式，到上线签字和持续运营。文中说，在他们的经验里，搭 Agent 本身很少是最耗时的，环境准备、系统权限、专家的时间、范围界定和签字才是。
Notes from the Field 系列：Anthropic 的 FDE 分享真实客户部署里的做法。
人才培养上，Anthropic 在 2026 年 10 月发布了 Claude Frontier Academy，投入 1 亿美元，目标到 2027 年底培养 1 万名 Frontier Deployed Engineers。第一个项目叫 FDE Residency，先参加几天线下的模拟企业部署，从选场景做到安全审查和交接，再回自己公司带 12 周真实的 Claude 项目，通过考核拿到 Claude Frontier Deployed Engineer 徽章，第一批预计 2027 年初产生。首批学员来自 Accenture、Bain、Capgemini、Deloitte、McKinsey、Morgan Stanley 等公司，由所在机构提名。
OpenAI：自己负责 discovery 到上线
做什么：OpenAI 的 JD 写得很直接，FDE 负责和最重要的客户一起，从头到尾完成复杂部署，自己承担 discovery、技术范围界定、系统设计、实现和生产上线。成功的标准是生产环境里的采用率，以及给客户工作流带来多少改进。要建 evals，用结果决定交付什么，再把发现带回 OpenAI 影响产品和模型路线。
招什么人：以 Physical Engineering 方向这份为例，要求 5 年以上软件工程、机器学习工程或面向客户的技术部署经验，能写和审生产级代码，做过 LLM 驱动的系统。出差最多 50%。
薪酬：这份 JD 写的是 $302K – $335K 加股权。
资料：OpenAI Forward Deployed Engineer (FDE), Physical Engineering JD、OpenAI 的 Forward Deployed Engineering 介绍页
介绍页把合作过程分成四步：梳理流程、定义成功、在生产里证明、把有效的做法规模化。
Scale AI：岗位名叫 Frontier Agents Engineer
做什么：Scale 现在的 FDE 岗位叫 Frontier Agents Engineer (Forward Deployed Engineering)。工作包括设计生产级 Agent 架构，接入客户的云、数据仓库、内部 API 和业务系统，搭 eval 体系（离线基准、golden datasets、回归测试、LLM-as-a-Judge），做 tracing、监控和 guardrails。
招什么人：4 年以上软件工程经验，Python 要强，用过 LLM API、Agent 框架、MCP、检索或向量数据库，有 AWS、Azure 或 GCP 经验。
薪酬：旧金山、纽约、西雅图的基础年薪 $180,000 – $225,000。
资料：Scale AI Frontier Agents Engineer (Forward Deployed Engineering) JD
Cohere：FDE 要帮客户建立自己的能力
Cohere 的一位 FDE 在 2026 年 8 月写了一篇博客，FDEs: Building Capacity, Not Dependency。
她的观点是，FDE 最大的风险是让客户在运营上依赖厂商：系统归客户，但出了问题只有厂商的工程师会查。Cohere 的做法是和客户工程师一起做架构、集成、部署、测试和排障，帮客户建测试集，办 MCP 这类技术培训，目标是让客户最后能自己运维、评估、排障和扩展这套系统。
Sierra：叫 Agent Engineer
Sierra 没有直接用 FDE 这个名字，他们把和客户一起设计、搭建、交付 Agent 的工程师叫 agent engineer。Meet the AI agent engineer 里有一句我挺认同：一个工程师一小时就能做出展示 Agent 潜力的 demo，难的是让 Agent 在几百万次对话里稳定工作。
Cursor：FDE 全是工程师
Cursor 的 Forward Deployed Engineering 负责人 Pauline Brunet 在 Latent Space 的访谈里说，Cursor 的 FDE 全是工程师，招至少 5 年经验、有大量面向客户经验的软件工程师。
她给想转 FDE 的工程师的建议是，去找那种自己从头做到尾的项目：设计、开发、测试，放到真实用户手里上线。然后能讲清楚每个设计决定为什么这么做，以及它带来的可衡量回报。
ElevenLabs：实施、稳定、长期协作
ElevenLabs 介绍自家 FDE 的文章把工作分成三段：实施，也就是界定范围、搭建和部署；稳定，也就是监控效果、调优，把运维经验交给客户团队；之后继续长期协作。每次部署都绑一个明确的结果，比如更快的解决速度、更高的拦截率。
Databricks：和合作伙伴一起交付
Databricks 的 Forward Deployed Engineering 页面把 FDE 和 AI FDE 描述为经验丰富、技术和咨询能力都强的人，必要时借助合作伙伴生态一起交付。
国内公司
 
腾讯：一边招 FDE，一边办培训和认证
腾讯云在招「AI前线部署工程师FDE」，猎聘上这份 JD 写的地点是北京、上海、深圳：
做什么：面向头部客户深入业务场景，把需求变成 WorkBuddy 和 CodeBuddy 能落地的方案，负责场景适配、系统集成、效果调优和上线。基于客户私有知识库做 RAG，定制 WorkBuddy Skills 和 Agent 编排，通过 MCP 打通 CRM、ERP、OA 等内部系统。跟踪交付周期缩短率、代码采纳率这类业务指标，把一线经验沉淀成可复用的交付资产。
招什么人：本科以上，3 年以上经验，Python、TypeScript、Java 至少熟两门，要求掌握上下文、RAG、MCP、SDD、Harness 工程，要能和客户高管沟通、拆现场问题，接受出差驻场。
薪酬：猎聘页面显示 25-50k·15薪。
资料：腾讯云AI前线部署工程师FDE JD（猎聘）
培养和认证这边有两条线：
腾讯 WorkBuddy FDE 人才培养计划：2026 年 10 月 24 日在成都发布，由 FDE 精英班和面向社会开放的腾讯云人工智能前沿部署工程师（FDE）认证两部分组成。腾讯云副总裁张渝说，目标是到 2027 年末举办 200 场教学活动，培养 1 万名 FDE 人才。截至 10 月 9 日，首期精英班有 105 家企业、280 余名学员报名。
腾讯云人工智能前沿部署工程师 (FDE) 认证考试指南：线下理论考试，单选 40 道、多选 20 道，70 分通过，120 分钟。考点里有 FDE 的三步闭环「读懂现场、组装方案、验证交付」，也有 Echo 和 Delta 两种能力侧的区别，还有 Harness、MCP、Skill 文件结构这些内容。
腾讯云 ADP 前沿部署工程师（FDE）认证：2026 年 9 月 10 日推出，面向合作伙伴工程师和个人开发者，线下闭卷机考。
字节跳动：火山引擎的 FDE
做什么：猎聘上「Forward Deployed Engineer现场部署工程师（AI产品方向）-火山引擎」这份 JD 写的是，理解客户业务场景，快速做 AI 应用原型，迭代到生产级的 Agent 系统；在客户环境里接客户的 API 和数据系统，符合客户安全规范；搭评估管道和可观测性框架；把可复用的模式和技术问题转成产品需求。
招什么人：3 年以上研发经验，写明「熟练掌握Vibe coding并在实际工作中有充分应用」，有 Prompt、Fine-Tune、RAG、Agent 等 AI 应用经验，有基于云服务的架构和开发经验。
薪酬：猎聘页面显示 30-45k·15薪。
资料：火山引擎 FDE JD（猎聘）、字节跳动官方招聘页同名岗位
阿里：钉钉千问办公的 FDE
做什么：服务钉钉战略大客户和重大行业客户，围绕协同办公、知识服务、智能工作流等场景，把高价值需求做成可上线、可度量、可持续演进的生产系统，再把一线经验沉淀成产品和工程能力。
招什么人：这份 JD 写得很细，要求 5 年以上软件工程、企业应用研发或 AI 应用落地经验，至少熟 Java、Python、JavaScript/TypeScript 中的一种。AI 评估这块写到了任务级评估、黄金样本、错误分类、回归测试和线上监控。安全和治理写到了最小权限、数据隔离、审计、人工确认和故障降级。还要求熟练使用 AI 编码工具，同时「不把 AI 生成结果直接等同于生产质量」。
薪酬：猎聘页面显示 10-20k。页面上写的是「经验不限」，和要求里的 5 年对不上，可能是不同批次或不同级别的岗位，投之前最好再确认。
资料：千问办公-FDE工程师 JD（猎聘）
阿里云这边，2026 云栖大会发布了阿里云公共云生态伙伴 FDE 体系，一家首批签约服务商总结了四个筛选 FDE 的维度：架构与任务拆解、工具调用与上下文工程、评测与可观测性、生产可靠性与人机协同。
百度：智能云的两种 FDE
百度招聘官网上有两个 FDE 岗位：
DuMate智能体前沿部署工程师FDE：深入客户现场识别智能体落地场景，基于 DuMate 做 Agent 工作流编排、Skill 开发、知识库和连接器，对接 OA、ERP、MES、CRM，参与私有化部署，把通用能力沉淀成可复用的 Skill、连接器、场景模板和评测集。
前沿部署工程师(FDE)：把模糊需求转成技术方案、交付范围和可衡量的验收标准，基于大模型、Agent、RAG、Workflow 快速做原型和 POC，通过交付反哺产品。
两份 JD 都没写薪酬。
华为云：FDE 学习路径
华为云学堂的 FDE 学习路径分 4 个阶段、9 门课程、4 个实验。第一阶段是码道、OfficeAce 这些基础工具，第二阶段讲 FDE 工作流程，包括客户需求分析、POC、MVP 和智能体，第三阶段是架构、DevOps 和安全，第四阶段是「前沿部署工程师工作级专项认证」。
月之暗面：和 IT 服务商共建 FDE 队伍
澎湃新闻报道，月之暗面 2026 年 9 月 10 日启动 Kimi 企业合作伙伴计划，和 IT 服务商、集成商一起共建 FDE 队伍，深入客户现场。合作伙伴能拿到模型与 Agent 底座，项目成果沉淀成可复用的行业方案。报道提到已有华胜天成、金山云、亚康股份、亚信科技、中软国际等企业官宣合作。
联想：和标准化机构联合做 FDE 认证
联想官方发布，工业和信息化部电子工业标准化研究院和联想联合推出 FDE 培训认证。课程分企业 AI 设计方法、智能体工坊与 AI 基础能力、项目交付实施与运维三大系列，总投入约 120 小时，大部分时间用于练习和实训，考核有理论考试和实操考试。
光明网报道的 IDC 中国智能体实施服务评估里提到，IDC 调研了 200 家中国企业，72% 已启动智能体试点，报告认为竞争重心正在从模型能力转向交付能力。
山东：「百千万」工程里的 10000 名 FDE
山东省工信厅转载的报道说，山东深入实施「百千万」主体培育工程，组建 100 个人工智能服务团、1000 家服务商、10000 名前沿部署工程师，下厂矿、进车间。
几家 JD 放在一起看
 
把上面这些 JD 摆在一起，我看到几件重复出现的事：
几乎每份都要求把一线经验沉淀下来。Anthropic 写 codify repeatable deployment patterns，腾讯写沉淀为可复用的交付资产与行业方案模板，百度写沉淀为可复用的 Skill、连接器、场景模板、评测集，阿里写把客户项目能力抽象为平台组件。
eval 和评估反复出现。OpenAI 要建 evals，Scale 写 evaluation harnesses，字节要搭评估管道，阿里写任务级评估和黄金样本。
经验门槛普遍不低。Anthropic 4 年以上，OpenAI 和阿里 5 年以上，Cursor 至少 5 年，腾讯和字节 3 年以上。Palantir 是例外，写的是 1 年以上。
国内 JD 更常直接点名技术栈和产品，比如 MCP、Harness、Skills、RAG，还普遍写了出差驻场。
薪酬这块，国外几家 JD 写的是年薪美元，国内几家是招聘平台上的月薪乘以薪数，口径不一样，我不放在一起比。
我自己的看法
前两天我说过一句：感觉靠培训只能学习基础的 AI 技能，但是 FDE 核心还是沟通调研咨询等综合能力。
翻完这些资料，我更这么觉得了。Anthropic 的 Frontier Academy 目标 1 万名，腾讯 WorkBuddy 的目标也是 1 万名，山东要 10000 名 FDE，腾讯、阿里、华为云、联想都在推认证。培训和认证能把工具和流程教给你，但 Anthropic 自己那篇流程文章里也写了，最耗时的往往是权限、专家的时间、范围界定和签字，这些都发生在人和组织之间。
12 月 21 日我和团队复盘进客户现场的情况时也写过，很多 AI 工程师进客户的时候，自己就是那个未知。客户已有的系统一无所知，客户对 AI 的理解也层次不齐。难就难在这个时候还不能停下来，得先把客户现在有什么、用到哪一步摸清楚。
所以这份清单可以先收藏，挑一两家的 JD 对着看自己缺哪块，再去找一个真实用户，把一个小东西交付到他手里跑起来。
你那边看到过哪些值得收的 FDE 资料？欢迎在评论区补充。


## 原文配图

![原文配图 1](/uploads/astaxie-2027-fde-company-resource-list/img-01.jpg)

![原文配图 2](/uploads/astaxie-2027-fde-company-resource-list/img-02.jpg)

![原文配图 3](/uploads/astaxie-2027-fde-company-resource-list/img-03.jpg)
