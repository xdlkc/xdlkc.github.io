---
title: "Hugging Face 推出容器功能（OCI 与 Docker 镜像）"
date: "2026-12-04 23:49:29"
updated: "2026-12-04 23:49:29"
permalink: 2026/12/04/huggingface-launch-containers-oci-docker/
description: "中文翻译。原作者 Hugging Face。原文：https://x.com/huggingface/status/2128879369602867696"
tags:
  - "中文翻译"
  - "AI"
  - "Hugging Face"
  - "基础设施"
categories:
  - 翻译
audio: /uploads/huggingface-launch-containers-oci-docker/audio.mp3
audio_mode: podcast
audio_duration: "07:42"
---
中文翻译｜原作者 [Hugging Face](https://x.com/huggingface)

原文：<https://x.com/huggingface/status/2128879369602867696>

今天，我们正式推出容器功能 📦

将 OCI 与 Docker 镜像直接与你的模型、数据集和 Spaces 放在一起，共享相同的组织权限、Token 和存储空间，无需单独的镜像仓库。

借助 Xet 与 hf containers，针对庞大推理镜像的微小改动可在数据块（chunk）级别实现去重，因此你只需推送变更部分。⚡️

通过 HF CDN 分发，支持多连接拉取、自动清理未打标签的镜像，并完全兼容 Docker、Kubernetes、GitHub Actions OIDC 以及标准 OCI 工具。

了解更多详情，请访问 https://huggingface.co/docs/hub/containers

![配图 1](/uploads/huggingface-launch-containers-oci-docker/img-01.jpg)
