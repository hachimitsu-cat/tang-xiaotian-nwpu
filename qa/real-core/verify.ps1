$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$env:APPDATA=(New-Item -ItemType Directory -Force (Join-Path $root 'native-tools/qa-home')).FullName
$env:LOCALAPPDATA=$env:APPDATA
$env:TANG_QA_ROOT='native-tools/qa-home'
$env:TANG_QA_REPORT=(Join-Path $PSScriptRoot 'after/native.json')
New-Item -ItemType Directory -Force -Path (Join-Path $PSScriptRoot 'after') | Out-Null
$godot=Join-Path $root 'native-tools/Godot_v4.5.1-stable_win64_console.exe'
& $godot --headless --path (Join-Path $root 'native') --script (Join-Path $PSScriptRoot 'verify.gd') --quit-after 400
exit $LASTEXITCODE

