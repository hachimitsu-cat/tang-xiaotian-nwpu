# 唐小天漫游西工大 · 2.2.0

从东大门出发，在西北工业大学长安校区步行、飞行、拍照和跳舞。全图开放，有 59 处地标、73 枚纪念章和 3 条可选的计时赛道。这个非官方项目以公开资料和玩家提供的唐小天形象为参考。

## 启动与操作

- Windows 直接打开 `唐小天漫游西工大-原生版.exe`。需要快捷方式时，可解压 `唐小天漫游西工大-双端安装包.zip` 后运行 Windows 安装程序。
- 安卓打开同一压缩包里的 APK，需 ARM64、Android 7.0 或以上、OpenGL ES 3.0。已有正式版请覆盖安装，先卸载会清空本地进度和相册。Windows 和安卓分别保存。
- WASD 移动，Shift 加速，鼠标向右拖向右看，滚轮缩放，V 切换第一人称。F 切换飞行，空格跳跃或升高，C 降低。
- M 打开地图，J 查手册和赛道，G 浏览 314 个取景位置，E 跳舞，P 拍照，Esc 打开设置。手机横屏，左手摇杆移动，右手滑动转向。
- 在地图里搜索“运20”到展示区北端。第 118 至 120 和 122 景可从不同角度观察运‑20，第 165 到 167 景可近看井盖、雨水篦和盲道。第 283、284、285 景分别是启真湖红桥、华山路和唐小天雕像。
- 其他安装与存档操作见 [原生版使用说明](原生版使用说明.md)，测试环境与限制见 [本版测试记录](原生版测试/2.2.0/测试记录.md)。下载源码后需自行导出可执行文件。

## 本版的角色和校区

按 G 后搜索 310 核对星南餐厅与 B 座的朝向，229 查看西侧超市入口，309 查看弧廊与外梯。306 进入星天苑 G 座西侧缓坡，307 至 308 查连楼和内院，311 俯看两翼。298 至 305、312 至 314 是北区、南区和 2 号实验楼新增取景。机位编号沿用上一版，新增的接在末尾。

2.2 版把上一轮的 28 个推定分块逐项复核。星南餐厅的朝向由玩家确认，店招、超市和外梯另有照片依据。G 座西侧缓坡按约 30.9 米长、0.68 米高设计，坡面和角色碰撞共用曲线，实地坡位和高差仍待核实。

唐小天不戴节日帽的待机身高从约 2.96 米调到 1.75 米。以鞋底到最高发梢为准，呼吸时有轻微起伏。第一人称视点单独设在 1.62 米。角色落脚、碰撞、跟随相机和飞行效果采用新比例。雕像作为独立陈设，保留原有尺寸。

游戏使用 Godot 4.5.1。角色、星南餐厅、星天苑 G 座、2 号实验楼部分构件、北区与南区分组构件和东门、图书馆与启真楼、工程实践训练中心有独立 Blender 工程。其他楼体与道路大量采用参数化建模，烘焙后交给 Godot 实时渲染。`美术工程/唐小天角色-175cm.blend` 适合调整骨架，`唐小天.glb` 包含 180 个分件和五段动画。美术文件单独打包。

