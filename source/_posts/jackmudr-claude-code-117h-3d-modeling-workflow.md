---
title: "Claude Code狂跑117小时、消耗131亿Token！一套让AI精准复刻3D角色的建模工作流"
date: 2027-01-02 10:36:00
kind: repost
categories:
  - 转载
tags:
  - "AI"
  - "内容生产"
  - "3D视觉"
author: "Jack (@Jackmudr)"
source_name: "X"
original_url: https://x.com/Jackmudr/status/2138899130051346638
original_title: "Claude Code狂跑117小时、消耗131亿Token！一套让AI精准复刻3D角色的建模工作流"
canonical_original: true
cover: /uploads/jackmudr-claude-code-117h-3d-modeling-workflow/cover.jpg
---

> 原作者：Jack (@Jackmudr)｜原文：<https://x.com/Jackmudr/status/2138899130051346638>（2027-01-01）

![封面：Claude Code狂跑117小时、消耗131亿Token！一套让AI精准复刻3D角色的建模工作流](/uploads/jackmudr-claude-code-117h-3d-modeling-workflow/cover.jpg)

让Claude Code操控Blender制作一个写实3D人物，到底能做到什么程度？
日本开发者 @paseriINU 分享了一次持续9天的AI建模实验。
从第一版充满塑料感的人脸，到逐渐接近照片质感的3D角色，整个过程累计运行约117小时，记录了131亿Token的消耗。
但这次实验真正值得研究的，并不是消耗了多少Token，而是开发者最终找到了一种让AI持续提高建模精度的方法。
他将参考图片作为评分基准，通过程序计算人物各个部位的形状、颜色和深度差异，让Claude Code根据检测结果修改模型，再重新渲染、评分。
不再反复告诉AI“眼睛不像”“头发不自然”“脸再精致一点”，而是直接告诉它哪里存在偏差、偏差有多大，以及修改后是否真的有所改善。
这套方法甚至可以扩展到3D游戏角色、数字人、产品建模和建筑场景复刻。
一、为什么AI制作写实3D人物容易陷入恐怖谷？
AI能够通过Blender Python API控制顶点、材质、灯光、骨骼和摄像机。
但是，能够操作Blender，不代表能够准确判断人物是否真实。
例如，你让Claude Code根据参考图修改人物的头发。
它可能解决了头发扭曲的问题，却改变了发束的粗细和长度；调整了眼睛的位置，却破坏了原本正确的面部比例。
甚至可能出现以下情况：
• Blender渲染失败，AI却拿上一次的渲染图进行验收。
• 修改了材质节点，但实际使用的是另一套材质。
• 正面看起来很像，旋转到侧面后，鼻梁和下巴完全不对。
• 为了让脸部颜色接近参考图，将阴影直接画进皮肤贴图，导致换个灯光就穿帮。
传统的AI建模流程缺少一个关键环节：能够反复执行、量化比较的质量检测系统。
开发者为此开源了一个工具。
二、reference-score：给AI建模增加自动评分系统
GitHub：
https://github.com/paseriINU/reference-score
这个工具的核心思想很简单：将参考图作为100分的基准，计算当前渲染图与参考图之间的差异。
不只是对整张图片进行比较，还可以针对耳朵、眼睛、鼻子、头发、皮肤等局部区域进行评分。
主要关注三个维度。
01. 形状相似度
通过比较参考图与渲染图中对应区域的轮廓重叠程度，判断模型的形状是否准确。
例如，耳朵的位置、鼻梁的高度、发型的外轮廓。
可以使用IoU等指标衡量两个区域的重叠程度。
02. 颜色相似度
通过色差指标ΔE衡量对应区域的颜色差异。
相比直接比较RGB数值，这类指标更适合辅助判断人眼能够感受到的颜色变化。
例如，肤色是否偏黄、头发是否过黑、嘴唇颜色是否过于鲜艳。
03. 深度相似度
通过深度估计辅助检查人物的立体结构。
防止AI仅仅通过贴图和阴影制造出看似正确的正面效果，实际模型却缺少鼻梁、眼窝和面部起伏。
最终形成一个自动化建模循环：
读取参考图 → 修改Blender模型 → 重新渲染 → 局部评分 → 对比历史版本 → 保留有效修改或回滚。
根据提供的实验记录，开发者引入量化评分后，在约5个半小时内将耳朵的评分从48提高到90，侧面头发从75提高到92。
这里的90分是该工作流内部的相似度目标，并不意味着模型已经达到90%的真实人体还原精度。
三、安装量化评分工具
整个项目采用MIT许可证，包含评分工具、Blender建模示例代码以及专门提供给AI Agent的操作指南。
01. 不安装任何依赖，直接体验
下载项目：
https://github.com/paseriINU/reference-score
解压后，使用浏览器打开：
view/pick.html
分别导入参考图片和当前渲染图片，就可以查看不同区域的形状及颜色差异。
图片在本地处理，不需要上传到外部服务器。
这个方式适合手动检查，但如果希望Claude Code自动修改、渲染和评分，建议安装命令行版本。
02. 安装命令行评分工具
需要Python 3.10或以上版本。
macOS和Linux用户：
git clone https://github.com/paseriINU/reference-score.git
cd reference-score

