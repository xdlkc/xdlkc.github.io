---
title: "I* 中的隐私账户抽象（EIP-8288）"
date: "2026-12-22 22:33:28"
updated: "2026-12-22 22:33:28"
permalink: 2026/12/22/vitalik-private-account-abstraction-eip-8288/
description: "中文翻译。原作者 vitalik.eth。原文：https://x.com/VitalikButerin/status/2135383223748407527"
tags:
  - "中文翻译"
  - "以太坊"
  - "加密与隐私"
  - "Vitalik Buterin"
categories:
  - 翻译
audio: /uploads/vitalik-private-account-abstraction-eip-8288/audio.mp3
audio_mode: podcast
audio_duration: "06:09"
---
中文翻译｜原作者 [vitalik.eth](https://x.com/VitalikButerin)

原文：<https://x.com/VitalikButerin/status/2135383223748407527>

隐私账户抽象将在 I* 中成为可能（待 EIP-8288 落地时）。

https://ethresear.ch/t/private-account-abstraction/26517

位于单一位置的一套策略，即可控制你所有的以太坊账户与（兼容的）隐私协议票据——因此，举例来说，你可以用自己的主多签来控制你所有的 Tornado/PP/RG 票据（如果这些协议实现兼容），并且只需一次操作即可更换名下所有资产的密钥，而这一切都不会将你的账户和票据相互关联起来。

同时兼顾强大的隐私性、安全性与用户体验——当然，这一切都只需极低的 Gas 成本，且支持 PQAI。

编写中的 ERC 草案：

https://github.com/ethereum/ERCs/pull/2413

（与 @ncsgy 合作）

![配图 1](/uploads/vitalik-private-account-abstraction-eip-8288/img-01.jpg)
