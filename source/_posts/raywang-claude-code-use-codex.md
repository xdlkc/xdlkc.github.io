---
title: "有手就会，在 Claude Code 中优雅使用 Codex"
date: 2027-01-01 10:23:00
kind: repost
categories:
  - 转载
tags:
  - "AI"
  - "Claude Code"
  - "Codex"
author: "Ray Wang (@raywang)"
source_name: "X"
original_url: https://x.com/raywang/status/2038912916741873836
original_title: "有手就会，在 Claude Code 中优雅使用 Codex"
canonical_original: true
cover: /uploads/raywang-claude-code-use-codex/cover.jpg
---

> 原作者：Ray Wang (@raywang)｜原文：<https://x.com/raywang/status/2038912916741873836>（2026-03-31）

![封面：有手就会，在 Claude Code 中优雅使用 Codex](/uploads/raywang-claude-code-use-codex/cover.jpg)

OpenAI 昨天发布了 Claude Code 的官方 Codex 插件
 
现在你可以直接在 Claude 中唤起 Codex 执行常规的代码审查、对抗性的深度审查，以及让不同的 Agent 视角来检查项目。
以下是配置方法
部署
环境要求：
Node.js 18.18.0 以上
ChatGPT 账号/API，支持 Free 账户
 
如果 Codex 在本地还没安装
 
如果 Codex 已安装但是还没认证登录
 
插件成功安装后会自动读取已经存在的配置温江 ~/.codex/config.toml 或者 .codex/config.toml，如果你已经在用 Codex 了就无需额外配置
6种指令方式
/codex:review
标准 read-only 代码审查，跟直接在 Codex 内运行 /review 的一样  
/codex:adversarial-review
执行更严格的评审，如果你希望 Codex 有更多的质疑时使用
/codex:rescue
直接把任务交给 Codex 去干，作为 subagent 在后台运行
你可以直接说：“让 Codex 去重构这个接口的实现”
注意：
如果你没有设置 --model 或者 --effort，Codex 会以默认设置运行
spark 自动匹配 gpt-5.3-codex-spark
任务开始前，他会从上个 session 中检查可继续的 thread
使用 --wait 来解决小的请求，用 --background 来执行多步骤的任务
/codex:status
检查当前的运行的任务
/codex:result
查询所有完成任务的结果
/codex:cancel
取消任意在活跃的任务
建议的使用姿势
/codex:review 大部分情况通用
/codex:adversarial-review 用于少数高价值的任务
 /codex:rescue 如果你想让 Codex 来干这个活
运行原理
插件通过本地 Codex CLI 和 Codex 应用服务器进行委派。所以，它使用跟本地 Codex 相同的本地身份验证、配置、环境和MCP设置。它就是 Codex，只是从 Claude Code 内部调用。
审查把关（可选）
你可以启用一个审查把关
 
它可以在 Claude 每次任务运行过程中，执行审查，如果 Codex 发现了问题，他会让 Claude 继续先修复问题，直到没有问题后才允许任务结束。
⚠️ 谨慎开启，因为可能带来过长的任务执行，可能很快就把你的用量烧完
