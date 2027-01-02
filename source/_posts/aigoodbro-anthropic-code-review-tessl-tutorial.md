---
title: "让AI审代码真正可信！Anthropic官方Code Review搭法与Tessl契约验证4步实战教程"
date: 2026-12-31 10:09:00
kind: repost
categories:
  - 转载
tags:
  - "AI编程"
  - "Code Review"
  - "Anthropic"
author: "路飞拉长上下文 (@Aigoodbro)"
source_name: "X"
original_url: https://x.com/Aigoodbro/status/2133478734057623769
original_title: "让AI审代码真正可信！Anthropic官方Code Review搭法与Tessl契约验证4步实战教程"
canonical_original: true
audio: /uploads/aigoodbro-anthropic-code-review-tessl-tutorial/audio.mp3
audio_mode: podcast
audio_duration: "06:26"
---

> 原作者：路飞拉长上下文 (@Aigoodbro)｜原文：<https://x.com/Aigoodbro/status/2133478734057623769>（2026-12-17）

- 作者：AiGoodBro
- 摘要：AI写代码怕偷偷埋雷？手把手拆解Anthropic官方Finder+Verifier审码搭法、主分支REVIEW.md配置与Tessl契约验证4步实战，附分账函数避坑演示！

用 AI 写代码越来越爽，但提交代码时最让人心里发虚的两件事就是：AI 偷偷改坏角落逻辑却没报错，以及每次一改就是几千行 Diff，人工根本看不过来。

最近 Anthropic Code Review 团队公开了内部把误报率压到极低的可信搭法，同时 Tessl 推出的验证感知开发（Verification-Aware Development）工作流也在工程圈火出圈——核心思路只有一句话：让确定性验证器审实现，让人只审精简契约。今天一篇写成可直接抄作业的 4 步实操教程！

一、先懂核心原理：Anthropic 如何让 AI 审代码真正可信？

Anthropic Code Review 团队负责人 Morgan 与 Qing 复盘了一个真实痛点：随着内部 AI 编程普及，团队每天代码改动量冲破 30,000 处。早期的 AI 审查机器人一上线就疯狂挑缩进、命名风格这类无关痛痒的小毛病，工程师很快看腻，干脆直接无视全部评论。

为了让团队真正愿意照着改，他们把核心架构改成了三步：

1. 用真实线上故障 PR 当基准考题：不再凭感觉调提示词，而是用历史上确实引发过线上故障的代码提交来做验收基准，衡量标准只有一个——工程师是否真把建议用起来；最终团队把误报标记率压到了 不到 1%；
2. Finder + Verifier 双层多智能体：
   - Finder 层：多个专项智能体并行扫描 Diff 与周边上下文，专抓逻辑缺陷、安全漏洞与边界回归；
   - Verifier 层：独立核验环节逐条核对真实代码行为，把大模型臆想出来的假报警直接拦截在发布之前，同时单轮只聚焦新改动，避免来回扯皮跑偏；
3. 坦诚兜底边界：Anthropic 官方也明确提醒，AI 审查依然可能漏掉复杂的安全漏洞与隐蔽业务缺陷，高风险代码不能完全省掉人工与确定性验证兜底。

二、手把手第 1 步：配好根目录专用 `REVIEW.md`（并锁死主分支）

很多团队踩的第一个坑，是把代码审查规则全都混写进 `CLAUDE.md`。日常写代码看的是 `CLAUDE.md`，而代码审查规则建议单独放在仓库根目录的 `REVIEW.md` 中，按四块写清楚：

# Code Review Standards

What counts as Important
- 账单、分账、权限校验等核心业务逻辑错误
- 新增接口缺失鉴权、异步竞态或未捕获异常

Always Check
- 严禁硬编码密钥或敏感数据漏进日志
- 新增公开函数与边界条件必须有清晰校验

Skip
- 跳过缩进、尾逗号等格式问题（交给 Prettier / ESLint）
- 跳过 dist / vendor 与自动生成迁移文件

Nit Limits
- 每次审查的轻量风格建议上限设为 5 条

