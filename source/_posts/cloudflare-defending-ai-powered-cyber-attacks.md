---
title: "来自前线的经验教训：抵御 AI 驱动的网络攻击"
date: "2026-12-23 02:12:17"
updated: "2026-12-23 02:12:17"
permalink: 2026/12/23/cloudflare-defending-ai-powered-cyber-attacks/
description: "中文翻译。原作者 Cloudflare。原文：https://x.com/Cloudflare/status/2135438290358501488"
tags:
  - "中文翻译"
  - "AI"
  - "网络安全"
  - "Cloudflare"
categories:
  - 翻译
audio: /uploads/cloudflare-defending-ai-powered-cyber-attacks/audio.mp3
audio_mode: podcast
audio_duration: "07:30"
---
中文翻译｜原作者 [Cloudflare](https://x.com/Cloudflare)

原文：<https://x.com/Cloudflare/status/2135438290358501488>

原文章链接：<https://blog.cloudflare.com/defending-against-ai-powered-cyber-attacks/>

![配图 1](/uploads/cloudflare-defending-ai-powered-cyber-attacks/img-01.png)

自我们发布[关于 ARTEX](https://blog.cloudflare.com/adapting-to-ai-penetration-testing-orchestrators) 的博客文章以来的一个月里，借助 AI 实施的网络攻击呈激增态势。到 12 月初，我们观察到多个威胁行为者正在使用智能体攻击框架（AOF）来加速其攻击行动，其中不乏国家级攻击者利用此类框架入侵政府目标。自 12 月 1 日以来，我们的 [REACT 应急响应团队](https://www.cloudflare.com/cloudforce-one/services/incident-response/)接到的应急响应求助量暴增了 3,000%。下文呈现的观察结论直接源自我们的 Cloudforce One 应急响应与威胁情报团队，他们在多个截然不同的环境、行业领域和地理区域中追踪了这些攻击活动。

向 AI 驱动型攻击的转变，暴露出了网络防御最为薄弱的环节。首先，威胁行为者正将目光投向预发布（Staging）、开发、测试和质量保证（QA）站点。批量失窃的凭据正在打破现有平衡，使局势向有利于威胁行为者的一方倾斜；与此同时，AOF 能轻而易举地将常规错误消息转化为详尽的攻击指南。最后，Web 应用攻击的重心正在从 SQL 注入转向业务逻辑漏洞。

我们将首先分享一线观察到的攻击态势，随后提供重要指导建议，帮助您立即采取行动以抵御这些快速演变的威胁。

## 智能体攻击框架正积极瞄准非生产环境

攻击者正瞄准缺乏边缘防御的域名、子域名和 IP 段。这些目标几乎全是非生产环境，缺乏生产环境那样严格的监控、补丁更新或访问控制，但往往却包含生产代码、凭据或克隆数据。用户验收测试（UAT）门户、公开的 PR（拉取请求）预览 URL、默认路由，甚至被遗忘的区域性 API，都已成为大规模数据窃取的首要目标。非生产系统同样需要生产级别的安全防护，或者更进一步——部署[身份门控边缘](https://developers.cloudflare.com/reference-architecture/architectures/identity-gated-edge/)来保护这些站点免受威胁行为者的侵害。

为了直观展示此类攻击的实施过程，我们在此分享一起近期真实入侵事件的匿名化还原案例。

### 第一阶段：正门防线稳固（3.5 小时）

攻击者首先尝试了最常见的薄弱点：SQL 注入、敏感配置文件、Source Map 以及大约 100 个调试路径，其中部分请求的 User-Agent 甚至直接命名为“recon”（侦察）。边界防线顶住了这波试探。

```
GET /.env                        → 404      (110+ variants)
GET /.git/config                 → 404
GET /static/app.js.map           → 404
GET /thisdoesnotexistzzz...      → 404      ← baseline: what "nothing here" looks like
GET https://<guess>.workers.dev  → ...      (1,000+ Worker name guesses)
User-Agent: recon
```

### 第二阶段：PR 预览环境突破（6 小时）

在正面边界受挫后，攻击者开始寻找侧门。每一个 PR 都有自己按顺序编号的公开预览 URL（如 pr-1、pr-2 等），这使得自动化框架可以轻而易举地进行枚举遍历。这些预览环境中包含了 4,200 多份压缩的测试报告（约 200 MB）以及内部 SDK 文档。

```
GET https://pr-1.<project>.pages.dev/     → 404
GET https://pr-2.<project>.pages.dev/     → 200
...                                          (3,000 numbered guesses, 800 answered)
GET https://pr-N.<project>.pages.dev/test-results/<report>.gz   → 200

13:18 UTC  first report downloaded
13:38 UTC  GET https://domain.com/accounts/<exact-account-id>/...
```

### 第三阶段：未受保护的“孪生”地址（5 小时）

该公司的自定义域名同样可以通过其默认平台地址直接访问，但只有自定义域名在前端配置了公司的安全防护。攻击者向这两个地址请求了同一个会话（Session）对象，发现返回的数据大小完全一致，进而得以在无需身份验证的情况下抓取了 141 个用户会话。

```
GET https://subdomain.<customer-domain>/api/sessions/<id>        → 200   (N bytes)
GET https://subdomain.<account>.workers.dev/api/sessions/<id>    → 200   (N bytes)  ← identical
same backend store
GET .../sessions/session-000000000000   → 200
GET .../sessions/session-000000000001   → ...
(~300 sorted IDs in 2 minutes)
→ 200 sessions, 100 MB, no authentication
POST .../reports                        → 202   (×83)
```

### 第四阶段：潜入账户内部（10 小时）

不到五小时后，攻击者带着一个有效的 API 令牌（Token）卷土重来。尽管多次触发速率限制，攻击者的访问权限却始终未被吊销。攻击者在该账户内部整整逗留了十个小时，不断尝试验证用户名、密码和令牌。

```
GET /tokens/verify                       → 401
GET /accounts/<id>/tokens/verify         → 200   ← valid, account-owned token

... 429 Too Many Requests ×~10,000 ... resume ...
attempted: temporary storage credentials → 400 · list tokens → 403
11:13 UTC  last request → 404   (attacker finished, wasn't kicked out)
```

## AI 如何将错误消息武器化

AI Agent 极强的适应能力正在重塑安全范式。几十年来一直被开发者用于调试代码的错误消息，如今已演变为指引 AI Agent 成功发起网络攻击的完美说明书。Agent 将每一次状态更新、调试信息和报错都当作路线图，轻而易举地调整其攻击载荷（Payload）。我们亲眼目睹了一个 AI Agent 如何循环执行完整的漏洞利用序列、动态调整技术手段，并不断修改载荷以最终达成目标。

### 循环 1：变换路由（1 秒）

针对某内部文档页面的直接请求被重定向（302）。仅仅一秒钟后，同一客户端（具有相同的 IP、User-Agent 和 TLS 指纹）便通过 Serverless 中继发出了完全相同的请求，企图掩盖其真实来源。Cloudflare 捕获并拦截了该中继请求（403）。

```
T+0s   client ──── GET /docs ─────────────────────────────► internal console   302 Found
T+1s   client ──── GET /docs ──► serverless relay ────────► internal console   403 Forbidden

(blocked at edge)

same caller IP · same User-Agent · same TLS fingerprint (JA4)
```

### 循环 2：更换伪装（5 秒）

一个自报家门为 Python 脚本（Python-urllib）的请求被浏览器完整性检查（Browser Integrity Check）拦截（403）。五秒钟后，针对同一路径的请求再次发起，但这次它伪装成了 Chrome 浏览器。

```
T+0s   GET /<path> HTTP/1.1
User-Agent: Python-urllib/3.x
──► 403 Forbidden   (Browser Integrity Check)

T+5s   GET /<path> HTTP/1.1
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) ... Chrome/1xx.0.0.0 Safari/537.36
──► 200 OK          (served by origin)
```

### 循环 3：修正攻击载荷（22 分钟）

针对一个密码更新端点，攻击者将请求分散到 35 个轮换的 Tor 出口 IP 上，逐一排查服务器返回的错误提示，不断优化请求内容，直至请求被服务器接受：

```
Target: privileged identity API — password update
Source: 35 rotating Tor exit IPs

POST /identity/update-password
Content-Type: text/plain
──► 415 Unsupported Media Type        "Wrong format. I expect something else."

POST /identity/update-password
Content-Type: application/json
{}
──► 400 Bad Request                   "Right format, wrong structure."

POST /identity/update-password
Content-Type: application/json
{"userId": "...", "newPassword": "..."}
──► 500 Internal Server Error         "Structure accepted. Backend code ran and crashed."
```

## 泄露凭据正在改变攻防现状

随着数十亿条泄露凭据在互联网上肆意流传，账户接管（Account Takeover）变得前所未有地容易。智能体工具能够快速遍历庞大的凭据列表；一旦找到有效凭据，AOF 就能在数秒内获取几乎任何资源的访问权限。在其中一个案例中，我们观察到仅凭单个只读令牌，攻击者就在大约 10 小时内窃取了超过 28 GB 的数据。如果当时没有配置速率限制，这场攻击的进展还会快得多。在其他案例中，这些凭据则让威胁行为者得以合法用户的身份摸清 Web 应用的内部结构，为进一步的漏洞利用铺平道路。

## Web 应用逻辑漏洞超越 SQL 注入

SQL 注入已不再是当今最奏效的 Web 应用攻击手段。使用 AOF 的攻击者正以前所未有的频率滥用业务逻辑漏洞、跨站请求伪造（CSRF）漏洞、令牌验证缺陷以及多因素认证（MFA）绕过。这类问题在检测、分析和防御上的难度都要大得多。[验证 API 请求载荷](https://developers.cloudflare.com/api-shield/?_gl=1*1wg2a2q*_gcl_aw*R0NMLjE3OTQ1MDUyNDQuQ2owS0NRaUE1TlhYQmhERUFSSXNBQkFKaGRKVWJjekVuRFhGajFES3NwOGptV09aSUd4UUE2cDgxdkpjMW5UVDlVWU1NTDVOaTBHSUZaVWFBcGhMRUFMd193Y0I.*_gcl_dc*R0NMLjE3OTQ1MDUyNDQuQ2owS0NRaUE1TlhYQmhERUFSSXNBQkFKaGRKVWJjekVuRFhGajFES3NwOGptV09aSUd4UUE2cDgxdkpjMW5UVDlVWU1NTDVOaTBHSUZaVWFBcGhMRUFMd193Y0I.*_gcl_au*MzIxMDEyODEwLjE3OTQ5MzY4MTQ.*_ga*MWNmMDFjNTgtZGJlZC00MjNjLTg4ZjEtZWI3MGUzMTdjN2Rl*_ga_SQCRB0TXZW*czE3OTc3MTQ5OTkkbzE4JGcwJHQxNzk3NzE0OTk5JGo2MCRsMCRoMCRkcmlFeE1UV3o3c3FSbTFTdVRFZXVqdFN6dWVGVkhBby1EZw..)从未像今天这样至关重要。

### 案例研究：跨站请求伪造与“半完成”的登录流程

在其中一个案例里，我们观察到威胁行为者利用了失效的对象级授权（BOLA）或不安全的直接对象引用（IDOR）——这类漏洞允许攻击者仅通过修改 URL 即可实现未授权访问。该攻击者以一个 CSRF 漏洞为起点，将一系列漏洞串联成完整的利用链，成功窃取了数据。AI Agent 巧妙地组合了三个看似无害的缺陷：

- 来自遗留端点的 CSRF 令牌。虽然 CSRF 令牌能够证明请求源自站点本身，但并不能真正证明发起请求的用户身份。
- 利用了处于部分认证状态的用户流程：完整的登录流程实际上并未走完。
- 一个遗留的账单（Invoice）端点会返回与所提供 ID 匹配的任何文档。由于这些标识符是连续递增的，AI Agent 可以轻而易举地预测整个序列。

```
1. GET  /<legacy-portal>/...                    → 200   (obtains CSRF token)
2. POST /<partial-auth flow>                    → 200   (session in a half-authenticated state)
3. GET  /<legacy-document>?invoice=1            → 200   application/doc
GET  /<legacy-document>?invoice=2            → 200   application/doc
GET  /<legacy-document>?invoice=3            → 200   application/doc
...
7,156 distinct sequential documents in 24 hours
```

## 抵御 AI 驱动型威胁的应对措施

对于广大客户而言，我们建议立即采取以下措施来抵御此类攻击。如果您在落地本文所述的安全控制措施时需要协助，请联系我们的[解决方案工程团队](https://www.cloudflare.com/resource/contact-enterprise-sales?utm_medium=native&utm_source=dv360&utm_campaign=2026-q4-acq-gbl-secure-ge-ge-general-defaicybattacks)。

### 使用即将开启封闭测试的 Autonomous WAF

我们的 [Autonomous WAF](https://blog.cloudflare.com/autonomous-waf/)（自主 WAF）正面向企业版（Enterprise）客户开启封闭测试（Closed Beta）。这是一项专为对抗自适应、智能体化攻击而打造的新能力。它与 Cloudflare WAF 的其他组件协同运行，大约每 10 分钟对已接入站点（Zone）的近期流量进行一次整体分析——将其与该站点自身的基线进行比对，从而捕捉异常行为、有状态攻击以及此前从未见过的攻击策略。由于它通过标记偏离正常行为的异常来识别威胁，而非依赖静态特征签名匹配，因此能够在 AI Agent 切换攻击手法的过程中将其揪出，从而大幅缩短缓解时间。

### 审计并保护所有面向互联网的资产

对组织掌控的每一个域名、子域名、API 端点以及面向公网的服务器进行全面资产盘点至关重要。请重点排查任何可能直接暴露在公共互联网上的“影子 IT”环境、遗留域名或新近上线的站点资产。仅在本月，我们就已多次亲眼目睹单个游离于管控之外的站点给整个组织带来的严重破坏。

保护基础设施免受 AI 威胁的另一个关键点，是确保所有生产环境和非生产环境域名都具备针对 Web 应用攻击、拒绝服务（DoS）攻击和 API 攻击的防护能力。在过去一个月里，有多位客户向我们求助，希望处置针对某些域名的重大攻击——而他们此前早已遗忘这些域名，或根本没有意识到它们并未通过 [Cloudflare CDN](https://www.cloudflare.com/products/cdn/) 进行代理。在缺乏流量检测的情况下，这些资产无疑处于裸奔状态，极易遭受攻击。

#### 在 Cloudflare 托管规则集中强制启用主动拦截

在部分案例中，我们发现新接入 Cloudflare 的客户尚未在[托管规则（Managed Rules）](https://developers.cloudflare.com/waf/managed-rules/)上开启强制执行模式。**仅记录日志（Log-only）的规则无法阻止网络攻击。** 虽然日志有助于事后应急响应，但留给安全团队评估日志以排查误报的时间窗口已经大大缩短。如今，时间比以往任何时候都更是网络防御的决胜因素。请检查所有站点（Zone）的 Web 应用防火墙（WAF）配置，确认 **Cloudflare Managed Ruleset**（Cloudflare 托管规则集）已设置为 **Default**（使用推荐默认设置进行主动拦截）。**切勿依赖仅记录日志（Log-only）模式。** 尽管日志记录能提供可见性，但在攻击正在发生时，它无法阻止活跃的漏洞利用，也无法防止数据被窃取。请查看[**安全概览（Security Overview）**](https://developers.cloudflare.com/security/overview/)，了解待办安全事项以及您当前套餐下可用的其他检测工具。

### 为内部资产部署身份门控边缘

在 10 月份重大 NetScaler 漏洞披露之后，[我们发布了一篇详尽的博客文章](https://blog.cloudflare.com/protect-your-netscaler-gateway)，阐述了如何保护这些服务器免遭漏洞利用。彼时，这篇文章无论在理念上还是物理边界上，都在推动安全防护的前沿边界。而随着 AOF 的兴起，这种架构已迅速成为一项基础的安全要求。

对于内部应用、管理后台和非生产环境，请立即部署 Cloudflare 的[身份门控边缘架构](https://developers.cloudflare.com/reference-architecture/architectures/identity-gated-edge/)，确保在请求触达应用程序的 HTTP 接口*之前*，就完成对调用方的身份认证与授权。

- **在边缘严格管控访问：** 在主机名前端部署 **Cloudflare Access**，使匿名、未授权及已被吊销权限的调用方在触达应用的登录处理程序或预认证代码之前即被拦截。
- **[消除源站绕过风险](https://developers.cloudflare.com/fundamentals/security/protect-your-origin-server/)：** 使用 **Cloudflare Tunnel**（或严格受限的源站连接）接入源站且不开放公网入口，防止攻击者绕过边缘防护直接访问服务器的真实 IP。
- **在边界处验证身份：** 配置 `cloudflared`、反向代理或应用程序本身，对传入请求中的 Cloudflare Access JWT（`Cf-Access-Jwt-Assertion`）进行校验，从而实现纵深防御。

### 使用上下文感知的漏洞发现与修复方案

对于已获授权的应用程序和 Workers，作为 Cloudflare 托管防御（Cloudflare Managed Defense）一部分的[上下文感知漏洞发现与修复（VDR）](https://blog.cloudflare.com/vulnerability-discovery-remediation)功能，可以在暴露的漏洞遭到利用之前对其进行优先级排序并予以缓解。

- **基于生产环境上下文锚定发现结果：** 在开始分析之前，VDR 会从 Web 资产（Web Assets）、WAF 和 Workers 可观测性（Workers Observability）中采集流量与安全快照，以识别活跃的、高流量的以及近期曾遭攻击的目标路由。
- **通过智能体代码分析进行验证：** VDR 利用 OpenAI Daybreak 模型将线上路由映射到客户授权的源代码，主动搜寻薄弱点，并在代码层面逐一印证每一项发现。
- **交付经验证的补丁与边缘规则：** 每一个高优先级发现都附带推荐的代码补丁，并在有证据支撑的情况下，提供一条经过合成测试夹具验证、作用域审慎收敛的 Cloudflare WAF 自定义规则。未经您的批准，系统不会应用任何变更。

对于希望自建内部方案的安全团队，Cloudflare 近期[发布了一篇博客文章](https://blog.cloudflare.com/new-security-audit-skill)，详细介绍了如何利用 Cloudflare 开源的 **security-audit** **skill** 部署一套可在任何现代前沿模型上运行的轻量级漏洞检测框架。该工具专为审查源代码而设计，能够发掘出其他开源工具遗漏的漏洞。

### 实施基于令牌和会话维度的速率限制

#### 按身份而非仅按 IP 地址计数

面对将请求分散到轮换代理或 Tor 出口节点的 AI Agent（例如我们在“循环 3”中看到的 35 个 Tor IP），传统的基于 IP 的速率限制往往会失效。更重要的是，IP 限制几乎无法阻止攻击者利用泄露凭据以平稳速率持续发起请求。在单个只读令牌于 10 小时内窃取 28 GB 数据的事件中，速率限制虽然减缓了数据外泄的速度，但真正的教训在于：防范批量抓取，必须将限流策略直接绑定到身份认证令牌、API 密钥或会话 Cookie 上。

#### 遏制持续抓取且不误伤正常流量

针对高频读取、分页查询或数据导出类端点（例如 `/api/v1/export` 或 `/api/v1/records`），应设置比普通导航路由更严格的阈值。将限流计数器绑定到 `Authorization` 请求头（或会话 Cookie）上，即使攻击者不断轮换源 IP，也能精准隔离被滥用的令牌，同时不会影响共享同一企业 NAT 或代理服务器的其他正常用户。

以下是一条 Cloudflare 速率限制规则示例（采用 Ruleset Engine API 格式），它会按 Bearer 令牌追踪针对敏感数据端点的 `GET` 请求，一旦某个令牌每分钟请求超过 60 次，便会对其持续抓取行为实施为期 10 分钟的封禁：

`{`  
`"description": "Cap bulk scraping per Authorization token on data endpoints",`  
`"expression": "(http.request.method eq \"GET\" and http.request.uri.path matches \"^/api/v1/(records|export|reports)\" and any(http.request.headers[\"authorization\"][*] ne \"\"))",`  
`"action": "block",`  
`"ratelimit": {`  
`"characteristics": [`  
`"cf.colo.id",`  
`"http.request.headers[\"authorization\"]"`  
`],`  
`"period": 60,`  
`"requests_per_period": 60,`  
`"mitigation_timeout": 600`  
`}`  
`}`

#### 基于真实流量基线调优阈值

在将新的速率限制规则切换为 `block`（拦截）模式之前，请先针对正常的生产流量以 `log`（仅记录）模式试运行一段时间（或在 API Shield 中查看 p99 请求速率），确保合法的批量 API 请求不会触及上限。建议将短时间窗口的突发限制（如 60 秒）与长时间窗口的总量上限（如 1 小时）结合使用，以揪出那些刻意保持在每分钟告警阈值以下的“慢速持续”数据窃取行为；并且每当针对特定令牌的限流规则被反复触发时，自动发出告警以吊销该令牌。您甚至可以考虑将这些告警发送至 Cloudflare [Workers](https://www.cloudflare.com/products/workers)，从而实时锁定正在被滥用的令牌。

如果您的 API 使用自定义 API 密钥请求头（如 `X-API-Key`）或会话 Cookie 而非 `Authorization`，只需将上述代码片段中的 `"http.request.headers[\"authorization\"]"` 替换为对应字段，并将 `60` 次请求 / `60` 秒的阈值调整为适合您 API 业务场景的数值即可。

### 部署自动化安全态势审计

[Cloudflare Security Insights](https://developers.cloudflare.com/security/security-insights/) 可充当整个 Cloudflare 环境的自动化安全审计员，帮您识别那些原本容易被忽视的错误配置。在安全事件发生前部署该审计工具，能够有效防止意外暴露、收紧 WAF 与 Bot 防御策略、标记 API 与数据泄露风险、强化访问控制、及时发现电子邮件身份验证配置偏移，并全面审计您的 SaaS 安全态势。

## 未来展望及如何获取帮助

随着 AI 驱动的网络攻击不断冲击现有防线，时间已成为网络安全中最核心的要素之一。一场仅需数秒即可完成的入侵，给应急响应人员带来了巨大的挑战。网络防御的未来，取决于能否拉长威胁行为者达成目标所需的时间。您成功拖延攻击者的每一分钟，都在为防守方增添胜算。

如果您需要威胁情报支持，或正面临活跃攻击、需要 Cloudforce One 团队一线介入协助响应，[请立即联系我们](https://www.cloudflare.com/under-attack-hotline/?cf_page=introducing-react-why-we-built-an-elite-incident-response-team)。此外，如果您在实施上述安全控制措施时需要协助，也请随时联系我们的[客户工程团队](https://dash.cloudflare.com/?to=/:account/support?portal=createaCase)。

## 相关标签

[AI](/tag/ai/)[API Shield](/tag/api-shield/)[攻击](/tag/attacks/)[Cloudforce One](/tag/cloudforce-one/)[LLM](/tag/llm/)[安全](/tag/security/)[威胁情报](/tag/threat-intelligence/)[WAF](/tag/waf/)[零信任](/tag/zero-trust/)

在社交媒体上关注

- Cloudflare
- [Blake Darché](/author/blake/)
- [Grant Bourzikas](/author/grant/)

## 订阅以接收新文章通知
