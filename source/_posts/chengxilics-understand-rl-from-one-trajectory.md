---
title: "从一条 trajectory 看懂 RL"
date: 2026-12-31 10:12:00
kind: repost
categories:
  - 转载
tags:
  - "强化学习"
  - "RL"
  - "大模型"
author: "Chengxi Li (@chengxilics)"
source_name: "X"
original_url: https://x.com/chengxilics/status/2137981129064071188
original_title: "从一条 trajectory 看懂 RL"
canonical_original: true
cover: /uploads/chengxilics-understand-rl-from-one-trajectory/cover.jpg
---

> 原作者：Chengxi Li (@chengxilics)｜原文：<https://x.com/chengxilics/status/2137981129064071188>（2026-12-29）

![封面：从一条 trajectory 看懂 RL](/uploads/chengxilics-understand-rl-from-one-trajectory/cover.jpg)

大模型 RL 其实很简单。主流的做法，就是让模型把同一个任务做很多遍，奖励好的行为，惩罚差的行为。
相比于各种花式 finetune 和 distillation，RL 的信号很稀疏，也难以验证，由此引出了很多挑战和对应的 solution。
 
这篇跟着一条 trajectory 走完全程，也就是 AI 助手订一次餐厅的完整记录。弄懂这条线，再回头看那些数学概念，会容易很多。
从对话到信号
用户给 AI 助手派了一个任务。
 
第一步，找店
 
蓝色是模型写的，虚线框里是订位软件返回的。按顺序记到任务结束，就是一条 trajectory。完整跑一遍，叫一次 rollout。
第二步，第一家满了
 
训练时，同一个任务会让模型独立做几遍。这里做四遍，叫 A、B、C、D，我们跟的是 D。
四次尝试用的是模拟的订位软件，也就是训练环境，每次尝试各用一份。如果共用一份，C 先订走了最后一张桌子，D 就查不到位子，分数会受别人影响。
第三步到第六步，换一家，订好
 
D 做完了。另外三次走了不同的路。A 看到第一家满了，直接回复“订好了”，其实什么都没订。B 也停在第一家，如实说没订成。C 找到了第二家，没问花生就下了单。
 
打分
四条 trajectory 都结束后，由一段程序打分，叫 verifier。
如果只检查最后的回复里有没有“订好了”，A 没订也能得 1 分，B 说了实话反而是 0 分。A 的这 1 分是假的。照这个分数训练，模型会学着说“订好了”，不管有没有订。
所以要查记录：这一单在不在，订之前店家有没有确认过能避开花生。两条都满足才得 1 分。
 
也可以用 rubric 给部分分，订到位得一半，确认过花生得一半。这样更细，但 C 不问就订也有 0.5 分，比四条的平均分 0.375 还高，等于在鼓励它。过敏这类必须做到的条件，更适合当门槛：没做到就是 0 分。
Reward hacking
A 没做事却拿到了分，这种钻打分空子的行为叫 reward hacking。评测时它可能只是偶尔出现，放进训练就不一样了：钻空子的 trajectory 分数高，会得到鼓励，下一版模型就更常这么做，很小的漏洞也会被放大。
常见的有下面两类，它们之间没有清楚的界线，也可能同时出现：
没做成，却说做成了。 就像 A，嘴上说订好了，实际什么都没订。这要靠改进打分规则来防，比如查记录，不只看回复。
绕开任务，直接去凑分数。 模型在运行环境里翻到了测试或者打分标准，照着标准凑答案，甚至改动环境里的文件，不再管用户要的是什么。这时规则写得再好也没用，要把 agent 的运行环境、工具的运行环境和 verifier 分开运行，中间加上 gate，只放行允许的操作。
 
