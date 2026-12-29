<h1 align="center">唐小天漫游西工大</h1>

<p align="center">西北工业大学长安校区 · 非官方 3D 漫游</p>

<p align="center">
  <a href="https://github.com/hachimitsu-cat/tang-xiaotian-nwpu/releases/download/v2.2.0/TangXiaotian-2.2.0-Windows-Android.zip"><img src="docs/campus/download.svg" width="420" alt="点击下载游戏 · Windows 电脑和安卓手机共用一个 ZIP · 278 MB"></a>
</p>

<p align="center">
  <strong>解压后</strong>，电脑运行 <code>.exe</code>，安卓安装 <code>.apk</code><br>
  <sub>v2.2.0 · Windows 64 位 · Android 7.0+（ARM64）</sub>
</p>

![唐小天展开飞翼，飞过启真湖和图书馆](docs/campus/lake-flight.webp)

## 校园实机画面

从东大门出发，去停机坪找运‑20，傍晚沿林荫道走到启真湖看夜景。全校区开放探索，你可以拍照、跳舞，打卡 **59 处地标**，收集 **73 枚纪念章**，也可以挑战 **3 条计时赛道**。

<p align="center">
  <img src="docs/campus/east-gate.webp" width="380" alt="唐小天跑过西北工业大学东大门">
  <img src="docs/campus/y20.webp" width="380" alt="航空展区北端的运-20"><br>
  <img src="docs/campus/tree-lined-road.webp" width="380" alt="傍晚的东侧林荫道，远处是秦岭">
  <img src="docs/campus/qizhen-night.webp" width="380" alt="夜色里，图书馆的灯光倒映在启真湖中">
</p>

<p align="center"><sub>Windows 版高清画质实机取景，拍摄时隐藏了操作界面。手机端画质因设备和设置而异。</sub></p>

## 下载后怎么安装