python3 -m venv .venv

.venv/bin/python -m pip install -r requirements.txt
Windows用户：
git clone https://github.com/paseriINU/reference-score.git
cd reference-score

python -m venv .venv

.\.venv\Scripts\python.exe -m pip install -r requirements.txt
安装完成后，先使用仓库自带的示例图片验证：
.venv/bin/python score.py samples/ref.jpg samples/before.jpg --note "初始版本"
再测试修改后的图片：
.venv/bin/python score.py samples/ref.jpg samples/after.jpg --note "优化模型"
运行完成后，打开：
result/index.html
可以查看局部评分、差异区域、图片叠加效果和历史修改记录。
Windows用户将后续命令中的 .venv/bin/python 替换为 .\.venv\Scripts\python.exe 即可。
03. 给自己的3D模型评分
假设已经准备好正面和侧面的参考图，以及Blender渲染结果。
执行：
.venv/bin/python score.py \
ref/front.png renders/front.png \
ref/side.png renders/side.png \
--file character.blend \
--note "调整耳朵位置和角度"
工具会比较不同视角的评分，并保存历史最佳版本。
如果修改后效果反而变差，可以执行：
.venv/bin/python score.py --back --file character.blend
恢复已保存的最佳模型文件。
注意，回滚只针对指定文件，不会自动恢复整个项目中的贴图、外部资产和其他依赖文件。因此仍然建议使用独立备份或Git进行版本管理。
四、评分系统到底是怎么计算的？
理解评分机制非常重要，否则AI可能为了追求高分而修改错误的地方。
01. 形状评分
形状分数 = 重叠面积 ÷ 并集面积 × 100
例如，参考图与当前渲染图中的耳朵区域：
重叠面积为900像素。
两个区域的并集面积为1000像素。
那么形状评分就是90分。
02. 颜色评分
项目采用基于ΔE的色差计算方式。
颜色评分 = 100 − 平均ΔE × 4
色差越小，颜色得分越高。
03. 局部最终评分
取形状分和颜色分中较低的一个。
例如：
形状评分：95分。
颜色评分：72分。
最终局部评分：72分。
这样可以避免AI通过其中一个维度的高分掩盖另一个维度的问题。
04. 整体评分
根据不同区域的面积平方根进行加权。
面积较大的脸部、身体和头发会占据更高权重，但不会完全淹没眼睛、嘴唇等小区域的问题。
纯色背景不参与整体评分，避免背景占据大量画面导致虚高。
05. 防止修改出现退化
项目还内置了版本判断机制：
• 任意视角整体评分下降1分或以上，可以判定为不合格。
• 手动指定的重点区域下降5分或以上，可以判定为不合格。
• 缺少必要视角或者图片整体位置偏移时，暂缓接受新版本。
• 有效改善的版本保存为新的最佳版本。
这一机制对于AI自主建模非常重要。
正面变得更好看，但侧面变得更差，不能算作有效优化。
五、不要让AI从零雕刻人头，直接使用Google的3D人体模型
制作写实人物时，最难的不是生成一个人形网格，而是确保人体解剖结构和面部比例合理。
可以直接使用Google公开的GNM和GLR模型作为建模基础。
01. GNM：参数化3D人体模型
GNM全称Generative aNthropometric Model。
它基于高分辨率人体扫描数据建立统计模型，可以通过参数控制：
• 面部身份特征。
• 头部形状。
• 面部表情。
• 头部姿态。
• 眼球、牙齿和舌头等内部结构。
GNM Body预览版还包��身体、手部和面部网格。
模型采用Apache 2.0许可证，可用于研究和商业应用，但具体人物参考素材仍需具备相应使用权。
官方模型：
https://huggingface.co/google/gnm-v4
头部模型下载：
https://huggingface.co/google/gnm-v4/resolve/main/v4_0/gnm_head.npz
全身模型下载：
https://huggingface.co/google/gnm-v4/resolve/main/v4_0/gnm_body.npz
如果只制作人物胸像，可以优先下载头部模型，不需要提前处理整个身体。
02. GLR：729个人脸关键点
GLR是Google开发的高密度人脸关键点检测模型。
可以从单张裁剪后的RGB人脸图片中预测729个二维关键点：
• 663个面部关键点。
• 66个舌头关键点。
这些关键点可以与GNM模型中的对应顶点建立映射关系，辅助完成3D头部网格拟合。
官方模型：
https://huggingface.co/google/glr-v4
轻量版模型约33MB，适合普通电脑进行CPU推理。
模型文件：
https://huggingface.co/google/glr-v4/resolve/main/v4_0/tflite/glr_head_small/model.tflite
关键点映射及配置文件：
https://huggingface.co/google/glr-v4/resolve/main/v4_0/tflite/glr_head_small/metadata.json
03. 两个模型如何配合使用？
完整技术路线：
参考人脸图片 → GLR提取二维关键点 → 建立与GNM顶点的对应关系 → 优化头型及相机参数 → 导出3D网格 → 导入Blender。
这里还需要编写参数拟合和网格导入代码。
GNM和GLR并不是下载后就能直接生成完整写实人物的Blender插件。
它们主要解决人体几何结构和面部定位问题，皮肤、头发、服装、材质和灯光仍然需要继续制作。
六、先建立正确的参考图系统
很多AI建模项目从第一步就已经埋下了问题。
给AI提供十几张人物图片，但这些图片中的脸型、发型、身材比例甚至不是完全一致的。
AI试图同时满足所有参考图，最后反而生成了一个完全不同的人。
建议将参考素材划分为四类。
主参考图
选择一张最能代表目标人物的正面图片，作为面部身份和整体比例的最高优先级参考。
辅助视角
包括左侧面、右侧面、背面和45度斜侧面。
用于验证人物的空间结构。
局部细节图
眼睛、鼻子、嘴唇、耳朵、发际线、服装和配饰。
用于建立局部验收标准。
分层参考图
分别提取皮肤、头发、服装和配饰区域，尽可能保留原图的尺寸、位置及轮廓。
可以通过图像分割工具辅助完成。
推荐SAM 2：
https://github.com/facebookresearch/sam2
如果只有一张正面图，也可以利用AI图像或视频模型生成多角度参考素材。
但生成出来的侧面和背面属于推测结果，不是真实的几何测量数据。
因此需要先检查人物一致性，再决定是否将它们纳入评分系统。
七、相机没有对齐之前，不要修改五官
这是整个建模流程中最容易被忽略的一步。
同一个3D人物，使用不同焦距和拍摄距离，脸部比例会产生明显变化。
广角近距离拍摄可能让鼻子显得更大，面部边缘向后收缩。
较长焦距、较远距离拍摄则可能让脸部看起来更平坦。
如果参考图和Blender相机的透视关系不一致，AI就可能通过错误地修改人体结构来补偿相机偏差。
reference-score仓库已经提供了相机辅助代码：
blender/camera.py
例如，评分工具发现渲染图存在整体位置和尺寸偏差，可以使用：
import bpy
import sys

