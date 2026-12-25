---
title: "让世界动起来"
date: "2026-12-24 01:41:47"
updated: "2026-12-24 01:41:47"
permalink: 2026/12/24/openai-animating-worlds/
description: "中文翻译。原作者 OpenAI。原文：https://openai.com/index/animating-worlds/"
tags:
  - "中文翻译"
  - "AI"
  - "OpenAI"
  - "动画制作"
categories:
  - 翻译
cover: /uploads/openai-animating-worlds/cover-og.jpg
audio: /uploads/openai-animating-worlds/audio.mp3
audio_mode: podcast
audio_duration: "06:36"
---
中文翻译｜原作者 [OpenAI](https://x.com/OpenAI)

原文：<https://openai.com/index/animating-worlds/>

原推：<https://x.com/OpenAI/status/2135793003688288338>

![](/uploads/openai-animating-worlds/cover-og.jpg)

深入预览艺术家如何利用 AI 创作并精细打磨完全可编辑的动画。

我们在此深入预览艺术家如何借助我们最先进的模型，创作完全可编辑的动画。在构建更智能模型的过程中，最令我们兴奋的事情之一，就是能够帮助更多人创造出美好的作品。编程与工具调用能力的进步，使这些模型能够构建整个世界并赋予其动态生命，同时让艺术家能够精准掌控从场景布光到角色微笑时机的一切细节。

通过 OpenAI Voyager，我们正让部分企业和研究机构抢先体验这些最先进的 AI 能力。

该项目中的首批模型之一是 GPT‑Ada，这款模型能够编写代码并使用专业 3D 工具，创建构成动画影片的角色、环境和镜头运动。由于艺术家可以独立编辑其中的每一个元素，他们能够在整个制作过程中随时回溯调整创意决策、尝试不同的创作方向，并保留场景中希望留存的细节。

## 动画习作

开场影片和以下动画习作首次展示了艺术家如何使用我们的模型进行动画创作。每部习作都探索了创作流程的不同侧面，从搭建精细环境、为角色赋予动态，到尝试不同的构图、布光与镜头运动。

请开启 JavaScript 以浏览影片画廊。

使用方向键选择影片，然后按 Enter 键对比渲染画面与网格模型。

## 从代码到银幕

构建一个动画世界，需要对物体的运动方式、光线与不同材质的交互规律，以及场景中局部的变化如何影响周围一切进行推理。我们的模型可以通过代码来模拟这些交互。

同一个底层 3D 世界还可以改编用于其他创意项目。例如在游戏开发中，我们使用 GPT‑Ada 将一部动画影片的世界转化为可游玩的游戏，让玩家能够跳出原有故事，自由探索环境并与角色互动。

影片无法加载。

加载中…

播放《Provenance》

示例指令

将一条红围巾从集市摊位一路带到山羊的角上。

布料垂坠

scarf/

costume.py:27

26

def draw(

s,

times):

27

 p,

q =

 map(

cloth,

times)

28

 n,

m =

 normals(

p),

normals(

q)

29

 s

.mesh(

p,

TRI,

mat,

end=q,

normal=n,

normal_end=m,

uv=UV)

布料垂坠

scarf/

costume.py:29

26

def draw(

s,

times):

27

 p,

q =

 map(

cloth,

times)

28

 n,

m =

 normals(

p),

normals(

q)

29

 s

.mesh(

p,

TRI,

mat,

end=q,

normal=n,

normal_end=m,

uv=UV)

摄像机

shot.py:211

208

def eye(

t):

210

 at =

 _boom(

t)

211

 az,

 el =

 np

.radians(

_head(

t))

215

 focal =

 _zoom(

t) / 36.

伊卡特纹样

scarf/

costume.py:10

9

def scarf(

s):

10

 color,

 feature =

 ikat

.swatch(

)

示例指令

将一条红围巾从集市摊位一路带到山羊的角上。

1. 布料垂坠

scarf/

costume.py

26

def draw(

s,

times):

27

 p,

q =

 map(

cloth,

times)

28

 n,

m =

 normals(

p),

normals(

q)

29

 s

.mesh(

p,

TRI,

mat,

end=q,

normal=n,

normal_end=m,

uv=UV)
2. 摄像机

shot.py

208

def eye(

t):

210

 at =

 _boom(

t)

211

 az,

 el =

 np

.radians(

_head(

t))

215

 focal =

 _zoom(

t) / 36.
3. 伊卡特纹样

scarf/

costume.py

9

def scarf(

s):

10

 color,

 feature =

 ikat

.swatch(

)

场景 材质 影片 场景 材质 影片 场景 材质 影片

GPT‑Ada 编排了作用在围巾上的各种力，物理模拟则计算出织物在整个旅程中的动态响应。甚至连围巾挂在山羊角上的那一刻，也是在同一次连续模拟中自然发生的。

影片无法加载。

加载中…

播放《Linea》

示例指令

沿着扶手一路向下，前往冰层之下的城市。

扶手

shot/

rail.cpp:440

440

barrier(

r,

in);

441

barrier(

r,

out);

扶手

shot/

rail.cpp:441

440

barrier(

r,

in);

441

barrier(

r,

out);

站台

shot/

station.cpp:396

395

Station kit(

s);

396

kit

.build(

Build(

a),

portSign(

s));

397

a

.finish(

s)

.place(

s,

translate(

{-1 7,

14,

268})*rotateZ(

8*deg));

摄像机

camera.py:200

196

lens =

 zoom_at(

t) * breathing

200

return Camera(

track(

t),

 rotation,

201

 lens=lens,

 aperture=

lens/5.,

 inv_focus=focus)

冰墙

shot/

ice.cpp:16

15

return scene

.add(

Material{

16

 .inside=

Medium::ice,

.shader=

Shader::wall

17});

示例指令

沿着扶手一路向下，前往冰层之下的城市。

1. 扶手

shot/

rail.cpp

440

barrier(

r,

in);

441

barrier(

r,

out);
2. 站台

shot/

station.cpp

395

Station kit(

s);

396

kit

.build(

Build(

a),

portSign(

s));

397

a

.finish(

s)

.place(

s,

translate(

{-1 7,

14,

268})*rotateZ(

8*deg));
3. 摄像机

camera.py

196

lens =

 zoom_at(

t) * breathing

200

return Camera(

track(

t),

 rotation,

201

 lens=lens,

 aperture=

lens/5.,

 inv_focus=focus)
4. 冰墙

shot/

ice.cpp

15

return scene

.add(

Material{

16

 .inside=

Medium::ice,

.shader=

Shader::wall

17});

场景 材质 影片 场景 材质 影片 场景 材质 影片

GPT‑Ada 在 900 万个网格单元上模拟了水下水流，以计算气泡在升降机尾流中的运动轨迹。它还追踪了光线在玻璃窗内外两个表面上的折射与反射。

影片无法加载。

加载中…

播放《Votive》

示例指令

从一滴露珠开始，拉远镜头，展现出云端之上的城市。

叶片

dew/

macro.py:27

27

hem

.tailor(

leaf,

mark)

28

v =

 Varnish(

leaf,

mark)

29

p,

rel,

n,

tris =

 blade

.mesh(

leaf)

叶片

dew/

macro.py:29

27

hem

.tailor(

leaf,

mark)

28

v =

 Varnish(

leaf,

mark)

29

p,

rel,

n,

tris =

 blade

.mesh(

leaf)

对焦

world/

glide.py:119

117

def camera(

t):

119

 D =

 focus(

t)

123

 return Camera

.lens(

position(

t),

 basis,

 mm=mm,

 focus=

1/D,

 fstop=

mm/aperture)

水滴

dew/

skin.py:204

202

M =

 poise

.matrix(

poise

.times)

203

for i,

s in enumerate(

take):

204

 s

.place(

B,

f'meniscus{i}',

M,

poise

.times)

示例指令

从一滴露珠开始，拉远镜头，展现出云端之上的城市。

1. 叶片

dew/

macro.py

27

hem

.tailor(

leaf,

mark)

28

v =

 Varnish(

leaf,

mark)

29

p,

rel,

n,

tris =

 blade

.mesh(

leaf)
2. 对焦

world/

glide.py

117

def camera(

t):

119

 D =

 focus(

t)

123

 return Camera

.lens(

position(

t),

 basis,

 mm=mm,

 focus=

1/D,

 fstop=

mm/aperture)
3. 水滴

dew/

skin.py

202

M =

 poise

.matrix(

poise

.times)

203

for i,

s in enumerate(

take):

204

 s

.place(

B,

f'meniscus{i}',

M,

poise

.times)

场景 材质 影片 场景 材质 影片 场景 材质 影片

为了捕捉雨滴挣脱滑落的瞬间，模型以 0.14 毫米的分辨率模拟了重力与表面张力，甚至将风对叶片弯曲的影响也计算在内。

影片无法加载。

加载中…

播放《Refuge》

示例指令

在一台生锈的机器内部，为两只鸟提供一处筑巢之地。

机壳

refuge/

mech/

collar.py:84

80# The cassette. Hard plane underneath to mount to 84

case =

 g

.plate(

body,

 .171,

 .019,

 rounding=

.038,

pitch=

.060)

紧固件

refuge/

mech/

collar.py:128

128

foot

.add(

g

.lathe(

shoulder,

rounding=

.0008,

segments=38),

 'ore')

129

foot

.bolts(

[[0,

0,

.039]],

 .026,

 "zinc")

紧固件

refuge/

mech/

collar.py:129

128

foot

.add(

g

.lathe(

shoulder,

rounding=

.0008,

segments=38),

 'ore')

129

foot

.bolts(

[[0,

0,

.039]],

 .026,

 "zinc")

雨滴

refuge/

rain.py:23

23

Bolt =

 np

.array(

[-. 61755,

-. 89157,

 .5585])

84

def _center(

h,

 x,

 y):

85

 return Bolt + np

.array(

[x,

 y,

-h])*.001

雨滴

refuge/

rain.py:85

23

Bolt =

 np

.array(

[-. 61755,

-. 89157,

 .5585])

84

def _center(

h,

 x,

 y):

85

 return Bolt + np

.array(

[x,

 y,

-h])*.001

示例指令

在一台生锈的机器内部，为两只鸟提供一处筑巢之地。

1. 机壳

refuge/

mech/

collar.py

80# The cassette. Hard plane underneath to mount to 84

case =

 g

.plate(

body,

 .171,

 .019,

 rounding=

.038,

pitch=

.060)
2. 紧固件

refuge/

mech/

collar.py

128

foot

.add(

g

.lathe(

shoulder,

rounding=

.0008,

segments=38),

 'ore')

129

foot

.bolts(

[[0,

0,

.039]],

 .026,

 "zinc")
3. 雨滴

refuge/

rain.py

23

Bolt =

 np

.array(

[-. 61755,

-. 89157,

 .5585])

84

def _center(

h,

 x,

 y):

85

 return Bolt + np

.array(

[x,

 y,

-h])*.001

场景 材质 影片 场景 材质 影片 场景 材质 影片

GPT‑Ada 通过模拟四种不同类型的纤维来呈现筑巢材料，每种纤维都具有各自的刚度与空气阻力。

影片无法加载。

加载中…

播放《Fall》

示例指令

让一座空间站坠入木星的云层。

空间站轮环

fall/

station.py:36

35

b =

 Builder(

stock)

36

b

.install(

wheel

.ring)

37

self

.hoop =

 b

.group(

)

辐条

fall/

station.py:41

39

b =

 Builder(

stock)

40

b

.install(

hub

.rotor)

41

self

.spokes =

 bend

.spokes(

b

.group(

))

帆板

fall/

station.py:70

68

self

.chassis

.add(

g,

t0,

t1)

69

for i in range(

3):

70

 g

.place(

self

.sails

.wing(

i,

t0,

t1))

大气层

fall/

production.py:82

80

self

.station =

 station

.Station(

)

82

self

.planet =

 atmos

.create(

device,

quality

.bake,

palette

.air,

palette

.pigments)

示例指令

让一座空间站坠入木星的云层。

1. 空间站轮环

fall/

station.py

35

b =

 Builder(

stock)

36

b

.install(

wheel

.ring)

37

self

.hoop =

 b

.group(

)
2. 辐条

fall/

station.py

39

b =

 Builder(

stock)

40

b

.install(

hub

.rotor)

41

self

.spokes =

 bend

.spokes(

b

.group(

))
3. 帆板

fall/

station.py

68

self

.chassis

.add(

g,

t0,

t1)

69

for i in range(

3):

70

 g

.place(

self

.sails

.wing(

i,

t0,

t1))
4. 大气层

fall/

production.py

80

self

.station =

 station

.Station(

)

82

self

.planet =

 atmos

.create(

device,

quality

.bake,

palette

.air,

palette

.pigments)

场景 材质 影片 场景 材质 影片 场景 材质 影片

GPT‑Ada 计算了超过 1200 万条模拟光线路径，以渲染闪电照亮云层的效果。模型还计算了帆板在脱落瞬间的速度与自旋，模拟出它翻滚坠落的姿态。

## 打造属于你自己的场景

在场景成型的过程中，艺术家可以与 GPT‑Ada 反复交互：输入自己的视觉设计、描述脑海中的构想、审视生成结果，并通过后续提示词不断打磨各个细节。

在一段动画中，我们让 GPT‑Ada 从恐龙的视角去想象这个世界。在此基础上，我们探索了对布光、天气、镜头角度乃至恐龙外观的各种调整。艺术家既可以通过对话继续精细调整同一场景，也可以随时接手进行手动编辑。

在日落时分照亮山谷。 01: 日落 02: 树木 03: 降雨 04: 红色沙尘 05: 白雪与羽毛 06: 铜质棘刺 07: 三只角 08: 角与颈盾 09: 蓝色斑纹 10: 眼部特写 11: 金属装甲 01: 日落 02: 树木 03: 降雨 04: 红色沙尘 05: 白雪与羽毛 06: 铜质棘刺 07: 三只角 08: 角与颈盾 09: 蓝色斑纹 10: 眼部特写 11: 金属装甲 01: 日落 02: 树木 03: 降雨 04: 红色沙尘 05: 白雪与羽毛 06: 铜质棘刺 07: 三只角 08: 角与颈盾 09: 蓝色斑纹 10: 眼部特写 11: 金属装甲 《The Carry》 随着地貌变化，Salt 走向 Bell。Salt 变成一只三角龙，长出一根弯曲的独角，最终化身为一台机器。 在日落时分照亮山谷。 让山谷布满树木。 引入一场暴风雨。 让红色沙尘席卷沙丘。 加上白雪和羽冠。 在头冠上加上铜质棘刺。 给恐龙加上三只角。 给它加上一根弯角和颈盾。 将斑纹涂成蓝色。 拉近到眼部特写。 把恐龙变成机械形态。

## 开启声音

对场景中所发生一切进行推理的同样能力也延伸到了声音领域，有助于将音效与画面动作精准匹配，细致到每一个动作的时机与物理特性。艺术家可以使用提示词尝试不同的声音效果，随后再手动微调各个细节。

## 蝠鲼特快（The Manta Express）

双翼划动

鳃部水流声

播放位置

### 音频时间轴

## 展望未来

从一开始，动画师们就参与塑造了这项研究，向我们展示了模型在哪些地方切实有用，又在哪些地方存在不足。

随着研究的深入，我们希望了解这些能力如何帮助独立艺术家和小型团队承接以往难以企及的项目，并让艺术家在整个制作过程中拥有更大的自由度去大胆尝试。

我们正通过 OpenAI Voyager，与有志于同我们一起探索和塑造这些能力的合作伙伴继续推进这项工作。如果你有兴趣探索我们的最新模型如何为你所在的动画与影视创作提供支持，我们非常期待听到你的声音。

播放视频

OpenAI © 2015–2026