电脑和安卓手机共用[同一个安装包（ZIP，278 MB）](https://github.com/hachimitsu-cat/tang-xiaotian-nwpu/releases/download/v2.2.0/TangXiaotian-2.2.0-Windows-Android.zip)。下载后解压，只需打开与你的设备对应的文件。

- **Windows 电脑**　双击 `唐小天漫游西工大-Windows安装包.exe`，按提示安装。请预留至少 520 MB 空间。
- **安卓手机**　在文件管理器里打开 `唐小天漫游西工大-安卓版.apk`。如果用电脑下载，只需把解压出的 APK 传到手机。需要 Android 7.0 及以上、ARM64 和 OpenGL ES 3.0。暂不支持 iPhone。

**安卓更新请直接覆盖安装。** 先卸载会清空本地进度和相册。电脑和手机的存档各自独立。

如果从 [Releases 发布页](https://github.com/hachimitsu-cat/tang-xiaotian-nwpu/releases/tag/v2.2.0) 进入，选文件名以 `Windows-Android.zip` 结尾的安装包。`Source code` 是给开发者的源码。

## 开始漫游

| 操作 | 电脑 | 手机横屏 |
| --- | --- | --- |
| 走动与转向 | WASD 移动，Shift 加速，拖动鼠标转向 | 左手摇杆，右手滑动 |
| 飞行 | F 起降，空格升高，C 降低 | 点飞行按钮，用箭头升降 |
| 地图与手册 | M 地图，J 手册 | 点地图或手册按钮 |
| 拍照与跳舞 | P 拍照，E 跳舞 | 点相机或音符按钮 |
| 切换视角 | V 切换视角，滚轮变焦 | 点右上角视角按钮 |

电脑按 **G** 浏览 314 个取景位置。输入 **118** 看运‑20，**283** 看启真湖红桥，**310** 看星南餐厅。按 **Esc** 打开设置。

[安装、操作与存档说明](原生版使用说明.md) · [本版测试记录](原生版测试/2.2.0/测试记录.md) · [校区建模检查报告（PDF）](https://github.com/hachimitsu-cat/tang-xiaotian-nwpu/releases/download/v2.2.0/Campus-3D-Review-2.2.0.pdf)

## 项目资料

<details>
<summary><strong>角色、地标与校区还原范围</strong></summary>

本项目以公开资料和玩家提供的唐小天形象为参考。

在地图里搜索“运20”可以前往展示区北端。第 118 至 120 和 122 景可从不同角度观察运‑20，第 165 到 167 景可近看井盖、雨水篦和盲道。第 283、284、285 景分别是启真湖红桥、华山路和唐小天雕像。

按 G 后搜索 310 核对星南餐厅与 B 座的朝向，229 查看西侧超市入口，309 查看弧廊与外梯。306 进入星天苑 G 座西侧缓坡，307 至 308 查连楼和内院，311 俯看两翼。298 至 305、312 至 314 是北区、南区和 2 号实验楼新增取景。机位编号沿用上一版，新增的接在末尾。

2.2 版把上一轮的 28 个推定分块逐项复核。星南餐厅的朝向由玩家确认，店招、超市和外梯另有照片依据。G 座西侧缓坡按约 30.9 米长、0.68 米高设计，坡面和角色碰撞共用曲线，实地坡位和高差仍待核实。

唐小天不戴节日帽的待机身高从约 2.96 米调到 1.75 米。以鞋底到最高发梢为准，呼吸时有轻微起伏。第一人称视点单独设在 1.62 米。角色落脚、碰撞、跟随相机和飞行效果采用新比例。雕像作为独立陈设，保留原有尺寸。

游戏使用 Godot 4.5.1。角色、星南餐厅、星天苑 G 座、2 号实验楼部分构件、北区与南区分组构件和东门、图书馆与启真楼、工程实践训练中心有独立 Blender 工程。其他楼体与道路大量采用参数化建模，烘焙后交给 Godot 实时渲染。`美术工程/唐小天角色-175cm.blend` 适合调整骨架，`唐小天.glb` 包含 180 个分件和五段动画。[下载 Blender 美术工程](https://github.com/hachimitsu-cat/tang-xiaotian-nwpu/releases/download/v2.2.0/Blender-2.2.0.zip)后，将 `美术工程` 文件夹放在源码根目录。

东门、桥梁、路口、楼下通道、绿化与展示区按现有照片、俯视图和路网校正。运‑20 放在展示区北侧，参考了玩家反馈和俯视图。[学校关于运‑20 物理样机的介绍](https://nich.nwpu.edu.cn/info/1971/7111.htm)可核实展品背景。游戏位置、朝向与尺寸都没有经过现场测量。

[楼栋复核表](长安校区楼栋复核-2.2.0.csv)逐项记录照片覆盖范围、调整和待核实处。207 条对应楼体、翼楼或设施分块，其中 88 条有局部实拍，98 条参照组图，21 条仍为推定。独立地标另计。一栋楼可含多个分块。各类依据都可能缺背立面或被树木遮挡。游戏不提供全部室内空间，也不应用于现实导航。

星天苑和云天苑的 14 座宿舍采用楼体位置和入口范围显示楼名，传送点和收集进度沿用旧编号。

原工作区的 `长安校区实景对照-2.2.0.html` 支持实拍与游戏截图滑动比较、旧版对照、楼栋筛选和机位浏览。135 组对照可用于比较构图，包含标注为方案参考的效果图及同一张航拍的多处比对，实景与游戏的视点、时间和焦距存在差别。该页面依赖工作区内的参考照片，不随安装包或源码包转发。

</details>

<details>
<summary><strong>从源码运行与重新构建</strong></summary>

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

</details>

<details>
<summary><strong>验证与发布</strong></summary>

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

</details>

[第三方声明](native/NOTICES.txt) · [地图与场景数据说明](native/CAMPUS_CREDITS.txt)
