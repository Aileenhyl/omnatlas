# 万象志 · 宇宙自然图鉴

**[打开万象志](https://aileenhyl.github.io/omnatlas/)**

V1.3 收录 **46,424 条记录**，覆盖八个分馆。支持按中文名、别名、学名、化学式、天体编号搜索，支持 2 至 4 条记录并排对比。收藏和浏览足迹保存在当前浏览器中。

## V1.3 · 万物关联

[打开关系图](https://aileenhyl.github.io/omnatlas/#network) 或试查 [太阳到蓝鲸的最短关联路径](https://aileenhyl.github.io/omnatlas/#network?from=10hhmjo&to=6lcavk)。点选中心可读图鉴，点击周围的节点可移动到下一条记录。可按关系类型和关键词缩小范围，也可复制链接分享当前路线。

| 主题 | 观察重点 |
| --- | --- |
| [从太阳到蓝鲸](https://aileenhyl.github.io/omnatlas/#network?tour=sea) | 经地球、太平洋、蓝鲸和南极磷虾走进浮游植物的世界 |
| [火星上的铁](https://aileenhyl.github.io/omnatlas/#network?tour=mars) | 从火星上的赤铁矿认识铁元素 |
| [跨越太阳系的水](https://aileenhyl.github.io/omnatlas/#network?tour=ice) | 从极光到冰封卫星 |
| [银河系的邻居](https://aileenhyl.github.io/omnatlas/#network?tour=stars) | 从太阳到仙女座星系的伴星系 |
| [帝企鹅与紫水晶](https://aileenhyl.github.io/omnatlas/#network?tour=silica) | 从磷虾、硅藻追踪到二氧化硅和石英 |
| [从积云到始祖鸟](https://aileenhyl.github.io/omnatlas/#network?tour=cloud) | 水循环、石灰岩溶蚀与化石保存 |

### 关联数据怎样计算

- [有直接关联的 12,878 条记录](https://aileenhyl.github.io/omnatlas/#browse?kind=linked) 共形成 35,804 对直接关联。其中 206 对专题关系逐项附说明和出处，其他关系来自已有记录中的化学式、轨道、地理标识等数据。每一对只计一次，反向浏览时关系用语随之改变。
- 实线参与最短路径计算，按步数查找，可双向阅读。每一步各有含义，不能从一条路径推出首尾的因果关系。虚线仅用于同科、同属、星座方向等共同特征比较。未找到路径表示目前的选录资料不足。
- 新增南极磷虾、浮游植物、磷虾、硅藻四条带来源配图的记录，明确区分物种与类群。图像保留作者、许可与原图出处，按需转码、缩放和裁切。本版共有 9,317 条配图记录。

## V1.2 · 深度图鉴

- [深度图鉴](https://aileenhyl.github.io/omnatlas/#browse?kind=deep) 有 153 篇中文解说。每篇分为三个小节，点击段落编号可以核对原始资料。试读 [猎户座大星云](https://aileenhyl.github.io/omnatlas/#entry/1f9yso3)、[大熊猫](https://aileenhyl.github.io/omnatlas/#entry/1islija)、[紫水晶](https://aileenhyl.github.io/omnatlas/#entry/11lqmfv)。
- [V1.2 补图](https://aileenhyl.github.io/omnatlas/#browse?kind=fresh) 为 6,754 条原本缺图的记录首次配图。V1.2 共有 9,313 条记录附来源配图，其中 4,506 张预览随站点提供，4,807 张从 iNaturalist 开放影像库按需载入。外部服务不可用时可查原始记录。
- [微观图示](https://aileenhyl.github.io/omnatlas/#browse?kind=structure) 包含全部 118 种元素的电子层示意和 114 条物质的二维结构图。按 PubChem 电子排布求和并核对原子序数，结构图依据相应 CID 的 SMILES 数据用 [RDKit](https://www.rdkit.org/) 绘制。数据示意单独统计。
- [配图与许可](https://aileenhyl.github.io/omnatlas/#credits) 可按图鉴名称、署名、照片编号或许可查询。原始条目链接、本地收藏和对比记录沿用旧版标识。

## 从图谱出发

- [天球星图](https://aileenhyl.github.io/omnatlas/#atlas?mode=sky) 采用 10,642 个天体的 J2000 赤道坐标，可搜索 M31 或天狼星。图上点位不表示用户所在地区的实时星空。
- [世界地图](https://aileenhyl.github.io/omnatlas/#atlas?mode=earth) 收录 2,559 个代表点。长江等线状地物仅标示其中一段。
- [元素周期表](https://aileenhyl.github.io/omnatlas/#atlas?mode=elements) 收录全部 118 种元素。点选铁等元素可进一步查找化学式中列出它的矿物。

## 分类查询

打开任一分馆，在类型下方选择「组合筛选」。例如在动物世界选昆虫，再依次选择鳞翅目和凤蝶科。点选条目中的科名或所在星座，也能查看相同分类的其他条目。资料类型可选「深度图鉴」「本次补图」「附有影像」「内置影像」等。切换分馆时会保留资料类型。

## 来源与许可

目录以 2026 年 12 月整理的资料为基础，包含不同粒度的条目。基础名录仅列可核对字段，部分记录另有科普解说或影像。数据是选录快照，尚未覆盖所有已知自然对象。请参考每个条目的原始记录和[资料与署名](https://aileenhyl.github.io/omnatlas/#about)。

- 天体资料包括 NASA、JPL、NASA Exoplanet Archive、[Mattia Verga 的 OpenNGC](https://github.com/mattiaverga/OpenNGC) 和 [David Nash 的 HYG](https://github.com/astronexus/HYG-Database)。OpenNGC、HYG 及相关中国星官资料的整理和衍生部分沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。
- 生物资料来自 iNaturalist 贡献者及 [2026 年 12 月 1 日分类快照](https://www.inaturalist.org/taxa/inaturalist-taxonomy.dwca.zip)，以物种 ID 区分记录。俗名、分类和接受名可随研究与名录变动。照片作者、原始链接和许可见各条目。图片经缩放与格式转换，缩略图可能裁切。
- 矿物资料源自国际矿物学协会 IMA–CNMNC [The New IMA List of Minerals（2026 年 11 月）](https://cnmnc.units.it/files/editor/IMA_Master_List_(2026-11).pdf)，摘录整理名称、化学式、状态与首次发现地，改编部分沿用 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。未收录标记为 Q 或 A ? 的记录。式中元素可含替代组分，实际标本组成可能有差异。
- 地图采用 [Natural Earth](https://www.naturalearthdata.com/) 数据。元素记录来自 [PubChem](https://pubchem.ncbi.nlm.nih.gov/periodic-table/)。其他数据、影像、馆封插画的出处与适用条件见站内说明。

## 图像使用说明

- 请按[配图索引](https://aileenhyl.github.io/omnatlas/#credits)和[馆封说明](https://aileenhyl.github.io/omnatlas/#about)逐图核对。原始图像和对应的缩放转码版本依原图许可或使用指引提供。缩略图可能裁切，采用 CC BY-SA 的图片版本保持相同许可。收录不表示个人或机构背书。
- ESA/Hubble 的观测图保留原作标题与署名，遵循 [CC BY 4.0](https://esahubble.org/copyright/)，其中可能有局部特写和多波段合成图。阋神星、鸟神星采用 ESO 发布的艺术想象图，已明确标记，未计入「附有影像」。NASA、JPL 和 HiRISE 作品的使用条件见每幅图的链接。
- 生物照片按照片记录核对，使用 CC0、CC BY 或 CC BY-SA 的开放影像。部分图片通过 [iNaturalist Open Data](https://registry.opendata.aws/inaturalist-open-data/) 加载，打开在线照片或大图会向图片服务器请求该资源。矿物、化石、装架、模型与自然现象的照片另附原始文件页与各自许可。

## 本地使用

下载并解压仓库，保留目录结构，在浏览器打开 index.html。在线照片、大尺寸影像和外部资料需要联网。网页使用静态文件，data.js 保存初始名录，catalog11.js 按原顺序追加新记录并修订分类和图片字段。edition12.js 包含本版图注、许可、深度解说和结构图索引，按目录原始顺序装载。


V1.3 在原有目录后加载 relations13.js。该文件包含新增条目和专题关系。network13.js 按需生成双向索引、筛选浏览线索，并用广度优先搜索查找最短路径。修改名录时须保留原始记录顺序，引用已有记录的索引从 0 开始。收藏及详情链接仍使用原条目名称和分馆生成的标识。
