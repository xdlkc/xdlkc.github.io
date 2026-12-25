---
title: "AI 视频流量密码：2023 万播放怎么来的？YouTube、TikTok、Reddit 通通免费扒，一键出选题「开源！开源！」"
date: 2026-12-11 11:52:49
kind: repost
categories:
  - 转载
tags:
  - "AI视频"
  - "内容生产"
  - "Lonely"
author: "Lonely"
source_name: "X"
original_url: https://x.com/Lonely__MH/status/2131235730576060745
original_title: "AI 视频流量密码：2023 万播放怎么来的？YouTube、TikTok、Reddit 通通免费扒，一键出选题「开源！开源！」"
canonical_original: true
cover: /uploads/lonelymh-ai-video-20m-views-scraper/cover-2131233896872468480.jpg
audio: /uploads/lonelymh-ai-video-20m-views-scraper/audio.mp3
audio_mode: podcast
audio_duration: "07:30"
---
![](/uploads/lonelymh-ai-video-20m-views-scraper/cover-2131233896872468480.jpg)

> 同一个 20 万粉的 AI 视频频道，短片播放中位数 35.7 万，长视频只有 6.1 万，差了将近 6 倍。
> TikTok 上播放最高的 AI 视频，是草莓、香蕉演的狗血连续剧，单条 2023 万播放。
> 小红书上点赞最高的两条，标题都带「附 AI 教程」，好几条教程笔记收藏比点赞还多

大家好，众所周知，最近一直在折腾 AI 自媒体！

发现引流基本靠 AI 视频，而做视频最难的一步是选题。

先说一下我之前遇到的问题：

1. 跟热点靠刷，等做出来热度已经过了

2. 拆对标账号只能一条条记，一晚上记不了几条

3. 评论区全是观众需求，但几百条看不过来

4. 数据工具按月订阅，几百块一个月，偶尔用不划算

最近找到一个非常好用的工具，结合 Agent 就能直接拿到各平台的爆款数据

我也顺手开源了一个工作台，方便大家直接用，先看效果👇🏻

![原帖视频预览图](/uploads/lonelymh-ai-video-20m-views-scraper/body-01-2131229985809850368.jpg)

