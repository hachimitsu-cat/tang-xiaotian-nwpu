$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$pkg='desktop/vendor/sdk.zip'
$version='1.0.3405.78'
if(!(Test-Path $pkg)){
    $null=New-Item -ItemType Directory -Force -Path desktop/vendor
    Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile $pkg
}
if((Get-FileHash $pkg -Algorithm SHA256).Hash -ne 'D035807B2AABA871E8C014759626F566E96934E6CE6F0587056EE81D5228C373'){throw 'SDK hash mismatch'}
$lib='desktop/vendor/sdk/lib/net462'
$loader='desktop/vendor/sdk/runtimes/win-x64/native/WebView2Loader.dll'
if(!(Test-Path $loader)){Expand-Archive -LiteralPath $pkg -DestinationPath desktop/vendor/sdk -Force}
if(!(Test-Path desktop/tang.ico)){node desktop/icon.mjs}
node desktop/bundle.mjs
if($LASTEXITCODE -ne 0){throw 'Bundle failed'}
$csc=Join-Path $env:windir 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
$out='唐小天漫游西工大.exe'
$flags=@('/nologo','/codepage:65001','/target:winexe','/platform:x64','/optimize+',"/out:$out",'/win32manifest:desktop/app.manifest','/win32icon:desktop/tang.ico','/reference:System.Drawing.dll','/reference:System.Windows.Forms.dll','/resource:desktop/selfcheck.js,selfcheck.js',"/resource:$loader,WebView2Loader.dll")
foreach($libname in 'Core','WinForms'){
    $dll="Microsoft.Web.WebView2.$libname.dll"
    $flags+="/reference:$lib/$dll"
    $flags+="/resource:$lib/$dll,$dll"
}
foreach($file in (Get-Content desktop/build/files.txt)){
    $flags+="/resource:desktop/build/$file,game.$file"
}
$flags=@($flags | ForEach-Object { $_ -replace '(?<!^)/', '\' })
& $csc @flags 'desktop\App.cs'
if($LASTEXITCODE -ne 0){throw 'C# compiler failed'}
Get-Item -LiteralPath $out|Select-Object Name,Length