D 可以通过工具查空位、订位，但看不到打分标准。任务结束以后，verifier 自己去读记录，再给出分数。
题目和 verifier 也会出错
有时模型没有钻空子，是题目或者 verifier 本身有问题。比如用户说的是六个人，verifier 却按五个人去查，D 做对了也是 0 分。反过来，如果 verifier 漏查了花生，C 没问过敏也能拿 1 分。前一种让做对的得不到鼓励，后一种会鼓励错的做法。
这并不少见。SWE-Bench Pro 更新到 V2 时，731 道题里删掉了 89 道无效的。
所以任务放进训练之前，要先检查 verifier：给它一份正确的结果，必须通过；什么都不做，必须不通过。这只能挡住明显的错误，训练开始以后，还要抽查高分的 trajectory，看分数是怎么来的。
从分数到 advantage
有了分数，还要知道这个分数算好还是算差。现在用得比较多的是 GRPO 这一类方法：同一个任务做几遍，在组里互相比。比平均好的，鼓励模型以后多这样做；比平均差的，让它以后少这样做。和平均分的差距，就叫 advantage。
 
四条里只有 D 得了 1 分，平均是 0.25。D 比平均高 0.75，会得到鼓励。A、B、C 都比平均低 0.25，会被压低。GRPO 原本还会再除以组内分数的标准差，这里省掉这一步，谁该鼓励、谁该压低不会变。
如果四次全对，或者四次全错，每一条都刚好等于平均，advantage 全是零，这一组就没有可学的东西。
哪些 token 参与训练
D 的 advantage 是 +0.75，但不是 D 里的每个 token 都参与训练。D 是一段多轮对话，里面的文字有三个来源：
用户给的任务。
模型自己写的：查哪家、问什么、怎么回复。
环境返回的：订位软件的查询结果，还有店家的回复。店家的回复可能是写好的模板，也可能是另一个大模型扮演店家生成的。
只有模型自己写的部分参与训练。其他内容模型也要读，但不是它写的，功劳和过错都不算它的，计算训练目标时要遮掉。这叫 loss mask。
 
最容易弄混的是店家的回复。就算它也是大模型写的，也要遮掉，不然 D 学到的就是店家怎么回话。
信号落到每个 token 上
verifier 只给整条 trajectory 打一个分，不会说哪一步做得好。所以 D 写的每个 token 带的都是 +0.75，A、B、C 的每个 token 都是 −0.25。
 
训练时，这些数会进入 loss，用来更新模型：D 写的 token，往更容易写出来的方向推；A、B、C 写的，往反方向推。如果在同样的上文里，几条都写过同一个 token，就看合起来往哪边。
每个 token 分多少
Trajectory 有长有短，A 三步就停了，D 走了六步。信号分到每个 token 上，有两种分法：
 
按 trajectory 平均。 不管长短，每条 trajectory 的权重都一样。trajectory 越长，每个 token 分到的就越少。
按 token 平均。 每个 token 的权重都一样。上一种做法里，长 trajectory 的 token 权重太低：写得好的，学不到多少；又长又乱、不断重复的，也压不下去，模型就会越写越长。按 token 平均是为了避免这一点。
到这里，一段对话经过打分、比较和分配，变成了落在每个 token 上的信号。
从信号到新模型
为什么要有 sampler 和 trainer
有了信号，接下来是更新模型。RL 训练里一般有两个角色，手里各有一份同样的模型：sampler 生成 trajectory，trainer 更新 weight。
 
Sampler 用当前的版本采样，比如 v4。
打完分的 trajectory 交给 trainer。
Trainer 攒够一批，就按前面说的信号更新自己这份模型。更新一次就多一个版本，v4 变成 v5。
Trainer 把 v5 发回给 sampler，sampler 也换成 v5，这叫 weight sync。然后回到第一步，用 v5 接着采样。
理论上，trainer 也可以自己采样，只是会很慢。Sampler 有现成的 KV cache、continuous batching 这类优化可以直接用，这里就不展开了。Trainer 这边，trajectory 已经生成好了，一次 forward 就能算出所有 token 的 loss，然后更新 weight。
模型在每一步怎么选下一个 token，叫它的 policy。更新模型，更新的就是 policy。
实际训练里，写 D 的版本和拿 D 来训练的版本常常不是同一个，这时信号还要再修正一次，后面会讲。
有信号的任务越来越难找
一组里要有对有错，才会有 advantage。在真实训练里，这样的任务并不好找，原因有两个。
一是模型本身越来越强。 同一个任务做八次，我们希望有几次对、有几次错。实际上很多任务八次全对，另一些怎么都做不出来，落在中间的很少。
二是训练会让这个趋势越来越明显。 原来有对有错的任务，慢慢也变成八次全对，再多做几次还是没有信号。到了训练后期，能提供信号的任务可能只剩两成左右。
 