数据来源用的是 **[Monid](https://monid.ai?fpr=lonely)**

它目前把 **YouTube、TikTok、Reddit** 三个平台的搜索、视频详情、评论、字幕接口开放了，全部免费。

👉 免费接口入口[：https://freeapi.s](https://freeapi.so)o

**这次实测一共调用 63 次，三个免费平台 0 元，加上 X、小红书、抖音不到 3 毛钱，简直便宜的令人发指！！！**

![](/uploads/lonelymh-ai-video-20m-views-scraper/body-02-2131231851406917632.jpg)

- 选题工作台：[https://topic.aigce.com](https://topic.aigce.com)

- 开源代码和 skill：[https://github.com/lonely-dance-lab/viral-topic-distill](https://github.com/lonely-dance-lab/viral-topic-distill)

废话不多说，直接上干货。

---

### 一、安装 [Monid](https://monid.ai?fpr=lonely)

> 💡 不用 Agent 的，可以直接跳到第三节用网页版。

Monid 让 Agent 用一个 Key 调各个平台的数据。不用写爬虫，跟 Agent 说要什么数据，它自己找接口、看价格、去跑。

在 Claude Code（其他 Agent 也可以用）里复制输入以下命令：

```
set up https://monid.ai/SKILL.md
```

按提示登录，再说「查一下余额」，能返回余额就装好了

![](/uploads/lonelymh-ai-video-20m-views-scraper/body-03-2131230143972802560.jpg)

---

### 二、拆解爆款

### **拆赛道**

看这个赛道最近什么最火。对 Agent 说：

```
用 Monid 在 YouTube 搜「AI video」和「best AI tools」，在 TikTok 搜最近一个月 AI 视频相关的热门，按播放量排序，再读 TikTok 前几条的字幕，把开头第一句拆出来
```

跑出来是这样的：

- **YouTube 是榜单**：前排几乎都是「7 Best AI Tools」「Top 5 AI Filmmaking Tools」这类标题，**Best、Top、Free** 占满前排

- **TikTok 是连续剧**：前 40 条里 15 条是 AI 水果短剧，草莓、香蕉拟人化演狗血剧，最高 **2023 万播放**

- **TikTok 开头不铺垫**：第一句直接给冲突或结果

> My three exes only loved me for my hair.
> 我的三个前任只爱我的头发。（水果短剧，将近 2000 万播放）
> What happens when you ask Claude to build an entire marketing team for you?
> 让 Claude 帮你搭一整个营销团队会怎样？（AI 工具类，1080 万播放）

![](/uploads/lonelymh-ai-video-20m-views-scraper/body-04-2131230214835646465.jpg)

🔥水果短剧在国外已经是千万播放的品类，中文圈拆的人还很少，可以直接做成一个选题。

### **拆对标**

挑一个头部账号，看它怎么持续出爆款。我选的是 **Theoretically Media**，AI 视频频道，20.4 万订阅。对 Agent 说：

```
用 Monid 拉 Theoretically Media 最近的视频，不够 30 条就按关键词补搜，按时长分成短片和长视频，分别算播放中位数，再各读几条字幕对比开头
```

最后拉到 33 条视频，读了 8 条字幕，按时长一分：

| 类型 | 条数 | 播放中位数 | 最高 |
| AI 短片（2 到 5 分钟） | 4 | 35.7 万 | 61 万 |
| 模型解读（15 分钟左右） | 29 | 6.1 万 | 33.9 万 |

- **短片第一秒进对白**：61 万播放那条，开口就是「Hell. I'm still in hell.」，没有自我介绍

- **长视频三段式**：先说发生了什么，再说今天看什么，最后抛出「开源吗？多少钱？」

- **新模型当天出片**：近一个月播放第一的，是 12 月 7 日用 HappyWan 做的预告片（17 万播放），同一条在它的 X 上也是近 6 周第一

总结成一句：**新模型首发当天出成片 + 「You'll See Today」标题 + 第一秒进剧情。**

![](/uploads/lonelymh-ai-video-20m-views-scraper/body-05-2131230402086064128.jpg)

### **读评论**

看观众想要什么。对 Agent 说：

```
把前面播放最高的 5 条视频，各拉 20 条点赞最高的评论，按「提问、抱怨、求推荐」归类，再读一下 r/aivideo 的热帖
```

评论区反复出现的是四类：

1. **嫌配音假**：「画面已经 99% 像真的了，唯一露馅的是声音」（92 赞）

2. **要幕后**：有人在评论区贴出完整制作流程

3. **嫌订阅贵**：Veo 3 视频下最高赞评论（722 赞）在算什么时候降价

4. **要完整版**：「求求你把它做成一部完整的电影」（115 赞）

Reddit r/aivideo 的高赞帖基本是反差脑洞，比如 AI 整脊师、名人和年轻时的自己同框。

这些抱怨可以直接改成标题，比如「AI 视频为什么一听就假」。

三个免费平台到这里就跑完了，Monid 后台每一条都是 0 元

![](/uploads/lonelymh-ai-video-20m-views-scraper/body-06-2131230483178754048.jpg)

### **X、小红书、抖音爆款，一键全扒 🔥�**�🔥

X、小红书、抖音不在免费范围，同一个 Key 按次付费，跑之前可以让 Agent 先查一下价格。

**X**：4 个 AI 账号各自最近 50 条原创推文，每个账号约 0.002 元，4 个一共不到 1 分钱。

- 对比类最容易被转：「3.6 年 AI 进步」对比视频 2219 万浏览

- 提示词合集最吃收藏：一条合集 112 万浏览

**小红书**：搜「AI视频教程」，综合排序 20 篇，约 7 分钱。

- 点赞最高的两条，标题都是「爆火创意视频 + 附 AI 教程」，21.5 万赞和 10.3 万赞

- 带教程的笔记，好几条收藏比点赞多

**抖音**：搜「AI视频教程」，按点赞排序，一次约 7 分钱，拉回 17 条。

- 点赞前两名是 53 分钟的 Claude Code 零基础教程（89 万赞）和 40 分钟的 Codex 教程（61 万赞），17 条里 8 条超过 10 分钟，长教程反而最火

- 收藏和点赞差不多多，Claude Code 那条收藏 93 万，比点赞还多

- 标题高频词是「保姆级」「零基础」「手把手」

![](/uploads/lonelymh-ai-video-20m-views-scraper/body-07-2131230583716184064.jpg)

五个平台对照：

| 平台 | 费用 | 这次最火的内容 | 标题和开头 |
| YouTube | 免费 | 工具榜单、新模型当天出的短片 | 榜单用 Best / Top / Free，短片第一秒进对白 |
| TikTok | 免费 | AI 水果短剧 | 不铺垫，第一句就是冲突 |
| X | 每个账号约 0.002 元 | 前后对比、提示词合集 | 对比要直观，合集方便收藏 |
| 小红书 | 每个关键词约 7 分钱 | 爆火成片 + 教程、AI 漫剧 | 标题写明「附教程」 |
| 抖音 | 每次搜索约 7 分钱 | 长篇保姆级教程 | 标题写「零基\n\n础」「保姆级」 |

![](/uploads/lonelymh-ai-video-20m-views-scraper/body-08-2131231649111396352.jpg)

---

### 三、一键出选题

数据拉完，最后一步是出选题。用 Agent 的，直接对它说：

```
根据前面拉到的所有数据，出 10 个选题，每个写一句依据，依据必须能在数据里找到
```

不想每次都说这么多，或者不用 Agent 的，可以直接用我做的网页和 skill。

👉[ https://topic.aigce.co](https://topic.aigce.com)m

## **网页工作台🚀**

**填 Key**：没有账号的先注册 Monid（[https://monid.ai?fpr=lonely](https://monid.ai?fpr=lonely)），在后台的 API Keys 里新建一个 Key，粘进来，点 **「查余额」** 能显示余额就说明可以用

**填要搜的内容**：赛道关键词、YouTube 对标频道、Reddit 社区；X 账号和小红书关键词可选，底部会先显示最多花多少钱

点 **「开始搜集」**，一两分钟后点 **「出选题」**

10 个选题会显示在最上面，每个都标了适合短视频、长文还是图文，下面一行是数据依据，可以一键复制：

![](/uploads/lonelymh-ai-video-20m-views-scraper/body-09-2131230933240139776.jpg)

往下是各平台的爆款封面墙、爆款开头第一句、热评和 Reddit 热帖，数据可以全部下载。

没有 Key 可以先点 **「先看示例结果」**，就是上面这次 AI 视频赛道的数据。换成自己的关键词和对标账号，就能拆自己的赛道。

## **Agent skill**

用 Claude Code 等 Agent 的，可以装 skill「爆款选题蒸馏」，一句话跑完上面整套流程，最后生成一份带调用账单的报告：

```
npx skills add lonely-dance-lab/viral-topic-distill -g
```

装好后对 Agent 说：

```
用爆款选题蒸馏，帮我拆一下「AI 视频」赛道，对标频道 Theoretically Media
```

跑一整套约 50 到 60 次免费额度，一天可以换两三个赛道。

工作台和 skill 我会持续维护，有问题或者想加平台，可以在 GitHub 上提。

---

### 四、常见问题

**Q：免费接口支持哪些平台？**

只有 **YouTube、TikTok、Reddit** 三个平台：

- YouTube：搜索、视频详情、字幕、评论、频道信息、频道视频

- TikTok：搜索、主页、账号视频、视频详情、评论、字幕

- Reddit：搜索、社区帖子、帖子详情、评论、用户主页

X、小红书、抖音等其他平台都是按次付费，不在免费范围。完整清单见 [https://freeapi.so](https://freeapi.so)

免费额度是每小时 50 次、每天 200 次，三个平台合计，没搜到结果的不算次数，每天北京时间早上 8 点重置。用完了等一会再跑就行。

**Q：需要花钱吗？**

只用 YouTube、TikTok、Reddit 是 0 元。X、小红书这类付费平台按次从余额里扣，比如这次 X 4 个账号不到 1 分钱，小红书 20 篇笔记约 7 分钱，抖音 17 条视频约 7 分钱。网页版出选题一次不到 1 分钱。

**Q：不做 AI 视频，能用吗？**

能。把关键词和对标账号换成自己赛道的就行，比如美妆、健身、跨境，流程完全一样。

**Q：Key 填到网页上安全吗？**

Key 只经过网站转给 Monid，网站不保存、不记录。代码在 GitHub 上，不放心也可以下载到自己电脑上运行。

### 最后

好选题不是拍脑袋想出来的，是看出来的。哪种结构能起量、观众在吐槽什么，平台数据里都写着，拉下来看一遍心里就有数了。

以前拆一个对标账号，我得一条条记一晚上。现在让 Agent 去跑，或者在网页上点一下，一两分钟结果就出来了。

Monid 这次用下来确实挺省心。三个免费平台平时找选题完全够用，偶尔要看 X、小红书、抖音，同一个 Key 按次扣钱，这次加起来还不到 3 毛。上面还有查邮箱、生图生视频这些，一共 4200 多个接口，用多少花多少，不用按月订阅。

👉 免费接口入口[：https://freeapi.s](https://freeapi.so)o

👉 Monid 官网[：https://monid.ai?fpr=lonel](https://monid.ai?fpr=lonely)y

---

📚 历史文章

1. 🔥🔥[🔥 一人自媒体工作室保姆](https://x.com/Lonely__MH/status/2130634264161173836)级教程

2. 🔥🔥[🔥 自媒体创作不完全指南：如何快](https://x.com/Lonely__MH/status/2127351042069471314?a=-jmrLo5Cp42WoQp-85E&s=20)速变现

3. 🔥�[�🔥自媒体创作不完全指南：如何拆解爆](https://x.com/Lonely__MH/status/2123710962570289446?a=9p8Mhv4VkObfd-bHW4Y&s=20)款视频

4. 🔥�[�🔥自媒体创作不完全指南：如何打造](https://x.com/Lonely__MH/status/2123005804223815849?a=yP3phY7y_k3PxHwyS8Y&s=20)数字人

5. 🔥�[�🔥自媒体创作不完全指南：如何快](https://x.com/Lonely__MH/status/2122272486750290313?a=4FemrjMcmdG0613Z_tk&s=20)速起号

6. 🔥�[�🔥数字人不完全指南：如何打造24小时实时互动](https://x.com/Lonely__MH/status/2125543026097582528?a=2ipyyQUXEe5uHlRGIZM&s=20)数字人

7. [中推最强AI社区-L站注册教程](https://x.com/Lonely__MH/status/2108856320984318369?s=20)

8. [无限画布，不止生图](https://x.com/Lonely__MH/status/2108403821391286753?s=20)

9. [一部手机装下所有终端 Agent，是什么体验？](https://x.com/Lonely__MH/status/2096577922757017630?s=20)

10. [大模型本地部署完整指南](https://x.com/Lonely__MH/status/2089350589713178706?s=20)

11. [Hermes Agent 实战指南：从刷 X 焦虑到自动沉淀](https://x.com/Lonely__MH/status/2069711141534855195)

12. [Hermes 接入 iMessage](https://x.com/Lonely__MH/status/2068201888588382607?s=20)

13. [Hermes 接入 X Premium](https://x.com/Lonely__MH/status/2055897167878033658?s=20)

14. [Hermes Agent 完全指南](https://x.com/Lonely__MH/status/2065003176319967480?s=20)

15. [Hermes Agent 入门指南之辅助模型](https://x.com/Lonely__MH/status/2062368928148701584?s=20)

16. [Hermes Agent 入门指南](https://x.com/Lonely__MH/status/2056220862723076323?s=20)

17. [Hermes Agent 进阶指南](https://x.com/Lonely__MH/status/2055156505796866407?s=20)

18. [Hermes Agent 不完全指南](https://x.com/Lonely__MH/status/2041872607876985295?s=20)

19. [尼区 Claude Pro 订阅完全指南](https://x.com/Lonely__MH/status/2055617718628528418?s=20)

20. [尼区 Apple ID 注册教程](https://x.com/Lonely__MH/status/2053104315934572684?s=20)

21. [土区半价订阅 ChatGPT Plus](https://x.com/Lonely__MH/status/2050968016826048899?s=20)

22. [美区 Apple ID 注册](https://x.com/Lonely__MH/status/2031540200082649090?s=20)

23. [Claude/ChatGPT/Gemini 支付宝订阅](https://x.com/Lonely__MH/status/2030996442521985167?s=20)

24. [Mac 本地部署大模型完整教程](https://x.com/Lonely__MH/status/2041027838531506625?s=20)

25. [为什么豆包不推荐你的品牌](https://x.com/Lonely__MH/status/2047484659307876751?s=20)

26. [怎么和你奶奶解释豆包说的不是真的](https://x.com/Lonely__MH/status/2048924931417866588?s=20)

---

如果这篇教程对你有帮助，欢迎 关注 + 收藏 + 转发 👏🏻

关注 [@Lonely__MH](https://x.com/@Lonely__MH)，持续分享新手友好的教程和 AI 工具使用心得。
