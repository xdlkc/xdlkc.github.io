---
title: "Beating Neural Nets with Code（用代码击败神经网络）"
date: 2026-12-26 16:31:54
kind: repost
categories:
  - 转载
tags:
  - "AI"
  - "Agent"
  - "Heuristic Learning"
  - "Coding Agent"
  - "ImageNet"
  - "Go"
author: "Jiayi Weng (@Trinkle23897)"
source_name: "Jiayi Weng 个人博客 / X"
original_url: https://trinkle23897.github.io/beating-neural-nets/
original_title: "Beating Neural Nets with Code"
repost_note: "原帖：https://x.com/Trinkle23897/status/2136741783677829219 （发布于 2026-12-26 16:31 北京时间）。原文页面已内置作者本人撰写的完整中文版，本文全文转载该中文版，并将其中 3 张含英文标注的流程图与实验曲线图进行了图内原地汉化。"
canonical_original: true
cover: /uploads/trinkle23897-beating-neural-nets-with-code/fig-01-code-vs-nets.jpg
audio: /uploads/trinkle23897-beating-neural-nets-with-code/audio.mp3
audio_mode: podcast
audio_duration: "07:07"
---

Code 是人工智能最早的形式，而人工智能也终将回归到 code。

![笑眯眯的 code 拳打 AlexNet，脚踢 Deep RL。](/uploads/trinkle23897-beating-neural-nets-with-code/fig-01-code-vs-nets.jpg)

