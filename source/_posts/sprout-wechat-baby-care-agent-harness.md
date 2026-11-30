---
title: Sprout（安芽记）架构手记：离线优先微信育儿小程序与无状态 Rust Agent Harness 的边界设计
date: 2026-11-30 15:00:00
updated: 2026-11-30 15:00:00
permalink: sprout-agent-harness/
description: 拆解原生微信首年育儿手记小程序 Sprout（安芽记）的三层架构：离线优先多成员协同、PostgreSQL 强制行级安全隔离、双协议直连无状态 Rust 多模态流式思考助手，以及微信 iOS 真机踩坑实录。
excerpt: 在一个连环境变量和自由域名都没有的手机微信沙箱里，如何同时做到离线秒记、多家庭严格数据隔离，以及低延迟的流式思考多模态育儿 Agent？本文记录 Sprout（安芽记）的完整工程取舍。
categories:
  - Agent 工程
tags:
  - Sprout
  - Agent Harness
  - Rust
  - WeChat Mini-Program
  - PostgreSQL
audio: /uploads/sprout-wechat-baby-care-agent-harness/audio.mp3
audio_mode: podcast
audio_duration: "07:14"
---

> 项目已开源：**[xdlkc/sprout](https://github.com/xdlkc/sprout)**（MIT License）。仓库采用三层配置解耦，克隆后无需配置任何云端凭据即可在本地完整运行离线手记与全部 194 项无头单测。

给新生儿做日常照护记录，是一个对**交互延迟**和**数据可靠性**极其苛刻的场景：凌晨三点单手抱娃喂奶、换尿布或记体温时，多一次下拉框选择、多两秒网络转圈，工具就会被家人弃用；而一旦把多位照护人（父母、长辈、月嫂）和多模态 AI 助手引入进来，又立刻撞上微信小程序严格的域名白名单沙箱、家庭隐私隔离与儿科安全边界问题。

**Sprout（安芽记）** 是我围绕宝宝第一年照护构建并开源的一套原生微信小程序与无状态 Rust Agent Harness。这篇文章不罗列功能清单，重点复盘它在架构边界上的四个核心决策与真机踩坑经验。

---

## 整体架构总览

系统在运行期只保留三个干净的角色：**原生小程序客户端**、**PostgreSQL 17（RLS 事实层 + 私有对象存储）**，以及**单一无状态 Rust 容器（`anxinya-harness`）**。

```mermaid
flowchart LR
  MP["原生微信小程序\n离线手记 · 日历总览 · 流式思考 UI"] -->|"wx.login JWT + 网关 HTTPS"| GW["统一网关入口"]
  GW -->|"/v1/rdb/rest/rpc/anxinya_rpc"| PG["PostgreSQL 17\nFORCE RLS · 家庭版本合并 · 加密凭据"]
  GW -->|"/v1/storages/*"| COS["私有媒体存储\nanxinya/familyCode/*"]
  GW -->|"/v1/cloudrun/anxinya-harness/*"| H["anxinya-harness (Rust / Axum)\n工具循环 · 渐进式 Skill · 流式脱敏"]
  H -->|"携带调用者 JWT 走家庭 RPC"| PG
  H -->|"标准 OpenAI / Anthropic HTTPS 直连"| LLM["DeepSeek / GLM / Kimi / MiniMax"]
```

核心原则只有两条：

1. **日常高频记录完全不依赖 AI 服务存活**：喂奶、睡眠计时、便尿、多图成长记录、WHO 生长曲线和月子餐，全部先落本机存储并直接通过网关与 PostgreSQL 原子合并；即使后端容器缩容或重启，手记依然零延迟可用。
2. **AI 助手与管理面共用同一个无状态 Rust 二进制**：不拆零散的本地代理或额外微服务，所有家庭记忆、会话与加密厂商密钥均收口在同一个 PostgreSQL 实例中。

---

## 决策一：为什么前后端不直接透传 OpenAI / Anthropic 协议？

做大模型应用时常被问到一个问题：既然上游模型都兼容 OpenAI Chat Completions 或 Anthropic Messages，为什么不让前端直接按 OpenAI 协议调网关？

在微信小程序场景下，我们采用了**「上游 100% 原生双协议直连，前后端走极薄业务 SSE 流」**的分层设计：

### 1. 上游层（Harness ↔ 模型厂商）：零魔改官方协议

在 `harness/src/wire.rs` 与 `harness/src/providers.rs` 中，直接实现了标准的 OpenAI `/chat/completions` 与 Anthropic `/v1/messages` 双协议客户端：

- 运营者在 `/admin` 控制台配置各家官方 API Key（用 `ANXINYA_MASTER_KEY` 做 AES-256-GCM 加密落库），支持在小程序端按需切换 `DeepSeek V4.1 Flash`、`GLM-5.3-Flash`、`GLM-5.4`、`Kimi K3`、`Kimi K3.1 Pro`、`MiniMax M3.1 Flash` 等多模态模型；
- 流式拼装 `tool_calls` 参数分片时，**原样保留同一轮的 `reasoning_content` 或带签名的 Anthropic `thinking` 块回传下一轮**——这是推理模型在多步工具调用中不报错的必要条件。

### 2. 客户端层（小程序 ↔ Harness）：4 类事件收敛复杂循环

小程序端只消费 `status`、`reasoning`、`delta`、`done`（及 `error`）四种轻量 SSE 事件，原因有四个硬约束：

1. **密钥与微信合法域名边界**：厂商 API Key 绝不能进小程序包，且个人小程序不可能每换一家模型供应商就去微信后台重审 `request合法域名`。
2. **避免手机弱网下的多轮往返**：一次问答常伴随 2～3 步工具调用（分析手记 `baby_context_analyze` → 按需加载领域技能 `skill_view` → 生成待确认卡 `propose_journal_entry`）。放在服务端内网闭环，小程序只需维持一条单向分块连接。
3. **防篡改的家庭上下文注入**：不信任客户端拼装的 System Prompt，服务端凭调用者的微信 JWT 从 PostgreSQL 读取真实家庭档案、长期记忆（`USER.md` / `MEMORY.md`）与不可覆盖的儿科红旗护栏。
4. **「提议—确认」分离的业务卡片**：`propose_journal_entry` 工具绝不直接改写数据库，而是先过 `domain.rs` 校验（如奶量边界、出生天数、100 道月子餐词典匹配、未满 3 月龄发热 $\ge 38^\circ\text{C}$ 急诊提醒），在 `done` 事件中下发结构化的 `proposedActions`，由照护人点击「一键记入手记」才真正落库。

---

## 决策二：两阶段渐进式 Skill 加载与流式中文脱敏

育儿助手覆盖日常作息、月子餐追奶、WHO 生长曲线红旗、便便/餐盘/囤货识图四块差异很大的领域知识。如果每轮对话都把几万字的规则塞进 System Prompt，不仅浪费 Token，还会显著拖慢首字时间（TTFT）。

`sprout` 在 `skills.rs` 与 `prompts.rs` 中采用了与 Coding Agent 相同的**渐进式披露（Progressive Disclosure）**：

- **首轮只注入 YAML 元数据索引**：System Prompt 仅携带每个内置或热更新 Skill 的 `name`、`description` 与 `triggers`；
- **命中场景时按需 `skill_view`**：模型判断需要某项规范时主动调 `skill_view` 拉取正文（例如读取 `postpartum-diet-lactation` 时，工具会同步附带小程序内置的 100 道月子餐标准菜名，保证生成的餐食卡片能精准对齐前端插画库）。

同时，为了让「深度思考」与中文正文在手机上顺滑吐字而又不泄露任何敏感凭据，`secrets.rs` 中的 `StreamText` 做了双通道增量缓冲：遇到疑似密钥前缀（如 `sk-`、`bearer`、`api_key` 或已登记密钥首段）立即挂起整段脱敏；普通中文文本则按中文标点（`，、：；。！？\n`）及安全非 ASCII 窗口切块，既保证跨 chunk 密钥零泄露，又消除了按英文空格切块导致的中文整句卡顿。

---

## 决策三：PostgreSQL 强制 RLS 与开源三层配置解耦

多家庭协作的小程序最怕两件事：一是代码层面漏写 `WHERE family_code = ...` 导致串户，二是开源仓库不小心把线上网关域名、环境 ID 或 AppID 留在提交历史里。

### 1. 数据库层强制行级隔离

所有家庭表与 Agent 记忆表均开启 `ENABLE ROW LEVEL SECURITY` 与 `FORCE ROW LEVEL SECURITY`，撤销匿名与普通角色直接表读写权限，仅暴露 `SECURITY DEFINER` RPC：

- 每次同步或 AI 读写都校验签名 JWT 中的微信 `sub`（`OPENID`）是否属于 `anxinya_members` 对应家庭，跨家庭访问直接拒绝并返回 `403 FAMILY_FORBIDDEN`；
- 成长记录的多图相册（最多 9 张）与餐食图片强制限定在 `anxinya/<familyCode>/` 路径前缀下，经 `anxinya_validate_media` 校验通过后才允许写入快照。

### 2. 开源友好的三层配置注入

由于小程序沙箱没有浏览器 `location.origin`，我们将配置拆为三层：

| 层级 | 存放位置 | 内容与安全边界 |
| --- | --- | --- |
| **入口锚点层** | `.gitignore` 忽略的 `miniprogram/config.local.js` 与 `project.private.config.json`（仓库仅留 `.example` 模板与 `"touristappid"`） | 打包上传时注入网关地址与受限匿名握手公钥；运行时通过 `wx.getAccountInfoSync()` 自动读取当前 `appId` 与 `envVersion` |
| **容器基础设施层** | 云托管或自建宿主机环境变量 | `CLOUDBASE_GATEWAY_URL`、`ANXINYA_MASTER_KEY`、`ANXINYA_ADMIN_PASSWORD`，不进代码库 |
| **动态业务策略层** | `/admin` 控制台加密写入 PostgreSQL | 各模型厂商 API Key（AES-256-GCM 加密）、默认路由、Prompt 与在线热更新 Skill |

---

## 决策四：几个只有上真机才会踩到的微信小程序坑

在模拟器里一切正常、一上 iPhone 真机就出问题的地方，往往最值得记录下来：

1. **`wx.canIUse('request.object.enableChunked')` 在 iOS 真机上的假阴性**
   iOS 微信基础库上，`wx.canIUse('request.object.enableChunked')` 和 `wx.canIUse('RequestTask.onChunkReceived')` 可能返回 `false`，但实际上 `wx.request({ enableChunked: true })` 与 `task.onChunkReceived` 完全原生可用。如果用 `canIUse` 做前置门控，iOS 真机会被静默降级到非流式接口，体感就像卡死在「正在结合宝宝手记…」。正确做法是**默认直连 `/api/v1/chat/stream`**，仅在运行时明确抛出不支持分块错误时回退，同时让流解析器兼容缓冲完整 SSE 报文的单次结算。
2. **WXSS 全局 `button { width: auto }` 引发的网格缩略图 `0×0` 塌缩**
   微信的 `<button>` 底层是带自定义默认样式的组件，当全局重置了 `width: auto`、而内部 `<image>` 采用 `position: absolute; inset: 0` 铺满容器时，CSS Grid 单元格里的按钮会因为缺乏固有宽度而塌缩成 `0px × 0px`。给网格图片容器显式声明 `display: block; width: 100%` 与确定高度才能在 WebView 与 Skyline 下稳定渲染。
3. **Canvas 2D 滚动后的触控命中偏移**
   WHO 生长曲线支持切换 `1周 / 1月 / 3月 / 6月 / 12月` 并点选具体测量点查值。如果只在初次渲染时缓存一次 `boundingClientRect`，用户上下滚动页面后再点曲线就会错位；优先读取事件自带的画布局部坐标并在回退路径实时重取 `boundingClientRect`，才能保证滚动后依然指哪打哪。

---

## 写在最后：从云托管到单台自有服务器的平滑迁移

虽然项目默认提供了腾讯云开发（PostgreSQL + 云托管 + 对象存储）的开箱配置，但整套 SQL 迁移文件用的都是标准 PostgreSQL 17 + `pgcrypto` 语法，后端本身也只是一个内存占用不到 30MB 的纯 Rust Axum 二进制。只要有一台绑定了备案 HTTPS 域名的自有 Linux 服务器，配合本地 PostgreSQL 17、Nginx 反代与磁盘/轻量对象存储，就能零边际算力成本常驻运行整套服务。

如果你也在折腾微信小程序里的多模态 Agent 工程化，或者正好家里也有人类幼崽需要一份顺手、克制的手记工具，欢迎直接查看源码仓库 **[xdlkc/sprout](https://github.com/xdlkc/sprout)**。