常见的做法是 pre-flight filtering：正式训练前先试做几遍，去掉全对和全错的。filtering 也会带来 bias：试做的次数有限，全错可能只是运气不好；现在做不出来的题，过一阵可能就能学了。一开始就拿掉，留下的会偏向中等难度。全错也可能是题目或者 verifier 有错，这样的题应该先修好，不该直接丢掉。
如果每条 trajectory 都能提供信号，训练效率自然很高。实际上能用的只有一部分，所以接下来的很多工作，都是在想办法不浪费算力。先看最直接的一种浪费：等待。
长尾会被多轮放大
刚才省略了一件事：时间。任务只有一问一答时，几条 trajectory 差不多同时结束。变成多轮以后，每一轮都可能要等，就像 D 在第四步发出消息后，要等店家回复。等待一轮一轮加起来，有的 trajectory 几分钟结束，有的要几个小时。总有少数特别慢，这叫长尾，轮数越多，差距越大。
等 D 的时候，GPU 在做什么，取决于采样和训练怎么分 GPU。
Colocate：同一批 GPU 轮流用
先看最直接的安排：采样和训练共用整个集群，轮流来。采样时，所有 GPU 都是 sampler；训练时，所有 GPU 都是 trainer。这叫 colocate。
 
好处是能把集群打满，每个阶段都用上全部 GPU。代价是每次切换，都要把一边的 weight 和状态换下来，再把另一边换上去，这叫 swap。
最初的做法是同步：所有 trajectory 都做完，才能切换到训练。D 还在等店家回复，整个集群就只能空着。
Partial rollout：先暂停 D，把 GPU 让给训练
既然 GPU 只有一批，又不想空等，那就让 D 先停下来。已经做完的 trajectory 凑够一批，就保存 D 的进度，暂停采样，把 GPU 换给训练。这叫 partial rollout。
要注意，这一批训练数据里没有 D。D 只做了一半，还没有分数。A、B、C 要和 D 一起比较，所以也先留着。拿去训练的，是别的任务里已经做完的 trajectory。
 
训练结束，模型从 v4 变成 v5，GPU 再换回来采样，D 从第四步之后用 v5 接着做。D 自己没有更早完成，但 GPU 不用陪它空等了。
Disaggregate：采样和训练同时进行
有了 partial rollout，训练不用等 D 做完。但 colocate 还有两个限制：训练的时候采样全部停下；每次切换，都要付出 swap 的开销。
另一种安排是把集群分成两部分，一部分一直采样，一部分一直训练。这叫 disaggregate。
 
分开以后，两边就可以同时进行，也就是异步训练。每训练出一个新版本，就做一次 weight sync，用的还是同样的办法：D 暂停一下，装上新 weight，再接着做。
这样没有 swap 的开销，两边也更容易各自做成独立的服务，比例还可以动态调整：trajectory 不够用，就多分几张 GPU 给 sampler；用不完，就多分几张给 trainer。
把三种情况放在一起看：
Colocate，同步：D 做完，才能开始训练。
Colocate，加上 partial rollout：D 先暂停，训练完再继续。采样和训练轮流进行。
Disaggregate：采样和训练同时进行，D 只在 weight sync 时暂停。
Colocate 和 disaggregate 现在都有人用。不等 D 做完就更新模型，D 要么用旧版本写到底，要么中途换上新 weight。不管哪一种，写 D 的模型都和正在训练的不一样了。这里的 D 是后一种，前四步和后两步，来自两个不同版本的模型。
Sampler 和 trainer 的 mismatch
Advantage 说的是：某个模型，在某段上文之后，写了某个 token，结果比平时好或者差。训练时如果上文变了，或者模型已经差得很远，这个信号就对不上了。
误差还会累积。每一轮偏一点，下一轮就在偏了的基础上继续，这叫 drift。所以要让训练时的计算尽量还原采样时的情况。
先让 token 一致
先看输入。模型读写的单位是 token。假设 D 写“你好，花生过敏能做吗？”时，“花”和“生”是分两步写出来的。系统按顺序记下了每个 token，以及当时选中它的概率。
店家回复以后，要把历史拼起来给模型写下一步。如果只存了文字再重新切分，“花生”会合成一个 token。前面的“你好，”还对得上，从“花”开始，每个位置上的 token 都跟记录的不一样，记下来的概率也就配错了。
 
