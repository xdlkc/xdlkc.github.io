---
title: "比特币密码学升级设计"
date: "2026-12-08 06:56:34"
updated: "2026-12-08 15:22:00"
permalink: 2026/12/08/bitcoin-cryptography-upgrade/
description: "中文翻译。原作者 AntoineP。原文：https://delvingbitcoin.org/t/design-for-a-bitcoin-cryptography-upgrade/3338"
tags:
  - 中文翻译
  - AntoineP
  - Bitcoin
  - Delving Bitcoin
categories:
  - 翻译
audio: /uploads/bitcoin-cryptography-upgrade/audio.mp3
audio_mode: podcast
audio_duration: "07:11"
---

中文翻译｜原作者 AntoineP

原文：<https://delvingbitcoin.org/t/design-for-a-bitcoin-cryptography-upgrade/3338>

Andrew、Cory、Greg、Jonas、Matt、Michael、Murch、Pieter、Tim 和我一直在密切合作，旨在为应对近期[声称的密码分析突破](https://www.anthropic.com/news/joint-statement-cryptography)的提案编写 BIP 草案（及代码）。我们希望沿着这一思路分享一份具体的高层设计方案。

比特币在诞生之初建立在一组密码学假设之上，至今从未移除过其中任何一项。如今，人们对其中一项假设——secp256k1 的 ECDLP（椭圆曲线离散对数问题）——的信心似乎正在动摇，这可能会削弱比特币的价值主张。为应对这一问题，我们提出了一种转向更保守密码学假设的方案。

我们并非唯一致力于此的团队。基于过去几年面向实用化后量子（PQ）密码学假设迁移的研究与开发，技术社区中的许多人一直在探讨合适的应对方案，而且似乎正趋向于相似的思路。例如可以参见 Laolu 最近在邮件列表上发布的[帖子](https://gnusha.org/pi/bitcoindev/CAO3Pvs_sXvnAVzVbzUmhFggqbYe6jcc571g=YVacoKiDxAqPXQ@mail.gmail.com/)，以及专家们在社交网络上的大量讨论。

因此，我们提议采用一种由类 Tapscript 脚本构成的默克尔树（类似 P2MR），以 [SHRINCS](https://github.com/SHRINCS/shrincs-bip/blob/f6ec72bce4835a4b881a759c464c34c1aeb6d7a8/SHRINCS.md) 作为基石，并提供 P-521（secp521r1）选项以降低采用门槛。

SHRINCS 旨在成为比特币签名安全性的永久基石。在椭圆曲线依然安全的时期内，P-521 将作为其补充：它使我们能够保留许多人所依赖的椭圆曲线特性，例如小体积签名、同态密钥派生（BIP32 xpub 及相关方案），并受益于社区 15 年以上基于椭圆曲线进行构建的经验。

这一组合既解决了当前对 256 位椭圆曲线安全性的紧迫担忧，又在面对未来密码分析进展以及具有密码学意义的量子计算机出现时，为比特币的长期安全性提供了保守的基础。这也与[美国政府的安全建议](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF)以及 [Google](https://blog.google/security/keeping-https-connections-safe-in-chrome)、[Microsoft](https://blogs.windows.com/msedgedev/2026/12/04/post-quantum-certificate-changes-coming-to-microsoft-edge) 和 [OpenSSH](https://github.com/openssh/openssh-portable/commit/5b63da24d393ec5f08ec4371e09b692fc86587a8) 采取的行动保持一致。

### 详情

我们提议引入一种承诺于脚本默克尔树根部的输出类型（类似 P2MR），提供两种不同的叶子版本。第一种叶子版本（PQC 叶子）中的签名为 SHRINCS，或 SHRINCS+P-521 混合签名。第二种叶子版本（ECC 叶子）中的签名为 P-521。如果/当仅由 P-521 保护的资金面临迫在眉睫的被盗风险时，ECC 叶子可能会在后续的软分叉中被禁用，且这一预期通过 [Tripwire](https://gnusha.org/pi/bitcoindev/td8wPWxRVg0rQIdP41uibTvWuIoCvGYpvfX022TaDurf-qu1TMm1TmWogw-JTs4C7Mt-97cvJCBW66z4g-Vc2fsSoo-Qxfm8Lcnd384Uink=@wuille.net/) 机制确立下来，用于禁用该叶子版本。因此，钱包必须提供一个 SHRINCS 花费路径，以防在部署该软分叉或 Tripwire 被触发时资金变得无法花费。

![截图文字中译](/uploads/bitcoin-cryptography-upgrade/01-diagram-zh.png)

### 设计原理

**为什么选择 P-521？**

P-521 是最大的标准化素数域椭圆曲线。使用标准化曲线可以降低迁移阻力，这对迁移成功至关重要。[近期的发现](https://www.anthropic.com/research/ecdsa-curve-origins)揭示了该曲线参数的来源，使得它们极不可能被故意植入弱点。

**为什么不改用 P-384？**

一旦被依赖，从比特币中移除安全假设会非常困难。我们宁愿偏向保守以求稳妥，从而降低短期内再次迁移的可能性。鉴于近期对椭圆曲线密码学安全性的担忧，我们认为 P-521 提供的额外安全边际是有充分理由的。

**为什么不把 P-384 作为额外选项？**

既然已经有 P-521 可用，我们认为同时支持 P-384 所带来的好处不足以抵消其增加的复杂度以及协调其最终禁用的潜在成本。

**为什么要为 P-521 花费路径添加 Tripwire / 禁用预期？**

这是一次向新密码学的迁移尝试，但在当前环境下我们不能假设这会是最后一次，因为 P-521 未来仍可能面临 CRQC（具有密码学意义的量子计算机）或经典密码分析突破的威胁。然而，我们有机会让未来的升级没那么痛苦。通过确立所有 P-521 的使用都附带一个紧急 SHRINCS 分支的预期，我们的目标是让未来的比特币生态拥有在不造成资产没收的前提下禁用 P-521 叶子的选项。

[Tripwire](https://gnusha.org/pi/bitcoindev/td8wPWxRVg0rQIdP41uibTvWuIoCvGYpvfX022TaDurf-qu1TMm1TmWogw-JTs4C7Mt-97cvJCBW66z4g-Vc2fsSoo-Qxfm8Lcnd384Uink=@wuille.net/) 是将这种预期写入共识规则的一种方式，从而在“一旦发生密码学破解就会禁用 P-521”这一点上不留任何歧义。它并非一种安全机制，因为它只能由善意的 ECDLP 破解者触发。相反，它是一种博弈论机制，旨在激励能够让未来升级更加顺畅的使用方式。

**在这个新输出类型中支持禁用 P-521，是否意味着你们支持对现有输出类型全面禁用 ECC？**

不是，我们认为这是两件不相关的事。这项工作专注于且仅限于提供一种新的安全输出类型。作为一个团队，我们不对“冻结”或销毁脆弱币种这一正交问题表明立场。

**为什么要在 SHRINCS 叶子中添加混合选项？**

虽然我们对 SHRINCS 背后的安全假设非常有信心，但钱包实现中的问题仍令人担忧。我们提议在较短时间表内采用该方案并不能缓解这一顾虑，在有状态使用的情况下尤其如此。因此，我们建议让各实现能够选择使用 P-521 椭圆曲线逻辑作为额外保障，因为它与当今的密码学实现要相似得多。

**为什么要将 P-521 花费路径作为单独的叶子添加？**

当禁用 EC 在整个脚本叶子层级而非单个操作码层级上生效时，其语义要容易推理得多。更多细节请参见昨天关于该主题的[帖子](https://delvingbitcoin.org/t/separate-leaf-types-for-ecc-and-pqc-scripts/3288)。

**为什么不包含 secp256k1？**

我们中有几人此前曾主张采用一种保留 secp256k1 花费路径的后量子迁移输出类型，以便在 CRQC 威胁真正到来时将其禁用。

当时的理由是，允许用户保留现有的基于 ECC 的工作流，同时以静态 SHRINCS 密钥作为备份，从而降低迁移难度。在当时，禁用新输出类型中纯 ECC 花费路径被视为遥远而不确定的前景。这一思路也建立在迁移输出类型获得广泛采用的前提之上。

但在本提案旨在应对的“secp256k1 安全性因经典密码分析而被削弱”的情境下，这一理由已不再成立。secp256k1 花费路径可能在其引入后不久就需要被禁用，从而制造混乱、增加出错风险并使 ECC 禁用流程复杂化。

P-521 花费路径保留了最初希望通过 secp256k1 获得的大部分优势：用户可以保留基于 ECC 的工作流，并以静态 SHRINCS 密钥作为备份。

**为什么不采用 ML-DSA 或其他标准化后量子密码学？**

近期基于格的密码学领域出现的突破，以及其他非基于哈希的后量子密码系统相对年轻的现状，引发了一些担忧：我们今天选定的具体参数未来可能不再被认为安全。尽管我们认为未来在比特币中增加其他后量子密码系统很可能是合理的，但在今天——尤其是紧迫的时间表下——挑选一个预期能在遥远未来依然安全的系统及其参数，显得并不现实。

**为什么选择 SHRINCS？**

SHRINCS 是基于哈希的：它的设计使其安全性仅依赖于 SHA256，而比特币已经在根本层面上依赖 SHA256。它生成的签名最大为 5,777 字节，相比之下 SLH-DSA-SHA2-128s 为 7,856 字节。该路径的签名与验证符合 FIPS 205 标准化算法，使后量子 HSM 能够签署比特币交易。能够可靠管理状态的签名者可以使用一种优化的签名路径，生成小至 548 字节的签名。

**为什么采用 P2MR 构造而非 Taproot 构造？**

隔离见证（SegWit）的设计禁止非隔离见证输出携带见证数据，且见证程序长度被限制在 40 字节以内。由于我们不打算在此输出类型中提供 secp256k1 签名，Taproot 构造并不可行。使用更长的见证程序将需要硬分叉，或引入新的类隔离见证软分叉，包括新的 wtxid 格式、新的 P2P 消息、交易序列化格式等。
