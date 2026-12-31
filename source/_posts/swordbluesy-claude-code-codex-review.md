---
title: "让 Claude Code 写完代码，再让 Codex 免费帮你挑一遍错"
date: 2026-12-31 10:08:00
kind: repost
categories:
  - 转载
tags:
  - "AI编程"
  - "Claude Code"
  - "Codex"
author: "剑的 AI 实验室 (@swordBluesy)"
source_name: "X"
original_url: https://x.com/swordBluesy/status/2125506305435521108
original_title: "让 Claude Code 写完代码，再让 Codex 免费帮你挑一遍错"
canonical_original: true
---

> 原作者：剑的 AI 实验室 (@swordBluesy)｜原文：<https://x.com/swordBluesy/status/2125506305435521108>（2026-11-25）

想让 Claude Code 写完代码，再让 Codex 免费帮你挑一遍错？四条命令装好，再加一条 /codex:review 就行
这是 VibeiDE 团队 2026 年 11 月 17 日发的教程（11 月 19 日更新），标题直译是《Claude Code 的 Codex 插件：安装、命令、审查循环》。先把结论放在前面：
OpenAI 官方做了一个 Claude Code 插件，装好后在 Claude Code 里就能调用 Codex：用 /codex:review 做只读的第二意见，用 /codex:rescue 把任务交给 Codex。它用的是你电脑上已有的 Codex CLI，所以消耗的是 Codex 的额度，不动你的 Claude 额度。
先说清词。插件（plugin）是给 Claude Code 加功能的扩展包。斜杠命令（slash command）是在对话框里以 / 开头的快捷指令。子代理（subagent）是替主对话单独干活的小助手。审查门（review gate）是 Codex 每次在 Claude 想收工时检查一遍，有问题就拦下的开关。
原文例子：先让 Claude 写改动，再运行 /codex:review --background，之后用 /codex:status 看进度，用 /codex:result 看结果。
先把话说全：
原文说所有内容对照插件的 README，在 2026 年 11 月核对过。
需要 ChatGPT 订阅（免费版也算）或 OpenAI API key，需要 Node.js 18.18 或更高，需要 Codex CLI。
两条审查命令是只读的，但 /codex:rescue 会真改文件，要像看别的 AI 改动一样看 diff。
一、第一步：四条命令安装
在 Claude Code 里依次输入：
/plugin marketplace add openai/codex-plugin-cc
/plugin install codex 的 openai-codex 市场版
/reload-plugins
/codex:setup
/codex:setup 会检查 Codex 装没装好；npm 可用时它能提示帮你安装。想自己装，运行 npm install -g openai 斜杠 codex 这个包（官方包名 openai/codex，前面带 at 符号）。
如果装了但没登录，在 Claude Code 里用感叹号前缀运行：!codex login。装好后斜杠菜单里会出现 /codex: 开头的命令，/agents 里会多一个 codex:codex-rescue 子代理。
二、第二步：认识八条命令
/codex:review：对未提交的改动做只读审查，加 --base 分支名可以审整条分支。
/codex:adversarial-review：只读审查，但会质疑你的设计选择，还能接一段关注点文字。
/codex:rescue：通过 codex:codex-rescue 子代理把任务交给 Codex。
/codex:transfer：把当前 Claude Code 会话变成一个 Codex 线程，并打印 codex resume 命令。
/codex:status：看本仓库正在跑和最近的 Codex 任务。
/codex:result：看已完成任务的输出。
/codex:cancel：取消后台任务。
/codex:setup：检查安装和登录，也用来开关审查门。
status、result、cancel 都可以带任务编号，多个任务同时跑时指定其中一个。
三、第三步：跑一次 Codex 审查
Claude 改完后，运行 /codex:review，Codex 只读审查未提交的改动，不会改任何文件。README 建议的第一次运行：
/codex:review --background
/codex:status
/codex:result
没写参数就审未提交改动；加 --base main 审整条分支对比 main。--wait 留在前台等，--background 立刻放回后台，大审查建议后台。
想问设计问题，用 /codex:adversarial-review，后面接文字：
/codex:adversarial-review --base main challenge whether this was the right caching and retry design
原文的理由：第二个模型和第一个错的方式不一样，写代码的模型自己审，容易重复自己的假设。审查结果你自己也要读，不要照单全收。
四、第四步：把任务交给 Codex
输入 /codex:rescue 加任务。适合 Claude 一直绕不出来的 bug、想要第二次修复尝试，或者想让 Codex 继续干、Claude 去做别的。
/codex:rescue investigate why the tests started failing
/codex:rescue --resume apply the top fix from the last run
/codex:rescue --background investigate the regression
--resume 接着本仓库最近一次 rescue 线程，--fresh 开新线程，--model 和 --effort 指定这次的模型和推理强度，不写就用 Codex 默认。你也可以直接用大白话让 Claude 把任务委托给 Codex。
五、第五步：审查门，默认别开
开关命令：
/codex:setup --enable-review-gate
/codex:setup --disable-review-gate
它靠 Stop 钩子工作：Claude 每次想结束，Codex 先审一遍，有问题就拦住，Claude 拿到意见去修。README 的警告是：审查门可能让 Claude 和 Codex 陷入长循环，很快耗光额度，只有你打算盯着会话时才开。原文建议默认关着，在提交前自己跑 /codex:review。
六、设置和额度
插件包的是全局 codex 命令，所以你原来的 Codex 设置照样生效：用户级的 codex 配置文件在 home 目录的 .codex 文件夹里，项目级的在项目的 .codex 文件夹里（项目被信任才加载）。例如给一个项目设推理强度：model_reasoning_effort = "high"。README 写明插件用量计入 Codex 的使用限额；API key 也能用，按 token 计费。
七、让两个 AI 共用规则
原文提到：Claude Code 读 CLAUDE 的 md 文件，不读 AGENTS 的 md 文件，官方记忆文档建议让 CLAUDE 的 md 文件导入共用文件，写一行 at 符号加 AGENTS 点 md 即可。
然后在下面再写 Claude 专属的规则。想两个任务同时跑，就给各自一个 git worktree，别写同一批文件。另外原文提醒：老教程里把 Codex 当 MCP 服务器的做法，codex mcp-server 命令已被移除，别再走这条路。
原文：VibeiDE 团队（由 S1哥 编译）。原文末尾有自家桌面应用的推广，这里已删掉。
S1哥观点
这篇最狠的地方，是它把“让另一个模型当裁判”变成了一条命令。以前你要自己复制代码到另一个窗口，现在 /codex:review 一行。
真正的信号是：写的模型和审的模型最好别是同一个。给自己批作业，永远给高分，换个同学改才看得出错。
评论区说一下，你现在是自己审 AI 写的代码，还是让另一个 AI 审？你敢开审查门吗？
收藏版：5 步速查
装四条命令，写完跑 /codex:review，卡住用 /codex:rescue，审查门默认关，额度算 Codex 的。
你卡在第几步？同系列前几篇在我主页。