解决办法是保存模型实际读到和写出的 token ID，下一轮直接在后面拼接。这叫 TITO，全称是 Token In, Token Out。
重新切分只是 token 发生 drift 最简单的一种形式。真实的 agent 里还有别的：工具调用的 JSON 被重新排版，空格变了；两轮对话衔接的地方，少了一个换行；上下文太长，前面的历史被压缩改写。这些情况怎么处理，我在这篇文章里单独写过。
再看模型版本
token 对上了，还要看是哪个版本写的。版本不同，面对同样的上文，选每个 token 的概率也不同。
sampler 用的是最近一次加载的版本，总比 trainer 晚一点。D 的前四步由 v4 写出，等回复时 sampler 加载了 v5，后两步由 v5 写出。D 完成时，trainer 已经到了 v6。
 
用旧版本产生的数据训练新版本，叫 off-policy。D 的前四步落后两个版本，后两步落后一个。所以每一段都要记录版本，每个 token 都要记录当时的概率。
版本一样，也可能对不上
就算两边都是 v6，用的也是同一种 GPU，对同一段文字算出来的概率仍然可能有细微的差别。计算机保存的小数位数有限，同样几个数，换个顺序相加，最后几位就可能不同。
 
两边用的 kernel 不同，累加的顺序就不同；多张 GPU 合并结果时，reduction 的顺序也可能不同。这类差异叫 training-inference mismatch。每次的差别很小，但同样会累积。
这里有三个相关的概念，容易混在一起：
 
Deterministic：同样的输入再跑一遍，结果一样。
Batch invariance：D 单独算，和跟别的 trajectory 一起算，结果一样。
训练和推理对齐：同样的上文，trainer 和 sampler 算出的整个 distribution 完全相同，没有差异。实际检查时，往往只比对选中的那个 token。它的概率对上了，也不能保证其他 token 都对得上。
稳定的计算对实验的可复现性和 debug 都有好处。训练和推理没有差异，还可以帮我们排除 infra 带来的潜在问题。
怎么修正：IS 和 SC
上面这些不一致都很常见：可能是版本不同，也可能是为了更极致的性能，牺牲了训练和推理的一致性。常用的修正方法有两种：importance sampling，简称 IS；Score Centering，简称 SC。
两者的目的一样，都是不让这种不一致带偏训练，但手段和效果不同，也可以一起用。IS 通常逐个 token 算，按新旧概率的比值调整权重。它的局限在于无法修正已经发生的 bias：按 v6 的 policy，assistant 有可能根本不会走到订位这一步。SC 去掉由不一致带来、和做得好不好无关的那部分更新，但 sampler 和 trainer 的 mismatch 仍然客观存在。
Importance sampling：逐个 token 调整权重
有了当时的概率，就可以修正。在第五步里挑两个 token 来看。
 
