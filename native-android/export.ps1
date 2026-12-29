# Build an unsigned APK in a separate mobile staging area. Signing is separate.
param([string]$Source = 'native', [int]$Version = 5, [string]$Stage = 'release')
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$t=Join-Path $root 'native-tools/android'
if($Stage -notmatch '^[0-9a-zA-Z_-]+$'){throw "Invalid stage"}
$src=(Resolve-Path (Join-Path $root $Source)).Path
$dest=Join-Path $t "work_$Stage"
$gdroot=Join-Path $t 'godot'
$editor=Join-Path $gdroot 'godot_console.exe'
$tpl=Join-Path $root 'native-tools/templates/android_release.apk'
$unsigned=Join-Path $t "$Stage-raw.apk"
$null=New-Item -ItemType Directory -Force -Path $dest,"$gdroot/editor_data","$t/profile"
if(!(Test-Path -LiteralPath "$src/project.godot")){throw "Missing project: $src/project.godot"}
if(!(Test-Path -LiteralPath $tpl)){throw "No Android Godot template at $tpl"}
if((Get-FileHash -LiteralPath $tpl).Hash -ne '5C65EA869DE294D14738371089B38D2CCF6A101E904E79A1DF9F9DB37B237711'){throw "Expected the Godot 4.5.1 stable Android release template"}
if(!(Test-Path -LiteralPath $editor)){
    Copy-Item -LiteralPath "$root/native-tools/Godot_v4.5.1-stable_win64.exe" -Destination "$gdroot/godot.exe"
    Copy-Item -LiteralPath "$root/native-tools/Godot_v4.5.1-stable_win64_console.exe" -Destination $editor
}
$env:JAVA_HOME=Join-Path $t 'java'
$env:ANDROID_HOME=Join-Path $t 'sdk'
$env:ANDROID_SDK_ROOT=$env:ANDROID_HOME
$env:ANDROID_USER_HOME=Join-Path $t 'profile'
$env:ANDROID_ADB_SERVER_PORT='57431'
$env:ADB_SERVER_SOCKET='tcp:localhost:57431'
$env:PATH="$env:JAVA_HOME/bin;$env:ANDROID_HOME/platform-tools;$env:ANDROID_HOME/build-tools/35.0.0;$env:PATH"
Set-Content -LiteralPath "$gdroot/_sc_" -Value ''
$settings=@"
[gd_resource type="EditorSettings" format=3]