sys.path.insert(0, "blender")

from camera import settle

settle(
    bpy.context.scene.camera,
    W=900,
    scale=1.020,
    x=-21,
    y=-11
)
这里的参数来自具体图片的偏移检测结果，不能直接照搬到其他人物。
正确的操作顺序：
使用GNM建立基础头型。
根据GLR关键点估计头部姿态。
优化相机焦距、位置和构图。
使用纯灰色材质渲染人物。
检查正面和侧面轮廓。
确认相机后，再修改面部几何结构。
建议将相机参数单独保存，避免后续Agent为了提高某个部位的评分，随意移动相机。
八、写实人物最重要的4个建模细节
reference-score仓库不只是一个评分工具，还公开了开发者制作写实角色时使用的部分Blender代码。
其中有几个模块非常值得直接复用。
01. 眼睛：解决玻璃珠和死鱼眼问题
对应文件：
blender/eye.py
写实眼睛不能只使用一个带虹膜贴图的球体。
需要分别考虑：
• 眼球基础几何结构。
• 虹膜和瞳孔。
• 透明角膜。
• 光线折射。
• 眼睑与眼球的接触关系。
• 泪线及眼角湿润效果。
如果角膜、虹膜和材质关系不正确，即使眼睛的轮廓完全匹配参考图，渲染结果仍然会显得没有生命力。
仓库提供了独立的眼睛渲染示例：
blender -b --factory-startup \
--python blender/demo_eye.py \
-- out/eye.png
可以先运行示例，再将对应材质和几何结构整合进人物工程。
02. 皮肤：不要把整张脸做成塑料材质
对应文件：
blender/skin.py
blender/split.py
真实皮肤具有复杂的光线反射和散射特性。
可以将皮肤表现拆分为：
• 基础肤色。
• 表面细节和毛孔。
• 较锐利的表面高光。
• 较宽泛的柔和高光。
• 次表面散射。
• 不同面部区域的粗糙度变化。
鼻尖、额头和脸颊不应该完全使用相同的粗糙度参数。
开发者还提供了辅助拆分肤色和高光差异的代码，帮助Agent判断当前颜色偏差究竟来自材质，还是来自光照。
这一点很重要。
如果参考图中的阴影被直接烘焙进肤色贴图，那么人物转身或者改变灯光时，就会出现明显的不自然效果。
03. 头发：先做整体发型，再增加细节
对应文件：
blender/strands.py
blender/hair.py
blender/strands_in.py
AI制作头发时，经常犯一个错误：生成大量均匀分布的发丝，试图通过数量增加真实感。
结果看起来像一个毛绒头盔。
更合理的方式是分层制作。
第一层：确定整体发型、发际线和头发体积。
第二层：建立主要发束及生长方向。
第三层：将大块发束拆分成更细的发缕。
第四层：调整发束之间的间隙、遮挡和阴影。
第五层：增加少量碎发、翘起的发丝和轮廓细节。
最后才增加发丝密度。
仓库提供了程序化毛发生成示例：
.venv/bin/python -m pip install scipy opencv-python