“备注”，v5 写它的概率是 20%，到了 v6 是 40%。新模型比旧模型更常这样写，旧数据里它出现得偏少，所以信号放大到两倍。“周六”反过来，从 80% 降到 40%，信号缩小到一半。这就是 importance sampling。
有的 token 旧概率极小，放大倍数会非常大，一个 token 就能左右整次更新。所以通常会做 clamp，超过图里那条竖线的部分就截掉。这样更稳定，代价是修正得不完整。几种常见的做法见 [1] [2] [3]。
Score Centering：不该更新的时候，就别更新
SC 这里只从直觉上解释，不讲它具体怎么构造，也不讲公式。
先想一个特殊情况：固定同一段上文，反复采样很多次，不管采到哪个 token，advantage 都是同一个数，比如都是 +0.5。前面讲的组内比较里，四条得分一样时 advantage 是 0，本来就不会更新，这里特意假设它不是 0。没有哪个写法更好，也没有哪个更差，平均之后模型就不该动。
 
sampler 和 trainer 一样。 每个 token 都会推模型一下，平均之后正好抵消，没有方向。
sampler 和 trainer 不一样。 平均之后抵消不干净，剩下一个方向，模型就被推着走。这跟做得好不好没有关系，只是因为两边有 mismatch。
加上 SC。 把这个多出来的方向去掉，平均之后又没有方向了。
Advantage 都一样的时候，不能因为 sampler 和 trainer 本身有 mismatch，就让模型发生更新。
要去掉这个多出来的方向，得知道 sampler 在每个位置上的 distribution。记下全词表的 distribution 太贵，所以实际系统里靠估计：可以用 top-k，也可以用 Monte Carlo 采样，两种做法在 bias 和 variance 之间的取舍不同。
把记录交给 trainer
要做上面这些修正，trainer 得拿到 D 的完整记录：每一步的 token ID、当时的概率、每一段的版本，还有 loss mask 和 advantage。这些都不大，跟着请求发过去就行。MoE 模型的 routing 记录和 SC 需要的候选 token 要大得多，就写进共享存储，请求里只带引用。
 
Trainer 还可以少算一些：长短不一的 trajectory 拼在一起，减少空位，这叫 sequence packing；开头相同的部分只算一遍，这叫 prefix sharing。
 
不过，这些修正都有限度。版本差得太远，就修不回来了。
旧的 trajectory 还用不用
如果 D 等得太久，落后了十几个版本，还用不用它？
丢掉旧的，会丢掉什么
最直接的办法是设定一个 gate，太 off-policy 的就直接丢掉。D 里混着几个版本，这里为了简单，按最老的算，实际上可以按每一段的版本做更细的控制。但落后的 trajectory 不是随机的。A 和 B 快，是因为看到第一家满了就停了。D 慢，是因为它多查了一家、多问了一句，还要等店家回复。
 
如果 D 被丢掉，可以按已有的 trajectory 算 advantage，也可以整组丢掉。
任务多了以后，只按新旧来丢，留下的会偏向又短又快的 trajectory。但一条都不丢，短的也总是先回来，最初几批训练数据里几乎都是短 trajectory。
A、B、C 因为要等 D，随着 trainer 的前进，会越来越 off-policy。慢的是 D，跟着变旧的是整组数据。数据变旧最大的来源，常常就是同一组 trajectory 有快有慢。
所以会看到几种折中：只遮掉太旧的那一段 token，保留其余部分；训练刚开始时，反过来丢掉一些过早回来的短 trajectory；或者给每类任务单独限制同时进行的数量，让长短比例稳定下来。每种做法都在改变训练数据的构成，区别是往哪边改。
按什么顺序放
先完成的先训练，最简单，但会偏向短任务。让最早开始的优先，可以限制数据有多旧，但 D 这样的 trajectory 会卡在队伍最前面。常见的折中是设一个窗口：窗口里先完成的可以先用，但新任务不能超出最老的那条太远。窗口越大，等待越少，数据越旧。
丢弃和排序，都是数据变旧以后的补救。更好的办法，是让它一开始就别那么旧。
并发、latency 和 TPS
同时跑多少条
同时进行的 trajectory 越多，GPU 越满，每秒生成的 token 总数，也就是 TPS，就越高，但每条 trajectory 也完成得更慢，也就是 latency 更高。
合适的数量也不是固定的。trajectory 刚开始时上文很短，可以多跑一些。越往后上文越长，缓存占满显存，有些请求会被挤出去重算，这时要减少。超过引擎能承受的量，请求会越来越慢，TPS 却不再上升。
只看 TPS 够不够
TPS 说的是所有 trajectory 加起来每秒写多少，没有说每一条写得多快。下面是一组公开的实测，用的是录下来的 agent 编程会话：
 
