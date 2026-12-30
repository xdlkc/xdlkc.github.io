---
title: "Blender + MAGI-2：低成本 AIGC 电影级视频工作流深度拆解"
date: 2026-11-26 08:31:29
kind: repost
categories:
  - 转载
tags:
  - "AI"
  - "视频制作"
  - "Blender"
  - "工作流"
author: "Sac"
source_name: "X"
original_url: https://x.com/Saccc_c/status/2125749247203275000
original_title: "Blender + MAGI-2：低成本 AIGC 电影级视频工作流深度拆解"
canonical_original: true
cover: /uploads/saccc-blender-magi2-aigc-video-workflow/media-01.jpg
audio: /uploads/saccc-blender-magi2-aigc-video-workflow/audio.mp3
audio_mode: podcast
audio_duration: "07:36"
---
![](/uploads/saccc-blender-magi2-aigc-video-workflow/media-01.jpg)

这篇推文我将深度拆解 Blender + MAGI -2 的工作流，毋庸置疑，这绝对是现在做 AIGC 视频的最便宜以及最佳工作流

下面视频就是通过次此工作流完成的视频，这个 15s 1080p 的赛车电影视频成本不到 1.2 美元，学会此工作流，现在你也可以低成本做出属于你的 AI 电影大片和 AI 短剧

深度拆解此工作流：

1、先在 Higgsfield 生成场景图片，再根据参考图使用 Agent 调用 blender cli 对场景进行搭建，在生成图片的时候，可以尽量生成多视图，这样 Blender 中的建模会更加准确

2、场景建模完成后，我们就可以往其中加入人物模型，人物模型不需要特别精细，用简单的圆柱体即可，重要的是规定好运动规律和运镜规则

完成人物和场景搭建后，已经可以在 blender 中对我们的视频进行预演，具体可以参考下面视频的第一个白模视频

3、最后将人物和场景参考图上传至 Higgsfield ，或者直接在 Agent 中调用 Higgsfield API ,参考参考图和 Blender 白模，就可以完成我们的成片了

这就是这套工作流的详细教程，希望能对大家有所帮助 ❤️