东门、桥梁、路口、楼下通道、绿化与展示区按现有照片、俯视图和路网校正。运‑20 放在展示区北侧，参考了玩家反馈和俯视图。[学校关于运‑20 物理样机的介绍](https://nich.nwpu.edu.cn/info/1971/7111.htm)可核实展品背景。游戏位置、朝向与尺寸都没有经过现场测量。

[楼栋复核表](长安校区楼栋复核-2.2.0.csv)逐项记录照片覆盖范围、调整和待核实处。207 条对应楼体、翼楼或设施分块，其中 88 条有局部实拍，98 条参照组图，21 条仍为推定。独立地标另计。一栋楼可含多个分块。各类依据都可能缺背立面或被树木遮挡。游戏不提供全部室内空间，也不应用于现实导航。

星天苑和云天苑的 14 座宿舍采用楼体位置和入口范围显示楼名，传送点和收集进度沿用旧编号。

原工作区的 `长安校区实景对照-2.2.0.html` 支持实拍与游戏截图滑动比较、旧版对照、楼栋筛选和机位浏览。135 组对照可用于比较构图，包含标注为方案参考的效果图及同一张航拍的多处比对，实景与游戏的视点、时间和焦距存在差别。该页面依赖工作区内的参考照片，不随安装包或源码包转发。

## 从源码运行

用 Godot 4.5.1 标准版导入 `native/project.godot`，完成首次资源导入后按 F5。源码包包含烘焙好的数据，直接运行无需浏览器、建模工具和开发签名。使用 [Godot 官方下载页](https://godotengine.org/download/archive/4.5.1-stable/) 的同版本导出模板。Windows 脚本的文件布局和 Android 本地签名要求见 [安卓说明](native-android/README.md)。

需要改动素材时，在工程根目录使用 Node.js 24、Chrome 和 `npm ci`。仅改身高可在 `src/avatar-size.js` 调整 `standingMeters`，检查相机视点与跟随距离后执行 `node native-export/size.mjs`。`native/play/tang.glb` 保留绑定时的单位，游戏内再乘地图比例。切勿将公制模型直接替换内部原件。导出公制角色用 `node export.mjs`，合批版用 `node modeling/tang-meter.mjs`。两者都按待机动画的平均高度定标。

改动校园网格后可在 PowerShell 7 中重建。地形、天空、建筑分件、贴图和成品模型已经随源码提供。部分建模脚本需要未分发的外部原始参考资料，常规游戏构建用不到这些脚本。

```powershell
npm ci
node bake-roads.mjs
node --max-old-space-size=5300 native-export/extract.mjs
node --max-old-space-size=5300 native-export/pack.mjs
node native-export/contact.mjs
node native/castings/bake.mjs
node native/play/bake-life.mjs
node native/nature/bake.mjs
node native-export/share-map.mjs
node qa/real-core/check-castings.mjs
```

若只修改了取景相机的位置、方向和视野角，保持机位标题与顺序不变后运行 `node qa/real-core/check-castings.mjs --sync`，即可把相机同步到原生数据。修改动画或服饰时先运行 `node native/play/export-tang.mjs`，再复测高度。

## 验证与发布

在新的 PowerShell 窗口中执行 `& ./qa/real-core/verify.ps1`，它使用独立的测试存档目录。之后执行 `node qa/real-core/continuous.mjs` 检查角色在路段上的通行范围。`node build.mjs` 和 `npm test` 用于离线网页兼容版。运行测试前请安装依赖。

正式导出 Windows 和 Android 时分别在新的 PowerShell 进程中运行脚本。Android 正式更新需要原始签名环境，新密钥无法覆盖旧安装。发布材料不含私钥。

```powershell
pwsh -NoProfile -File native-export/windows.ps1
pwsh -NoProfile -File native-android/setup.ps1
pwsh -NoProfile -File native-android/export.ps1 -Version 5
pwsh -NoProfile -File native-android/sign.ps1
node native-export/share-map.mjs
Copy-Item -LiteralPath "唐小天漫游西工大-安卓版.apk","native/NOTICES.txt" -Destination "唐小天漫游西工大-转发包"
makensis native-export/installer/tang.nsi
python native-export/package-release.py install source
```

打包脚本使用 Python 3.11 或更高版本和 NSIS 3.11。`art` 与 `trailer` 选项分别依赖额外的美术工程及宣传片目录。运行期使用的地图、地形、天空和材质署名见 [第三方声明](native/NOTICES.txt) 与 [场景数据说明](native/CAMPUS_CREDITS.txt)。分发时请保留归属说明以及随附的地图数据和许可。
