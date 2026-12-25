/* UI language toggle (en/zh) with persistence.
 *
 * This toggles site chrome copy only, not post body content.
 */
(function(root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LangToggle = factory();
    root.LangToggle?.initLangToggle?.();
  }
})(typeof self !== 'undefined' ? self : this, function() {
  const STORAGE_KEY = 'xdlkc:lang';

  const DICT = {
    'nav.archives': { en: 'Archives', zh: '文章' },
    'nav.news': { en: 'News', zh: '新闻' },
    'nav.models': { en: 'Models', zh: '模型榜' },
    'nav.about': { en: 'About', zh: '关于' },
    'nav.search': { en: 'Search', zh: '搜索' },
    'nav.font': { en: 'Font', zh: '字号' },
    'nav.theme': { en: 'Theme', zh: '主题' },
    'nav.lang': { en: '中文', zh: 'English' },
    'skip.main': { en: 'Skip to content', zh: '跳转到正文' },
    'index.hero.tag': { en: 'AI AGENT INFRASTRUCTURE', zh: 'AI 基础设施与本地优先工程' },
    'index.hero.titleLine1': { en: "Hi, I'm Evan Zhang.", zh: '你好，我是 Evan Zhang。' },
    'index.hero.titleLine2': {
      en: 'AI Agent Infrastructure & Local-First Systems Engineer.',
      zh: 'AI 基础设施与 Agent 工程师。'
    },
    'index.hero.subtitle': {
      en: 'Building local-first AI agent runtimes, an agent-first systems language, and native macOS tools.',
      zh: '打造本地优先的 AI Agent 运行底座、面向智能体的系统语言与原生 macOS 工具。'
    },
    'index.hero.systems': { en: 'Systems', zh: '开源系统' },
    'index.hero.models': { en: 'Models', zh: '模型评测榜' },
    'index.profile.eyebrow': { en: 'PROFILE', zh: '个人名片' },
    'index.profile.focusLabel': { en: 'Focus', zh: '方向' },
    'index.profile.focusValue': { en: 'Agent Runtime · Local-First', zh: 'Agent 底座 · 本地优先' },
    'index.profile.stackLabel': { en: 'Stack', zh: '技术栈' },
    'index.profile.stackValue': {
      en: 'Rust · Swift · TypeScript · Python',
      zh: 'Rust · Swift · TS · Python（全栈系统）'
    },
    'index.profile.baseLabel': { en: 'Base', zh: '坐标' },
    'index.profile.baseValue': { en: 'Beijing, China', zh: '北京' },
    'index.profile.latestLabel': { en: 'Latest', zh: '最新原创' },
    'index.ecosystem.label': { en: 'Architecture', zh: '系统脉络' },
    'index.ecosystem.trestle': { en: 'Task Lineage', zh: '任务谱系' },
    'index.ecosystem.nexus': { en: 'Control Plane', zh: '控制面' },
    'index.ecosystem.apps': { en: 'Native Apps', zh: '原生应用' },
    'index.ecosystem.substrate': { en: 'Gateway · Language', zh: '网关 · 语言底座' },
    'index.pillar.01.title': { en: 'Agent Runtime & Language', zh: '智能体运行底座与语言' },
    'index.pillar.01.desc': {
      en: 'Local-first foundations for orchestrating coding agents, unifying model inference, and making generated code verifiable.',
      zh: '面向本地优先的智能体编排底座、统一模型网关与可验证的编程语言基础。'
    },
    'index.pillar.02.title': { en: 'Local-First Native Craft', zh: '本地优先原生应用' },
    'index.pillar.02.desc': {
      en: 'Fast, privacy-respecting macOS and everyday apps that bring AI capabilities smoothly into daily work and family life.',
      zh: '轻量、尊重隐私的原生 macOS 与日常应用，把 AI 能力自然融入工作与真实生活。'
    },
    'index.pillar.03.title': { en: 'Workflows, Verification & Research', zh: '工作流、验证与研究' },
    'index.pillar.03.desc': {
      en: 'Decoupled task verification, reusable agent skills, and empirical methods for auditing models and harnesses.',
      zh: '与代码仓库解耦的任务验证、可复用智能体技能，以及模型与 Harness 的实证评测方法。'
    },
    'index.pillar.moreLabel': { en: 'More & Deep-Dives:', zh: '延伸仓库与手记：' },
    'index.pillar.memo.sprout': { en: 'Sprout Architecture Note', zh: 'Sprout 架构手记' },
    'index.pillar.memo.deepseek': { en: 'DeepSeek Harness Teardown', zh: 'DeepSeek Harness 拆解' },
    'index.pillar.memo.notebooklm': { en: 'AI Book Attendant', zh: 'AI 书童实战' },
    'index.pillar.memo.llmWiki': { en: 'LLM Wiki Essay', zh: 'LLM Wiki 编译知识' },
    'index.pillar.memo.models': { en: 'Models Value Frontier', zh: '模型性价比斩杀线' },
    'index.project.nexus': {
      en: 'Always-on AI agent control plane orchestrating isolated coding workers across chat and GitHub.',
      zh: '常驻运行的 AI Agent 控制面，在聊天工具与 GitHub 间调度隔离工作的编程智能体。'
    },
    'index.project.loom': {
      en: 'Local-only unified model gateway with built-in trace observability powering downstream apps and agents.',
      zh: '纯本地运行的统一模型网关，内置链路可观测性，为本地应用与智能体提供统一推理入口。'
    },
    'index.project.vitro': {
      en: 'Agent-first systems programming language built around explicit side effects, contracts, and fast local verification.',
      zh: '面向智能体的系统编程语言，以显式副作用、契约约束与毫秒级本地校验为核心。'
    },
    'index.project.freesky': {
      en: 'Native macOS background Computer Use engine giving any AI agent safe, focus-free desktop control.',
      zh: '原生 macOS 后台 Computer Use 引擎，让任意 AI Agent 安全执行不抢占焦点的桌面操作。'
    },
    'index.project.verba': {
      en: 'Local-first macOS live bilingual subtitles and structured meeting notes powered by Loom.',
      zh: '基于 Loom 的本地优先 macOS 实时双语字幕与结构化会议纪要工具，支持拼音检索与笔记同步。'
    },
    'index.project.sprout': {
      en: 'Offline-first baby care journal and multimodal AI companion built for real family life.',
      zh: '离线优先的微信首年育儿手记与多模态 AI 陪伴助手，面向真实家庭场景长期打磨。'
    },
    'index.project.trestle': {
      en: 'Local-first task workbench keeping specs, handoffs, and verification receipts decoupled from codebases.',
      zh: '本地优先的任务工作台，让任务谱系、交接上下文与交付验收凭证独立于具体代码仓库。'
    },
    'index.project.lstack': {
      en: 'Reusable Agent Skills and repository governance hooks shared across modern AI coding tools.',
      zh: '跨主流 AI 编程工具复用的个人 Agent Skills 套件与仓库工程治理规则。'
    },
    'index.project.sillage': {
      en: 'Text fingerprinting and blind model-family verification for auditing unified LLM gateways.',
      zh: '面向统一大模型网关的纯文本输出指纹与盲测模型家族验证工具。'
    },
    'index.aboutCard.role': {
      en: 'AI Agent Infrastructure & Local-First Systems Engineer',
      zh: 'AI 基础设施与 Agent 工程师'
    },
    'index.aboutCard.bio': {
      en: 'Software engineer in Beijing building local-first AI agent runtimes, an agent-first systems language, and native macOS tools. Previously built large-scale Java backend systems; now focused on verifiable agent delivery and empirical model evaluation.',
      zh: '现居北京，专注 AI Agent 基础设施、本地优先运行底座与原生 macOS 工具研发。早期深耕 Java 后端系统，如今致力于构建可验证的智能体交付体系与实证模型评测。'
    },
    'index.aboutCard.more': { en: 'Read full profile', zh: '阅读完整介绍' },
    'index.contactCard.title': { en: 'Find Me', zh: '找到我' },
    'index.contactCard.emailLabel': { en: 'Email', zh: '邮箱' },
    'index.contactCard.modelsLabel': { en: 'Models', zh: '模型榜' },
    'index.contactCard.modelsValue': { en: 'Value Frontier →', zh: '性价比斩杀线 →' },
    'index.news.latest': { en: 'Latest News', zh: '最新新闻' },
    'index.news.all': { en: 'View all news →', zh: '查看全部新闻 →' },
    'index.projects': { en: 'Systems & Tools', zh: '开源系统与工具' },
    'index.projects.all': { en: 'View all repos →', zh: '查看全部仓库 →' },
    'index.latestWriting': { en: 'Selected Writing', zh: '精选原创' },
    'index.writing.all': { en: 'View all articles →', zh: '查看全部文章 →' },
    'index.currentFocus': { en: 'Current Focus', zh: '当前关注' },
    'index.about': { en: 'About', zh: '关于' },
    'index.contact': { en: 'Contact', zh: '联系' },
    'index.viewRepo': { en: 'View Repository', zh: '查看仓库' },
    'index.readArticle': { en: 'Read Article', zh: '阅读文章' },
    'about.hero.tag': { en: 'ABOUT', zh: '关于' },
    'about.hero.title': { en: 'About', zh: '关于我与工程脉络' },
    'about.hero.subtitle': {
      en: 'AI Agent Infrastructure & Local-First Systems Engineer — architecture notes, open-source runtimes, native macOS tools, and empirical model evaluation.',
      zh: 'AI 基础设施与 Agent 工程师——这里记录本地优先的运行底座、原生 macOS 工具、开源架构手记与实证模型评测。'
    },
    'about.hero.statPillars': { en: 'Ecosystem Pillars', zh: '大开源方向' },
    'about.hero.statFlagships': { en: 'Flagship Systems', zh: '个核心项目' },
    'about.hero.statLocationValue': { en: 'Beijing', zh: '北京' },
    'about.hero.statLocationLabel': { en: 'Base', zh: '坐标' },
    'about.who.heading': { en: 'Who I Am', zh: '关于我' },
    'about.who.p1': {
      en: "I'm Evan Zhang (@xdlkc), a software engineer based in Beijing focused on AI agent infrastructure, local-first developer runtimes, and native macOS tools.",
      zh: '你好，我是 Evan Zhang（@xdlkc），现居北京，一名专注于 AI Agent 基础设施、本地优先开发者运行时与原生 macOS 应用的软件工程师。'
    },
    'about.who.p2': {
      en: 'After years of building high-concurrency Java backend services and distributed systems, my focus shifted to the core engineering bottleneck of the AI era: moving coding agents beyond fragile chat prompts into deterministic, inspectable, local-first software systems.',
      zh: '早年深耕高并发 Java 后端服务与分布式系统研发；进入 AI 时代后，我把精力转向 Agent 落地的核心工程瓶颈——让编程智能体跳出脆弱的对话式试错，进入确定、可观测、本地优先的软件系统。'
    },
    'about.who.p3': {
      en: 'This site brings together my four connected threads: open-source systems on GitHub, deep-dive engineering essays, a calibrated AI model leaderboard, and a curated daily tech & markets news board.',
      zh: '这个站点串联了我的四条主线：GitHub 上的开源系统拼图、一线工程与源码拆解文章、校准后的 AI 模型评测榜，以及多行业 AI 新闻聚合看板。'
    },
    'about.principles.heading': { en: 'Engineering Principles', zh: '工程理念' },
    'about.principles.1.title': { en: 'Local-First Privacy & Ownership', zh: '本地优先与数据主权' },
    'about.principles.1.desc': {
      en: 'Inference traces, meeting transcripts, clipboard history, and task specs should live on your own machine by default—fast offline and free from silent cloud lock-in.',
      zh: '推理链路追踪、会议字幕笔记、剪贴板历史与任务规格默认留在用户本机——离线可用、低延迟，且不依赖隐蔽的云端锁定。'
    },
    'about.principles.2.title': { en: 'Explicit Isolation & Observability', zh: '显式隔离与全链路可观测' },
    'about.principles.2.desc': {
      en: 'Autonomous agents scale only when side effects, worktrees, credentials, and model gateway requests are strictly isolated and inspectable end to end.',
      zh: '只有当副作用、Git 工作树、凭证权限与模型网关请求都被显式隔离并可端到端回溯时，自主智能体才能可靠地规模化运行。'
    },
    'about.principles.3.title': { en: 'Verifiable Delivery Over Prompt Prose', zh: '用可验证交付替代口头提示词' },
    'about.principles.3.desc': {
      en: 'Prose rules alone drift under high agent throughput; deterministic type checks, contracts, receipts, and empirical evaluations turn AI speed into trustworthy software.',
      zh: '高吞吐编程场景下，纯自然语言规则很容易漂移；确定性类型检查、契约约束、交付凭证与实证评测，才能把 AI 的生成速度转化为可信赖的软件交付。'
    },
    'about.ecosystem.heading': { en: '3-Pillar Ecosystem', zh: '三大开源拼图' },
    'about.ecosystem.flowLabel': { en: 'How the pieces connect:', zh: '系统协同链路：' },
    'about.ecosystem.flowDesc': {
      en: 'task specs and delivery receipts flow into a multi-channel control plane, drive native execution and verification tools, and share a unified local model gateway atop a verifiable language and skills substrate.',
      zh: '任务谱系与验收凭证流入多通道控制面，调度原生桌面执行与评测工具，并通过统一的本地模型网关与可验证语言、可复用技能底座闭环运行。'
    },
    'about.p1.heading': { en: '01 · Agent Runtime & Language', zh: '01 · 智能体运行底座与语言' },
    'about.p1.supporting': { en: 'Supporting runtime & harness tools:', zh: '配套运行时与调度工具：' },
    'about.p2.heading': { en: '02 · Local-First Native Craft', zh: '02 · 本地优先原生应用' },
    'about.p2.supporting': { en: 'Supporting macOS & browser utilities:', zh: '配套 macOS 与浏览器小工具：' },
    'about.p3.heading': { en: '03 · Workflows, Verification & Research', zh: '03 · 工作流、验证与研究' },
    'about.p3.supporting': { en: 'Supporting skills, harnesses & evals:', zh: '配套技能库、工程门禁与评测研究：' },
    'about.writing.heading': { en: 'Selected Writing & Living Boards', zh: '精选文章与动态看板' },
    'about.writing.intro': {
      en: 'Six original technical essays pairing first-hand systems practice with source-level architecture teardowns:',
      zh: '六篇代表性原创技术长文，涵盖一线工程实践与源码级架构拆解：'
    },
    'about.writing.e1.desc': {
      en: 'Dual-kernel architecture and design evolution across 12,293 commits, with an interactive explorer and audio breakdown.',
      zh: '从两套内核与 12,293 次提交记录拆解 DeepSeek Harness 的演进脉络，附交互式浏览器与语音精讲。'
    },
    'about.writing.e2.desc': {
      en: 'Engineering tradeoffs behind an offline-first WeChat baby care journal and a stateless Rust multimodal harness.',
      zh: '离线优先微信小程序与无状态 Rust 多模态育儿助手的工程边界与真机实战取舍。'
    },
    'about.writing.e3.desc': {
      en: 'Why natural-language agent rules break at 11,000 PRs/month and how deterministic guardrails restore engineering trust.',
      zh: '单月 11,000 个 PR 的高吞吐下自然语言规则为何失效，以及确定性工程护栏的重建路径。'
    },
    'about.writing.e4.desc': {
      en: 'Orchestrating an AI reading companion around NotebookLM without outsourcing human reading and critical thought.',
      zh: '用 Hermes Agent 与 NotebookLM 打造协作式读书工作流，让 AI 做助教而非替身。'
    },
    'about.writing.e5.desc': {
      en: 'Moving from stateless vector retrieval to agent-compiled persistent Markdown knowledge bases.',
      zh: '从无状态 RAG 检索转向由 Agent 持续编译维护的结构化 Markdown 知识库。'
    },
    'about.writing.e6.desc': {
      en: 'Reverse-engineering how major model labs customize SOUL, AGENTS, and TOOLS prompt layers inside OpenClaw.',
      zh: '对比拆解多家大模型团队如何改写 OpenClaw 的灵魂层、规则层与工具层。'
    },
    'about.boards.intro': {
      en: 'Living automated boards refreshed daily via GitHub Actions:',
      zh: '由 GitHub Actions 每日自动同步的两大在线看板：'
    },
    'about.boards.modelsDesc': {
      en: 'Cross-benchmark difficulty-calibrated model rankings, live API pricing, and log-scale Pareto cost-performance frontier.',
      zh: '跨榜难度校准的 AI 模型综合榜单、实时 API 定价对比与帕累托性价比斩杀线。'
    },
    'about.boards.newsDesc': {
      en: 'Automated multi-industry tech, open-source, and policy intelligence feed with hot-event clustering and bilingual summaries.',
      zh: '多行业科技、开源与金融政策动态聚合流，支持热点聚类与中文答案前置摘要。'
    },
    'about.opensource.heading': { en: 'Open Source & Contact', zh: '开源协作与联系' },
    'about.opensource.upstream': {
      en: 'Beyond personal local-first projects, I also follow and collaborate around upstream open-source agent and inference infrastructure such as',
      zh: '除了个人本地优先开源项目之外，我也在上游基础设施生态中持续交流与协作，包括'
    },
    'about.opensource.and': { en: 'and', zh: '与' },
    'about.contact.emailLabel': { en: 'Email', zh: '邮箱' },
    'about.contact.rssLabel': { en: 'RSS Feed', zh: 'RSS 订阅' },
    'about.contact.archivesLabel': { en: 'All Articles', zh: '全部文章归档' },
    'footer.copyright': { en: 'All rights reserved.', zh: '保留所有权利。' },
    'archive.totalPrefix': { en: 'Total', zh: '目前共计' },
    'archive.totalSuffix': { en: 'posts.', zh: '篇文章。' },
    'archive.filter.type': { en: 'Filter posts by type', zh: '按文章类型筛选' },
    'archive.filter.from': { en: 'From', zh: '开始日期' },
    'archive.filter.to': { en: 'To', zh: '结束日期' },
    'archive.filter.sort': { en: 'Sort', zh: '排序' },
    'archive.filter.newest': { en: 'Newest first', zh: '最新优先' },
    'archive.filter.oldest': { en: 'Oldest first', zh: '最早优先' },
    'archive.filter.reset': { en: 'Reset', zh: '重置' },
    'archive.filter.previous': { en: 'Previous page', zh: '上一页' },
    'archive.filter.next': { en: 'Next page', zh: '下一页' },
    'archive.filter.all': { en: 'All', zh: '全部' },
    'archive.filter.original': { en: 'Original', zh: '原创' },
    'archive.filter.translate': { en: 'Translation', zh: '译文' },
    'archive.filter.repost': { en: 'Repost', zh: '转载' },
    'post.kind.repost': { en: 'Repost', zh: '转载' },
    'post.kind.translate': { en: 'Translation', zh: '译文' },
    'post.kind.translateShort': { en: 'Trans', zh: '译' },
    'post.originalAuthor': { en: 'Author', zh: '原作者' },
    'post.origin.author': { en: 'Original Author', zh: '原作者' },
    'post.origin.source': { en: 'Source', zh: '来源' },
    'post.origin.license': { en: 'License', zh: '许可' },
    'post.origin.viewOriginal': { en: 'View Original', zh: '阅读原文' },
    'post.origin.noteLabel': { en: "Editor's Note", zh: '博主按' },
    'post.origin.copyrightNotice': {
      en: 'This article is reposted for archival and learning purposes; copyright remains with the original author.',
      zh: '本文为转载文章，仅供学习与交流，著作权归原作者所有。'
    },
    'post.origin.originalLinkLabel': { en: 'Original Link', zh: '原文链接' },
    'post.published': { en: 'Published', zh: '发布于' },
    'post.reading': { en: 'Reading', zh: '阅读约' },
    'post.min': { en: 'min', zh: '分钟' },
    'post.minRead': { en: 'min read', zh: '分钟阅读' },
    'post.words': { en: 'Words', zh: '字数' },
    'post.updated': { en: 'Updated', zh: '更新于' },
    'post.audio.podcast': { en: 'AI 语音精讲', zh: 'AI 语音精讲' },
    'post.audio.full': { en: '全文朗读', zh: '全文朗读' },
    'post.audio.captionHint': { en: '点击播放 · 支持字幕同步与段落点按跳转', zh: '点击播放 · 支持字幕同步与段落点按跳转' },
    'post.audio.scriptBtn': { en: '文稿', zh: '文稿' },
    'post.audio.tabTranscript': { en: '实时字幕文稿', zh: '实时字幕文稿' },
    'post.audio.tabSummary': { en: '核心要点速览', zh: '核心要点速览' },
    'post.audio.clickSeekHint': { en: '点击任意字幕段落可直接跳转播放', zh: '点击任意字幕段落可直接跳转播放' },
    'post.copyLink': { en: 'Copy Link', zh: '复制链接' },
    'post.share': { en: 'Share', zh: '分享' },
    'post.shareSectionTitle': { en: 'Share this article', zh: '分享本文' },
    'post.shareCard': { en: 'Share Card', zh: '分享卡片' },
    'post.shareSystem': { en: 'System Share', zh: '系统分享' },
    'post.shareWeibo': { en: 'Weibo', zh: '微博' },
    'post.toc': { en: 'Outline', zh: '查看大纲' },
    'post.outline': { en: 'Outline', zh: '大纲' },
    'post.comments': { en: 'Comments', zh: '评论' },
    'post.commentsNoscript': { en: 'Enable JavaScript to view comments.', zh: '请启用 JavaScript 后查看评论。' },
    'post.previous': { en: '← Previous', zh: '← 上一篇' },
    'post.next': { en: 'Next →', zh: '下一篇 →' },
    'post.related': { en: 'Related Posts', zh: '相关阅读' },
    'post.relatedReason.tags': { en: 'Shared tags', zh: '共享标签' },
    'post.relatedReason.keywords': { en: 'Shared keywords', zh: '共享关键词' },
    'post.relatedReason.recent': { en: 'Recent', zh: '最新文章' },
    'news.flash': { en: 'Flash', zh: '快讯' },
    'news.board': { en: 'News Board', zh: '新闻看板' },
    'news.empty': { en: 'No news data yet. Add items to source/_data/news.json.', zh: '暂无新闻数据。请在 source/_data/news.json 中添加条目。' },
    'news.context': { en: 'Context:', zh: '背景：' },
    'models.tag': { en: 'BENCHMARKS', zh: '模型评测' },
    'models.title': { en: 'Models Leaderboard', zh: 'AI 模型评测榜' },
    'models.subtitle': {
      en: 'Cross-benchmark calibrated leaderboard with 5-domain weighting, live API pricing, and Pareto cost-performance frontier.',
      zh: '跨榜难度校准的 AI 模型综合榜单，支持五大领域加权、实时 API 价格与上下文对比及帕累托性价比斩杀线。'
    },
    'models.stats.benchmarks': { en: 'Benchmarks', zh: '项评测' },
    'models.stats.models': { en: 'Models', zh: '个模型' },
    'models.stats.ranked': { en: 'Ranked', zh: '个入榜模型' },
    'models.stats.updated': { en: 'Updated', zh: '更新于' },
    'models.view.leaderboard': { en: 'Leaderboard', zh: '榜单' },
    'models.view.pricing': { en: 'Pricing & Context', zh: '价格' },
    'models.view.frontier': { en: 'Value Frontier', zh: '斩杀线' },
    'models.currency.label': { en: 'Currency', zh: '计价' },
    'models.tab.overview': { en: 'Composite', zh: '综合' },
    'models.benchmarks.single': { en: 'Single Benchmark:', zh: '单项评测：' },
    'models.overview.desc': {
      en: 'Difficulty-calibrated composite index (mean 50, SD 15) weighted across Coding (38%), Reasoning (19%), Professional (19%), Knowledge (14%), and Arena (10%).',
      zh: '跨榜难度校准综合评分（均分 50 / 标准差 15），按编程 38%、科研 19%、专业办公 19%、知识问答 14%、真人盲选 10% 加权汇总。'
    },
    'models.pricing.desc': {
      en: 'Prices use OpenRouter or the provider’s standard rates. Model details list applicable price tiers. Blended cost uses 70% cached input, 20% uncached input and 10% output.',
      zh: '价格取自 OpenRouter 或厂商标准定价，适用档位见模型详情。综合价按 70% 缓存输入、20% 常规输入和 10% 输出计算。'
    },
    'models.frontier.title': { en: 'Pareto Cost-Performance Frontier', zh: '性价比斩杀线（帕累托前沿）' },
    'models.frontier.desc': {
      en: 'Log-scale blended API cost vs. calibrated composite score. All ranked models are colored by provider; the dotted line connects the Pareto-optimal frontier.',
      zh: '横轴为对数坐标综合用量价格，纵轴为校准综合评分。全部入榜模型按厂商配色标注，虚线串联帕累托最优斩杀线，点击上方厂商图例可单独高亮。'
    },
    'models.frontier.presetAgent': { en: '7:2:1 Agent', zh: '7:2:1 Agent' },
    'models.frontier.presetChat': { en: '3:1 Chat', zh: '3:1 对话' },
    'models.frontier.presetLong': { en: '100:1:1 Long', zh: '100:1:1 长上下文' },
    'models.frontier.metaDesc': {
      en: 'Pareto value frontier plotting log-scale 7:2:1 blended cost against calibrated composite score.',
      zh: '按对数坐标 7:2:1 综合价与综合评分绘制性价比帕累托前沿，点击节点可查看模型详情。'
    },
    'models.frontier.stepsTitle': { en: 'Optimal Frontier Progression', zh: '斩杀线阶梯路径' },
    'models.calibrationNote': {
      en: 'Note: Score differences under 3 points are within cross-benchmark variance. Models with insufficient benchmark coverage are listed below under Unranked.',
      zh: '提示：综合分差不到 3 分时属于跨榜正常波动范围；评测覆盖不足的模型自动归入下方「暂不排名」。'
    },
    'models.unranked.title': { en: 'Unranked Models (Insufficient Coverage)', zh: '暂不排名（评测覆盖不足）' },
    'models.unranked.reason': { en: 'Reason', zh: '未入榜原因' },
    'models.filter.all': { en: 'All', zh: '全部' },
    'models.filter.open': { en: 'Open Weights', zh: '开源模型' },
    'models.filter.closed': { en: 'Closed API', zh: '闭源 API' },
    'models.filter.domestic': { en: 'Domestic (CN)', zh: '国产模型' },
    'models.filter.reasoning': { en: 'Reasoning', zh: '推理模型' },
    'models.filter.providerAll': { en: 'All Providers', zh: '全部厂商' },
    'models.filter.searchPlaceholder': { en: 'Search model or provider…', zh: '搜索模型或厂商…' },
    'models.filter.reset': { en: 'Reset filters', zh: '重置筛选' },
    'models.col.rank': { en: '#', zh: '名次' },
    'models.col.model': { en: 'Model', zh: '模型' },
    'models.col.provider': { en: 'Provider', zh: '厂商' },
    'models.col.composite': { en: 'Score', zh: '综合评分' },
    'models.col.score': { en: 'Score', zh: '得分' },
    'models.col.release': { en: 'Release', zh: '上线日期' },
    'models.col.coverage': { en: 'Coverage', zh: '评测覆盖' },
    'models.col.cachePrice': { en: 'Cache', zh: '缓存价格' },
    'models.col.inputPrice': { en: 'Input', zh: '输入价格' },
    'models.col.outputPrice': { en: 'Output', zh: '输出价格' },
    'models.col.blended': { en: '7:2:1 Blended', zh: '7:2:1 综合价' },
    'models.col.context': { en: 'Context', zh: '上下文' },
    'models.badge.open': { en: 'Open', zh: '开源权重' },
    'models.badge.closed': { en: 'API', zh: '闭源' },
    'models.badge.domestic': { en: 'CN', zh: '国产' },
    'models.badge.reasoning': { en: 'Reasoning', zh: '推理' },
    'models.meta.source': { en: 'Source', zh: '数据来源' },
    'models.meta.updated': { en: 'Updated', zh: '更新日期' },
    'models.meta.higherBetter': { en: 'Higher is better', zh: '越高越好' },
    'models.meta.lowerBetter': { en: 'Lower is better', zh: '越低越好' },
    'models.empty': { en: 'No models match the current filters.', zh: '当前筛选条件下暂无匹配的模型。' },
    'models.noData': {
      en: 'No benchmarks found. Drop a JSON file into source/_data/benchmarks/ to get started.',
      zh: '暂无评测数据。请将 JSON 文件放入 source/_data/benchmarks/ 目录。'
    },
    'models.guide.summary': {
      en: 'How to add a new benchmark (1 file / 1 command)',
      zh: '如何新增一个评测榜（1 个文件 / 1 条命令）'
    },
    'models.guide.lead': {
      en: 'This leaderboard automatically discovers every *.json file under source/_data/benchmarks/ at build time and syncs live API pricing from OpenRouter.',
      zh: '本看板在构建时自动扫描 source/_data/benchmarks/ 目录下的全部 *.json 文件，并自动同步 OpenRouter 实时 API 价格。'
    },
    'models.detail.back': { en: 'Back to Leaderboard', zh: '返回模型榜' },
    'models.detail.rank': { en: 'Overall Rank', zh: '综合排名' },
    'models.detail.pricingTitle': { en: 'API Pricing Breakdown', zh: 'API 定价明细' },
    'models.detail.domainsTitle': { en: 'Domain Performance', zh: '五大领域表现' },
    'models.detail.benchmarksTitle': { en: 'Evaluated Benchmarks', zh: '逐项评测明细' },
    'models.detail.colBench': { en: 'Benchmark', zh: '评测项' },
    'models.detail.colDomain': { en: 'Category', zh: '领域' },
    'models.detail.colRaw': { en: 'Raw Score', zh: '原始分' },
    'models.detail.colCalibrated': { en: 'Calibrated', zh: '校准分' },
    'models.detail.colSource': { en: 'Source', zh: '来源' },
    'models.detail.newsTitle': { en: 'Related News', zh: '相关动态' }
  };

  function normalizeMode(value) {
    return value === 'zh' || value === 'en' ? value : null;
  }

  function getMode(document = globalThis.document, storage = globalThis.localStorage) {
    const docMode = normalizeMode(document?.documentElement?.dataset?.langMode);
    if (docMode) return docMode;
    try {
      const saved = normalizeMode(storage?.getItem?.(STORAGE_KEY));
      if (saved) return saved;
    } catch {
      // ignore
    }
    return 'en';
  }

  function t(key, mode = 'en') {
    const row = DICT[key];
    if (!row) return key;
    return mode === 'zh' ? row.zh : row.en;
  }

  function syncTocI18nKeys(document) {
    if (!document?.querySelectorAll || !document?.getElementById) return;
    document.querySelectorAll('.toc-nav a[href^="#"]').forEach((link) => {
      const labelEl = link.querySelector('.toc-nav-text') || link;
      if (labelEl.getAttribute('data-i18n-key')) return;
      if (labelEl === link && link.querySelector('*')) return;
      const rawHref = String(link.getAttribute('href') || '');
      if (!rawHref.startsWith('#') || rawHref.length < 2) return;
      let targetId = rawHref.slice(1);
      try {
        targetId = decodeURIComponent(targetId);
      } catch {
        // ignore
      }
      const targetHeading = document.getElementById(targetId);
      if (!targetHeading) return;
      const headingI18n = targetHeading.querySelector('[data-i18n-key]');
      if (!headingI18n) return;
      const key = headingI18n.getAttribute('data-i18n-key');
      if (!key) return;
      const headingClone = targetHeading.cloneNode(true);
      headingClone.querySelectorAll('.headerlink, .heading-anchor').forEach((n) => n.remove());
      if (headingClone.textContent.trim() === headingI18n.textContent.trim()) {
        labelEl.setAttribute('data-i18n-key', key);
      }
    });
  }

  function applyCopy(document, mode) {
    if (!document?.querySelectorAll) return;

    syncTocI18nKeys(document);

    document.querySelectorAll('[data-i18n-key]').forEach((el) => {
      const key = el.getAttribute('data-i18n-key');
      if (!key || !Object.prototype.hasOwnProperty.call(DICT, key)) return;
      const value = t(key, mode);
      el.textContent = value;
    });

    document.querySelectorAll('[data-i18n-aria-label-key]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria-label-key');
      if (!key) return;
      el.setAttribute('aria-label', t(key, mode));
    });

    document.querySelectorAll('[data-i18n-placeholder-key]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder-key');
      if (!key) return;
      el.setAttribute('placeholder', t(key, mode));
    });
  }

  function setLanguageSegment(group, mode) {
    const slider = group.querySelector('.lang-slider');
    group.querySelectorAll('[data-lang]').forEach(button => {
      const active = button.dataset.lang === mode;
      button.setAttribute('aria-pressed', String(active));
      if (active && slider) {
        slider.style.width = button.offsetWidth + 'px';
        slider.style.transform = 'translateX(' + button.offsetLeft + 'px)';
      }
    });
  }

  function applySectionCopy(root, mode) {
    root.querySelectorAll('[data-en][data-zh]').forEach(el => {
      el.textContent = el.dataset[mode];
    });
  }

  function initLanguageSegments(document, storage) {
    const groups = Array.from(document.querySelectorAll('.lang-switch'));
    if (!groups.length || groups[0].dataset.bound) return;
    groups.forEach(group => {
      group.dataset.bound = 'true';
      group.addEventListener('click', event => {
        const button = event.target.closest('[data-lang]');
        if (!button) return;
        const mode = button.dataset.lang;
        const section = group.closest('[data-language-section]');
        if (section) {
          applySectionCopy(section, mode);
          section.lang = mode === 'zh' ? 'zh-CN' : 'en';
          setLanguageSegment(group, mode);
        } else {
          applyLanguageToDocument({ document, storage, mode });
        }
      });
    });
    const reposition = () => groups.forEach(group => {
      const active = group.querySelector('[aria-pressed="true"]');
      if (active) setLanguageSegment(group, active.dataset.lang);
    });
    document.fonts?.ready.then(reposition);
    document.defaultView?.addEventListener('resize', reposition);
  }

  function applyLanguageToDocument({ document = globalThis.document, storage = globalThis.localStorage, mode }) {
    if (!document?.documentElement) return;
    const m = normalizeMode(mode) || 'en';
    document.documentElement.dataset.langMode = m;
    document.documentElement.lang = m === 'zh' ? 'zh-CN' : 'en';
    applyCopy(document, m);
    applySectionCopy(document, m);
    document.querySelectorAll('[data-language-section]').forEach(section => section.removeAttribute('lang'));
    document.querySelectorAll('.lang-switch').forEach(group => setLanguageSegment(group, m));

    try {
      storage?.setItem?.(STORAGE_KEY, m);
    } catch {
      // ignore
    }

    const toggle = document.querySelector('[data-lang-toggle]');
    if (toggle) {
      toggle.textContent = t('nav.lang', m);
      toggle.setAttribute('aria-label', m === 'zh' ? 'Switch to English' : '切换为中文');
      toggle.setAttribute('type', 'button');
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('xdlkc:lang-change', { detail: { mode: m } }));
    }
  }

  function initLangToggle({ document = globalThis.document, storage = globalThis.localStorage } = {}) {
    if (!document?.querySelector) return;
    const initial = getMode(document, storage);
    applyLanguageToDocument({ document, storage, mode: initial });
    initLanguageSegments(document, storage);

    const toggle = document.querySelector('[data-lang-toggle]');
    if (!toggle) return;
    if (toggle.dataset?.langBound === '1') return;
    if (toggle.dataset) toggle.dataset.langBound = '1';

    toggle.addEventListener('click', () => {
      const current = getMode(document, storage);
      const next = current === 'en' ? 'zh' : 'en';
      applyLanguageToDocument({ document, storage, mode: next });
    });
  }

  return {
    STORAGE_KEY,
    DICT,
    t,
    getMode,
    applyLanguageToDocument,
    initLangToggle
  };
});
