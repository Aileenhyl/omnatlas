# 万象志 · 宇宙自然图鉴

**[打开万象志](https://aileenhyl.github.io/omnatlas/)**

V1.1 收录 **46,420 条记录**，覆盖八个分馆。支持按中文名、别名、学名、化学式、天体编号搜索，支持 2 至 4 条记录并排对比。收藏和浏览足迹保存在当前浏览器中。

## 从图谱出发

- [天球星图](https://aileenhyl.github.io/omnatlas/#atlas?mode=sky) 采用 10,642 个天体的 J2000 赤道坐标，可搜索 M31 或天狼星。图上点位不表示用户所在地区的实时星空。
- [世界地图](https://aileenhyl.github.io/omnatlas/#atlas?mode=earth) 收录 2,559 个代表点。长江等线状地物仅标示其中一段。
- [元素周期表](https://aileenhyl.github.io/omnatlas/#atlas?mode=elements) 收录全部 118 种元素。点选铁等元素可进一步查找化学式中列出它的矿物。

## 分类查询

打开任一分馆，在类型下方选择「组合筛选」。例如在动物世界选昆虫，再依次选择鳞翅目和凤蝶科。点选条目中的科名或所在星座，也能查看相同分类的其他条目。资料类型可切换为「本版新增」，单独查看这次增加的 29,896 条记录。

## 来源与许可

目录以 2026 年 12 月整理的资料为基础，包含不同粒度的条目。基础名录仅列可核对字段，部分记录另有科普解说或影像。数据是选录快照，尚未覆盖所有已知自然对象。请参考每个条目的原始记录和[资料与署名](https://aileenhyl.github.io/omnatlas/#about)。

- 天体资料包括 NASA、JPL、NASA Exoplanet Archive、[Mattia Verga 的 OpenNGC](https://github.com/mattiaverga/OpenNGC) 和 [David Nash 的 HYG](https://github.com/astronexus/HYG-Database)。OpenNGC、HYG 及相关中国星官资料的整理和衍生部分沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。
- 生物资料来自 iNaturalist 贡献者及 [2026 年 12 月 1 日分类快照](https://www.inaturalist.org/taxa/inaturalist-taxonomy.dwca.zip)，以物种 ID 区分记录。俗名、分类和接受名可随研究与名录变动。照片作者、原始链接和许可见各条目。图片经缩放与格式转换，缩略图可能裁切。
- 矿物资料源自国际矿物学协会 IMA–CNMNC [The New IMA List of Minerals（2026 年 11 月）](https://cnmnc.units.it/files/editor/IMA_Master_List_(2026-11).pdf)，摘录整理名称、化学式、状态与首次发现地，改编部分沿用 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。未收录标记为 Q 或 A ? 的记录。式中元素可含替代组分，实际标本组成可能有差异。
- 地图采用 [Natural Earth](https://www.naturalearthdata.com/) 数据。元素记录来自 [PubChem](https://pubchem.ncbi.nlm.nih.gov/periodic-table/)。其他数据、影像、馆封插画的出处与适用条件见站内说明。

## 本地使用

下载并解压仓库，保留目录结构，在浏览器打开 index.html。查阅外部资料需要联网。网页使用静态文件，data.js 保存初始名录，catalog11.js 按原顺序追加新记录并修订分类和图片字段。