.venv/bin/python blender/demo_strands.py out/hair.npz
生成毛发数据后，使用Blender渲染：
blender -b --factory-startup \
--python blender/demo.py \
-- out/hair.npz out/demo.png
支持GPU渲染的环境可以尝试：
blender -b --factory-startup \
--python blender/demo.py \
-- out/hair.npz out/demo.png --gpu
这些示例可以作为头发生成系统的起点，不需要让Claude Code重新发明一套毛发算法。
04. 灯光：验证人物是否真的具有真实感
对应文件：
blender/light.py
blender/render.py
blender/tone.py
建议至少建立三套测试灯光：
• 柔和正面光：检查肤色、五官和整体表现。
• 45度侧光：检查鼻梁、眼窝、面部起伏和皮肤高光。
• 轮廓逆光：检查头发边缘、发丝细节和人物轮廓。
评分时使用与参考图尽量一致的灯光。
额外的测试灯光用于人工或视觉模型验收，不要直接与不同光照条件下的参考图进行评分比较。
一个真正具有合理几何结构和材质的人物，不应该只能在某个固定角度、某套固定灯光下看起来真实。
九、加入深度检测，防止AI做出一张平面脸
仅凭正面轮廓和颜色评分，仍然可能出现问题。
开发者在仓库中展示过一个测试：将人头模型的深度压缩后，形状与颜色评��仍然能够达到92分。
这说明二维图片相似，并不代表三维结构正确。
reference-score为此增加了深度估计功能，使用Depth Anything V2 Small。
GitHub：
https://github.com/DepthAnything/Depth-Anything-V2
安装深度检测依赖，需要Python 3.11或以上版本：
.venv/bin/python -m pip install -r requirements-depth.txt
运行：
.venv/bin/python score.py \
ref/front.png renders/front.png \
--depth
第一次使用时会下载约100MB的深度模型。
它可以辅助发现：
• 鼻梁过低。
• 眼窝深度不足。
• 面部过于扁平。
• 局部结构过度突出。
• 头部前后比例异常。
默认会提示达到一定阈值的深度差异，例如8%以上的相对差异。
但必须注意，单目深度估计不是精确的3D测量。
这个百分比不能直接理解为人物实际尺寸误差，深度结果也不会计入reference-score的正式评分。
建议结合侧面渲染、Blender实际几何数据和人工视觉检查共同判断。
十、建立真正可以无人值守的建模循环
如果只是安装评分工具，然后继续手动告诉Claude Code哪里需要修改，依然没有充分利用这套工作流。
应该让Agent自己完成渲染、评分、修改和回滚。
建议建立以下项目结构：
character-studio/
├── AGENTS.md
├── NEXT.md
├── references/
│   ├── front.png
│   ├── side.png
│   ├── back.png
│   └── details/
├── models/
├── scripts/
├── renders/
├── checkpoints/
├── materials/
├── reference-score/
└── character.blend
每次修改模型时，必须执行以下步骤：
读取当前最佳版本。
根据评分报告选择一个主要问题。
保存修改前的模型。
执行Blender Python脚本。
使用新的输出文件名重新渲染。
检查渲染是否成功。
对正面、侧面和斜侧面重新评分。
比较历史最佳版本。
接受有效修改，或者回滚退化版本。
更新NEXT.md及历史记录。
可以利用reference-score自带的停止条件控制循环。
.venv/bin/python score.py \
ref/front.png renders/front.png \
ref/side.png renders/side.png \
--file character.blend \
--goal 90 \
--limit 30 \
--patience 5 \
--note "本轮模型优化"
参数含义：
• --goal 90：整体评分目标设为90分。
• --limit 30：限制评分迭代次数。
• --patience 5：连续多次无法超过最佳版本时停止。
这些参数负责提供停止信号，真正的自动循环仍然需要Agent或外部脚本进行调度。
如果达到停止条件但模型依然不够真实，应当改变技术方案，而不是无限增加迭代次数。
十一、如何防止Claude Code拿旧渲染图骗过验收？
AI开发3D场景时，一个非常常见的工程问题是：
Blender渲染失败，但输出目录中还存在上一次生成的图片。
Agent读取旧图片，以为当前修改已经成功。
建议每轮渲染使用独立文件名，并记录模型文件哈希、渲染时间和执行结果。
下面是一个基础的Python渲染检查脚本。
import subprocess
import hashlib
from pathlib import Path
from datetime import datetime

