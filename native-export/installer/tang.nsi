Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!define TITLE "唐小天漫游西工大"
!define ENTRY "Software\Microsoft\Windows\CurrentVersion\Uninstall\TangCampusNative"
Name "唐小天漫游西工大"
OutFile "..\..\唐小天漫游西工大-转发包\唐小天漫游西工大-Windows安装包.exe"
InstallDir "$LOCALAPPDATA\Programs\TangCampusNative"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 16
BrandingText "唐小天漫游西工大   /   长安校区"
VIProductVersion "2.2.0.0"
VIAddVersionKey /LANG=2052 "ProductName" "唐小天漫游西工大"
VIAddVersionKey /LANG=2052 "FileDescription" "唐小天漫游西工大 Windows 安装程序"
VIAddVersionKey /LANG=2052 "LegalCopyright" "非官方校园游戏"
VIAddVersionKey /LANG=2052 "FileVersion" "2.2.0.0"
!define MUI_ICON "..\..\desktop\tang.ico"
!define MUI_UNICON "..\..\desktop\tang.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "欢迎安装唐小天漫游西工大"
!define MUI_WELCOMEPAGE_TEXT "和唐小天一起探索西北工业大学长安校区。$\r$\n$\r$\n游戏支持离线游玩，仅为当前 Windows 用户安装。请预留至少 520 MB 磁盘空间。$\r$\n$\r$\n更新前请先退出游戏，已有存档会保留。"
!define MUI_FINISHPAGE_RUN "$INSTDIR\TangCampus.exe"
!define MUI_FINISHPAGE_RUN_TEXT "开始漫游"
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\先读我.txt"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "查看操作说明"
!define MUI_FINISHPAGE_SHOWREADME_NOTCHECKED
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "SimpChinese"
Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "请使用 64 位 Windows 系统。" /SD IDOK
    Abort
  ${EndIf}
FunctionEnd
Section "游戏本体" GAME
  SectionIn RO
  SetOutPath "$INSTDIR"
  SetOverwrite on
  File /oname=TangCampus.exe "..\..\唐小天漫游西工大-原生版.exe"
  File "..\..\唐小天漫游西工大-转发包\先读我.txt"
  File "..\..\native\NOTICES.txt"
  SetOutPath "$INSTDIR\地图数据"
  File "..\..\唐小天漫游西工大-转发包\地图数据\campus.json"
  File "..\..\唐小天漫游西工大-转发包\地图数据\circulation.js"
  File "..\..\唐小天漫游西工大-转发包\地图数据\street-axis.js"
  File "..\..\唐小天漫游西工大-转发包\地图数据\地图说明.txt"
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\卸载.exe"
  IfSilent done
  ; Migrate only the old shortcuts belonging to this installation.
  ReadRegStr $0 HKCU "${ENTRY}" "InstallLocation"
  StrCmp $0 "$INSTDIR" 0 new_links
  ReadRegStr $0 HKCU "${ENTRY}" "DisplayName"
  StrCmp $0 "唐小天漫游长安" 0 new_links
  Delete "$SMPROGRAMS\唐小天漫游长安.lnk"
  ReadRegDWORD $1 HKCU "${ENTRY}" "DesktopLink"
  StrCmp $1 1 0 new_links
  Delete "$DESKTOP\唐小天漫游长安.lnk"
  DeleteRegValue HKCU "${ENTRY}" "DesktopLink"
  new_links:
  CreateShortcut "$SMPROGRAMS\唐小天漫游西工大.lnk" "$INSTDIR\TangCampus.exe"
  WriteRegStr HKCU "${ENTRY}" "DisplayName" "唐小天漫游西工大"
  WriteRegStr HKCU "${ENTRY}" "DisplayVersion" "2.2.0"
  WriteRegStr HKCU "${ENTRY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${ENTRY}" "DisplayIcon" "$INSTDIR\TangCampus.exe"
  WriteRegStr HKCU "${ENTRY}" "UninstallString" '"$INSTDIR\卸载.exe"'
  WriteRegDWORD HKCU "${ENTRY}" "EstimatedSize" 234420
  WriteRegDWORD HKCU "${ENTRY}" "NoModify" 1
  WriteRegDWORD HKCU "${ENTRY}" "NoRepair" 1
  done:
SectionEnd
Section "创建桌面快捷方式" SHORTCUT
  IfSilent done
  CreateShortcut "$DESKTOP\唐小天漫游西工大.lnk" "$INSTDIR\TangCampus.exe"
  WriteRegDWORD HKCU "${ENTRY}" "DesktopLink" 1
  done:
SectionEnd
!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${GAME} "安装游戏、操作说明和卸载程序，并添加开始菜单入口。"
  !insertmacro MUI_DESCRIPTION_TEXT ${SHORTCUT} "从桌面双击唐小天图标即可开始游戏。"
!insertmacro MUI_FUNCTION_DESCRIPTION_END
Section "Uninstall"
  ClearErrors
  Delete "$INSTDIR\TangCampus.exe"
  IfErrors locked
  ReadRegStr $0 HKCU "${ENTRY}" "InstallLocation"
  StrCmp $0 "$INSTDIR" 0 files
  ReadRegDWORD $1 HKCU "${ENTRY}" "DesktopLink"
  StrCmp $1 1 0 +2
  Delete "$DESKTOP\唐小天漫游西工大.lnk"
  Delete "$SMPROGRAMS\唐小天漫游西工大.lnk"
  DeleteRegKey HKCU "${ENTRY}"
  files:
  Delete "$INSTDIR\先读我.txt"
  Delete "$INSTDIR\NOTICES.txt"
  Delete "$INSTDIR\地图数据\campus.json"
  Delete "$INSTDIR\地图数据\circulation.js"
  Delete "$INSTDIR\地图数据\street-axis.js"
  Delete "$INSTDIR\地图数据\地图说明.txt"
  RMDir "$INSTDIR\地图数据"
  Delete "$INSTDIR\卸载.exe"
  RMDir "$INSTDIR"
  Goto done
  locked:
  MessageBox MB_ICONSTOP "请先关闭游戏，再重新卸载。" /SD IDOK
  Abort
  done:
SectionEnd
