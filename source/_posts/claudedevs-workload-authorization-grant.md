---
title: "Workload Authorization Grant：面向 Agent 安全访问的开放标准"
date: "2026-12-09 01:50:23"
updated: "2026-12-09 01:50:23"
permalink: 2026/12/09/claudedevs-workload-authorization-grant/
description: "中文翻译。原作者 ClaudeDevs。原文：https://claude.com/blog/workload-authorization-grant"
tags:
  - "中文翻译"
  - "AI"
  - "Claude"
  - "Agent安全"
categories:
  - 翻译
cover: /uploads/claudedevs-workload-authorization-grant/cover-og.jpg
audio: /uploads/claudedevs-workload-authorization-grant/audio.mp3
audio_mode: podcast
audio_duration: "07:01"
---
中文翻译｜原作者 [ClaudeDevs](https://x.com/ClaudeDevs)

原文：<https://claude.com/blog/workload-authorization-grant>

原推：<https://x.com/ClaudeDevs/status/2130359349377986909>

![](/uploads/claudedevs-workload-authorization-grant/cover-og.jpg)

今天，我们正式推出对 Workload Authorization Grant（工作负载授权许可，简称 WAG）的支持。这是一项基于 OAuth 构建的开放标准，能够让 Agent 以可追溯的身份和限定范围的访问权限来访问工具与系统。这为企业提供了对 Agent 更强的控制力与可见性，使其能够更轻松地安全扩展 Agent 规模。

WAG 由 Anthropic 参与联合起草，目前已在 Claude Tag 和 Claude Managed Agents 中开启 Beta 版支持。

## Agent 需要专属凭证才能安全、可扩展地访问系统

如今的授权机制通常假设每个请求背后都有一名人类用户。当 Agent 仅代表个人行事并能直接使用其登录身份时，这种方式尚可行得通；但当 Agent 代表团队和组织执行任务时，这套机制便会失效——因为此时它们往往依赖共享的 API 密钥或服务账号。当凭证未与单个 Agent 绑定时：

- 系统无法识别具体是哪个 Agent 在发起调用
- Agent 往往会获得超出实际所需的访问权限
- 切断某一个 Agent 的权限，意味着要为所有 Agent 更换密钥

借助 WAG，每个 Agent 都能从其所在平台（如 Claude Tag 或 Claude Managed Agents）获取专属的短期凭证。Agent 将该凭证提交给目标系统的授权服务器，授权服务器在验证凭证来自受信任的平台后，向其返回访问令牌。整个过程没有共享密钥，且访问权限被严格限定在该 Agent 自身的权限范围内。

这种方式为企业带来了更高的可见性与控制力。每个 Agent 都可以跨系统进行追踪，并且仅被授予所需的访问权限。由于不再使用共享密钥，企业可以轻松撤销单个 Agent 的访问权限，而不会影响其他部署。

## Agent 平台、MCP 服务器与身份提供商新增支持

WAG 是一项开放标准，因此任何 Agent 平台、MCP 服务器或身份提供商（IdP）都可以采用它：

- Agent 平台负责签发 WAG，使 Agent 能够在安全团队可见且可控的访问权限下，在整个组织范围内运行。Claude Managed Agents 通过凭证保险库签发 WAG，使长时间运行的 Agent 无需预先存储 API 密钥即可访问 MCP 服务器。在 Claude Tag 中，管理员可使用联邦式 Agent 访问机制，指定允许哪些 Slack 频道访问目标系统。
- MCP 服务器接受 WAG，使 Agent 能够在其中执行操作，并将每一次请求与特定的 Agent 绑定。Datadog 和 PostHog 已在其 MCP 服务器中支持 WAG。Datadog 基于 Claude Managed Agents 构建的 Agent，便使用 WAG 登录其 MCP 服务器并为用户完成任务。
- 身份提供商位于 Agent 与 MCP 服务器之间，因此服务器只需信任企业的身份提供商，而无需分别信任每一个 Agent 平台。Agent 身份提供商（agentic IdP）Defakto 目前已支持 WAG，Okta 也正在开发相关支持。

CVS Health 使用 WAG 将基于 Claude Managed Agents 构建的 Agent 连接到其内部 MCP 服务器。通过将这一配置纳入其受支持的参考架构，整个组织的各个团队都能自主构建 Agent，而无需管理员逐个手动配置。

## 作为开放标准构建

WAG 已作为 IETF 草案提出，由来自 Anthropic、Defakto、Okta、OpenAI 和 Ping Identity 的工程师联合起草。它基于 OAuth 构建，而 OAuth 正是目前大多数应用程序用于授予访问权限的标准。我们鼓励 Agent 平台和 MCP 服务器的开发者进一步了解如何支持 WAG。

## 开始使用

WAG 即日起在 Claude Tag 中推出公测版（Public Beta），并在 Claude Managed Agents 中面向托管部署和自托管部署推出内测版（Private Beta）。若要开始使用，请查阅 Claude Tag 文档，或申请获取 Claude Managed Agents 的访问权限。

如果你正在构建 MCP 服务器，可以了解如何接受来自 Claude Managed Agents 的 WAG，或者使用该协议扩展为任意 Agent 平台添加支持。

若要在 Agent 平台或其他工具中采用 WAG，请阅读规范文档并在 GitHub 上关注其开发进展。