BLENDER = "blender"
MODEL = Path("character.blend")

render_id = datetime.now().strftime(
    "%Y%m%d_%H%M%S_%f"
)

output = Path("renders") / render_id
output.mkdir(parents=True, exist_ok=False)

model_hash = hashlib.sha256(
    MODEL.read_bytes()
).hexdigest()

cmd = [
    BLENDER,
    "-b", str(MODEL),
    "-o", str(output / "frame_"),
    "-F", "PNG",
    "-f", "1"
]

result = subprocess.run(
    cmd,
    capture_output=True,
    text=True
)

(output / "render.log").write_text(
    result.stdout + "\n" + result.stderr,
    encoding="utf-8"
)

image = output / "frame_0001.png"

if result.returncode != 0:
    raise RuntimeError("Blender渲染失败")

if not image.exists():
    raise RuntimeError("未生成新的渲染图片")

if image.stat().st_size == 0:
    raise RuntimeError("渲染图片为空")

(output / "model_hash.txt").write_text(
    model_hash,
    encoding="utf-8"
)

print("渲染完成:", image)
这只是一个单帧渲染检查示例。
实际项目还需要增加多相机切换、图片解码验证、超时控制和评分工具调用。
核心原则是：每一次评分都必须对应当前模型真实生成的新图片。
十二、131亿Token背后，最值得学习的4个省钱技巧
01. 不要让一个对话贯穿整个项目
根据提供的实验记录，131亿Token中约96%来自重复读取上下文缓存。
缓存读取通常比普通输入Token便宜，但并不意味着没有资源开销。
建议将建模任务拆成八个独立阶段：
第一阶段：参考图处理。
第二阶段：相机和头型拟合。
第三阶段：面部五官。
第四阶段：眼睛和口腔。
第五阶段：皮肤材质。
第六阶段：头发。
第七阶段：身体、服装和配饰。
第八阶段：灯光、渲染和最终验收。
每完成一个阶段，将重要参数和遗留问题写入NEXT.md，再根据上下文长度决定是否开启新会话。
NEXT.md建议包含：
• 当前阶段。
• 已完成的工作。
• 最佳模型路径。
• 相机及材质参数。
• 最新评分结果。
• 已经验证失败的方案。
• 下一步任务。
同时保留reference-score生成的 result/history.json。
这样新的Agent可以直接继承有效经验，不需要重新阅读几天的聊天记录。
02. 不要所有任务都使用最高推理档位
复杂头型拟合、毛发算法、材质异常和渲染Bug，可以交给高能力模型。
但以下工作通常不需要最高推理档位：
• 修改材质数值。
• 执行渲染脚本。
• 运行评分工具。
• 整理素材文件。
• 比较历史评分。
• 批量导出模型。
可以让Claude Code或Codex负责复杂技术方案，再将重复性执行任务交给成本更低的模型。
03. EEVEE不一定永远比Cycles快
提供的实验记录中，密集毛发场景曾出现Cycles渲染72秒、EEVEE渲染679秒的情况。
这属于特定场景下的结果，不能推广到所有Blender工程。
建议在项目早期使用相同场景、分辨率和尽量接近的画面质量进行测试。
分别记录：
• 渲染耗时。
• 显存占用。
• 内存占用。
• 毛发显示效果。
• 皮肤材质表现。
• 光影质量。
开发阶段使用低分辨率和较低采样数快速迭代。
最终验收阶段再使用高质量参数渲染。
不要每调整一次眼睛的位置，就重新渲染一张4K全身图。
04. 根据最终用途决定建模范围
如果目标只是制作一个写实人物头像：
优先完成脸部、头发、眼睛、皮肤和灯光。
没有必要提前制作全身骨骼、布料动力学和复杂动作系统。
如果目标是游戏角色：
除了外观，还需要考虑拓扑结构、骨骼绑定、LOD、纹理尺寸、实时渲染性能和动作变形。
如果目标是AI视频中的数字人：
则应该重点处理面部表情、嘴型、骨骼动画和不同视角下的人物一致性。
不要为了追求技术完整性，开发最终产品根本用不到的功能。
十三、一键搭建Claude Code写实3D建模系统的完整提示词
下面这段提示词可以直接交给Claude Code、Codex或者其他能够操作Blender的编程Agent。
你是一名专业的3D角色建模师、
Blender Python开发工程师、
计算机视觉工程师和技术美术。

