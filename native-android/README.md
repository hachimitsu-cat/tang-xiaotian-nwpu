# 唐小天漫游西工大 · 安卓版

把 **唐小天漫游西工大-安卓版.apk** 传到安卓手机，在系统文件管理器内打开并按安装提示操作。装好后点唐小天头像即可离线启动。应用没有联网、麦克风、相机和公共存储权限。照片保存在游戏相册，探索进度存在应用私有目录，卸载时会清除。建议保留安装包以便重装。

- 横屏。左下摇杆移动，右手在空白处滑动转向。右下角可切换喷气飞行，飞行时长按箭头升降。
- 左上地图可选择地点并传送。右上设置可显示帧率、切换画质、查看相册。
- 默认流畅档。建议先试流畅，确认运行稳定再使用均衡或高清。高温、低电量、后台应用和分辨率会影响帧率。
- 包名为 `com.tangcampus.changan`。安装包面向 ARM64 Android 7.0 或以上系统和 OpenGL ES 3.0 或以上驱动。系统版本达到最低要求不代表设备一定具备足够性能。iPhone 无法安装 APK。

## 打包环境

在 Windows x64 上使用 PowerShell 7 和 [Godot 4.5.1 官方标准版](https://godotengine.org/download/archive/4.5.1-stable/)。将解压的 `Godot_v4.5.1-stable_win64.exe` 及配套 `Godot_v4.5.1-stable_win64_console.exe` 放进工程根目录下的 `native-tools`，将同版本标准模板中的 `android_release.apk` 放进 `native-tools/templates`。目录内要有已生成场景数据的 `native` 游戏项目。

使用预编译的原生引擎模板，Godot 负责资源导入、移动配置、图标、清单和 APK 导出。Android SDK Build Tools 35 负责签名与校验。首次运行 setup 脚本需联网下载 Android Build Tools、Platform Tools 和 Java 17，工具只解压到工程内。编译时的 Android 副本、导出日志、签名核验结果和资源清单位于 `native-tools/android`。

```powershell
& ./native-android/setup.ps1
& ./native-android/export.ps1 -Version 5
& ./native-android/sign.ps1
```

版本号应在更新发布时递增。参数 `-Version 5` 为本次 2.2.0 的版本代码，显示版本从 `native/project.godot` 读取。签名脚本调用 [apksigner](https://developer.android.com/tools/apksigner) 和 [zipalign](https://developer.android.com/tools/zipalign)，核对签名、16 KiB 页对齐、启动入口、架构、权限和地图数据。所有核验通过后才生成工程根目录的正式文件。

## 更新签名

首次正式签名时生成本机独有的证书和密钥，路径为 `%LOCALAPPDATA%\TangCampus\AndroidKeys`。请保留这个目录和生成它的 Windows 用户环境。密码由 Windows DPAPI 保护，单独复制目录到另一账户无法解密。后续在同一用户环境执行签名脚本可以覆盖更新原安装。这些签名材料不包含在 APK 或源码包内。

## 验证范围

上一版 2.1.0 在独立的 MuMu Android 12 模拟实例验证了原安装覆盖、存档继承、地图传送、触摸飞行、摇杆、视角切换、拍照和重启后相册回看。与 2.0.3 使用同一公开签名证书。模拟器使用主机显卡与安卓兼容层，尚无实体手机的持续帧率和温度数据。覆盖安装时请保留原应用。
