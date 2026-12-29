# PowerShell 7 (Windows). Keeps the release identity out of source and application files.
param([string]$Stage='release', [switch]$Test, [switch]$Candidate)
$ErrorActionPreference='Stop'
if($Stage -notmatch '^[0-9a-zA-Z_-]+$'){throw "Invalid stage"}
$appData=[Environment]::GetFolderPath('LocalApplicationData')
if(!$Test -and ([IO.Path]::GetFullPath($appData).TrimEnd('\') -ne [IO.Path]::GetFullPath("$env:USERPROFILE/AppData/Local").TrimEnd('\'))){
   throw 'Run release signing under the actual Windows user profile. A sandboxed temporary profile cannot persist the Android update key.'
}
$root=Split-Path -Parent $PSScriptRoot
$t=Join-Path $root 'native-tools/android'
$src=Join-Path $t "$Stage-raw.apk"
if(!(Test-Path -LiteralPath $src)){throw "Build the Android export first"}
$dst=if($Test){Join-Path $t "$Stage-test.apk"}else{Join-Path $t "$Stage-signed.apk"}
$java=Join-Path $t 'java/bin/java.exe'
$keytool=Join-Path $t 'java/bin/keytool.exe'
$tools=Join-Path $t 'sdk/build-tools/35.0.0'
$jar=Join-Path $tools 'lib/apksigner.jar'
$keys=Join-Path $appData 'TangCampus/AndroidKeys'
if($Test){$keys=Join-Path $keys 'test'}
$null=New-Item -ItemType Directory -Path $keys -Force
$key=Join-Path $keys 'changan.p12'
$vault=Join-Path $keys 'changan.dpapi'
$alias='tangcampus'
Push-Location $t
try{
   # Invoke apksigner directly with Java, signed using a per-user PKCS12 certificate.
   if(!(Test-Path $vault)){
      if(Test-Path $key){throw "Existing signing certificate found, but the local password could not be located."}
      $secret=[Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(28))
      $secret |ConvertTo-SecureString -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -LiteralPath $vault -Encoding ascii
   }
   $pass=Get-Content -LiteralPath $vault | ConvertTo-SecureString
   $env:TANG_APK_RELEASE_SECRET=[System.Net.NetworkCredential]::new('local',$pass).Password
   if(!(Test-Path $key)){
      & $keytool -genkeypair -noprompt -keystore $key -storetype PKCS12 -alias $alias -storepass:env TANG_APK_RELEASE_SECRET -keyalg RSA -keysize 3072 -validity 12000 -dname 'CN=TangCampus Offline Game'
      if($LASTEXITCODE -ne 0){throw "Key generation failed"}
   }
   & "$tools/zipalign.exe" -c -P 16 4 $src
   if($LASTEXITCODE -ne 0){
      $aligned=Join-Path $t "$Stage-align.apk"
      & "$tools/zipalign.exe" -f -P 16 4 $src $aligned
      if($LASTEXITCODE -ne 0){throw "Alignment failed"}
      $src=$aligned
   }
   & $java -jar $jar sign --ks $key --ks-key-alias $alias --ks-pass env:TANG_APK_RELEASE_SECRET --v4-signing-enabled false --out $dst $src
   if($LASTEXITCODE -ne 0){throw 'Signing failed'}
   & $java -jar $jar verify --verbose --print-certs $dst *> "$t/$Stage-signature.txt"
   if($LASTEXITCODE -ne 0){throw 'Signature verification failed'}
   Get-Content "$t/$Stage-signature.txt" | Select-Object -First 10
   & "$tools/zipalign.exe" -c -P 16 4 $dst
   if($LASTEXITCODE -ne 0){throw 'Invalid zip alignment'}
   & "$tools/aapt2.exe" dump badging $dst > "$t/$Stage-manifest.txt"
   if($LASTEXITCODE -ne 0){throw 'Invalid manifest'}
   $manifest=Get-Content "$t/$Stage-manifest.txt" -Encoding utf8
   $manifest |Where-Object {$_ -match '^(package:|minSdkVersion|application-label:|targetSdkVersion|native-code:|launchable-activity:|uses-permission)'}
   if(!($manifest -match "package: name='com.tangcampus.changan'") -or !($manifest -match "native-code: 'arm64-v8a'") -or !($manifest -match "launchable-activity: name='com.godot.game.GodotApp'") -or !($manifest -match 'android.hardware.screen.landscape')){throw 'Unexpected package identity, processor, or activity'}
   if($manifest -match '^uses-permission'){throw 'Unexpected Android permission'}
   $apk=[IO.Compression.ZipFile]::OpenRead($dst)
   try{
      if(!$apk.GetEntry('lib/arm64-v8a/libgodot_android.so') -or !$apk.GetEntry('assets/project.binary')){throw 'Missing Android runtime or Godot project'}
      if(!$Test){
         foreach($name in 'assets.sparsepck','game.tscn.remap','main.gdc','city.gdc','play.gdc','nature.gdc','play/hud.gdc','play/tang.glb.import','data/map.png.import','data/streetlight.jpg.import','castings.gdc'){
            if(!$apk.GetEntry("assets/$name")){throw "Missing resource $name"}
         }
         $dataNames=@('data/city.bin','data/city.json','data/info.json','data/elevation.bin','nature/trees.bin','play/life.bin','castings/hardware.bin','NOTICES.txt')
         $stageRoot=Join-Path $t "work_$Stage"
         $dataNames+=@(Get-ChildItem -LiteralPath $stageRoot -Recurse -File |
            Where-Object { $_.Extension -in '.bin','.json','.dat' } |
            ForEach-Object { [IO.Path]::GetRelativePath($stageRoot,$_.FullName).Replace('\','/') } |
            Where-Object { !$_.StartsWith('.') })
         foreach($name in ($dataNames|Sort-Object -Unique)){
            $entry=$apk.GetEntry("assets/$name")
            if(!$entry){throw "Missing data $name"}
            $stream=$entry.Open()
            try{$actual=(Get-FileHash -InputStream $stream -Algorithm SHA256).Hash}finally{$stream.Dispose()}
            if($actual -ne (Get-FileHash "$t/work_$Stage/$name").Hash){throw "Data checksum mismatch $name"}
         }
      }
      $apk.Entries |ForEach-Object { $_.FullName } |Set-Content -LiteralPath "$t/$Stage-files.txt" -Encoding utf8
      "Verified "+$apk.Entries.Count+" entries"
   }finally{$apk.Dispose()}
   if(!$Test -and !$Candidate){
      $final=Join-Path $root '唐小天漫游西工大-安卓版.apk'
      Copy-Item -LiteralPath $dst -Destination $final -Force
      if((Get-FileHash $dst).Hash -ne (Get-FileHash $final).Hash){throw "Packaging checksum failure"}
   }
   Get-FileHash $dst|Format-List Hash
}finally{
   $env:TANG_APK_RELEASE_SECRET=$null
   Pop-Location
}