你的任务是根据我提供的人物参考图片，
制作高质量、具有真实空间结构的3D角色。

禁止仅凭主观视觉判断进行无限试错���

必须建立可量化、可回滚、可持续迭代的
自动化建模和质量验收系统。

第一阶段：环境准备

检查Blender、Python、GPU和可用内存。

下载并阅读以下项目：

https://github.com/paseriINU/reference-score

重点阅读README.md、GUIDE.md、
AGENTS.md和docs/recipe.md。

优先复用仓库提供的相机、眼睛、
皮肤、头发和渲染代码。

根据实际需求下载Google GNM和GLR：

https://huggingface.co/google/gnm-v4

https://huggingface.co/google/glr-v4

验证依赖兼容性和模型文件完整性。

禁止在没有确认兼容性的情况下
盲目升级整个开发环境。

第二阶段：参考图处理

读取我提供的全部参考图片。

选择一张主参考图作为人物身份基准。

检查其他视角是否存在身份、
发型、服装和人体比例不一致的问题。

分别建立脸部、眼睛、鼻子、嘴唇、
耳朵、头发、服装及配饰参考区域。

保持参考图和区域配置固定。

未经确认不得修改评分基准。

第三阶段：基础人体模型

使用GLR提取面部关键点。

建立与GNM头部模型的顶点对应关系。

通过参数优化拟合基础头型。

建立正确的面部解剖结构。

如果需要全身模型，再引入GNM Body。

不要从零随机雕刻人头。

第四阶段：相机对齐

根据参考图优化Blender相机的焦距、
位置、旋转和构图。

使用灰色材质检查人物轮廓。

分别检查正面、侧面和45度斜侧面。

相机未对齐之前不得盲目修改五官。

保存经过验证的相机参数。

第五阶段：五官及皮肤

分别优化眼睛、鼻子、嘴唇、
耳朵、下巴和面部轮廓。

建立独立的角膜、虹膜及眼球材质。