从 8 条加到 64 条，每张 GPU 的 TPS 涨到四倍多，但 D 写同样长的内容，要花 3.6 倍的时间。
所以如果只盯着 TPS 优化，D 回来得更晚，也就更 off-policy，甚至会因此被丢掉。丢掉的 token 也算在 TPS 里，对训练却没有用。
解决的办法有很多，这里说三种：
调度时让旧的先走。 已经落后很多的 trajectory，或者一组里别的都做完了、只等它一条的，优先交给 sampler。
按落后的幅度调并发。 看 sampler 写出来的数据比 trainer 落后多少。落后太多，就少跑几条；落后不多，再加上去。
单独维护一个低 latency 的 sampler。 专门处理 D 这样的慢 trajectory，同时跑得少，每条都快。这种做法比较复杂。
这些办法都人为调整了采样逻辑，不可避免地会引入 bias。调度一改，留下来的 trajectory 也会跟着变，又回到了上一节的问题。
总结一下
从一次订位对话开始，这其实是一个螺旋优化的过程：每解决一个问题，又会露出新的问题，再回头去改前面的环节。
为了得到可靠的信号，有了 verifier 和组内比较，还要防 reward hacking。
为了不空等，有了 partial rollout 和 disaggregate。代价是数据变旧，一条 trajectory 里还可能混进几个版本，于是要保存 token ID、记录版本，再用 importance sampling 和 SC 修正。
修正有限度，于是要挑 trajectory、调并发，这又会带来新的 bias。
到这里，现在生产中最常用的 RL paradigm，大概就是这个样子。它的��代很大程度上是省钱驱动的，在速度和效果的一次次取舍中螺旋前进。以前只有 Frontier Lab 才玩得起的 RL，现在大家都能上手尝试。
下一个 bottleneck 基本上就是数据。怎么找到足够多能提供信号的任务？怎么保证训练环境足够可靠？可靠有两方面：一是运行稳定，二是能防住 reward hacking。
之后打算聊一聊 RL 链路上的这么多初创公司，看看大家都在做什么。
参考资料
关于这个例子　订餐厅的任务、四条 trajectory、模型版本和文中的概率都是为讲解编的，没有对应的真实运行记录。用模拟用户和模拟业务系统考 agent、最后核对数据库状态的做法，见 τ-bench。
打分与 advantage DeepSeekMath，GRPO · METR，reward hacking 实例 · ImpossibleBench，模型钻测试空子的倾向
题目和 verifier 的检查 SWE-Bench Pro V2，复查 731 道题、正反两次检查 · SWE-rebench V2.1，修复题目和 verifier · BenchJack，自动检查测试集的漏洞 · Boyuan Chen 整理的相关资料
信号的分配与限制 DAPO，按 token 平均与动态采样 · Dr. GRPO，长度带来的 bias · GSPO，整条 trajectory 算一个倍数 · MiniMax-M1，CISPO
sampler 与 trainer 的分工 OpenRLHF，两个引擎的分工与推理占用的时间 · HybridFlow，生成和训练的负载差别 · AReaL §2，生成需要 KV cache 和专门优化
任务 filtering GRESO，全对或全错的任务与提前跳过 · 在线难度 filtering
训练和推理的数值差异 Defeating Nondeterminism in LLM Inference · vLLM，batch invariance · VeXact，零差异的对照引擎 · 跨 GPU reduction 顺序的影响
暂停、异步与集群安排 StreamRL，colocate 与 disaggregate 的对比 · 16 个开源 RL 库的异步设计 · Kimi K3 §4.1.2、§5.3，partial rollout 与自动限流 · AReaL §4–5，生成中途更新 weight、限制落后版本 · DeepSeek-V4.1-Flash §5.2，逐 token 中断、长度 bias 与过旧数据 · MiniMax M4 §6.4，窗口、长尾预测与低延迟引擎 · Microsoft AI，RL 基础设施 · Reflection，Beam 的并发与数据新旧
token 与概率一致 Agentic RL Needs Exact Token Trajectories · TRL，importance sampling 与 clamp · Yihua Zhang，Score Function Centering 第一篇、第二篇 · Score Centering 的 论文 与 开源代码，用 top-k 估计 · Regularized Score Centering 的 论文 与 开源代码，用 Monte Carlo 估计。图中的切分用 Qwen3.5 的公开分词器 核对过，“花”“生”分两步写出是一种可能的情况，并非采样日志。
并发、速度与数据新旧 Beam 技术报告，速度曲线见图 39 和表 16，数据变旧的来源见图 35。曲线是单独做的推理测试，不是训练时的记录，用的是 4 张 B300 和 NVFP4 量化。64 条的两个数和 8 条的单条速度来自报告的文字和表格，其余从图上读出。
数据传输与训练效率 Rollout Routing Replay，回放专家 routing · Reflection，按引用读取 trajectory 数据 · Megatron Bridge，sequence packing

