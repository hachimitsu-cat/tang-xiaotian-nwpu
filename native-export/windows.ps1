# Run in PowerShell 7. Godot 4.5.1, x64 release template.
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$editor=(Resolve-Path -LiteralPath 'native-tools/Godot_v4.5.1-stable_win64_console.exe').Path
if(!(Test-Path -LiteralPath 'native-tools/templates/windows_release_x86_64.exe')){throw 'Godot Windows export template not found.'}
$env:APPDATA=Join-Path (Get-Location).Path 'native-tools/home'
$env:LOCALAPPDATA=$env:APPDATA
$null=New-Item -ItemType Directory -Force -Path $env:APPDATA
& $editor --headless --path native --import
if($LASTEXITCODE){ throw 'Godot import failed' }
& $editor --headless --path native --export-release PC
if($LASTEXITCODE){ throw 'Godot export failed' }
Get-Item -LiteralPath '唐小天漫游西工大-原生版.exe'|Select-Object Name,Length