[resource]
export/android/java_sdk_path="$($env:JAVA_HOME.Replace('\','/'))"
export/android/android_sdk_path="$($env:ANDROID_HOME.Replace('\','/'))"
export/android/shutdown_adb_on_exit=true
"@
Set-Content -LiteralPath "$gdroot/editor_data/editor_settings-4.5.tres" -Value $settings -Encoding utf8
function Copy-ProjectContent([string]$from,[string]$to){
  $null=New-Item -ItemType Directory -Path $to -Force
  foreach($entry in (Get-ChildItem -LiteralPath $from)){
    if($entry.Name.StartsWith('.') -or $entry.Name -like 'film_*' -or $entry.Name -in 'export_presets.cfg','export_credentials.cfg','build','qa','tests'){continue}
    if($entry.PSIsContainer){
      Copy-ProjectContent $entry.FullName (Join-Path $to $entry.Name)
    }elseif($entry.Extension -in '.gd','.tscn','.tres','.bin','.json','.dat','.res','.scn','.glb','.png','.dds','.jpg','.jpeg','.webp','.svg','.hdr','.exr','.gdshader','.gdshaderinc','.ttf','.otf','.woff2','.ogg','.wav','.mp3','.godot','.uid','.import'){
      Copy-Item -LiteralPath $entry.FullName -Destination (Join-Path $to $entry.Name) -Force
    }
  }
}
Copy-ProjectContent $src $dest
if(Test-Path -LiteralPath "$src/NOTICES.txt"){
  Copy-Item -LiteralPath "$src/NOTICES.txt" -Destination "$dest/NOTICES.txt" -Force
}
function Set-GodotSetting([string]$txt,[string]$section,[string]$key,[string]$value){
    $line="$key=$value"
    $key_pattern='(?m)^'+[regex]::Escape($key)+'=.*$'
    if($txt -match $key_pattern){return $txt -replace $key_pattern,$line}
    $header="[$section]"
    if($txt.Contains($header)){return $txt.Replace($header,"$header"+"`n$line")}
    return $txt+"`n$header`n$line`n"
}
$proj=Get-Content -Encoding utf8 -Raw -LiteralPath "$dest/project.godot"
$proj=Set-GodotSetting $proj 'rendering' 'textures/vram_compression/import_etc2_astc' 'true'
$proj=Set-GodotSetting $proj 'display' 'window/handheld/orientation' '0'
Set-Content -Encoding utf8 -LiteralPath "$dest/project.godot" -Value $proj
$preset=Get-Content -Encoding utf8 -Raw -LiteralPath "$PSScriptRoot/preset.cfg"
$versionName=[regex]::Match($proj,'(?m)^config/version="([0-9]+\.[0-9]+\.[0-9]+)"').Groups[1].Value
if(!$versionName){throw "Missing release version in project.godot"}
$preset=$preset.Replace('@VERSION_CODE@',[string]$Version).Replace('@VERSION_NAME@',$versionName).Replace('@ANDROID_TEMPLATE@',$tpl.Replace('\','/'))
Set-Content -Encoding utf8 -LiteralPath "$dest/export_presets.cfg" -Value $preset
# Android's adaptive foreground is centered within an independent background.
Add-Type -AssemblyName System.Drawing
$iconPath=if(Test-Path "$root/desktop/tang.png"){"$root/desktop/tang.png"}else{"$src/icon.png"}
$icon=[Drawing.Image]::FromFile($iconPath)
try{
    foreach($k in 'icon','foreground','background'){
        $side=if($k -eq 'icon'){192}else{432}
        $bitmap=[Drawing.Bitmap]::new($side,$side)
        $graphics=[Drawing.Graphics]::FromImage($bitmap)
        $graphics.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        if($k -eq 'background'){$graphics.Clear([Drawing.Color]::FromArgb(28,74,108))}
        if($k -eq 'foreground'){$graphics.DrawImage($icon,82,82,268,268)}
        if($k -eq 'icon'){$graphics.DrawImage($icon,0,0,192,192)}
        $graphics.Dispose()
        $bitmap.Save("$dest/android_$k.png",[Drawing.Imaging.ImageFormat]::Png)
        $bitmap.Dispose()
    }
}finally{$icon.Dispose()}
function Invoke-GodotExportStep([string]$name,[string[]]$arguments){
   $log=Join-Path $t "$Stage-$name.log"
   & $editor --headless --path $dest @arguments *> $log
   if($LASTEXITCODE -ne 0 -or (Select-String -Path $log -Pattern 'SCRIPT ERROR|Parse Error|Failed to load script|Failed to load resource' -Quiet)){
      Get-Content $log | Select-Object -Last 26
      throw "$name failed. See $log"
   }
   Select-String -Path $log -Pattern 'ERROR:|WARNING:'| Select-Object -First 12 |ForEach-Object { $_.Line }
}
Invoke-GodotExportStep 'import' @('--import')
Invoke-GodotExportStep 'export' @('--export-release','Android',$unsigned)
# Godot 4.5.1 caches themed_icon.xml as a possible replacement for icon.xml
# and then omits the former, while resources.arsc still names that XML file.
# Keep the original, compiled fallback from the exact same Android template.
# This is done before alignment and signing. Never change a signed APK here.
Add-Type -AssemblyName System.IO.Compression.FileSystem
$name='res/mipmap-anydpi-v26/themed_icon.xml'
$archive=[IO.Compression.ZipFile]::Open($unsigned,[IO.Compression.ZipArchiveMode]::Update)
try{
    if(!$archive.GetEntry($name)){
        $template=[IO.Compression.ZipFile]::OpenRead($tpl)
        try{
            $item=$template.GetEntry($name)
            if($item){
                $data=$item.Open()
                try{
                    $copy=$archive.CreateEntry($name,[IO.Compression.CompressionLevel]::Optimal)
                    $copy.LastWriteTime=$item.LastWriteTime
                    $out=$copy.Open()
                    try{$data.CopyTo($out)}finally{$out.Dispose()}
                }finally{$data.Dispose()}
            }
        }finally{$template.Dispose()}
    }
}finally{$archive.Dispose()}
Get-Item $unsigned|Select-Object Name,Length
