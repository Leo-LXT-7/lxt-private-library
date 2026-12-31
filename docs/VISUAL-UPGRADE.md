# 视觉升级记录 · Visual Refinement (V3)

本轮只改观感与渲染管线，不改动藏书、目录、阅读器、双语、进度等既有功能。

## 一、渲染管线（P0-04）

| 项目 | 之前 | 现在 |
| --- | --- | --- |
| 材质 | `MeshPhongMaterial`（塑料高光） | `MeshStandardMaterial` + roughness/metalness 分区 |
| 色调映射 | 无 | `ACESFilmicToneMapping`，exposure 1.08 |
| 环境反射 | 无 | PMREM 由 512×256 暖色室内渐变 + 右侧亮窗生成，供金属/玻璃/皮革使用 |
| 主光 | HemisphereLight + 一盏 DirectionalLight，无阴影 | 窗侧定向"午后阳光"（2048 PCFSoft 阴影，bias -0.00012 / normalBias 0.013）+ 半球光 + 地面反弹光 + 侧补光 + 窗内点光 |
| 局部光 | 无 | 台灯、吸顶灯、两幅画的画灯各有独立 PointLight |
| 渲染方式 | 每帧渲染 | 按需渲染（dirty 标记），静止时不重绘 |
| 分级 | 无 | `low` 档（≤760px 或 ≤4 核）：关 AA、1024 阴影、PCF |

阴影 `shadowMap.autoUpdate=false`，只在场景变化时重算，避免每帧 2048² 的阴影开销。

## 二、空间与材质

- **天花板（P0-01）**：暖象牙石膏（程序化 512² 噪点+暗角，repeat 3×3）平顶 + 深胡桃浅井字梁 4×3（x=-1.65/0/1.65，z=-1.03/1.03），梁顶/梁底各加一层压条线，四周三层收边（trim / plaster / cream）；每格加 AO 渐变片（`aoTex` 径向渐变、`depthWrite:false`）做凹陷层次；中央黄铜吊杆 + 铜环 + 乳白玻璃球（emissive 0.34）。梁位与书柜立柱对齐，层高仍是 3.78m。
- **窗（P0-02）**：只保留一套木窗框；窗墙四块实体 + 开口四周奶油色 jamb 内衬 + 窗框/中梃/横档 + 玻璃（roughness .04, opacity .05, envMapIntensity .22）+ 奶油窗台与裙板 + 两枚黄铜执手。窗外改为**羽化边缘的庭院照片**（16%→26% 横向羽化）+ 柔和天空渐变背景 + 门外树篱体量，掠射角不再看到背景板硬边或空洞。
- **书柜纹理（P0-03）**：`shelfVar()` 改为在书脊图集区（x .003 / y .003 / w .492 / h .49）内部取 `.97` 缩放的随机裁剪窗，并可随机水平翻转；`offset` 与 `repeat` 严格不越界，因此不会再串到地毯/油画/木纹区。
- **地板 / 桌面（P1-03）**：地板 26 条板，每条在木纹图集区内独立取窗并带轻微色差；桌面改用 0.42×0.24 的木纹裁剪（原来 2.2×1.0 + 旋转中心，会采到书脊区，是本轮修掉的贴图错误）。
- **书桌（P1-01C）**：深胡桃台面 + 深绿皮书写垫（金线压边）+ 铜拉手三抽；桌面新增三张散纸与一封开口信。
- **台灯（P1-01A）**：黄铜底盘 + 立杆 + 横臂 + 半圆柱绿色玻璃罩（缩小到半径 0.062/0.074）+ 内发光球 + 拉链 + 局部点光。
- **书（P1-01D）**：左右两半页块各自独立的书页纹理（靠书脊一侧做 gutter 阴影），page 顶面渲染 `CHAPTER IV` 与两栏印刷体正文，侧边有页边线纹理，中间留书脊暗缝。
- **两幅画（P1-04）**：后墙 Bierstadt《Among the Sierra Nevada, California》，左墙 Walters《Hangzhou Landscape》水墨竖轴；均为三层画框（darkWood / gold / trim）+ 黄铜画灯 + 局部点光。
- **座椅**：深棕皮革扶手椅（纽扣、实木脚）。

## 三、交互与 UI（P0-05 / P1-05）

- 坐下机位从 `1.86 / 1.19 / 1.29` 移到 `1.79 / 1.15 / 0.82`（向书桌靠近约 47cm），俯角 -0.10 rad；摊开的书落在画面中下部，抬头仍能看到整面书墙。
- 停止操作 3.6 秒后 `body.quiet`：顶部工具条与底部 dock 淡到 0.12，摇杆 0.4；任何鼠标/触摸/按键立即恢复。
- 走近书架时 `#dock.near` 高亮；坐下时 `#dock.seated` 降到 0.55。
- 保留 `prefers-reduced-motion` 分支。

## 四、外部素材与许可

| 用途 | 文件 | 来源 | 许可 |
| --- | --- | --- | --- |
| 窗外庭院 | `assets/garden-src.jpg` → `assets/garden.webp` | Wikimedia Commons `File:A garden path and lawn Gibberd Garden Essex England.JPG`，作者 Acabashi | **CC BY-SA 4.0**，需署名 + 许可链接 |
| 左墙水墨 | `assets/scroll-src.jpg` → `assets/scroll.webp` | Wikimedia Commons `File:Chinese - Hangzhou Landscape - Walters 3513.jpg`，Walters Art Museum | Public domain |
| 后墙油画 | `assets/art-src.jpg` → `assets/art.webp` | `File:Albert_Bierstadt_-_Among_the_Sierra_Nevada,_California_-_Google_Art_Project.jpg`，Smithsonian / Google Art Project | Public domain |
| 渲染引擎 | `three.js` | three.js r160 | MIT（随仓库自带） |

除上述三张公版/CC 图片外，其余纹理（石膏、书页、页边线、草坪以外的室内材质）均由代码在 canvas 上程序化生成，或取自仓库自带的 `atlas.png`。**没有使用任何付费或授权不明的模型/贴图。**

CC BY-SA 4.0 的署名要求：站内 `index.html` 的落地页页脚已加入一行 credits，README 记录完整来源。

## 五、性能实测

测试环境：本机 Chrome（Playwright 驱动，headless，ANGLE 渲染），非真实手机。数据为一次采样的结果，不是三档平均。

| 场景 | Draw calls | 三角面 | 移动中 FPS | 首屏 DCL |
| --- | --- | --- | --- | --- |
| 1440×900 @2x | 479 | 15.5k | 56 | 227 ms |
| 390×844 @3x（low 档） | 342 | 6.8k | 54 | 246 ms |

移动端的 low 档自动关闭 antialias、把阴影降到 1024/PCF，几何与纹理数量同步下降（120→96 geometries，34→24 textures）。

## 六、已知问题 / 未完成

1. 书架远景中的"背景藏书"仍是 `atlas.png` 的书脊贴图，没有按 P1-02 用 InstancedMesh 做立体书；真实封面那 10 本之外的书脊依旧是平面贴图。
2. 庭院仍是一张照片 + 羽化边缘，没有真实的三维植被；掠射角下过渡偏亮，靠树篱与羽化掩盖，凑近看能看出是照片。
3. 桌椅是基本体组合的"精细版"，没有换成 GLB 模型（本轮未找到许可清晰、体积与面数适合 Web 的免费资产）。
4. 画灯、台灯都是发光体 + 点光的近似，没有做真实光锥。
5. `screenshots/` 与 `books/_src/`、`covers/_src2/` 仍在 .gitignore 中，仓库不含截图原始件。