皮肤必须具有合理的基础肤色、
粗糙度、次表面散射和微观细节。

区分材质问题与灯光问题。

禁止通过在贴图上绘制假阴影
掩盖错误的几何结构。

第六阶段：头发及服装

先建立整体发型和主要发束。

再增加发缕、阴影沟壑及轮廓碎发。

避免均匀排列的大量发丝。

根据最终用途决定毛发数量、
网格复杂度和服装制作范围。

第七阶段：量化评分

使用reference-score对每次渲染评分。

检查正面、侧面及斜侧面。

对眼睛、耳朵、鼻子、嘴唇和头发
建立独立的重点区域评分。

记录形状评分和颜色评分。

使用深度估计辅助发现面部结构异常。

将90分作为初始优化目标，
但不得将高分直接等同于最终验收通过。

第八阶段：自动迭代

每次只选择一个主要问题进行优化。

修改前保存模型及相关资产。

执行Blender脚本后重新渲染。

每次使用新的渲染文件名。

检查退出码、文件完整性及渲染日志。

禁止使用历史渲染图片冒充当前结果。

重新计算全部必要视角的评分。

如果修改导致其他重要区域明显退化，
恢复历史最佳版本。

连续5次没有有效改善时，
停止重复微调，重新分析技术方案。

每个阶段最多进行30轮评分迭代。

第九阶段：视觉验收

在不同灯光和摄像机角度下渲染人物。

检查人物身份一致性、空间结构、
皮肤质感、眼睛、毛发及服装。

检查是否存在穿模、异常变形、
错误阴影和不自然的材质。

评分通过但视觉效果不合格，
仍然必须继续修复。

第十阶段：成本控制

复杂技术问题使用高能力模型。

重复渲染、评分和文件处理
优先通过脚本执行。

开发阶段使用低成本预览渲染。

每完成一个阶段，更新NEXT.md。

保存模型参数、历史最佳版本、
失败经验和下一阶段任务。

不得无限消耗Token进行无效试错。

第十一阶段：最终交付

交付完整.blend文件。

交付所有必要贴图及外部资产。

交付正面、侧面、背面和斜侧面渲染图。

交付评分报告及历史修改记录。

根据用途导出GLB或FBX模型。

提供完整的项目运行和修改说明。

明确记录未完成及未经验证的部分。

现在先检查环境和参考素材，
制定具体实施方案，然后开始执行。
十四、这套工作流还能用在哪些地方？
reference-score并不是专门为人脸识别开发的工具。
它基于图片区域的形状和颜色进行比较，因此可以尝试扩展到其他3D建模场景。
3D游戏角色
根据人物设定图检查角色比例、发型、服装和装备。
汽车建模
根据汽车正面、侧面和背面参考图，检查车身轮廓、车灯和轮毂位置。
建筑及实景复刻
根据固定视角的实景照片检查建筑轮廓、门窗位置、材质颜色和场景布局。
工业产品建模
根据产品照片检查外壳形状、按键位置和外观比例。
AI数字人
建立稳定的人物参考标准，避免每次修改后角色身份发生变化。
对于工业零件、精确建筑测量等场景，还需要结合CAD尺寸、点云或者真实测量数据，不能仅凭图片相似度进行工程验收。
十五、完整开源工具及资料汇总
reference-score：自动量化评分及Blender示例代码
https://github.com/paseriINU/reference-score
Agent建模操作指南
https://github.com/paseriINU/reference-score/blob/main/GUIDE.md
Google GNM：参数化人体模型
https://huggingface.co/google/gnm-v4
Google GLR：729个人脸关键点检测
https://huggingface.co/google/glr-v4
Depth Anything V2：深度估计
https://github.com/DepthAnything/Depth-Anything-V2
SAM 2：图像及视频分割
https://github.com/facebookresearch/sam2
Blender MCP：让AI直接操作Blender
https://github.com/ahujasid/blender-mcp
Blender Python API
https://docs.blender.org/api/current/
Blender命令行渲染文档
https://docs.blender.org/manual/en/latest/advanced/command_line/arguments.html
这次实验最值得借鉴的地方，是将原本依赖人工审美的部分建模工作，转化成AI能够执行、验证和持续优化的工程任务。
如果能给AI建立可靠的反馈机制，那么即使更换Claude Code、Codex或者其他模型，也不需要重新摸索整套建模方法。