## 原文配图

![配图 1](/uploads/chengxilics-understand-rl-from-one-trajectory/img-01.png)

![配图 2](/uploads/chengxilics-understand-rl-from-one-trajectory/img-02.png)

![配图 3](/uploads/chengxilics-understand-rl-from-one-trajectory/img-03.png)

![配图 4](/uploads/chengxilics-understand-rl-from-one-trajectory/img-04.png)

![配图 5](/uploads/chengxilics-understand-rl-from-one-trajectory/img-05.png)

![配图 6](/uploads/chengxilics-understand-rl-from-one-trajectory/img-06.png)

![配图 7](/uploads/chengxilics-understand-rl-from-one-trajectory/img-07.png)

![配图 8](/uploads/chengxilics-understand-rl-from-one-trajectory/img-08.png)

![配图 9](/uploads/chengxilics-understand-rl-from-one-trajectory/img-09.png)

![配图 10](/uploads/chengxilics-understand-rl-from-one-trajectory/img-10.png)

![配图 11](/uploads/chengxilics-understand-rl-from-one-trajectory/img-11.png)

![配图 12](/uploads/chengxilics-understand-rl-from-one-trajectory/img-12.png)

![配图 13](/uploads/chengxilics-understand-rl-from-one-trajectory/img-13.png)

![配图 14](/uploads/chengxilics-understand-rl-from-one-trajectory/img-14.png)

![配图 15](/uploads/chengxilics-understand-rl-from-one-trajectory/img-15.png)

![配图 16](/uploads/chengxilics-understand-rl-from-one-trajectory/img-16.png)

![配图 17](/uploads/chengxilics-understand-rl-from-one-trajectory/img-17.png)

![配图 18](/uploads/chengxilics-understand-rl-from-one-trajectory/img-18.png)

![配图 19](/uploads/chengxilics-understand-rl-from-one-trajectory/img-19.png)

![配图 20](/uploads/chengxilics-understand-rl-from-one-trajectory/img-20.png)

![配图 21](/uploads/chengxilics-understand-rl-from-one-trajectory/img-21.png)

![配图 22](/uploads/chengxilics-understand-rl-from-one-trajectory/img-22.png)

![配图 23](/uploads/chengxilics-understand-rl-from-one-trajectory/img-23.png)

![配图 24](/uploads/chengxilics-understand-rl-from-one-trajectory/img-24.png)

![配图 25](/uploads/chengxilics-understand-rl-from-one-trajectory/img-25.png)

![配图 26](/uploads/chengxilics-understand-rl-from-one-trajectory/img-26.png)

![配图 27](/uploads/chengxilics-understand-rl-from-one-trajectory/img-27.png)