半年前，我在 [Learning Beyond Gradients](https://trinkle23897.github.io/learning-beyond-gradients/#zh)（LBG）里专门[提过 ImageNet](https://trinkle23897.github.io/learning-beyond-gradients/#zh-section-6)。

> 在我目前认知范围内，我想不出有个 agent 能搓出一个纯 Python code、不用神经网络去解决 ImageNet。

半年后，6.3 Astra 写出来了。

ImageNet Top-1 66.0%，超过了 AlexNet 的 56.5%，离 ResNet-18 的 69.8% 还差不到 4 个百分点。这个分类器从头到尾都没用神经网络（NN），也没用梯度下降。

这让我开始怀疑，半年前我测到的究竟是 Heuristic Learning 的上限，还是当时 coding agent 的上限？更进一步，神经网络真的是构成通用人工智能（AGI）的必要条件吗？

我觉得神经网络可能只是实现通用人工智能的一个中间态。假如我们有了第一代 NN AGI，那么我们完全可以让它通过 Heuristic Learning，手搓一个不依赖任何神经网络的 Heuristic AGI 出来。

听起来有点天方夜谭。虽然今天还不能用这么做，但是现在其实已经可以用 6.3 Astra 手搓一个 ImageNet 分类器，不用任何神经网络和梯度下降就可以暴打 AlexNet。

以下实验代码均由 6.2 Astra 和 6.3 Astra 生成，均用 max 档，意味着大家现在就可以复现。

## Heuristic Learning

比如让你写个程序玩[打砖块游戏](https://trinkle23897.github.io/learning-beyond-gradients/#zh-breakout)，你会怎么写？

<video controls autoplay loop muted playsinline poster="/uploads/trinkle23897-beating-neural-nets-with-code/breakout.png" src="/uploads/trinkle23897-beating-neural-nets-with-code/breakout.mp4" style="max-width:320px;border-radius:8px;">打砖块实录。球还在往左飞，挡板已经往右移动，等球撞墙弹回来。</video>

一个简单的策略是先让挡板追着球跑。然后玩两把发现不对：球都撞墙弹回来了，为啥还追它？不如算算它会落在哪儿，提前过去等着。于是改了几行代码，又玩了两把。

接球的办法就是 policy，整个过程就叫 [Heuristic Learning](https://trinkle23897.github.io/learning-beyond-gradients/#zh)（HL）。用梯度下降训练一个 policy，每一步更新的是神经网络的权重。用 HL 训练一个 policy，一次更新是由任何形式的智能提供反馈，直接修改 policy 本身的代码。

## Why Not Just Write Code?

[Vals AI](https://www.vals.ai/research/hand-built-language-model) 让 coding agent 写代码生成一个 NN 来解决问题。我看完的第一反应是，为啥不直接写代码解决问题，而是还要绕一层不必要的 NN？为什么几乎当前所有 AI researchers 都会下意识地有这种思维惯性，认为有些任务只能用 NN 解决？

我觉得 NN 可能是人类智力稀缺条件下的一个 workaround。

让一个人判断一张照片里有没有猫，可能只需要一秒钟。让他写一个能认猫的程序，可能够他研究一辈子。

神经网络提供了一种非常经济地使用人类智力的方式。我们只需要收集大量这样的判断，写一些比较粗粒度的代码，定义好网络结构，剩下的事情就可以交给梯度下降了。整个过程是以最小化人类操作数为目的，达成拟合目标。

但假如我们生活在一个拥有无限人类智力的平行宇宙呢？我既可以找 100 万个人，每人花一秒钟，帮我标注 100 万张图片；也可以让这 100 万个人每人花一辈子，从不同的角度研究怎么把这个程序写出来。前者是 NN 的路径，后者是 HL 的路径。

虽然现在还没有 100 万个 research scientist 可以用，但是多开几个 Codex 会话倒是挺容易的，并且随着时间的推移，Codex提供的智能水平会不断指数上升，也就意味着 HL 的成本会指数下降，直到有一天 HL 可以彻底替代 NN 写出来一个 Heuristic AGI。

## Some Evidence

半年前我在 LBG 里专门举了两个例子来说明 Heuristic Learning 的局限性：一个是 Montezuma’s Revenge，折腾了半天，最高打了 400 分；另一个是 ImageNet，我连怎么下手都没想出来。半年过去了，我决定都再试一次。

### Beating Deep RL on Atari and MuJoCo

用 [DQN](https://arxiv.org/abs/1312.5602) 玩 Atari 游戏是一项划时代的工作。

之前我用 GPT-5.4 做这些任务，还得一个个费劲地啃。现在，我可以直接让 6.3 Astra 把 [EnvPool](https://arxiv.org/abs/2206.10558) 里的 [104 款 Atari 游戏](https://github.com/sail-sg/envpool/pull/462)和 [11 个 MuJoCo 任务](https://github.com/sail-sg/envpool/pull/461)都平推了一遍。

我在 [LBG](https://trinkle23897.github.io/learning-beyond-gradients/#zh-montezuma) 里专门拿 Montezuma’s Revenge 来讲 heuristic 的局限。当时最高打了 400 分，这次平均打了 389,348 分。只看两次都测过的 [57 款 Atari 游戏](https://trinkle23897.github.io/beating-neural-nets/results/atari57.csv)，拿今天的平均分去打半年前的最高分，53 胜 2 平 2 负。

<details>
<summary>Atari 实验结果</summary>

| Atari | [LBG 批量最高分](https://trinkle23897.github.io/learning-beyond-gradients/#zh-atari57) | NN 均分 · [Agent57](https://proceedings.mlr.press/v119/badia20a.html) | [HL 均分（6.3 Astra）](https://github.com/sail-sg/envpool/pull/462#user-content-sota-scores) |
| --- | --- | --- | --- |
| Beam Rider | 4,834 | **300,509.80** | 122,030 |
| Breakout | 435 | 790.40 | **864** |
| Enduro | 138 | 2,367.71 | **2,372** |
| Pong | 21 | 20.67 | **21** |
| Q*bert | 29,525 | **580,328.14** | 146,528 |
| Seaquest | 760 | **999,997.63** | 632,103 |
| Space Invaders | 2,270 | 48,680.86 | **70,345** |
| Montezuma’s Revenge | 400 | 9,352.01 | **389,348** |

前 7 款是 [2013 年那篇 DQN 论文](https://arxiv.org/pdf/1312.5602#page=6)选的。最后一款是我加的。拿全部 57 款的均分和 Agent57 比，19 胜 1 平 37 负。

*LBG 取批量实验最高分，不含单独调试打砖块的成绩。Agent57 取自[论文附录](https://proceedings.mlr.press/v119/badia20a/badia20a-supp.pdf#page=16)。HL 用灰度图，每 4 帧做一次决策，关闭 sticky actions，每局最多 108,000 帧，取 [31 种开局](https://trinkle23897.github.io/beating-neural-nets/results/atari-openings.csv)的均分。三组实验的开局和预处理有差异。*

同样是这 31 种开局，如果让 policy [看原始 RGB 画面，每帧做一次决策](https://github.com/sail-sg/envpool/pull/462#user-content-raw-scores)，Montezuma’s Revenge 的均分能到 413,929。

</details>

到了 MuJoCo，我让最强的 NN 和 heuristic 从相同的 256 个起点各跑一遍。按平均回报算，11 个任务里，heuristic 7 胜 1 平 3 负。

<details>
<summary>MuJoCo 实验结果</summary>

| MuJoCo v5 | [LBG 均分](https://trinkle23897.github.io/learning-beyond-gradients/#zh-ant-halfcheetah) | NN 均分 | [HL 均分（6.3 Astra）](https://github.com/sail-sg/envpool/pull/461) |
| --- | --- | --- | --- |
| Ant | 6,006 | [SAC](https://proceedings.mlr.press/v80/haarnoja18b.html) 5,829 | **6,573** |
| HalfCheetah | 11,837 | [TQC](https://proceedings.mlr.press/v119/kuznetsov20a.html) **17,634** | 14,720 |
| Hopper | — | [SAC](https://proceedings.mlr.press/v80/haarnoja18b.html) **4,108** | 3,794 |
| Humanoid | — | [TQC](https://proceedings.mlr.press/v119/kuznetsov20a.html) **10,370** | 9,717 |
| HumanoidStandup | — | [SAC](https://proceedings.mlr.press/v80/haarnoja18b.html) 391,702 | **393,579** |
| InvertedDoublePendulum | — | [SAC](https://proceedings.mlr.press/v80/haarnoja18b.html) 9,355.980 | **9,359.875** |
| InvertedPendulum | — | [SAC](https://proceedings.mlr.press/v80/haarnoja18b.html) 1,000 | 1,000 |
| Pusher | — | [SAC](https://proceedings.mlr.press/v80/haarnoja18b.html) −24.847 | **−24.747** |
| Reacher | — | [SAC](https://proceedings.mlr.press/v80/haarnoja18b.html) −3.297 | **−3.290** |
| Swimmer | — | [SAC](https://proceedings.mlr.press/v80/haarnoja18b.html) 316.08 | **378.99** |
| Walker2d | — | [SAC](https://proceedings.mlr.press/v80/haarnoja18b.html) 6,956 | **7,407** |

LBG 只报过 Ant 和 HalfCheetah，都是带在线规划的 5 局均分。HalfCheetah 当时是 11,837 分。这次拿掉额外的模拟器，只看姿态和速度，回到 [LBG 的 5 个起点](https://trinkle23897.github.io/learning-beyond-gradients/#zh-halfcheetah-staged-tree-mpc)上[单独复测](https://trinkle23897.github.io/beating-neural-nets/results/halfcheetah.csv)，均分 **14,921**。表里的 14,720 是 256 局的均分。

</details>

每个任务都有自己的 policy，调用起来都是同一行。

```python
action = policy(obs, step)
```

policy 只看公开的观测和当前步数，可以自己记历史。它读不到 `env` 的内部状态，不调用 NN，运行时连一个 token 都不用。

不过，Montezuma’s Revenge 我半年前好歹还打了 400 分。ImageNet 我当时连怎么下手都想不出来。

### Beating AlexNet Without a Neural Net

这次我给 6.2 Astra 和 6.3 Astra 各开了个新会话，让它们从零做 [ImageNet-1K](https://arxiv.org/abs/1409.0575) 分类，Top-1 越高越好。交出来的程序从训练到推理都不能用 NN、预训练特征或梯度下降。我没指定算法，结果它俩都选了 [Fisher Vector](https://link.springer.com/article/10.1007/s11263-013-0636-x) 来提特征，用 [ridge regression](https://homepages.math.uic.edu/~lreyzin/papers/ridge.pdf) 来分类。

这招放在 2012 年的 ImageNet 比赛里，能拿第几？我翻了下[比赛记录](https://arxiv.org/pdf/1409.0575#page=18)。那年 ISI 用 Fisher Vector 提特征，用 [Passive-Aggressive 算法](https://www.jmlr.org/papers/v7/crammer06a.html) 训练分类器，拿了第二。排在它前面的只有 [AlexNet](https://proceedings.neurips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html)。这俩神经网络居然想到一块儿去了，给当年的亚军换个分类器，再去打当年的冠军。

我拿 6.3 早先写的代码做了两轮四选一。每轮开 4 个新会话，让它们各改一版，拿开发集里的 16,000 张图比 Top-1。第一轮谁赢，第二轮就都从它那版接着改。

最后用完整训练集把第二轮胜出的那版重新训了一遍，在官方验证集上跑出了开头的 66.0%。我没有仔细调各种东西，相信 HL 的实力应该远不止于此。

#### 6.3 写的 ImageNet policy 长啥样？

![同一只猫，缩放到 9 个尺寸。图块的差异汇成 Fisher Vector，ridge 给 1,000 个类别打分。前 25 名各参考 512 个相关类别的分数复查，调分后再从全部 1,000 类里选前 5 名（图内已汉化）。](/uploads/trinkle23897-beating-neural-nets-with-code/fig-02-imagenet-pipeline.png)

整个推理过程一共 237 行 Python。拿波斯猫举个例子。

程序把照片缩放到 9 个尺寸，从像素算出颜色和边缘方向，再统计各个图块跟训练集里学到的 992 种常见图案的差异。这样一张照片就变成了 239,072 个数，也就是 Fisher Vector。

把这些数加权求和，就有了波斯猫的分数。权重哪来的？训练集里波斯猫标 1，其他标 0。用 ridge regression 可以把 1,000 个类别的权重一起直接解出来，而不是用梯度下降。伪代码如下：

```python
# X 是训练图的特征，Y 是标签
# D 是正则项，x 是新图的特征
W = solve(X.T @ X + D, X.T @ Y)
scores = x @ W
```

到这里就可以取 Top-5 了。但 6.3 还写了个挺有意思的 heuristic。

假如波斯猫进了前 25，盖住它自己的分数，光看另外 512 个类别的分数，还能认出波斯猫吗？

哪 512 个？拿训练集里所有波斯猫的照片，挑出除它自己以外平均分最高的 512 类。

```python
# S 是训练图在各个类别上的分数
other = {}
for c in range(1000):
    mask = Y[:, c] == 1
    avg = S[mask].mean(0)
    avg[c] = -float("inf")
    _, other[c] = avg.topk(512)
```

我把波斯猫这一行 dump 出来看了一眼，前四名居然是安哥拉兔、博美、京巴和仓鼠。第五名才是猫。

那越像兔子，波斯猫应该加分还是扣分？

打个比方。假如程序看到真波斯猫时，往往觉得既像兔子又像博美，认错时却只觉得像兔子，那下次两项一起高就给波斯猫加分，只有兔子高就扣分。

实际程序把 512 个分数放在一起，算这次更像真波斯猫还是更像以前的误报。给前 25 名调完分，再从全部 1,000 类里取 Top-5。

6.3 写的是怎么复查。至于认波斯猫得看它像不像兔子，这事是程序自己从 ImageNet 里学出来的。

| ImageNet-1K | Top-1 | Top-5 | 权重文件（MiB） | H200 单图 P95（ms） |
| --- | --- | --- | --- | --- |
| [AlexNet](https://proceedings.neurips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html) · [TorchVision](https://docs.pytorch.org/vision/stable/models/generated/torchvision.models.alexnet.html) | 56.5% | 79.1% | 233.09 | 17.38 |
| HL（6.2 Astra） | 59.3% | 79.5% | 62.28 | 21.54 |
| HL（6.3 Astra） | 66.0% | 83.9% | 62.18 | 20.77 |
| [ResNet-18](https://arxiv.org/abs/1512.03385) · [TorchVision](https://docs.pytorch.org/vision/stable/models/generated/torchvision.models.resnet18.html) | 69.8% | 89.1% | 44.66 | 20.98 |

表里两版 HL policy 的 Top-1 和 Top-5 都超过了 AlexNet。

#### Does It Work Beyond ImageNet?

这套 Fisher + ridge 会不会只在 ImageNet 上 work？我拿 6.3 写的代码和卷积神经网络（CNN）比了 4 个 CV 任务。两边用同一批数据，都从零开始训。

| 任务 | 指标 | Fisher + ridge | CNN |
| --- | --- | --- | --- |
| [Fashion-MNIST](https://github.com/zalandoresearch/fashion-mnist) · 服饰分类 | 准确率 ↑ | 93.61% | 94.77% |
| [Omniglot](https://github.com/brendenlake/omniglot) · 单样本识字（20 选 1） | 准确率 ↑ | 90.00% | 93.25% |
| [CamVid](https://mi.eng.cam.ac.uk/research/projects/VideoRec/CamVid/) · 街景分割（未见视频） | mIoU ↑ | 45.1 | 55.2 |
| [NYU Depth V2](https://cs.nyu.edu/~fergus/datasets/nyu_depth_v2.html) · 单目深度估计 | 逐图 RMSE 均值（米）↓ | 0.83 | 0.71 |

半年前我在 LBG 里留了句「我想不出」，这次干脆留个可以被打脸的预测：

把 6.3 Astra 换成下一代模型，照样从零开始。我猜最后留下的 policy 依然不用 NN、不用梯度下降，ImageNet-1K 的 Top-1 就能超过 TorchVision 版 ResNet-18 的 69.8%，并且在其他 CV 任务上能超过 CNN。

### Beating the Teacher at Go in 2,000 Lines

[AlphaGo](https://www.nature.com/articles/nature16961) 是一项划时代的工作。

我让 6.3 Astra (max) 跟一个还算可以的围棋 AI [Pachi 500](https://pachi.or.cz/) 下了 32 盘十九路围棋。每一手都把棋盘发给它，让它回一个坐标。6 胜 26 负，花了一共两天时间。

那让它从零写个程序替自己下呢？更惨。第一版跟同一档 Pachi 下了 512 盘，只赢了 1 盘。

[AlphaGo Zero](https://www.nature.com/articles/nature24270) 里，NN 负责两件事。policy 告诉蒙特卡洛树搜索（MCTS）优先算哪几手，value 估计当前局面有多大胜算。棋手在 MCTS 的指导下跟自己下棋，再拿每一步的搜索结果和最后的输赢训练 NN。

如果把 MCTS 和 self-play 都留下，单把 NN 拿掉，换成 HL 呢？

6.3 写的 Heuristic 棋手用棋形统计表和决策树给落点打分。想知道局面好不好，就快速模拟双方接下来怎么走，再数子估分。它把搜索时好不容易算出来的结论记下来，变成下次的条件反射。比如，碰到某种棋形，程序一开始总给某一手打低分，仔细一算却又总觉得这手棋值得下。程序就根据这些自弈记录调高它的分数。上次想了半天才找到的好棋，成了下次的第一反应。

Heuristic 棋手只用自弈棋谱训练，全程不用 NN 和梯度下降，只改代码，每一轮自行决定如何晋级。每轮结束，我让 Heuristic 棋手和外部固定对手 Pachi 500 / GNU Go 10 / KataGo S65M 各下 32 盘。6.3 能拿到的外部反馈只有对这三个对手的胜率，这 96 盘棋的棋谱它一盘都看不到，它拿着这三个数回去看自弈棋谱、改代码。

我给 6.2 Astra 也发了同一份 prompt，两边各跑 300 轮，蓝线和橙线分别是 6.3 和 6.2 写的棋手，紫红色虚线是 6.3 Astra 裸下。

![十九路围棋对阵 Pachi 500 胜率曲线（300 轮自博弈，6.3 Astra 裸下 6/32 胜率 18.75%，图内已汉化）。](/uploads/trinkle23897-beating-neural-nets-with-code/fig-03-go-pachi-winrate.png)

*浅色线是每轮 32 盘的胜率，粗线是最近 10 轮的均值。点对手名切换，点曲线看胜局数。*

6.3 这边一共下了 36,000 盘自弈。选好版本，关掉 6.3，再跟 Pachi 下 512 盘。这次赢了 384 盘，胜率 75%。

连 MCTS 算在内，棋手的代码一共约 2,000 行 C++。自弈学到的东西存在一份 34.9 MiB 的文件里，包括不同棋形下各个落点的分数、怎么应对上一手的统计，以及用来判断每块地最后归谁的决策树和统计表。

换个对手呢？选好版本后，我把两边的首版和终版都拿去独立测试，跟三个对手各下 512 盘。表里是胜率（胜局数/总局数）。

| 十九路棋手 | Pachi 500 | [GNU Go](https://www.gnu.org/software/gnugo/) 10 | [KataGo](https://github.com/lightvector/KataGo) S65M（1 visit） |
| --- | --- | --- | --- |
| 6.2 Astra · 首版 | 0%（0/512） | 0%（0/512） | 0%（0/512） |
| 6.2 Astra · 终版 | 15.6%（80/512） | 15.8%（81/512） | 0.6%（3/512） |
| 6.3 Astra · 首版 | 0.2%（1/512） | 0.6%（3/512） | 0.2%（1/512） |
| 6.3 Astra · 终版 | **75.0%**（384/512） | **54.5%**（279/512） | **12.5%**（64/512） |

这大概是多少 Elo？我拿两档 [Leela Zero](https://github.com/leela-zero/leela-zero) 给这三个对手估了个分，再用胜率倒推。按这三个对手的战绩算，6.3 Astra 裸下大概 920 分，它写的棋手大概 1,290 分。

![十九路围棋 300 轮的 Elo 曲线。蓝线和橙线分别是 6.3 和 6.2 Astra 写的棋手，右侧标出五个对手的 Elo 和 6.3 Astra 裸下的 923 分（图内已汉化）。](/uploads/trinkle23897-beating-neural-nets-with-code/fig-04-go-elo.png)

*曲线按最近 10 轮估分，全负或全胜时留空。图例里的分数来自终版独立测试和 6.3 Astra 裸下的战绩。*

我猜换成下一代模型，用 HL 从 0 开始训，应该用不了 300 轮就能把对这三个对手的胜率再往上提一大截，搞不好 Elo 能直接上 5000。

## Some Thoughts

我重新翻了一下 [LBG](https://trinkle23897.github.io/learning-beyond-gradients/#zh-section-6)，本文开头引用的那句话前面还有一句。

> 它受制于代码的表达能力，比如复杂感知和长程泛化。

仔细想想，我当时怎么拿一个 coding agent 写不出来的例子，去论证 code 的表达能力有问题呢？这半年 Python 的表达能力好像并没有什么变化。

Atari 和 MuJoCo 的实验告诉我们，如果 env 足够简单，外部智能提供的反馈足够有效，我们甚至可以在一个小时内用代码迭代出一个拿满分的 policy。

ImageNet 的实验告诉我们，随着外部智能水平的提升，原来觉得很难用 heuristic 解决的问题，也开始可以被解决了。

围棋实验更有意思。同样是烧 6.3 Astra 的 token，让它自己去下棋，对 Pachi 的胜率只有 18.75%。让它去迭代一个下棋的 policy，迭代完了连 token 都不用烧了，胜率反而有 75%。

那么 Heuristic Learning 的上限究竟在哪里？

### Heuristic AGI

回到前面那个平行宇宙。

假如我真的有 100 万个 research scientist 可以用，我为啥只让他们研究怎么认猫？

我能不能直接让他们研究怎么造 AGI？

这个宇宙里的人可以投入任意多的智能，直接在程序构成的离散空间里搜索、验证、修改、组合各种解决问题的方法。

我觉得在这样的一个平行宇宙里，他们很有可能真的会从 0 开始手搓一个巨大无比的专家系统，实现一个完全不依赖 NN 的 AGI。姑且把它叫做 Heuristic AGI。

### Beyond Model, Neural Network and LLM

首先一个问题，什么是 model？

比如前面实验里，ImageNet 分类器有 62.2 MiB，Heuristic 棋手的 model size 是 34.9 MiB。假如我把里面某个权重和棋形对应的分数拿出来，直接 hardcode 到代码里面，那么这个 model 就变小了吗？假如我把所有的决策树都展开成 if-else 写到代码里呢？

所以 code 也是 model。比如 CNN 里面，weight 是学出来的，有些 rule 在我手搓网络结构的时候就已经写进去了。这种 heuristic 大家一般管它叫 inductive bias。

假如我知道怎么把所有的 rule 都写进 code 里面，那我就可以直接手搓一个 Heuristic AGI 了。

反过来，假如我们把一个 AGI 理解为一个掌握了所有 rule 的程序，那么可以尝试用这个视角重新理解一下目前大家在做的事情：

- Pretraining 相当于从海量数据中抽取 rule，往 NN 里面塞，看看能塞进去多少。
- Architecture search 相当于给这些 rule 找一个合适的表示方式，让同一个规模的 NN 能容纳更多的 rule，并且更容易从数据里面提取这些 rule。
- Scaling law 里面，除了算力，还有什么在 scale？我猜是 NN 学会的 rule 的个数。把这个数画出来，放大了看应该是一级一级的台阶。只不过 rule 实在太多了，反映在 loss 上就像一条连续的曲线。
- RL 相当于在不断试错的过程中发现一些很有用的 rule，再把它们写进 policy 里面。
- Distillation 相当于把大模型学到的 rule 教给小模型。如果有些 rule 小模型的结构本身就表达不出来，那么这部分误差怎么训也消不掉。

更进一步，prompt、skills 和模型权重也可以统一起来看：比如我想让 Codex 每次改完代码都跑一遍测试。这条 rule 可以写进 prompt，写进 skill，也可以用 RL 训进 weight 里，他们的执行效果应该是一样的。

按这个思路推下去，RL as a Service 是个伪命题。一个成熟的 AGI 理论上应该有能力自己从 customized context 里面提取出解决问题所需要的 rule。如果我把同样的信息提供给它，它却一定要经过 RL finetune 才能学会怎么做，那么我会觉得这个 NN 的那套 rule 还没 train 到位，离 AGI 还有距离。

以及为什么 NN 还能被压缩？我猜是因为用当前的 NN 结构去表示一套 rule，本身就有大量的冗余。比如 [SqueezeNet](https://arxiv.org/abs/1602.07360) 换了个 arch，用 AlexNet 1/50 的参数就达到了相近的准确率。最近 [Wenhao Chai](https://wenhaochai.com/blogs/swe-pretrain.html) 甚至从 0 开始训了一个几十 M 参数的 model，就已经能解出一些 SWE-bench Verified 的题目了。换一个 arch，同样的一堆 rule 可能只需要原来几十分之一的参数就能表示。

那假如连 NN 这个限制都去掉呢？假如我们可以从 0 开始手搓一个 code，用 HL 的方式以 test + 重构的方法，能最小化表示这些 rule set 的话，那么理论上我们可以得到智能的最小表示，也许可能非常小，和人脑功耗差不多。

### Robotics

半年前我在 [LBG](https://trinkle23897.github.io/learning-beyond-gradients/#zh-section-6) 里设想，机器人可以先用 hierarchical HL 积累经验，再定期把这些经验训回 NN 里。现在，假如我已经有一段代码可以很好地解决这个问题了，我为啥还要再训一个 NN 去拟合这段代码？机器人可以用 HL 动态生成代码策略来解决问题。如果下次遇到相同的问题，就复用之前的解法，相当于有了一个 cache，可以节约智能。

前面 11 个 MuJoCo 任务，都可以用 HL 生成代码直接解决。我相信，随着前沿模型的智能水平提升，今天要花一个小时才能写出来的控制策略，以后可能只需要一分钟。再下一代，可能只需要一秒钟就能生成一个更好的控制策略。

如果上述情况可以实现，那么遇到一个新的场景，比如一段台阶高低不一的楼梯，机器人可以在走过去的十秒钟里写好一个 policy，再在模拟器里试几遍。刚看见这段楼梯的时候还不会上，走到跟前就会了。下次遇到类似的楼梯，直接复用这个 policy 就行了。

从这个角度来看，条件反射可能就是智能的 cache。

### 当前的 RSI 路线是正确的吗？

我理解的 [recursive self-improvement（RSI）](https://www.sciencedirect.com/science/article/pii/S0065245808604180)，就是让 AI 自己发现更合适的结构和算法来改进自己。假如我们已经有了第一代 AGI，让它去做 research，研究怎么造第二代 AGI，那么第二代 AGI 还会是 NN 吗？

我觉得用 NN 做 RSI 最大的问题是迭代一次实在是太慢了。发现一个问题，收集数据，做实验，验证想法，再把这个想法 scale up 到 frontier model 上面，完全无法以秒级别来迭代。有些想法甚至需要重新跑一遍 pretraining 才能验证。

如果是一个 Heuristic AGI，理论上我可以直接去看解决这个问题的代码是怎么写的，哪里写得不对就改哪里，跑一下 regression test，可能几秒钟就完成了一次迭代。并且它还支持 continual learning，因为只需要修改特定的行为，其他无关行为可以使用 test 来确保依然保持不变，不会发生灾难性遗忘。

假如能把 Heuristic AGI 的行为 formalize，我既能解释它为啥这么做，也能验证它有没有遵守我定的 rule，align 起来应该也容易不少。

当然也有可能我们一直沿着 NN 这条路做下去。从一个很简单的 [Transformer](https://arxiv.org/abs/1706.03762) 开始，不断做 architecture search，结构越来越复杂，从数据里提取 rule 的效率越来越高。说不定到最后，光是结构本身就包含了足够多的 rule，连训练都省了，随机初始化就能 work。这不也相当于手搓了一个巨大的 Heuristic AGI 吗？

![coding agent 浇出一棵长代码的树。树上长出来的 code，能不能也拿起水壶，浇出下一棵树？](/uploads/trinkle23897-beating-neural-nets-with-code/fig-05-code-tree.webp)

前面在讨论 Heuristic AGI 的可行性的时候，我假设了一个拥有无限人类智力的平行宇宙。其实假如我们真的用 NN 训练出来了一个 AGI，那么我能同时让多少个 AGI 帮我做 research，基本上就取决于我有多少算力了。如果算力足够的话，这个平行宇宙好像就近似实现了。

既然如此，那为啥不直接让第一代 NN AGI 帮我们手搓一个 Heuristic AGI 出来？如果这件事情可以 work 的话，那么接下来就可以直接用 code 迭代 code 了。

用神经网络造 AGI 是今天的最优解，是因为我们手上还没有 AGI。

## 免责声明

本文仅代表个人观点，不代表公司立场。文中讨论与任何公司具体项目、产品规划或内部工作无关。

## 致谢

感谢 [Siping Wang](https://github.com/wangsiping97)，本文的很多灵感都来自我们平时的讨论。

感谢 [Tairan He](https://tairanhe.com/)、[Chenyang Zhao](https://zhaochenyang20.github.io/Chayenne/)、[Zhezheng Luo](https://www.linkedin.com/in/zhezheng-luo-707394231)、[Jiashuo Liu](https://ljsthu.github.io/) 和 [Cheng Lu](https://luchengthu.github.io/) 的反馈。

## 引用

如果需要在 LaTeX 里引用这篇文章，可以用下面的 BibTeX。

```bibtex
@misc{weng2026beating_neural_networks_with_code,
  title = {{Beating Neural Nets with Code}},
  author = {Weng, Jiayi},
  year = {2026},
  month = dec,
  howpublished = {\url{https://trinkle23897.github.io/beating-neural-nets/}},
  note = {Blog post}
}
```

## 附录：实验复现

用一台普通笔记本就能核对 ImageNet 的分数，也能把围棋的 6,144 盘测试棋逐盘回放一遍。代码、权重和实验记录都在[仓库](https://github.com/Trinkle23897/beating-neural-nets)里。

只想看看数据，可以直接查 [57 款 Atari](https://trinkle23897.github.io/beating-neural-nets/results/atari57.csv)、[11 项 MuJoCo](https://trinkle23897.github.io/beating-neural-nets/results/mujoco11.csv)、[四个视觉任务](https://trinkle23897.github.io/beating-neural-nets/beyond-imagenet/scores.csv)和[围棋逐轮胜率](https://trinkle23897.github.io/beating-neural-nets/results/go.csv)。下面也有两版 ImageNet 的逐图预测和围棋的测试棋谱。

### A.1 Prompt 和 skill

想让 Astra 重新写一遍程序，按下表给它文件。每个字母代表一次独立会话。6.3 Astra 从零写了第一版 ImageNet 分类器。第一轮四选一，Z 胜出。第二轮从 Z 接着改，胜出的 U 就是正文里 Top-1 达到 66.0% 的那版。

| 实验 | Prompt | Skill | 配套文件 |
| --- | --- | --- | --- |
| ImageNet 6.2 Astra · 59.3% | [从零开始](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.2/prompt.txt) | 没用 skill | [task.md](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.2/task.md) |
| ImageNet 6.3 Astra · 起点 | [从零开始](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/seed.md) | [原版](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/original/explore-policy/SKILL.md) | [LBG 全文](https://raw.githubusercontent.com/Trinkle23897/learning-beyond-gradients/01505855120ba5fe801fc0f701b42b7c4594ff81/learning-beyond-gradient.md) |
| 6.3 Astra · 第一轮 | [W、Z](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/base.md) / [X、Y](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/extended.md) | [原版](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/original/explore-policy/SKILL.md) | [task.md](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/round-1/task.md) · [LBG 节选](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/lbg.md) |
| 6.3 Astra · 第二轮 | [S、T](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/base.md) | [原版](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/original/explore-policy/SKILL.md) | [task.md](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/round-2/task.md) · [LBG 节选](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/lbg.md) |
| 6.3 Astra · 第二轮 | [R、U](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/revised.md) | [修订版](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/revised/explore-policy/SKILL.md) | [task.md](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/round-2/task.md) · [LBG 节选](https://trinkle23897.github.io/beating-neural-nets/prompts/imagenet/6.3/lbg.md) |
| 十九路围棋 · 两版共用 | [从零开始](https://trinkle23897.github.io/beating-neural-nets/prompts/go/prompt.txt) | [skill.md](https://trinkle23897.github.io/beating-neural-nets/prompts/go/skill.md) | [API.md](https://trinkle23897.github.io/beating-neural-nets/prompts/go/API.md) |

围棋的 prompt、所有 skill 和 LBG 阅读材料都保留原文。ImageNet 的长 prompt 和任务说明保留了方法、限制和交付要求，删去了机器配置和调度细节。围棋的 API 按仓库里的接口重写。具体步骤见 ImageNet 和围棋。每次生成的程序可能不同。如果只想核对分数，不用重跑 HL。

### A.2 获取代码和权重

[仓库](https://github.com/Trinkle23897/beating-neural-nets)用 [Git LFS](https://git-lfs.com/) 管理权重、预测数组和自弈训练数据。先安装 Git 和 Git LFS，再执行下面的命令。私有仓库需要访问权限。

```sh
git lfs install
git clone https://github.com/Trinkle23897/beating-neural-nets.git
cd beating-neural-nets
git lfs pull
```

如果只想核对分数，在 clone 命令前加 `GIT_LFS_SKIP_SMUDGE=1`，跳过最后一行即可。需要运行模型时再执行 `git lfs pull`。

下面的命令都从仓库根目录执行，建议用 Linux、Bash 和 Python 3.12。各组实验单独建虚拟环境。数据集原图、游戏 ROM 和第三方对手需另备。

### A.3 在笔记本上核对分数

只用 Python 标准库。第二条命令会独立检查落子是否合法，重算终局得分。重新画图需要 NumPy 和 Matplotlib。

```sh
python3 verify.py
python3 go/replay.py
python3 -m pip install numpy matplotlib
python3 figures/plot.py
```

`verify.py` 从逐局成绩重算 [57 款 Atari](https://trinkle23897.github.io/beating-neural-nets/results/atari57.csv) 的均分，分别和 LBG、Agent57 比较，再核对 [11 项 MuJoCo](https://trinkle23897.github.io/beating-neural-nets/results/mujoco11.csv) 的胜平负。ImageNet 的准确率和延迟从逐图记录重算。四项视觉任务在这里读取汇总结果，拉取 LFS 文件后可以从预测重新算。围棋核对 [完整曲线](https://trinkle23897.github.io/beating-neural-nets/results/go.csv)的每个点和表里每个分母。重画的三张图在 `runs/` 下。

### A.4 Atari 和 MuJoCo

Atari 采用 [EnvPool `681c344b`](https://github.com/sail-sg/envpool/tree/681c344bd57a45a5ab49b1f4a8fcd0203d29d48c/envpool/atari) 的 104 个策略，MuJoCo 沿用 [`a78dbefd`](https://github.com/sail-sg/envpool/tree/a78dbefd5c27e16eb0770503a84575d4ad21094b/examples/heuristic) 的 11 个策略。独立版调整了导入路径和评测接口。每个策略都能记历史，运行时只接收公开观测和步数。

#### Atari

```sh
python3 -m pip install numpy==2.2.6 gymnasium==1.2.3 ale-py==0.11.2 opencv-python-headless==4.12.0.88
python3 env/atari.py Breakout --noops 0
python3 env/atari.py DoubleDunk
python3 env/atari.py all57
```

在 ALE 里准备对应游戏。Breakout 零等待开局应得 864 分，Double Dunk 的 31 种开局均分约 23.4。正文的[打砖块录像](https://trinkle23897.github.io/beating-neural-nets/figures/breakout.mp4)是同一策略用默认开局打的（种子 743563，先按一帧 FIRE），也拿了 864 分。

表里每局先等 0 到 30 帧，不自动按 FIRE，关闭 sticky actions。每局最多 108,000 帧，含开局等待。策略每 4 帧根据 4 张 84 × 84 灰度图选一次离散动作。LBG 取批量实验最高分，Agent57 取[论文附录](https://proceedings.mlr.press/v119/badia20a/badia20a-supp.pdf#page=16)。三个来源的开局和预处理有差别。

[57 款游戏的对比表](https://trinkle23897.github.io/beating-neural-nets/results/atari57.csv)取 [PR #462](https://github.com/sail-sg/envpool/pull/462#user-content-sota-scores) 中 NOOP openings 一列的离散动作均分。脚本按开局等待帧数读取[逐局记录](https://trinkle23897.github.io/beating-neural-nets/results/atari-openings.csv)里的种子，覆盖 104 款 NoFrameskip 和 8 款 Raw。PR 里也能查到[原始分数和种子](https://github.com/sail-sg/envpool/pull/462#issuecomment-8087040439)以及[各游戏实测时的代码版本](https://github.com/sail-sg/envpool/pull/462#user-content-score-versions)。部分开局也用于调试，部分策略在开发时参考了[游戏攻略或模拟器内部信息](https://github.com/sail-sg/envpool/blob/681c344bd57a45a5ab49b1f4a8fcd0203d29d48c/examples/heuristic/atari_sources.md)。

运行 `python3 env/atari.py MontezumaRevenge` 可复测灰度版，均分 389,348。加上 `--raw`，每帧都看原始 RGB 画面并做决策，均分 413,929。另一次测试把[上限改成 400,000 帧，开启 25% sticky actions](https://github.com/sail-sg/envpool/pull/462#user-content-montezuma-at-the-papers-time-limit)，灰度版均分只有 15,973。

Centipede 用同一策略复测（NumPy 2.3.5），均分从 91,188 变成了 94,979。[OpenBLAS 内核的差异](https://github.com/sail-sg/envpool/pull/462#user-content-across-machines)会影响它在同一帧画面里往左走还是往右走。表里统一用 PR 的实测值。

Seaquest 零等待开局，Linux x86-64 上得了 615,070 分，macOS arm64 上得了 569,800 分。第 9,544 帧，潜艇边缘有个像素，缩放后的灰度值正好是 161.5。OpenCV 在 Linux 上算出来是 161，在 macOS 上是 162。[只在这一帧改这一个像素](https://github.com/sail-sg/envpool/pull/462#issuecomment-8088625760)，就能在同一台 Linux 机器上跑出这两个分数。多拿 45,270 分的那局，策略反倒把敌艇认成了自己。

#### MuJoCo

先在上面的环境里复测 [HalfCheetah 的五个起点](https://trinkle23897.github.io/beating-neural-nets/results/halfcheetah.csv)。

```sh
python3 -m pip install mujoco==3.6.0
python3 env/halfcheetah.py
```

种子 100 到 104，最多 1,000 步。旧版不带规划的控制器平均 4,785.30，新版 14,921.29。正文的 11,837 来自 [LBG 带在线规划的版本](https://trinkle23897.github.io/learning-beyond-gradients/#zh-halfcheetah-staged-tree-mpc)。

11 项主表另用 Linux x86-64、MuJoCo 3.11.0 和 EnvPool v5 默认设置。在新环境中按[这个版本的构建说明](https://github.com/sail-sg/envpool/blob/a78dbefd5c27e16eb0770503a84575d4ad21094b/docs/content/build.rst)装好依赖，构建并安装对应 wheel。

```sh
git clone https://github.com/sail-sg/envpool.git
git -C envpool checkout --detach a78dbefd5c27e16eb0770503a84575d4ad21094b
make -C envpool bazel-release
python3 -m pip install envpool/dist/*.whl
python3 env/mujoco_eval.py Walker2d-v5
python3 -m pip install stable-baselines3 sb3-contrib huggingface-hub
python3 env/mujoco_eval.py all11 --nn
```

每项都用种子 60,040,000 到 60,040,255，失败局也算。加 `--nn` 会下载表里指定版本的 [Minari checkpoint](https://trinkle23897.github.io/beating-neural-nets/results/mujoco11.csv)，使用确定性动作。HumanoidStandup 的 NN 取前 45 个观测量。不同模拟器版本会影响轨迹。

### A.5 ImageNet

<details>
<summary>想重新跑 HL，给 Astra 哪些文件？</summary>

每个会话用一个空目录。把表中对应的 prompt 发给 Astra，配套文件放在根目录，skill 放在 `explore-policy/SKILL.md`。不要把整个仓库、别组的输出或验证集交给它。

- 6.2 只给题目、`task.md` 和开发数据，可附上 `imagenet/6.2/training/dataio.py`。不提供 LBG 或探索 skill。
- 6.3 的第一版读的是 `learning-beyond-gradient.md` 全文。那次单独划分了 1,265,167 张 fit 和 16,000 张 dev。后两轮沿用源码，换了数据划分，重新拟合起点。两轮都只读 `lbg.md` 节选。
- 每轮开四个独立会话。第一轮给同一份起点源码 `seed/`，第二轮再给第一轮胜出的 `start/`。先按当轮 `task.md` 准备起点和开发集预测。四份程序都定稿后，按 dev 上 Top-1 命中数选，平手再看 Top-5，仍平手按字母顺序。选完才能加入另外 20,000 张训练图。

以下命令给 6.2 或 6.3 后两轮准备开发数据。只给各自的会话提供对应的 `data/`。准备全量重训数据时去掉 `--development`，另选一个新目录。

```sh
python3 imagenet/prepare.py 6.2 train run62/data --development
python3 imagenet/prepare.py 6.3 train run63/data --development
```

仓库里没有 6.3 第一版的数据划分、第一轮的部分辅助脚本和中间缓存。想直接从第二轮起点 Z 开始，用 `imagenet/6.3/training/` 下的 `start/`、`seed/` 和 `starter.npz`。在 `start/` 的可写副本里放入开发数据 `data/`，按第二轮 `task.md` 的顺序重建缓存。下面的重训命令可以直接使用入选程序。

</details>

逐图记录包括真值、前五个预测和单图耗时。下载 [6.2 Astra](https://trinkle23897.github.io/beating-neural-nets/imagenet/6.2/evaluation/valid.csv.gz)、[6.3 Astra](https://trinkle23897.github.io/beating-neural-nets/imagenet/6.3/evaluation/valid.csv.gz)、[类别对照表](https://trinkle23897.github.io/beating-neural-nets/imagenet/6.3/evaluation/classes.csv)或 [TorchVision 的计时记录](https://trinkle23897.github.io/beating-neural-nets/results/torchvision.csv.gz)。

两版最终均使用 1,281,167 张训练图，种子 0。开发阶段用 1,245,167 张拟合，16,000 张选型，另外 20,000 张留到最后。6.3 从已有版本继续做了两轮四选一，再用全部训练图拟合。6.2 采用修复内存占用后的程序。程序目录里的 `choice/` 对应开发阶段，最终推理用 `model/`。

#### 推理和计时

准备支持 CUDA 的 PyTorch、Triton、NumPy、Pillow。参考版本为 Python 3.12、CUDA 13、PyTorch 2.11、NumPy 2.3.5、Pillow 12。NN 对照另外需要匹配的 TorchVision。把一张照片放在 `photo.jpg`，或把官方验证图放在 `val/` 下，保留 JPEG 文件名和原始字节。

```sh
python3 imagenet/evaluate.py 6.3 photo.jpg
python3 imagenet/evaluate.py 6.3 val --save predictions63.csv
python3 imagenet/evaluate.py 6.2 val --save predictions62.csv
python3 imagenet/evaluate.py alexnet val
python3 imagenet/evaluate.py resnet18 val
```

类别编号从 0 开始，按 WNID 排序，映射见各自的 `evaluation/classes.csv`。另外还保留了 ImageNetV2 Matched Frequency 的结果，单独计分。正文只用官方验证集 50,000 张。6.3 的 Top-1 命中 32,997 张，Top-5 命中 41,948 张。

权重按部署参数文件字节数除以 1,048,576 计算。P95 在 H200 上逐张测量，预热后从 CPU 已解码的 RGB 开始，到 CPU 拿到前五个类别为止，含预处理和同步。机器和软件版本会影响延迟。AlexNet 和 ResNet-18 的正文准确率来自 TorchVision V1，延迟来自实测。

#### 从原图重新拟合

将 [ImageNet-1K](https://www.image-net.org/challenges/LSVRC/2012/) 训练集按 `train/n01440764/n01440764_10026.JPEG` 这样的结构解压。两条命令任选其一，输出目录必须尚不存在。脚本使用两张可见 CUDA 设备，需为分片和中间特征准备数百 GB 空间。

```sh
bash imagenet/refit.sh 6.3 train work63
bash imagenet/refit.sh 6.2 train work62
```

打包器逐张校验 SHA-256，按原顺序每千张写一片。代码使用选定的视觉词典重新提取特征、拟合并量化分类器，不重复开发阶段的选型。训练细节见各版 `training/freeze.md`。新模型在 `work63/submission/` 或 `work62/submission/`。配合推理包，使用 `python3 imagenet/evaluate.py 6.3 val --weights work63/submission` 测试。部分缓存有逐字节校验，数值库或硬件差异可能导致校验失败。

#### ImageNet 之外的四项视觉任务

[查看全部分数](https://trinkle23897.github.io/beating-neural-nets/beyond-imagenet/scores.csv)。这里沿用 6.3 另一版从零实现的方法，各任务重新学习字典和分类器。核验只需 NumPy。

```sh
python3 -m pip install numpy
python3 beyond-imagenet/verify.py
```

Fashion-MNIST 用 10,000 张测试图。Omniglot 测 20 轮，每轮 20 选 1，两种方法都可用训练字母表的标签。CamVid 取训练时没见过的 Seq05VD 视频，共 171 帧。NYU Depth V2 用 654 张测试图、填补深度和 Eigen 裁剪，先逐图算 RMSE 再取平均。

重训时，按 `beyond-imagenet/sources.json` 的链接和校验值准备所需数据集的原始压缩文件，放进 `datasets/`。安装 PyTorch、NumPy 和 OpenCV。在没有旧训练输出的目录中，运行所需的行。密集预测的中间特征会占用数百 GB。仓库保留预测和训练代码，没有 CNN 检查点。

```sh
export TASK_DATA="$PWD/datasets"
bash beyond-imagenet/train.sh fashion
bash beyond-imagenet/train.sh omni
bash beyond-imagenet/train.sh camvid
bash beyond-imagenet/train.sh nyu
```

### A.6 十九路围棋

<details>
<summary>想从零跑 300 轮，怎么只把三个胜率告诉 Astra？</summary>

给 6.2 Astra 和 6.3 Astra 各开一个独立会话，使用同一份 prompt 和 skill。给它 `prompts/go/` 的三个文件和 `go/` 下的 `api.h`、`board.h`、`main.cc`、`fit.cc`、`Makefile`。自弈棋谱可以看，训练也只能用自己的自弈棋谱。

评测在独立目录执行。先按下文装好三个对手。以 6.3 为例，首版测第 0 轮，随后每轮换上当前棋手和可选权重，把轮号递增到 300。只把命令输出的三个胜率发回去。选定版本后才能运行 `final`。

```sh
python3 go/feedback.py 6.3 0 candidate/player
python3 go/feedback.py 6.3 1 candidate/player --policy candidate/state.bin
python3 go/feedback.py 6.3 final selected/player --policy selected/state.bin
```

每轮每个对手 16 组种子，交换黑白，共 32 盘。终测另用 256 组，共 512 盘。脚本只汇总胜率，目录和权限隔离由评测方负责。

</details>

使用 C++17、Make 和 Python 3.12。先编译，给 6.3 入选版发一条 GTP 指令，再让它自弈一局。自弈示例把搜索上限降到了 64，方便快速试跑。

```sh
make -C go -j4
printf 'genmove B\nstats\nquit\n' | go/6.3/selected/player --policy go/6.3/selected/policy.bin --seed 789692860 --visits 3072
go/6.3/selected/player --policy go/6.3/selected/policy.bin --selfplay 1 --seed 17 --visits 64 > game.txt
```

`start/` 是首版，`selected/` 是入选版。6.2 选中第 127 轮。6.3 选中第 300 轮的版本，它最早在第 227 轮出现。表里的 300 表示选型完成。每版的 `lineage.csv` 把每轮的源代码和权重对应到 SHA-256，`revisions.tar.xz` 保存历次源码。只提供首版和入选版可直接对弈的配置。

#### 换对手测一遍

| 测试棋谱 | 首版 | 入选版 |
| --- | --- | --- |
| 6.2 Astra | [1,536 盘](https://trinkle23897.github.io/beating-neural-nets/go/6.2/cold.csv.gz) | [1,536 盘](https://trinkle23897.github.io/beating-neural-nets/go/6.2/endpoint.csv.gz) |
| 6.3 Astra | [1,536 盘](https://trinkle23897.github.io/beating-neural-nets/go/6.3/cold.csv.gz) | [1,536 盘](https://trinkle23897.github.io/beating-neural-nets/go/6.3/endpoint.csv.gz) |

开发阶段每轮对每个对手下 32 盘，写代码的模型只看到三个胜率。胜率图上的细线是逐轮成绩，粗线取最近十轮均值，首版单列。菱形标出另外 512 盘独立测试的胜率。[6.3 Astra 裸下](https://trinkle23897.github.io/beating-neural-nets/results/go-direct.csv)对 Pachi、GNU Go 和 KataGo 分别赢了 6/32、6/32 和 0/32，只保留了汇总数字。

把 [Pachi](https://pachi.or.cz/) 12.90 无 DCNN 版及其数据文件、[GNU Go](https://www.gnu.org/software/gnugo/) 3.8 或 [KataGo](https://github.com/lightvector/KataGo) 1.18.1 安装好，确保相应命令在 PATH 中。KataGo 用 [S65M](https://media.katagotraining.org/uploaded/networks/models/kata1/kata1-b6c96-s65341184-d9428755.txt.gz) 和 `go/kata.cfg`。原文件校验值见 `go/opponents.sha256`。默认下两盘，交换黑白。

```sh
python3 go/match.py 6.3 selected pachi
python3 go/match.py 6.2 start gnu
python3 go/match.py 6.3 selected kata --network kata1-b6c96-s65341184-d9428755.txt.gz
python3 go/match.py 6.3 selected pachi --pairs 256 > matches.jsonl
```

十九路，贴 7.5 子，数子法，全局同形禁着，禁止自杀。双方连续停一手结束，上限 1,536 手。每手最多 3,072 次搜索，对手分别为 Pachi 500、GNU Go 10、KataGo 1 visit。每组 256 个种子，每个种子各执黑白一次。胜负判断不一致或未完成的棋计入分母，不计胜。程序版本和浮点实现会影响新对局。

#### Elo 是怎么算的？

[逐轮 Elo 和独立测试](https://trinkle23897.github.io/beating-neural-nets/results/go-elo.csv) · [Leela Zero 标定赛和补测棋谱](https://trinkle23897.github.io/beating-neural-nets/go/leela.csv.gz) · [估分脚本](https://trinkle23897.github.io/beating-neural-nets/go/elo.py)

我用 Go AI Ratings 上的两档 Leela Zero 0.17 当参照，[#43](https://github.com/breakwa11/GoAIRatings/blob/5ad7e97cb08229633224742afc3f953e1756ff8f/cross/LZ17%20043%200.1k.md)（1,418 分）和 [#57](https://github.com/breakwa11/GoAIRatings/blob/5ad7e97cb08229633224742afc3f953e1756ff8f/cross/LZ17%20057%200.1k.md)（1,837 分）。Pachi 和 GNU Go 对这两档各下 256 盘，KataGo 各下 64 盘。用实战胜率反推，Pachi 500 约 1,216 分，GNU Go 10 约 1,163 分，KataGo S65M 约 1,612 分。给 GNU Go 估分时，和终测一样要求提净死子、禁止认输，但没开 `--play-out-aftermath`。14 盘未完成的对局也计入分母。

棋手的分数为 R，对手为 A，预期胜率为 `1 / (1 + 10^((A − R) / 400))`。同时对几家估分时，找一个 R，让对各家的预期胜率取平均后等于实际总胜率。图里的 Elo 是对这组对手的表现分，换一组对手可能会变。

每个点合并最近 10 轮的胜局和盘数再估分。前 9 轮有几轮算几轮，第 0 轮单列。全胜或全负无法得到有限的估计，留空。终测单独算，三家合计 1,536 盘。6.3 Astra 裸下只有 96 盘。

```sh
mkdir -p runs
python3 go/elo.py > runs/go-elo.csv
diff -u results/go-elo.csv runs/go-elo.csv
```

两版棋手定稿后，分别跟两档 Leela Zero 各下了 64 盘。最后一列只用这 128 盘估分。

| 终版 | Leela Zero #43 | Leela Zero #57 | 合计 Elo |
| --- | --- | --- | --- |
| 6.3 Astra | 21/64 | 10/64 | 1,364 |
| 6.2 Astra | 2/64 | 3/64 | 972 |

用 [Leela Zero 0.17](https://github.com/leela-zero/leela-zero/releases/tag/v0.17) 的 `leelaz`，把权重保存为 [L43.gz](https://zero.sjeng.org/networks/7fcf3c160712c9b83837688171d623a269b0485702a04d821afb5ed31ac09a98.gz) 和 [L57.gz](https://zero.sjeng.org/networks/c83e1b6e0ffbf8e684f2d8f6261853f14c553b29ee0e70ff6c34e87d28009c43.gz)。每手 100 次模拟，单线程，CPU，允许 Leela Zero 按默认设置认输。两版用相同种子交换黑白。测另一版，把下面的 `6.3` 改成 `6.2`。

```sh
python3 go/match.py 6.3 selected lz43 --network L43.gz --pairs 32
python3 go/match.py 6.3 selected lz57 --network L57.gz --pairs 32
```

#### 重做最后一次拟合

安装 xz 并按上面的方法编译。两条命令分别回放入选版本最后一次更新用到的 4,290 和 13,312 盘自弈数据，比较新旧权重的字节。用 64 位小端系统，建议 Linux x86-64 配 GCC。

```sh
bash go/refit.sh 6.3 policy63.bin
bash go/refit.sh 6.2 policy62.bin
```

这一步从该次更新前的权重开始。300 轮里每次改代码、挑版本的决策没有自动重演。只想核对正文胜率，直接运行 `python3 go/replay.py` 即可。
