---
title: "如何用 AI 打造一家一人对冲基金（完整系统）"
date: "2026-12-25 02:40:52"
categories:
  - 翻译
tags:
  - "中文翻译"
  - "量化交易"
  - "AI"
  - "对冲基金"
description: "中文翻译。原作者 Ryven。原文：https://x.com/imryven/status/2136170259040133551"
author: "Ryven (@imryven)"
source_name: "X"
original_url: https://x.com/imryven/status/2136170259040133551
original_title: "How to Build a One-Person Hedge Fund With AI (Full System)"
cover: /uploads/imryven-one-person-hedge-fund-ai/cover.jpg
---

中文翻译｜原作者 [Ryven](https://x.com/imryven)

原文：<https://x.com/imryven/status/2136170259040133551>

![封面：如何用 AI 打造一家一人对冲基金（完整系统）](/uploads/imryven-one-person-hedge-fund-ai/cover.jpg)

我给 2,000 个交易策略喂了完全随机的价格数据。在一次典型运行中，表现最好的策略依然在回测里把 10,000 美元变成了约 27,000 美元。

数据里原本什么规律都没有，它还是硬找了出来。

当你让 AI 给你找一个盈利策略时，它干的就是这种事。它绝不会空手而归，而是会带着一个极具说服力的结果回来。

因此，这里有一套反其道而行之的交易台：AI 在夜里搜寻点子，而普通代码会在你醒来之前竭力把它们推翻。

### 一屏看懂整套系统

![img-01.jpg](/uploads/imryven-one-person-hedge-fund-ai/img-01.jpg)

五个席位里，AI 只占一席。它可以提任何建议，但不能给自己打分、不能调整交易仓位，也不能抹掉失败记录。

任何能运行代码的智能体都可以用：Claude Code、Codex，或者当月领先的任何工具。在我写这篇文章时，最新的旗舰模型是 Claude Opus 5.6 和 GPT-6.3 Astra。这套交易台并不在乎用哪个。模型恰恰是唯一可以随时替换的部件。

### 第 1 步：获取数据与模拟账户

开通一个免费的 Alpaca 模拟账户，初始自带 10 万美元虚拟资金。把模拟账户的密钥存进环境变量，绝不要发到聊天窗口里。

```
# fetch.py: daily prices into prices.csv.  usage: python fetch.py SYMBOL
import os, sys, datetime as dt
from alpaca.data.historical import StockHistoricalDataClient
from alpaca.data.requests import StockBarsRequest
from alpaca.data.timeframe import TimeFrame
from alpaca.data.enums import DataFeed, Adjustment

api = StockHistoricalDataClient(os.environ["ALPACA_KEY"], os.environ["ALPACA_SECRET"])
bars = api.get_stock_bars(StockBarsRequest(
    symbol_or_symbols=sys.argv[1].upper(), timeframe=TimeFrame.Day,
    start=dt.datetime(2016, 1, 1), feed=DataFeed.IEX, adjustment=Adjustment.ALL)).df
bars.reset_index()[["timestamp", "close"]].to_csv("prices.csv", index=False)
print(len(bars), "days saved. First:", bars.index[0][1].date())
```

免费数据源是单一交易所 IEX，因此只把它当作练习数据。在相信任何结果之前，先检查你实际拿到了多少天的数据。

### 第 2 步：只给 AI 一项严格受限的工作

不要向它索要“一个能赚钱的策略”，要向它索要理由。

> 你只负责提出交易点子，不负责评判它们。先读取 trials.csv，确保绝不重复已经失败过的尝试。最多给我 3 个点子。对每个点子都要回答：这笔交易中亏损的对手方是谁、他们为什么会持续这样做，以及为什么这个机会还没有被竞争抹平。如果这三个问题有任何一个答不上来，就放弃这个点子。“今天没有新点子”也是一个好回答。每个点子都必须是 zoo.py 中的规则名称，例如 momentum_5_1（跟随过去 5 天走势）或 cross_10_50_-1（反向交易均线交叉）。将规则名称和你的三个回答写入 ideas.txt。

AI 只能从菜单里挑选，不编写任何交易代码，因此它无法把明天的价格偷偷塞进规则里。想要新类型的规则？由你自己添加到 zoo.py 中，并亲自检查它是否只回看历史数据。

这三个问题就是过滤器。一个在对手方找不到输家的点子，通常只是噪声里的巧合形态。

### 第 3 步：构建评委

这是整个交易台的核心。把下面这些文件放在同一个文件夹下。你需要安装好带 numpy 和 pandas 的 Python 环境。

```
# market.py: fake price history. edge=0 means there is NOTHING to find.
import numpy as np

def prices(seed, days=2520, edge=0.0):
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 0.012, days)
    r = np.zeros(days)
    for t in range(days):
        r[t] = noise[t] + (edge * r[t-1] if t else 0)  # edge = yesterday leaks into today
    return 100 * np.cumprod(1 + r)

```

```
# zoo.py: thousands of simple rules. Each returns 1 (hold), 0 (flat) or -1 (short).
import numpy as np
import pandas as pd

def rules():
    for n in range(1, 201):
        for side in (1, -1):
            yield f"momentum_{n}_{side}", lambda c, n=n, s=side: s * np.sign(c - c.shift(n))
    for fast in range(2, 42, 2):
        for slow in range(45, 245, 5):
            for side in (1, -1):
                yield f"cross_{fast}_{slow}_{side}", lambda c, f=fast, w=slow, s=side: \
                    s * np.sign(c.rolling(f).mean() - c.rolling(w).mean())

def returns(close, rule, cost_bps=2):
    c = pd.Series(close)
    pos = rule(c).shift(1).fillna(0)               # trade the NEXT day: no peeking
    cost = pos.diff().abs().fillna(0) * cost_bps / 1e4
    return (pos * c.pct_change().fillna(0) - cost).to_numpy()

```

```
# judge.py: the Deflated Sharpe Ratio (Bailey & Lopez de Prado, 2014)
import numpy as np
from statistics import NormalDist

N01 = NormalDist()

def sharpe(x):
    return x.mean() / x.std() if x.std() > 0 else 0.0   # per day

def luck_bar(tries, days):
    """Best daily Sharpe to expect from pure luck after this many tries.
    A worthless rule's Sharpe scatters around zero with std 1/sqrt(days)."""
    n = max(tries, 2)
    g = 0.5772156649
    z = (1 - g) * N01.inv_cdf(1 - 1/n) + g * N01.inv_cdf(1 - 1/(n * np.e))
    return z / np.sqrt(days)

def confidence(x, bar):
    """Probability the true Sharpe beats the luck bar."""
    sr, T = sharpe(x), len(x)
    d = x - x.mean()
    skew = (d**3).mean() / x.std()**3
    kurt = (d**4).mean() / x.std()**4
    den = np.sqrt(1 - skew*sr + (kurt - 1)/4 * sr**2)
    return N01.cdf((sr - bar) * np.sqrt(T - 1) / den)

```

这个评委是 Bailey 和 López de Prado 提出的缩减夏普比率的简化版。它设定了一道“运气门槛”：在尝试这么多次之后，纯靠运气所能跑出的最高分。尝试次数越多，门槛越高。

```
import sys, numpy as np
from market import prices
from zoo import rules, returns
from judge import sharpe, luck_bar, confidence

def run(seed, edge, verbose=True):
    close = prices(seed, edge=edge)
    cut = int(len(close) * 0.7)
    R = {name: returns(close, rule) for name, rule in rules()}
    best = max(R, key=lambda k: sharpe(R[k][:cut]))
    tr, te = R[best][:cut], R[best][cut:]
    ann = np.sqrt(252)
    out = dict(n=len(R), best=best, train=sharpe(tr)*ann, test=sharpe(te)*ann,
               t=sharpe(tr)*np.sqrt(len(tr)), bar=luck_bar(len(R), cut)*ann,
               conf=confidence(tr, luck_bar(len(R), cut)), money=np.prod(1+tr))
    if verbose:
        print(f"seed={seed} edge={edge} tried={out['n']} winner={best}")
        print(f"  build years: sharpe {out['train']:.2f}  t-stat {out['t']:.2f}  $10k -> ${out['money']*1e4:,.0f}")
        print(f"  luck bar: sharpe {out['bar']:.2f}  confidence it beats luck: {out['conf']:.0%}")
        print(f"  untouched years: sharpe {out['test']:.2f}")
    return out

if __name__ == "__main__":
    run(int(sys.argv[1]), float(sys.argv[2]))

```

python experiment.py 1 0 只需几秒就能跑完一个毫无规律的市场。你会看到优胜策略表面上很漂亮，随后却过不了评委这一关。python experiment.py 1 0.15 则会在数据中藏入一个真实优势。

**我的测试结果**

在让评委接触真实价格之前，我先给它喂了假数据：十年的纯噪声，加上 2,000 条简单规则。

在一次典型运行中，最优规则在前七年里把 10,000 美元变成了约 27,000 美元。但在它从未见过的后三年数据上，它的夏普比率中位数是 -0.04。里面明明什么规律都没有，回测曲线却照样好看。

![img-02.jpg](/uploads/imryven-one-person-hedge-fund-ai/img-02.jpg)

接着，我在价格里藏入了一个微小的真实优势，并对同样的 100 个市场分别进行了两次搜索：

![img-03.jpg](/uploads/imryven-one-person-hedge-fund-ai/img-03.jpg)

我原本以为点子越多，发现的机会就越多。结果恰恰相反。每一个垃圾点子，都会抬高你的好点子必须跨过的门槛。

需要客观提醒的是：那个真实优势本来就在我的 20 个候选点子之中，因此缩减清单只有在你言之有据时才有用。而且无论哪种方式，微弱优势都几乎看不出来。

我第一次写评委时也犯过错。当时它用我试过的所有策略的分布离散度来衡量运气——其中还包含了真实优势的反向镜像策略——结果把本该通过的策略也给拒掉了。一个永远只会说“不”的评委同样是坏的。你的评委必须正反两面都测：一次用纯噪声测，一次用你亲手埋入的优势测。

这也确立了这套交易台的核心准则：**点子要少，个个有据，每次必记。**

### 第 4 步：加入裁判

评委负责做数学计算，裁判负责执行外围规则。

```
# referee.py: every idea goes on the record. The last 30% opens once.
# usage: python referee.py prices.csv momentum_5_1
# the AI only picks a rule NAME, so it cannot peek ahead or run its own code
import csv, hashlib, os, sys
import numpy as np, pandas as pd
from zoo import rules, returns
from judge import sharpe, luck_bar, confidence

data, idea = sys.argv[1], sys.argv[2]
menu = dict(rules())
if idea not in menu:
    sys.exit("REFUSED. Not a rule from zoo.py.")
close = pd.read_csv(data)["close"].to_numpy()
cut = int(len(close) * 0.7)
x = returns(close, menu[idea])

# the fingerprint is the behaviour: change the rule and it counts as a new try
key = hashlib.sha256(np.round(x[:cut], 8).tobytes()).hexdigest()[:12]
seen = {r[0] for r in csv.reader(open("trials.csv"))} if os.path.exists("trials.csv") else set()
if key not in seen:
    csv.writer(open("trials.csv", "a", newline="")).writerow([key, idea, data])
    seen.add(key)

bar = luck_bar(len(seen), cut)
conf = confidence(x[:cut], bar)
build = sharpe(x[:cut]) * np.sqrt(252)
print(f"tries so far: {len(seen)} | build sharpe {build:.2f} | luck bar {bar*np.sqrt(252):.2f} | confidence {conf:.0%}")
if conf <= 0.95:
    sys.exit("REJECT. The last 30% stays sealed.")

opened = open("opened.txt").read().split() if os.path.exists("opened.txt") else []
if key in opened:
    sys.exit("REFUSED. This idea already used its one look.")
open("opened.txt", "a").write(key + "\n")
final = sharpe(x[cut:]) * np.sqrt(252)
print(f"sealed years: sharpe {final:.2f} ->", "PAPER TRADE IT" if final >= build / 2 else "REJECT")

```

从 ideas.txt 中选一个规则名称，运行 python referee.py prices.csv momentum_5_1。

它做了急于表现的 AI 不会自觉去做的三件事：把每一种新行为都计为一次尝试，因此悄悄微调规则也会抬高门槛；在点子于其余数据上战胜运气之前，始终将最后 30% 的数据严格封存；并且每个点子只给一次开封查看的机会。

### 第 5 步：在 AI 和资金之间隔上一层代码

```
# gate.py: the money rules. The AI proposes, this file decides.
import os

RISK, CAP, MAX_OPEN, DAY_STOP = 0.005, 0.10, 5, 0.02

def check(qty, entry, stop, equity, open_count, pnl_today):
    if os.path.exists("KILL"):
        return "KILL file exists"
    if pnl_today <= -DAY_STOP * equity:
        return "daily loss limit hit"
    if open_count >= MAX_OPEN:
        return "too many open positions"
    if not (0 < stop < entry):
        return "stop must sit below entry"
    biggest = int(min(equity * RISK / (entry - stop), equity * CAP / entry))
    if not (0 < qty <= biggest):
        return f"size not allowed, max is {biggest}"
    return None

```

单笔交易风险不超过账户资金的 0.5%，单一标的持仓不超过 10%，最多同时持有 5 个仓位，当日亏损达 2% 即停止交易。只要存在一个名为 KILL 的文件，就会拦截一切操作。

```
# order.py: paper orders only.  usage: python order.py SYMBOL QTY ENTRY STOP
import os, sys
from alpaca.trading.client import TradingClient
from alpaca.trading.requests import LimitOrderRequest, StopLossRequest
from alpaca.trading.enums import OrderSide, TimeInForce, OrderClass
from gate import check

sym, qty = sys.argv[1].upper(), int(sys.argv[2])
entry, stop = float(sys.argv[3]), float(sys.argv[4])
api = TradingClient(os.environ["ALPACA_KEY"], os.environ["ALPACA_SECRET"], paper=True)

acct = api.get_account()
busy = {p.symbol for p in api.get_all_positions()} | {o.symbol for o in api.get_orders()}
why = check(qty, entry, stop, float(acct.equity), len(busy),
            float(acct.equity) - float(acct.last_equity))
if sym in busy:
    why = why or "already have a position or order in this symbol"
if why:
    sys.exit("BLOCKED: " + why)

if input(f"Paper buy {qty} {sym} at {entry}, stop {stop}? type yes: ") != "yes":
    sys.exit("Not sent.")
api.submit_order(LimitOrderRequest(
    symbol=sym, qty=qty, side=OrderSide.BUY, limit_price=entry,
    time_in_force=TimeInForce.GTC,  # GTC so the stop does not expire overnight
    order_class=OrderClass.OTO, stop_loss=StopLossRequest(stop_price=stop)))
print("Sent to paper account.")

```

代码中写死了 paper=True，并且会要求你输入 yes 确认。未成交的订单在你手动取消前会一直保持有效，因此每天傍晚都要检查一遍。

### 第 6 步：锁好门

这是所有人都会跳过的一步。配置智能体的权限，让它只能写入 ideas.txt。绝不能允许它编辑 referee.py、judge.py、gate.py、order.py、trials.csv 或 opened.txt，也不应让它看到你的密钥。

一份 AI 可以删除的日志，根本算不上日志。

### 第 7 步：让它在夜间自动运行

把侦察提示词保存为 night.txt，并设置定时任务：

```
0 2 * * 1-5  cd ~/desk && claude -p "$(cat night.txt)" >> night.log 2>&1

```

这是 Claude Code 的命令版本，其他智能体也有各自的无头模式命令。记得给它配置第 6 步中严格受限的权限。

早上由你亲自运行裁判程序。大多数早晨，所有结果都会是 REJECT。这正是交易台在正常工作。

### 投入真金白银之前

- 裁判给出了通过结果。

- 随后该点子在模拟盘中至少存活了 30 天。

- 计入交易成本后，模拟盘结果与回测表现一致。

- 你能用一句话说清楚：当你赚钱时，亏钱的是谁。

少一条就立刻停下。这套交易台无法保证盈利。我的交易成本只是简单假设，评委仍可能出错，而真实市场的变化方式也是随机数无法模拟的。

### 想核对我的数据？

表格中的数据每行均来自 100 个模拟市场，全部用上文的文件生成。回复 DESK，我会把完整脚本发给你。

### 一条提示词搭建整套系统

把这篇文章粘贴给你的智能体，然后发送：

> 在一个空文件夹里搭建这套交易台，每次只写一个文件。每写完一个文件，运行一个能证明它可以触发失败拦截的测试，把输出展示给我并等待确认。仅使用模拟交易。绝不要为了强行让某个结果通过而削弱裁判或闸门。

在相信你最得意的策略之前，先回答一个问题：在找到它之前，你一共试过多少个策略？

回复你的数字，诚实作答。顺便把这篇文章发给那个总爱给你看完美回测曲线的朋友。

非投资建议。
