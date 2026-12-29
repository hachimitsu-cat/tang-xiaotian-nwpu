# PowerShell 7. Windows host, Android export without Gradle.
$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
$root=Split-Path -Parent $PSScriptRoot
$t=Join-Path $root 'native-tools/android'
$null=New-Item -ItemType Directory -Path $t -Force
function Get-AndroidArchive($url,$name,$hash,$folder,$strip) {
    $zip=Join-Path $t $name
    $target=Join-Path $t $folder
    if(!(Test-Path -LiteralPath $zip)){
        Invoke-WebRequest -Uri $url -OutFile $zip -TimeoutSec 240
    }
    if((Get-FileHash $zip -Algorithm SHA256).Hash -ne $hash){throw "Checksum failure $name"}
    $null=New-Item -ItemType Directory -Path $target -Force
    & tar.exe -xf $zip -C $target "--strip-components=$strip"
    if($LASTEXITCODE -ne 0){throw "Extraction failed $name"}
}
Get-AndroidArchive 'https://dl.google.com/android/repository/build-tools_r35_windows.zip' 'build-tools.zip' '5753C679A1B90BCF6FBC9945A2CE39DFB9E74F1DF0831A1E1866AE5B594326F0' 'sdk/build-tools/35.0.0' 1
Get-AndroidArchive 'https://dl.google.com/android/repository/platform-tools_r37.0.4-win.zip' 'platform-tools.zip' '03970B47FA3FA4115287C1ED1A47226BBEE4D7AF467ABF42B31DDCDBAC02722A' 'sdk' 0
Get-AndroidArchive 'https://cdn.azul.com/zulu/bin/zulu17.70.201-ca-jre17.0.21.1-win_x64.zip' 'java.zip' '7AC4B62ED405C724DFD5731442F77A655D0BFC8DD3E92921702292280AA75F55' 'java' 1
& "$t/java/bin/java.exe" -version
& "$t/java/bin/java.exe" -jar "$t/sdk/build-tools/35.0.0/lib/apksigner.jar" version
& "$t/sdk/build-tools/35.0.0/aapt.exe" version