最关键的安全细节：无论托管式审查还是本地 `/code-review` 命令，都会强制从代码库默认主分支（如 `main`）读取 `REVIEW.md`，而不是从当前待审 PR 分支读取——防止提交代码的人顺手在自己的分支里改掉规则给自己放水。子目录里也可以放 `REVIEW.md`，但只允许加严规则，不允许放宽。

三、手把手第 2 步：接入 Tessl 验证感知开发与现成 Skill

Tessl 联合创始人 Fernanda Graciolli 与 Nada Amin 指出了传统“多模型互审”的根本盲区：程序跑通不崩溃，不等于逻辑符合意图；让第二个大模型再审一遍，依然是同一套概率猜测，错误一旦写进上下文就会持续污染后续回合。

正确的分工是：把 Agent 生成的实现只当“候选版”，由机械验证器逐条检查契约，人类工程师只审几行意图契约。

这套流程已经被官方打包成可直接装进编码智能体的技能包，在终端直接执行：

npx tessl i ainativedev/aidevcon-2026-nyc

或者使用 `tessl install ainativedev/aidevcon-2026-nyc` 一步加载到你的项目上下文中。

四、手把手第 3–4 步：纯函数核心隔离 + `splitBill` 分账契约实战

把验证感知开发落进日常代码，只做两件事：

第 3 步：契约先行，纯函数核心与副作用层分离

- 先写前置/后置条件与不变量：动笔写实现前，先声明调用方必须满足什么（`//@ requires`）以及函数结果必须保证什么（`//@ ensures`）；
- 纯函数核心 + 薄副作用外壳：把算钱、权限、状态流转全部抽成不碰 UI、网络和数据库的纯函数；外部动作封成待检指令数据，并在未验证入口进入核心前加上运行时边界校验。

第 4 步：真实分账函数 `splitBill` 演练（零丢钱 + 防负数）

来看文章里最经典的分账函数示例——把总金额（单位：分）分给多个人：

export interface Split {
  each: number;
  last: number;
}

//@ verify
export function splitBill(total: number, people: number): Split {
  //@ requires total >= 0
  //@ requires people >= 1
  //@ ensures \result.each * (people - 1) + \result.last === total
  //@ ensures \result.last >= 0
  //@ ensures \result.each >= 0

  // 翻车 1：只写向下取整不处理余数 -> 10 分给 3 人变成 3+3+3 = 9，悄悄丢 1 分！
  // 翻车 2：改写 Math.ceil 向上取整 -> 5 分给 4 人算出 each=2, last=-1，直接变负数！
  // 通过验证版本：向下取整 + 末位承接余数
  const each = Math.floor(total / people);
  const last = total - each * (people - 1);
  return { each, last };
}

通过单元测试、属性测试或 LemmaScript（把 TypeScript 注释契约直译给 Dafny 做形式化证明且零运行时开销），只要出现 `[3, 3, 3] = 9` 丢钱或 `last = -1` 负数，验证器立刻把精确反例打回给 Agent 自修，人连一行错误实现都不用看。

五、4 大避坑清单与落地速查表

| 落地步骤 | 核心动作 | 必须避开的坑 |
|---|---|---|
| 1. 立规矩 | 根目录建 `REVIEW.md` 并锁主分支 | 别把格式废话塞进 AI 审查；别让 PR 分支覆盖审查规则 |
| 2. 装流程 | 接入 Tessl 契约验证技能包 | 别只用另一个大模型口头复核代替确定性机械验证 |
| 3. 切架构 | 纯函数核心与 UI/DB 副作用分离 | 别让未校验的外部入参直接绕过前置条件 |
| 4. 护契约 | 冻结“金额守恒”等核心不变量 | 严禁 Agent 为凑过测试擅自放宽契约；高危漏洞仍需人工兜底 |

写在最后

把 主分支锁定的 `REVIEW.md`（Finder + Verifier 压低误报） 和 Tessl 契约验证（纯函数核 + 机械打回 + 冻结不变量） 接在一起，AI 写代码才能真正从“写得快但心慌”进化成“跑得快又放心”。

你平时在项目里最常被 AI 坑到哪类隐蔽 Bug？欢迎在评论区交流！

AiGoodBro整理
